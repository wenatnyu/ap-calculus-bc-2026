import { resolve, chapters, invert } from './models.js';
import { draw, pointer, fmt } from './plots.js';
const $ = (id) => document.getElementById(id),
  all = (s) => [...document.querySelectorAll(s)];
const { abs, min, max } = Math,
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
  for (const el of all('.eq,.legend .name,#legendMath')) {
    el.style.fontSize = '';
    if (el.clientWidth && el.scrollWidth > el.clientWidth + 1)
      el.style.fontSize = (97 * el.clientWidth) / el.scrollWidth + '%';
  }
}
let q,
  mode,
  a,
  b,
  span,
  matched = false,
  grid = true,
  playing = false,
  direction = 1,
  stamp = 0,
  frame = 0;
const rows = () => chapters[q.topic];
const goto = (hash) => {
  history.replaceState(null, '', hash);
  init();
};
const size = () => q.range[1] - q.range[0];
const spanMin = 0.001,
  spanMax = 0.4;
const at = () => (mode === 'micro' ? a : b);
function navigation() {
  $('num').textContent = q.topic + '　·　' + q.label;
  $('num').href = $('back').href =
    '../' +
    (q.edition === 'long' ? 'long-unit-10-notes/' : 'unit-6-notes/') +
    q.topic +
    '.html#q-' +
    q.group;
  $('title').textContent = q.title;
  document.title = q.topic + ' · ' + q.title + ' | 换元积分实验室';
  for (const el of all('[data-topic]')) {
    const topic = el.dataset.topic;
    press(el, q.topic === topic);
    el.onclick = () => {
      if (topic === q.topic) return;
      const list = chapters[topic];
      goto(
        (
          list.find((s) => s.inner === q.inner && s.title === q.title) ||
          list.find((s) => s.inner === q.inner) ||
          list[0]
        ).hash
      );
    };
  }
  const width = q.topic === '10.2' ? 7 : 5;
  const buttons = (items) =>
    '<div class="subrow">' +
    items
      .map(
        (s) =>
          `<button data-hash="${s.hash}" aria-pressed="${q.hash === s.hash}" aria-label="${s.label} ${s.title}" title="${s.title}">${s.label}</button>`
      )
      .join('') +
    '</div>';
  $('questions').innerHTML =
    buttons(rows().slice(0, width)) + (rows().length > width ? buttons(rows().slice(width)) : '');
  all('[data-hash]').forEach((el) => (el.onclick = () => goto(el.dataset.hash)));
  $('solution').innerHTML = q.steps.map(eq).join('');
}
function init() {
  stop();
  q = resolve(location.hash);
  mode = null;
  matched = false;
  const [l] = q.range;
  span = 0.16;
  a = l;
  b = l + q.start * size();
  $('solution').hidden = true;
  $('reveal').setAttribute('aria-expanded', 'false');
  $('questions').closest('aside').scrollTop = 0;
  navigation();
  setMode(q.mode);
}
function setMode(next) {
  stop();
  const x = at();
  mode = next;
  const chain = mode === 'chain',
    micro = mode === 'micro',
    v = q.variable;
  if (micro) {
    a = clamp(x, q.range[0], q.range[1] - span * size());
    b = a + span * size();
  } else {
    b = x;
    a = q.range[0];
  }
  for (const el of all('[data-mode]')) {
    press(el, el.dataset.mode === mode);
    el.hidden = el.dataset.mode === 'chain' && q.direct;
    if (el.dataset.mode === 'bounds') el.textContent = q.direct ? '积分比较' : '换限';
  }
  $('parameter').textContent = '动点 ' + v;
  $('hint').textContent =
    chain && !q.example
      ? '沿上图拖动橙点。两条切线的斜率相乘，就得到原被积函数在该点的值。按「微元」比较换元前后的区间宽度。'
      : q.hint;
  $('settings').hidden = chain;
  $('spanLabel').textContent = micro ? '宽度 Δ' + v : '积分起点';
  const bound = (i) => (q.bounds ? tex`_{${q.bounds[i]}}^{${q.bounds[i + 1]}}` : '');
  const integral = (i, formula, name) => eq(tex`\int${bound(i)} ${formula}\,d${name}`);
  $('caption').textContent = q.direct
    ? '原式与化简'
    : chain
      ? '导数相乘'
      : q.bounds
        ? '原题换限'
        : '换元关系';
  const lowerVar = q.direct ? v : 'u';
  const differentials = tex`u=${q.inner},\quad du=${q.diff === '1' ? '' : q.diff}\,d${v}`;
  const before = integral(0, q.before, v);
  const after = integral(2, q.after, lowerVar);
  const linked = eq(tex`\frac{dF}{d${v}}=\frac{dF}{du}\cdot\frac{du}{d${v}}`);
  $('principle').innerHTML = q.direct
    ? before + eq(q.component ? tex`=\int e^x\,dx+\int 3\,dx` : tex`=\int \frac2x\,dx`)
    : before + (q.extra ? eq(q.extra) : '') + eq(differentials) + (chain ? linked : after);
  const demo = q.example ? '示例　' : '';
  $('expression').innerHTML = demo + math(chain ? tex`u=g(${v})=${q.inner}` : tex`y=${q.before}`);
  $('primitive').innerHTML = math(chain ? tex`y=F(u),\quad F'(u)=${q.after}` : tex`y=${q.after}`);
  const legendFormula = chain
    ? tex`\frac{dF}{d${v}}=F'(u)\cdot g'(${v})`
    : micro
      ? tex`\Delta u\approx g'(${v})\,\Delta ${v}`
      : tex`u=${q.inner}`;
  const key = (type, text) => `<span class="key ${type}">${text}</span>`;
  const help = chain ? key('line', '切线') : key('pos', '正贡献') + key('neg', '负贡献');
  $('legend').innerHTML =
    help +
    '<span id="legendMath">' +
    math(q.direct ? (q.component ? tex`e^x+3` : tex`\ln(e^{2x})=2x`) : legendFormula) +
    '</span>' +
    (chain ? '<span id="ratio"></span>' : '');
  const action = (id, name) => `<button id="${id}">${name}</button>`;
  $('marks').innerHTML = chain
    ? action('leftMark', '左端') + action('center', '中点') + action('rightMark', '右端')
    : micro
      ? action('halve', '缩小') + action('double', '放大')
      : action('whole', '全段') + action('swap', '对调') + action('start', '起点');
  if (!chain && !q.direct) {
    $('marks').insertAdjacentHTML('beforeend', action('scaleBtn', '同刻度'));
    $('scaleBtn').title = '上下图使用相同的横、纵轴比例';
    press($('scaleBtn'), matched);
    $('scaleBtn').onclick = () => {
      matched = !matched;
      press($('scaleBtn'), matched);
      redraw();
    };
  }
  if (chain) {
    $('leftMark').onclick = () => seek(0);
    $('center').onclick = () => seek(0.5);
    $('rightMark').onclick = () => seek(1);
  } else if (micro) {
    $('halve').onclick = () => setSpan(span / 2);
    $('double').onclick = () => setSpan(span * 2);
  } else {
    $('whole').onclick = () => {
      a = q.range[0];
      seek(1);
    };
    $('swap').onclick = () => {
      stop();
      [a, b] = [b, a];
      redraw();
    };
    $('start').onclick = () => {
      stop();
      b = a;
      redraw();
    };
  }
  redraw();
  fit();
}
function setSpan(next) {
  stop();
  span = clamp(next, spanMin, spanMax);
  a = min(a, q.range[1] - span * size());
  b = a + span * size();
  redraw();
}
function move(fraction) {
  const [l, r] = q.range;
  if (mode === 'micro') {
    a = l + clamp(fraction) * (1 - span) * size();
    b = min(r, a + span * size());
  } else b = clamp(l + clamp(fraction) * size(), l, r);
}
function seek(fraction) {
  stop();
  move(fraction);
  redraw();
}
function pos() {
  return clamp((at() - q.range[0]) / ((mode === 'micro' ? 1 - span : 1) * size()));
}
function range(el, value) {
  el.value = value * el.max;
  el.style.setProperty('--pct', 100 * value + '%');
}
const pair = (x, y) => fmt(x) + ' → ' + fmt(y);
const entry = (name, value) =>
  `<div class="entry"><span>${name}</span><strong>${value}</strong></div>`;
