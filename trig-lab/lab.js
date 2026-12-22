import { model, lessons, p, resolve } from './models.js';
import { draw, drawAxes, fmt, chartInput } from './plots.js';
const math = (expr, display = false) =>
  katex.renderToString((display ? '\\displaystyle ' : '') + expr, { throwOnError: true });
const eq = (expr) => '<div class="eq">' + math(expr, true) + '</div>';
const $ = (id) => document.getElementById(id),
  all = (s) => [...document.querySelectorAll(s)];
const { min, max, abs, round } = Math;
const clamp = (t, a, b) => max(a, min(t, b));
const press = (el, on) => el.setAttribute('aria-pressed', String(on));
const tex = String.raw;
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

let m,
  x,
  mode,
  grid = true,
  playing = '',
  direction = 1,
  stamp,
  choice,
  branch,
  constants,
  h,
  epsilon,
  marks;
const rows = () => lessons[m.edition];
const goto = (hash) => {
  history.replaceState(null, '', hash);
  init();
};
function other() {
  const dest =
    m.edition === 'long'
      ? lessons.standard[+m.group >= 9 ? 9 : 6]
      : lessons.long[+m.group === 7 || +m.group === 8 ? 8 : 1];
  goto(dest.hash);
}
function navigation() {
  const long = m.edition === 'long';
  const label = /^\d+$/.test(m.label) ? '第 ' + m.label + ' 题' : m.label;
  $('num').textContent = m.topic + '　·　' + label;
  $('num').href = $('back').href =
    '../' + (long ? 'long-unit-9-notes/' : 'unit-6-notes/') + m.topic + '.html#q-' + m.group;
  $('title').textContent = m.title;
  document.title = m.topic + ' · ' + label + ' · ' + m.title + ' | 原函数实验室';
  for (const id of ['long', 'standard']) {
    press($(id), m.edition === id);
    $(id).onclick = () => {
      if (id !== m.edition) other();
    };
  }
  const buttons = (list) =>
    '<div class="subrow">' +
    list
      .map(
        (e) =>
          `<button title="${e.title}" aria-label="${e.label} ${e.title}" aria-pressed="${e.hash === m.hash}" data-hash="${e.hash}">${e.label}</button>`
      )
      .join('') +
    '</div>';
  const cut = long ? 8 : 7;
  $('questions').innerHTML = buttons(rows().slice(0, cut)) + buttons(rows().slice(cut));
  all('[data-hash]').forEach((el) => (el.onclick = () => goto(el.dataset.hash)));
}

