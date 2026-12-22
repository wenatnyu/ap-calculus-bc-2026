import { resolve, chapters, solve } from './models.js';
import { draw, limits, pointer, fmt } from './plots.js';
const $ = (id) => document.getElementById(id),
  all = (s) => [...document.querySelectorAll(s)];
const { abs, min, max, round } = Math,
  clamp = (v, l = 0, r = 1) => max(l, min(r, v));
const tex = String.raw;
const math = (s) => katex.renderToString(s, { throwOnError: true });
const eq = (s) => '<div class="eq">' + math('\\displaystyle ' + s) + '</div>';
const press = (btn, on) => btn.setAttribute('aria-pressed', String(on));
function icon(el, id) {
  if (el.dataset.icon === id && el.firstElementChild) return;
  el.dataset.icon = id;
  el.setAttribute('aria-label', el.title);
  el.innerHTML = '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
}
all('button[data-icon]').forEach((el) => icon(el, el.dataset.icon));
function fit() {
  for (const el of all('.eq,.legend .name')) {
    el.style.fontSize = '';
    if (el.clientWidth && el.scrollWidth > el.clientWidth + 1)
      el.style.fontSize = (97 * el.clientWidth) / el.scrollWidth + '%';
  }
}
let q,
  a,
  b,
  x,
  s,
  mode,
  span,
  others,
  tangent,
  grid = true,
  playing = false,
  frame,
  stamp,
  direction;