function redraw() {
  if (!q) return;
  const micro = mode === 'micro',
    chain = mode === 'chain',
    x = at(),
    v = q.variable;
  const u = q.g(x),
    ua = q.g(a),
    ub = q.g(b),
    dv = b - a,
    du = ub - ua;
  const total = q.F(ub) - q.F(ua);
  const lowerVar = q.direct ? v : 'u';
  const state = { q, mode, a, b, grid, matched: matched && !chain };
  draw($('plot'), state);
  draw($('image'), state, true);
  $('bounds').textContent = chain ? v + ' ≈ ' + fmt(x) : pair(a, b);
  $('total').textContent = chain ? 'u ≈ ' + fmt(u) : pair(ua, ub);
  $('pos').textContent = fmt(x, 4);
  range($('where'), pos());
  $('where').setAttribute('aria-valuetext', fmt(x, 4));
  range(
    $('width'),
    micro ? Math.log(span / spanMin) / Math.log(spanMax / spanMin) : (a - q.range[0]) / size()
  );
  $('spanValue').textContent = fmt(micro ? dv : a);
  $('width').setAttribute('aria-valuetext', fmt(micro ? dv : a, 4));
  if (chain) {
    const numbers =
      entry('内层斜率　du/d' + v, fmt(q.dg(x), 4)) +
      entry('外层斜率　dF/du', fmt(q.f(u), 4)) +
      entry('复合函数　dF/d' + v, fmt(q.h(x), 4));
    $('numbers').innerHTML = numbers;
    $('slope').textContent = 'dF/d' + v + ' ≈ ' + fmt(q.h(x), 4);
    const term = (n) => (n < -1e-12 ? '(' + fmt(n) + ')' : fmt(n));
    $('ratio').textContent = '≈ ' + term(q.f(u)) + ' × ' + term(q.dg(x));
    press($('center'), abs(pos() - 0.5) < 1e-8);
    press($('leftMark'), pos() < 1e-8);
    press($('rightMark'), 1 - pos() < 1e-8);
  } else {
    let data = '';
    if (q.component) {
      data =
        entry('指数项积分', fmt(q.component(b) - q.component(a), 4)) +
        entry('常数项积分', fmt(3 * dv, 4));
    } else if (q.direct) {
      data = entry('化简前的值', fmt(q.h(x), 4)) + entry('化简后的值', fmt(q.f(u), 4));
    } else if (micro) {
      data = entry('实际变化　Δu', fmt(du, 5)) + entry('微分估计　du', fmt(q.dg(a) * dv, 5));
    } else {
      data = entry('原变量　' + v, pair(a, b)) + entry('新变量　' + lowerVar, pair(ua, ub));
    }
    $('numbers').innerHTML = data + entry('共同的积分值', fmt(total, 5));
    $('slope').textContent = '∫ ≈ ' + fmt(total, 4);
    if (micro) {
      $('halve').disabled = span <= spanMin;
      $('double').disabled = span >= spanMax;
    }
  }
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
  direction = pos() > 0.99999 ? -1 : 1;
  stamp = performance.now();
  icon($('moveBtn'), 'pause');
  frame = requestAnimationFrame(tick);
}
function tick(t) {
  if (!playing) return;
  if ($('helpBox').open) stamp = t;
  if (t - stamp >= 30) {
    const next = clamp(pos() + (direction * min(95, t - stamp)) / 8200);
    stamp = t;
    move(next);
    redraw();
    if (next === 0 || next === 1) direction *= -1;
  }
  frame = requestAnimationFrame(tick);
}
$('moveBtn').onclick = play;
$('where').oninput = (e) => seek(e.target.value / e.target.max);
$('width').oninput = (e) => {
  const frac = e.target.value / e.target.max;
  if (mode === 'micro') setSpan(spanMin * (spanMax / spanMin) ** frac);
  else {
    stop();
    a = q.range[0] + frac * size();
    redraw();
  }
};
all('[data-mode]').forEach(
  (el) =>
    (el.onclick = () => {
      if (el.dataset.mode !== mode) setMode(el.dataset.mode);
    })
);
for (const svg of all('.drawing svg')) {
  let anchor = false;
  function movePoint(e) {
    const pt = pointer(svg, e);
    if (!pt) return;
    const v = svg.id === 'plot' ? pt.value : invert(q, pt.value, anchor ? a : at());
    if (anchor) {
      stop();
      a = v;
      redraw();
      return;
    }
    seek((v - q.range[0]) / ((mode === 'micro' ? 1 - span : 1) * size()));
  }
  svg.onpointerdown = (e) => {
    anchor = mode === 'bounds' && pointer(svg, e)?.anchor;
    svg.setPointerCapture(e.pointerId);
    movePoint(e);
  };
  svg.onpointermove = (e) => {
    if (svg.hasPointerCapture(e.pointerId)) movePoint(e);
  };
}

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
      document.fullscreenElement || document.webkitFullscreenElement ? 'shrink' : 'expand'
    )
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
  redraw();
  fit();
}).observe($('plot'));
init();
document.fonts.ready.then(fit);