const C = () => constants[branch];
const choose = (value) => m.parts.findIndex(([l, r]) => value >= l - 1e-8 && value <= r + 1e-8);
const button = (v, label) => `<button data-stop="${v}" title="x ≈ ${fmt(v)}">${label}</button>`;
function setRange(el, f) {
  el.value = round(f * el.max);
  el.style.setProperty('--pct', 100 * f + '%');
}
function init() {
  grid = true;
  choice = 0;
  load();
}
function load(a = 2) {
  stop();
  m = model(resolve(location.hash), choice, a);
  x = m.start;
  branch = choose(x);
  constants = m.parts.map(() => m.c || 0);
  h = 0.7;
  epsilon = 0.25;
  direction = 1;
  navigation();
  $('solution').hidden = true;
  $('reveal').setAttribute('aria-expanded', 'false');
  $('questions').closest('aside').scrollTop = 0;
  press($('gridBtn'), grid);
  settings();
  setMode(m.integral ? 'area' : m.initial || m.family ? 'family' : 'slope');
}
function settings() {
  let html = '';
  if (m.names) {
    const labels = m.title.includes('三角积分') ? m.source.curves.map((q) => math(q.expr)) : m.names;
    html =
      '<div class="picker">' +
      labels
        .map((label, i) => `<button data-choice="${i}" aria-pressed="${choice === i}">${label}</button>`)
        .join('') +
      '</div>';
  }
  if (m.tune)
    html = `<div class="row"><label for="angle">系数 a</label><input type="range" id="angle" min="-4" max="4" step="1" value="${m.a}" style="--pct:${(m.a + 4) * 12.5}%"/><output id="angleValue">${m.a}</output></div>`;
  if (m.initial)
    html = `<div class="row">${math(m.condition)}<button id="solve">通过目标点</button></div>`;
  $('settings').innerHTML = html;
  all('[data-choice]').forEach(
    (el) =>
      (el.onclick = () => {
        choice = +el.dataset.choice;
        load();
      })
  );
  if ($('angle'))
    $('angle').oninput = (e) => {
      stop();
      const a = +e.target.value;
      m = model(resolve(location.hash), choice, a);
      $('angleValue').textContent = a;
      e.target.style.setProperty('--pct', (a + 4) * 12.5 + '%');
      equations();
      redraw();
    };
  if ($('solve'))
    $('solve').onclick = () => {
      x = m.initial[0];
      constants[branch] = m.initial[2];
      setMode('family');
    };
}
function limits() {
  return m.integral && mode === 'area' ? m.integral.slice(0, 2) : m.parts[branch];
}
function setMarks() {
  if (m.improper && mode === 'area') {
    $('marks').innerHTML = [0.35, 0.1, 0.05, 0.01, 0.001]
      .map((t) => `<button data-epsilon="${t}">${t}</button>`)
      .join('');
    all('[data-epsilon]').forEach(
      (el) =>
        (el.onclick = () => {
          stop();
          epsilon = +el.dataset.epsilon;
          update();
        })
    );
    return;
  }
  const angles = [
    [-p, '−π'],
    [(-3 * p) / 4, '−3π/4'],
    [-p / 2, '−π/2'],
    [-p / 4, '−π/4'],
    [0, '0'],
    [p / 4, 'π/4'],
    [p / 2, 'π/2'],
    [(3 * p) / 4, '3π/4'],
    [p, 'π'],
    [1.5 * p, '3π/2'],
    [2 * p, '2π'],
  ];
  if (m.angle)
    marks = angles.filter(([v]) => choose(v) >= 0 && (abs(v) !== (3 * p) / 4 || m.parts.length > 1));
  else marks = [-2, -1, -0.5, 0, 0.5, 1, 2].filter((v) => choose(v) >= 0).map((t) => [t, fmt(t)]);
  if (m.integral && mode === 'area')
    marks =
      m.label === '5'
        ? [
            [-p / 16, '−π/16'],
            [-p / 32, '−π/32'],
            [0, '0'],
          ]
        : [
            [p / 4, 'π/4'],
            [p / 2, 'π/2'],
            [(3 * p) / 4, '3π/4'],
            [p, 'π'],
          ];
  if (marks.length > 5)
    marks = marks.filter(([t]) => (m.parts.length === 1 ? abs(t) !== p / 4 : abs(t) !== p));
  if (marks.length > 5) marks = marks.filter(([t]) => abs(t) !== p / 2);
  if (marks.length < 2)
    marks = m.parts.flatMap(([l, r]) => [l, (l + r) / 2, r].map((t) => [t, fmt(t, 2)]));
  $('marks').innerHTML = marks.map(([v, label]) => button(v, label)).join('');
  all('[data-stop]').forEach((el) => (el.onclick = () => goToX(+el.dataset.stop)));
}
function setMode(next) {
  stop();
  mode = next;
  if (mode === 'area' && m.integral && !m.improper) x = clamp(x, ...limits());
  $('stepRow').hidden = mode === 'area';
  $('stepRow').querySelector('label').textContent = mode === 'family' ? '常数 C' : '步长 h';
  $('where').previousElementSibling.textContent =
    m.improper && mode === 'area' ? '截断 ε' : mode === 'area' ? '上限 x' : '变量 x';
  $('shrinkBtn').title = mode === 'family' ? '移动原函数' : '让割线靠近切线';
  $('shrinkBtn').setAttribute('aria-label', $('shrinkBtn').title);
  all('[data-mode]').forEach((el) => press(el, el.dataset.mode === mode));
  setMarks();
  equations();
  redraw();
}
function equations() {
  const known = !$('solution').hidden;
  const G = m.primitive;
  const integrand = tex`\int ${m.expr}\,dx`;
  const integral = m.integral ? tex`\int_{${m.integral[2]}}^{${m.integral[3]}}${m.expr}\,dx` : integrand;

  $('function').innerHTML = math(!m.recall || known ? 'f(x)=' + m.expr : "f(x)=F'(x)");
  $('integral').innerHTML = math(
    m.recall ? 'F(x)=' + G + '+C' : known ? 'F(x)=' + G + '+C' : tex`F(x)=\int f(x)\,dx`
  );
  $('caption').textContent = m.recall
    ? '求导公式'
    : m.summary
      ? '换元与链式法则'
      : m.initial
        ? '初值问题'
        : m.integral
          ? '定积分'
          : '不定积分';
  const formula = m.recall ? tex`\frac{d}{dx}\!\left(${G}\right)` : integral;
  const detail = m.form || m.domain || m.condition;
  $('principle').innerHTML = eq(formula) + (detail ? eq(detail) : '');
  let steps = [...(m.steps || [])];
  if (m.summary) steps.unshift(tex`\int f(u(x))\,u'(x)\,dx=F(u(x))+C`);
  if (m.recall) steps.push(tex`F'(x)=${m.expr}`);
  else if (m.improper)
    steps.push(
      tex`F(x)=\tfrac12\tan(2x)`,
      tex`\int_{\pi/4+\varepsilon}^{3\pi/4-\varepsilon}\sec^2(2x)\,dx=\cot(2\varepsilon)`,
      m.answer
    );
  else if (m.integral)
    steps.push(tex`\left[${G}\right]_{${m.integral[2]}}^{${m.integral[3]}}`, tex`=${m.answer}`);
  else if (m.initial)
    steps.push(
      'F(x)=' + G + '+C',
      m.condition + tex`\quad\Rightarrow\quad C=` + m.initial[2],
      'F(x)=' + G + (m.initial[2] > 0 ? '+' : '') + m.initial[2]
    );
  else steps.push(integrand + '=' + G + '+C');
  $('solution').innerHTML = steps.map(eq).join('');
  const notes =
    m.improper && mode !== 'area'
      ? '仅观察两条渐近线之间的分支。切换到有向面积，缩小 ε，检验端点。'
      : m.hint;
  $('hint').textContent =
    mode === 'area' && !m.integral
      ? '灰点为本段选定的起点。移动上限，比较阴影的有向面积与原函数的高度差。'
      : mode === 'family' && m.parts.length > 1
        ? '点击分支后移动常数 C，其他分支保持不动。各个区间上的常数可以不同。'
        : notes;
}
function redraw() {
  if (!m) return;
  const pad = mode === 'family' ? 4 : max(0, ...constants.map(abs));
  drawAxes(m, grid, pad);
  update();
  fit();
}
function goToX(value) {
  stop();
  if (m.improper && mode === 'area') {
    epsilon = clamp(min(abs(value - p / 4), abs(value - (3 * p) / 4)), 0.001, 0.5);
    update();
    return;
  }
  if (m.parts.length > 1) {
    const dist = m.parts.map(([l, r]) => abs(value - clamp(value, l, r)));
    branch = dist.indexOf(min(...dist));
  }
  x = clamp(value, ...limits());
  update();
}
function update() {
  const [l, r] = limits(),
    eps = m.improper && mode === 'area';
  const lower = eps
    ? l + epsilon
    : m.integral && mode === 'area'
      ? l
      : l <= 0 && r >= 0
        ? 0
        : (l + r) / 2;
  const upper = eps ? r - epsilon : x;
  const dx = h === 0 ? 0 : h ** 2 * (r - l) * 0.19 * (x + h ** 2 * (r - l) * 0.19 <= r ? 1 : -1);
  const A = m.F(upper) - m.F(lower),
    d = m.f(x);
  setRange($('where'), eps ? Math.log(epsilon / 0.001) / Math.log(500) : (x - l) / (r - l));
  $('pos').textContent = fmt(eps ? epsilon : x, 4);
  setRange($('step'), mode === 'family' ? (C() + 4) / 8 : h);
  $('stepValue').textContent = fmt(mode === 'family' ? C() : dx, 4);
  $('where').setAttribute('aria-valuetext', $('pos').textContent);
  $('step').setAttribute('aria-valuetext', $('stepValue').textContent);
  all('[data-stop]').forEach((el) => press(el, abs(x - +el.dataset.stop) < 1e-7));
  all('[data-epsilon]').forEach((el) => press(el, abs(epsilon - +el.dataset.epsilon) < 1e-7));
  const val = (n) => fmt(n, 4);
  const item = (label, v, cls = '') =>
    `<div class="entry"><span>${label}</span><strong class="${cls}">${v}</strong></div>`;
  let data;
  if (mode === 'area') {
    $('bounds').textContent = '[' + fmt(lower) + ', ' + fmt(upper) + ']';
    $('total').textContent = 'ΔF ≈ ' + fmt(A);
    $('slope').textContent = (eps ? '截断值' : '净面积') + ' ≈ ' + fmt(A);
    data =
      item('终点 F(b)', val(m.F(upper) + C())) +
      item('起点 F(a)', val(m.F(lower) + C())) +
      item('有向面积', val(A), 'hi');
  } else {
    $('bounds').textContent = 'f(x) ≈ ' + fmt(d);
    $('total').textContent = 'F(x) ≈ ' + fmt(m.F(x) + C());
    $('slope').textContent = 'F′(x) ≈ ' + fmt(d);
    data =
      mode === 'family'
        ? item('常数 C', fmt(C())) +
          item(
            m.initial ? '经过目标点' : '原函数值',
            m.initial ? (abs(C() - m.initial[2]) < 1e-8 ? '是' : '否') : val(m.F(x) + C()),
            'line'
          )
        : item('蓝线高度', val(d), 'line') +
          item(dx ? '割线斜率' : '差商极限', val(dx ? (m.F(x + dx) - m.F(x)) / dx : d));
    data += item('切线斜率', val(d), 'hi');
  }
  $('numbers').innerHTML = data;
  draw({ mode, x, branch, constants, lower, upper, dx });
}
function stop() {
  playing = '';
  icon($('moveBtn'), 'play');
  icon($('shrinkBtn'), 'play');
}
function play(which) {
  const same = playing === which;
  stop();
  if (same) return;
  if (which === 'step' && mode === 'slope' && h < 0.005) h = 1;
  if (which === 'x' && m.improper && mode === 'area' && epsilon <= 0.001) epsilon = 0.5;
  icon($(which === 'x' ? 'moveBtn' : 'shrinkBtn'), 'pause');
  playing = which;
  stamp = performance.now();
  requestAnimationFrame(tick);
}
function tick(t) {
  if (!playing) return;
  if ($('helpBox').open) stamp = t;
  if (t - stamp >= 30) {
    const [l, r] = limits(),
      delta = min(80, t - stamp);
    stamp = t;
    if (playing === 'x') {
      if (m.improper && mode === 'area') {
        epsilon = max(0.001, epsilon * Math.exp(-delta / 1050));
        if (epsilon <= 0.001) stop();
      } else {
        if (x >= r) direction = -1;
        if (x <= l) direction = 1;
        x = clamp(x + (direction * (r - l) * delta) / 6800, l, r);
      }
    } else if (mode === 'slope') {
      h = max(0, h - delta / 4700);
      if (h < 0.003) {
        h = 0;
        stop();
      }
    } else {
      if (C() >= 4) direction = -1;
      if (C() <= -4) direction = 1;
      constants[branch] = clamp(C() + (direction * delta) / 780, -4, 4);
    }
    update();
  }
  if (playing) requestAnimationFrame(tick);
}
$('where').oninput = (e) => {
  stop();
  const t = +e.target.value / 10000;
  const [l, r] = limits();
  if (m.improper && mode === 'area') epsilon = 0.001 * 500 ** t;
  else x = l + (r - l) * t;
  update();
};
$('step').oninput = (e) => {
  stop();
  const t = +e.target.value / 1000;
  if (mode === 'family') constants[branch] = round((t * 8 - 4) * 10) / 10;
  else h = t;
  update();
};
$('moveBtn').onclick = () => play('x');
$('shrinkBtn').onclick = () => play('step');
all('[data-mode]').forEach((el) => (el.onclick = () => setMode(el.dataset.mode)));
for (const el of all('.drawing svg')) {
  const drag = (e) => goToX(chartInput(el, e.clientX) ?? x);
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId);
    drag(e);
  };
  el.onpointermove = (e) => {
    if (el.hasPointerCapture(e.pointerId)) drag(e);
  };
}

$('reveal').onclick = () => {
  const show = $('solution').hidden;
  $('solution').hidden = !show;
  $('reveal').setAttribute('aria-expanded', String(show));
  equations();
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
    goto(list[(list.findIndex((s) => s.hash === m.hash) + delta + list.length) % list.length].hash);
  };
  const action = {
    ' ': () => play('x'),
    m: () => setMode('family'),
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
new ResizeObserver(redraw).observe($('integrand'));
init();
document.fonts.ready.then(fit);