const rows = () => chapters[q.topic];
function goto(hash) {
  history.replaceState(null, '', hash);
  init();
}
function navigation() {
  const long = q.edition === 'long';
  $('num').textContent = q.topic + '　·　' + q.label;
  $('num').href = $('back').href =
    '../' + (long ? 'long-unit-10-notes/' : 'unit-7-notes/') + q.topic + '.html#q-' + q.group;
  $('title').textContent = q.title;
  document.title = q.topic + ' · ' + q.title + ' | 分离变量实验室';
  for (const button of all('[data-topic]')) {
    const list = chapters[button.dataset.topic];
    press(button, q.topic === button.dataset.topic);
    button.onclick = () => {
      if (q.topic === button.dataset.topic) return;
      goto(
        (
          list.find((v) => v.id === q.id && v.mode === 'single') ||
          list.find((v) => v.id === q.id) ||
          list[0]
        ).hash,
      );
    };
  }
  function section(group) {
    return (
      '<div class="subrow">' +
      group
        .map(
          (v) =>
            '<button data-hash="' +
            v.hash +
            '" aria-label="' +
            v.label +
            ' ' +
            v.title +
            '" title="' +
            v.title +
            '" aria-pressed="' +
            (v === q) +
            '">' +
            v.label +
            '</button>',
        )
        .join('') +
      '</div>'
    );
  }
  $('questions').innerHTML = long
    ? section(rows().slice(0, 3)) + section(rows().slice(3))
    : section(rows());
  for (const btn of all('[data-hash]')) btn.onclick = () => goto(btn.dataset.hash);
  $('expression').innerHTML = math(q.ode);
  $('solution').innerHTML = q.solution.map(eq).join('');

  const [l, r, low, high] = q.view;
  $('from').min = l + 0.2;
  $('from').max = r - 0.2;
  $('to').min = low + 0.2;
  $('to').max = high - 0.2;
  $('equilibrium').hidden = q.equilibrium === undefined;
}
function init() {
  stop();
  q = resolve(location.hash);
  [a, b] = q.start;
  mode = q.mode;
  tangent = mode === 'field' || q.id === 'circle';
  others = (!!q.root && mode === 'family') || q.id === 'circle';
  grid = true;
  press($('gridBtn'), grid);
  $('solution').hidden = true;
  $('reveal').setAttribute('aria-expanded', 'false');
  $('questions').closest('aside').scrollTop = 0;
  navigation();
  recalc();
}
function interval() {
  const number = (t) => (t === Infinity ? tex`\infty` : t === -Infinity ? tex`-\infty` : fmt(t, 4));
  if (q.id === 'cube' && a === 1 && b === 1) return tex`x<\sqrt[3]{4}`;
  if (q.id === 'hyperbola' && a === 2 && abs(b) === 1) return tex`x>\sqrt{7/2}`;
  if (q.id === 'cosine' && a === 0 && b === 1) return tex`-\tfrac\pi2<x<\tfrac\pi2`;
  if (s.left === -Infinity && s.right === Infinity) return tex`x\in\mathbb R`;
  const rounded = [s.left, s.right].some(
    (t) => Number.isFinite(t) && abs(t - Number(t.toFixed(4))) > 1e-10,
  );
  return (rounded ? tex`I\approx ` : tex`I=`) + '(' + number(s.left) + ',' + number(s.right) + ')';
}
// Substitute (a,b) directly so the displayed branch never inherits a rounded constant.
function particular() {
  if (s.equilibrium) return tex`y\equiv ${b}`;
  const pow = a < 0 ? '(' + a + ')' : String(a);
  const minus = (v) => (v > 0 ? '-' + v : v < 0 ? '+' + -v : '');
  const factor = (v) => (abs(v) === 1 ? (v === 1 ? '' : '-') : String(v));
  const digits = (v) => Number(v.toFixed(8));
  const sign = b > 0 ? '' : '-';
  switch (q.id) {
    case 'circle':
      return tex`y=${sign}\sqrt{${digits(s.C)}-x^2}`;
    case 'hyperbola':
      return tex`y=${sign}\sqrt{2x^2${minus(-digits(s.C))}}`;
    case 'power':
      return tex`y=${sign}\sqrt{\tfrac23(x^3${minus(digits(a ** 3))})+${digits(b * b)}}`;
    case 'cosine':
      return tex`y=\frac{${b}}{1${b > 0 ? '+' : ''}${factor(b)}(\cos x-\cos ${pow})}`;
    case 'cube':
      if (a === 1 && b === 1) return tex`y=\frac{3}{4-x^3}`;
      return tex`y=\frac{${digits(3 * b)}}{3${b < 0 ? '+' : ''}${factor(-b)}(x^3${minus(digits(a ** 3))})}`;
    case 'nested':
      return tex`y=${factor(digits(b + 2))}e^{e^x-${a === 0 ? '1' : 'e^{' + a + '}'}}-2`;
    case 'gaussian':
      return tex`y=${factor(b)}e^{(x^2${minus(digits(a * a))})/2}`;
    case 'shifted':
      return tex`y=${factor(digits(b + 2))}e^{x^2${minus(digits(a * a))}}-2`;
  }
}
function range(id, v) {
  const el = $(id);
  el.value = v;
  el.style.setProperty('--pct', (100 * (v - el.min)) / (el.max - el.min) + '%');
}
function recalc() {
  stop();
  s = solve(q, a, b);
  span = limits(q, s, a);
  x = a;
  range('from', a);
  range('to', b);
  $('left').textContent = fmt(a, 2);
  $('right').textContent = fmt(b, 2);
  const original = a === q.start[0] && b === q.start[1];
  const field = mode === 'field';
  const hasOther = !!q.root || s.left !== -Infinity || s.right !== Infinity;
  $('other').hidden = field || !hasOther;
  if (!hasOther) others = false;
  press($('equilibrium'), !!s.equilibrium);
  press($('other'), others);
  press($('tangent'), tangent);
  for (const e of all('[data-mode]')) press(e, e.dataset.mode === mode);
  $('principle').innerHTML = field
    ? eq(q.mode === 'field' ? q.general : tex`m_0=F(x_0,y_0)`)
    : s.equilibrium
      ? eq(particular())
      : eq(q.general) + (!original || others ? eq(particular()) : '');
  $('domain').innerHTML = math(field ? (q.root ? tex`y\ne0` : tex`m=y'`) : interval());
  $('caption').textContent =
    (!original ? '自选初值' : q.example ? '示例初值' : '原题初值') +
    '　' +
    '(' +
    fmt(a) +
    ', ' +
    fmt(b) +
    ')';
  const baseHint = field
    ? q.mode === 'field'
      ? q.hint
      : '每个短线段表示该点的斜率。试着移动初始点，再切换到「特解」。'
    : s.equilibrium
      ? '这条水平线上的斜率始终为零。它满足原方程，是常数解。'
      : others
        ? '紫色虚线也满足同一积分关系。蓝线经过初始点，绿色线段标出了它的最大定义区间。'
        : !original
          ? '拖动绿色初始点，比较定义区间、初始斜率和解曲线的变化。按 0 恢复原题。'
          : q.mode === 'field'
            ? '选取包含初始点的区间。解曲线遇到横轴时，方程右侧的分母为零。'
            : q.hint;
  $('hint').textContent = baseHint;
  const key = (name, tone, cls = '') =>
    '<span class="' + cls + '" style="--tone:var(--' + tone + ')">' + name + '</span>';
  $('legend').innerHTML =
    key('初始点', 'teal', 'point') +
    (field
      ? key('局部斜率', 'blue')
      : key('特解', 'blue') +
        (others ? key('其他分支', 'violet', 'dashed') : '') +
        key('定义区间', 'teal')) +
    (tangent ? key('切线', 'orange') : '');
  redraw();
  fit();
}
const fraction = () => (x - span[0]) / (span[1] - span[0]);
function redraw() {
  if (!s) return;
  draw($('plot'), { q, a, b, x, s, mode, tangent, others, grid });
  const y = s.f(x),
    m = q.slope(x, y);
  range('where', round(fraction() * 10000));
  $('where').setAttribute('aria-valuetext', fmt(x, 4));
  $('pos').textContent = fmt(x, 3);
  $('slope').textContent = '斜率 ≈ ' + fmt(m, 3);
  const row = (title, value) =>
    '<div class="entry"><span>' + title + '</span><strong>' + value + '</strong></div>';
  const first =
    mode === 'field'
      ? row('初始斜率', fmt(q.slope(a, b), 4))
      : s.equilibrium
        ? row('平衡解', 'y ≡ ' + fmt(b))
        : row('积分常数 C', abs(s.C) < 0.0001 && s.C !== 0 ? s.C.toExponential(3) : fmt(s.C, 5));
  $('numbers').innerHTML =
    first + row('当前点', '(' + fmt(x, 4) + ', ' + fmt(y, 4) + ')') + row('切线斜率', fmt(m, 4));
}
function choose(u, v) {
  const snap = (z, input) => round(clamp(z, +input.min, +input.max) * 20) / 20;
  const next = snap(v, $('to'));
  if (q.root && !next) {
    $('hint').textContent = 'y = 0 时分母为零，不能从这里出发。请选择横轴上方或下方的点。';
    range('to', b);
    return;
  }
  a = snap(u, $('from'));
  b = next;
  recalc();
}
function stop() {
  playing = false;
  cancelAnimationFrame(frame);
  icon($('moveBtn'), 'play');
}
function play() {
  if (playing) {
    stop();
    return;
  }
  playing = true;
  stamp = performance.now();
  direction = fraction() >= 1 ? -1 : 1;
  icon($('moveBtn'), 'pause');
  frame = requestAnimationFrame(tick);
}
function seek(t) {
  x = span[0] + clamp(t) * (span[1] - span[0]);
  redraw();
}
function tick(now) {
  if (!playing) return;
  if ($('helpBox').open) stamp = now;
  if (now - stamp >= 30) {
    const t = fraction() + (direction * min(80, now - stamp)) / 7800;
    seek(t);
    if (t >= 1 || t <= 0) direction *= -1;
    stamp = now;
  }
  frame = requestAnimationFrame(tick);
}
$('moveBtn').onclick = play;
$('where').oninput = (e) => {
  stop();
  seek(+e.target.value / 10000);
};
$('from').oninput = (e) => choose(+e.target.value, b);
$('to').oninput = (e) => choose(a, +e.target.value);
$('to').addEventListener('keydown', (e) => {
  if (!q.root || abs(b) !== 0.05) return;
  if (
    (b > 0 && ['ArrowLeft', 'ArrowDown'].includes(e.key)) ||
    (b < 0 && ['ArrowUp', 'ArrowRight'].includes(e.key))
  ) {
    e.preventDefault();
    choose(a, -b);
  }
});
$('anchor').onclick = () => {
  stop();
  x = a;
  redraw();
};
$('other').onclick = () => {
  others = !others;
  recalc();
};
$('equilibrium').onclick = () => choose(a, b === q.equilibrium ? q.start[1] : q.equilibrium);
$('tangent').onclick = () => {
  const at = x;
  tangent = !tangent;
  recalc();
  x = at;
  redraw();
};
for (const btn of all('[data-mode]'))
  btn.onclick = () => {
    mode = btn.dataset.mode;
    if (mode === 'field') tangent = true;
    recalc();
  };
const svg = $('plot');
svg.onpointerdown = (e) => {
  svg.setPointerCapture(e.pointerId);
  if (!e.target.closest('.initial')) choose(...pointer(svg, e));
};
svg.onpointermove = (e) => {
  if (svg.hasPointerCapture(e.pointerId)) choose(...pointer(svg, e));
};
$('reveal').onclick = () => {
  const show = $('solution').hidden;
  $('solution').hidden = !show;
  $('reveal').setAttribute('aria-expanded', String(show));
  fit();
  if (show) requestAnimationFrame(() => $('solution').scrollIntoView({ block: 'nearest' }));
};
$('gridBtn').onclick = () => {
  grid = !grid;
  press($('gridBtn'), grid);
  redraw();
};
$('reset').onclick = init;
$('helpBtn').onclick = () => $('helpBox').showModal();
$('close').onclick = () => $('helpBox').close();
$('focusBtn').onclick = () => {
  const on = document.body.classList.toggle('focus');
  press($('focusBtn'), on);
  if (on) scrollTo(0, 0);
  requestAnimationFrame(redraw);
};
$('fullBtn').onclick = async () => {
  const root = document.documentElement;
  try {
    if (document.fullscreenElement || document.webkitFullscreenElement)
      await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else if (root.requestFullscreen || root.webkitRequestFullscreen)
      await (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
    else $('focusBtn').click();
  } catch {
    $('focusBtn').click();
  }
};
for (const event of ['fullscreenchange', 'webkitfullscreenchange'])
  document.addEventListener(event, () =>
    icon(
      $('fullBtn'),
      document.fullscreenElement || document.webkitFullscreenElement ? 'shrink' : 'expand',
    ),
  );
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey || $('helpBox').open) return;
  const k = e.key.toLowerCase();
  if (k.startsWith('arrow') && e.target.tagName === 'INPUT') return;
  const move = (delta) => {
    const list = rows();
    goto(list[(list.findIndex((s) => s.hash === q.hash) + delta + list.length) % list.length].hash);
  };
  const action = {
    ' ': () => play(),
    g: () => $('gridBtn').click(),
    h: () => $('focusBtn').click(),
    f: () => $('fullBtn').click(),
    0: init,
    arrowleft: () => move(-1),
    arrowright: () => move(1),
  }[k];
  if (action) {
    e.preventDefault();
    if (!e.repeat) action();
  }
});
window.addEventListener('hashchange', init);
new ResizeObserver(() => {
  fit();
  redraw();
}).observe($('plot'));
init();
document.fonts.ready.then(fit);
