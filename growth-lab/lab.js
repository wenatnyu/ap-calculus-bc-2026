import { resolve, chapters, model } from './models.js';
import { draw, fmt, clamp, position } from './plots.js';
const $ = (id) => document.getElementById(id);
const all = (selector) => [...document.querySelectorAll(selector)];
const math = (s) => katex.renderToString(s, { throwOnError: true });
const T = String.raw,
  eq = (s) => '<div class="eq">' + math(T`\displaystyle ${s}`) + '</div>';
const press = (el, active) => el.setAttribute('aria-pressed', String(active));
const { min, round, abs, exp } = Math;
function icon(el, id) {
  if (el.dataset.icon === id && el.firstElementChild) return;
  el.setAttribute('aria-label', el.title);
  el.dataset.icon = id;
  el.innerHTML = `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
}
for (const e of all('[data-icon]')) icon(e, e.dataset.icon);
function fit() {
  for (const el of all('.eq,.legend .name')) {
    el.style.fontSize = '';
    if (el.clientWidth && el.scrollWidth > el.clientWidth + 1)
      el.style.fontSize = (97 * el.clientWidth) / el.scrollWidth + '%';
  }
}
let q,
  m,
  t,
  quantity,
  grid = true,
  playing = false,
  frame = 0,
  stamp = 0;
const rows = () => chapters[q.topic];
function go(hash) {
  history.replaceState(null, '', hash);
  init();
}
function navigation() {
  $('title').textContent = q.title;
  document.title = q.topic + ' · ' + q.title + ' | 增长实验室';
  $('num').textContent = q.topic + '　·　' + q.label;
  $('num').href = $('back').href = '../unit-7-notes/' + q.topic + '.html#q-' + q.group;
  for (const [id, topic] of [
    ['exponential', '7.8'],
    ['logistic', '7.9'],
  ]) {
    press($(id), topic === q.topic);
    $(id).onclick = () => {
      if (topic !== q.topic) go(chapters[topic][0].hash);
    };
  }
  const group = (list) =>
    '<div class="subrow">' +
    list
      .map(
        (row) =>
          `<button data-hash="${row.hash}" title="${row.title}" aria-label="${row.label} ${row.title}" aria-pressed="${row.hash === q.hash}">${row.label}</button>`,
      )
      .join('') +
    '</div>';
  $('questions').innerHTML = group(rows().slice(0, 5)) + group(rows().slice(5));
  for (const btn of all('[data-hash]')) btn.onclick = () => go(btn.dataset.hash);
  $('solution').innerHTML = q.solution.map(eq).join('');
  $('solution').hidden = true;
  $('reveal').setAttribute('aria-expanded', 'false');
  $('questions').closest('aside').scrollTop = 0;
  $('limitRow').hidden = !q.L;
  $('initialName').innerHTML = '初值 <i>' + (q.L ? q.name + '<sub>0</sub>' : 'C') + '</i>';
  $('parameter').textContent = q.variable === 'x' ? '位置 x' : '时间 t';
  for (const btn of all('[data-mode]')) {
    if (btn.dataset.mode === 'time') btn.textContent = q.variable === 'x' ? '按位置' : '按时间';
  }
}
function init() {
  stop();
  q = resolve(location.hash);
  m = model(q);
  t = q.start;
  quantity = Boolean(q.quantity);
  navigation();
  const configure = (id, min, max, step) => {
    const input = $(id);
    input.min = min;
    input.max = max;
    input.step = step;
  };
  if (q.L) {
    configure('initial', 0, q.L * 2, q.L / 400);
    configure('limit', q.L / 2, q.L * 1.5, q.L / 100);
    configure('constant', q.k / 4, q.k * 1.75, q.k / 100);
  } else {
    const high = q.id === '6' ? 3 : 5 / q.end;
    configure('initial', q.id === '3' ? -q.C * 2 : 0, q.C * 2, q.C / 100);
    configure('constant', -high, high, high / 200);
  }
  setup();
}
function set(C = m.C, k = m.k, L = m.L) {
  stop();
  m = model(q, C, k, L);
  t = min(m.end, t);
  setup();
}
function range(el, v) {
  el.value = v;
  el.style.setProperty('--pct', (100 * (v - el.min)) / (el.max - el.min) + '%');
}
function sync(id, value, n = 4) {
  const el = $(id);
  range(el, value);
  $(id + 'Out').textContent = fmt(value, n);
  el.setAttribute('aria-valuetext', fmt(value, n));
}
const approx = (value) => (+value.toFixed(4) === value ? '=' : '\\approx ');
const val = (value) => String(+value.toFixed(4));
const row = (name, v) => `<div class="entry"><span>${name}</span><strong>${v}</strong></div>`;
function setup() {
  const { C, k, L, b, peak } = m;
  const original =
    (C === q.C && k === q.k && L === q.L) || (q.id === '6' && !L && C === 7 && k === -3);
  const example = q.sample;
  sync('initial', C);
  sync('constant', k, 5);
  if (L) sync('limit', L);
  for (const btn of all('[data-mode]')) press(btn, quantity === (btn.dataset.mode === 'quantity'));
  const x = q.variable,
    y = q.name;
  const showing = !original ? '探索　' : example ? '示例　' : '';
  const logTerm = b === 0 ? '' : (b < 0 ? '-' : '+') + val(abs(b)) + T`e^{-${val(k)}${x}}`;
  const formula =
    C === 0
      ? '0'
      : L
        ? b === 0
          ? val(L)
          : T`\dfrac{${val(L)}}{1${logTerm}}`
        : val(C) + (k === 0 ? '' : T`e^{${val(k)}${x}}`);
  const exact =
    (k === 0 || approx(k) === '=') &&
    approx(C) === '=' &&
    (!L || !C || (approx(b) === '=' && approx(L) === '='));
  $('expression').innerHTML =
    showing +
    (original && q.expression
      ? math(T`${y}(${x})=${q.expression}`)
      : math(T`${y}(${x})${exact || C === 0 ? '=' : '\\approx '}${formula}`));
  const derivative = L ? T`${val(k)}${y}\left(1-\tfrac{${y}}{${val(L)}}\right)` : val(k) + y;
  $('primitive').innerHTML =
    k === q.k && L === q.L && q.derivative
      ? math(T`${y}'=${q.derivative}`)
      : math(T`${y}'${approx(k)}${derivative}`);
  $('caption').textContent = L ? '逻辑斯蒂模型' : '指数模型';
  $('principle').innerHTML = L
    ? eq(T`${y}'=k${y}\left(1-\frac{${y}}L\right)`)
    : eq(T`${y}(${x})=Ce^{k${x}}=C(e^k)^{${x}}`);
  const tag = (color, s) => `<span style="--tone:${color}">${s}</span>`;
  $('legend').innerHTML =
    tag('var(--orange)', '切线') +
    (L
      ? tag('var(--teal)', '容量与半容量')
      : q.id === '5'
        ? tag('var(--teal)', '实测点')
        : m.doubling !== null && m.doubling <= m.end
          ? tag('var(--teal)', k > 0 ? '倍增' : '减半')
          : '') +
    (quantity
      ? tag('var(--violet)', '变化率与数量')
      : tag(m.dy(0) < 0 ? '#e97467' : '#38a893', '净变化量'));
  let hint = q.hint;
  if (!original) hint = '图中参数已改变。按 0 恢复讲义设置，比较两条曲线的变化。';
  if (L) {
    if (C === 0 || C === L)
      hint = '初值正好是平衡值。数量保持不变，切线水平，沿这条解曲线的变化率始终为零。';
    else if (C > L) hint = '初值超过了容量。变化率为负，数量从上方趋近容量，这条曲线不会经过拐点。';
    else if (C > L / 2)
      hint = '从此刻往后，数量继续上升，增长率却一直减小。拐点已经在初始时刻之前。';
  } else if (C === 0 || !k)
    hint =
      C === 0 ? '初值为零时，零函数是方程的平衡解。' : '比例常数为零时，所有常函数都是平衡解。';
  else if (!original)
    hint =
      k > 0
        ? '每经过相同时间，数量的绝对值都乘以同一个大于 1 的因子。'
        : '指数中系数为负，数量的绝对值按固定比例衰减。';
  $('hint').textContent = hint;
  const marks = $('marks');
  marks.replaceChildren();
  function action(title, fn, active = false, disabled = false) {
    const btn = document.createElement('button');
    btn.textContent = title;
    btn.onclick = fn;
    btn.disabled = disabled;
    if (active) press(btn, true);
    marks.append(btn);
  }
  if (L) {
    action('起点', () => seek(0));
    action('拐点', () => seek(peak), false, peak === null);
    action('零解', () => set(0), C === 0);
    action(q.name + '₀ = L', () => set(L), C === L);
    action('超容量', () => set(L * 1.2), C > L);
  } else if (q.id === '5') {
    for (const n of [0, 3, 5]) action(n + ' 个月', () => seek(n));
  } else if (q.id === '6') {
    action('增长', () => set(5, 2), C === 5 && k === 2);
    action('衰减', () => set(7, -3), C === 7 && k === -3);
  } else {
    action('起点', () => seek(0));
    if (q.id === '3') action('零解', () => set(0), C === 0);
    action('增长', () => set(C, abs(k) || abs(q.k)), k > 0);
    action('衰减', () => set(C, -abs(k) || -abs(q.k)), k < 0);
    action(
      k < 0 ? '半衰期' : '倍增',
      () => seek(m.doubling),
      false,
      m.doubling === null || m.doubling > m.end,
    );
  }
  redraw();
  fit();
}
function redraw() {
  const state = { q, model: m, t, grid, quantity };
  const { C, k, L, b, y, dy, end, peak, doubling } = m;
  draw($('plot'), state);
  draw($('accumulation'), state, true);
  const n = y(t),
    r = dy(t);
  range($('where'), round((10000 * t) / end));
  $('pos').textContent = fmt(t, 4) + q.units[0];
  $('where').setAttribute('aria-valuetext', $('pos').textContent);
  $('bounds').textContent = q.name + ' ≈ ' + fmt(n) + ' ' + q.units[1];
  $('total').textContent = q.name + '′ ≈ ' + fmt(r) + ' ' + q.units[2];
  $('slope').textContent = 'Δ' + q.name + ' ≈ ' + fmt(n - C);
  $('slope').title = '从起点到当前时刻的净变化量';
  let entries;
  if (L) {
    entries =
      row('初值参数 b', b === null ? '未定义' : fmt(b, 4)) +
      row('拐点时刻（非负）', peak === null ? '无' : fmt(peak, 4) + ' ' + q.units[0]);
    if (C > 0 && C <= L / 2) entries += row('最大增长率', fmt((k * L) / 4) + ' ' + q.units[2]);
    else entries += row('长期极限', fmt(C === 0 ? 0 : L) + ' ' + q.units[1]);
  } else {
    entries =
      row('单位变化因子', fmt(exp(k), 5)) +
      row(
        k < 0 ? '半衰期' : '倍增时间',
        doubling === null ? '无' : fmt(doubling, 4) + ' ' + q.units[0],
      );
    entries += row('当前数量', fmt(n, 4) + ' ' + q.units[1]);
  }
  if ($('numbers').innerHTML !== entries) $('numbers').innerHTML = entries;
}
function stop() {
  playing = false;
  cancelAnimationFrame(frame);
  icon($('moveBtn'), 'play');
}
function seek(value) {
  stop();
  t = clamp(value, 0, m.end);
  redraw();
}
function tick(now) {
  if (!playing) return;
  if ($('helpBox').open) stamp = now;
  if (now - stamp > 30) {
    t = min(m.end, t + (m.end * min(now - stamp, 100)) / 10000);
    stamp = now;
    redraw();
    if (t >= m.end) {
      stop();
      return;
    }
  }
  frame = requestAnimationFrame(tick);
}
function play() {
  if (playing) return stop();
  if (t >= m.end) t = 0;
  playing = true;
  stamp = performance.now();
  icon($('moveBtn'), 'pause');
  frame = requestAnimationFrame(tick);
}
$('where').oninput = (e) => seek((m.end * e.target.value) / 10000);
const clean = (v) => (abs(v) < 1e-12 ? 0 : +Number(v).toPrecision(10));
$('initial').oninput = (e) => set(clean(e.target.value));
$('constant').oninput = (e) => set(m.C, clean(e.target.value));
$('limit').oninput = (e) => set(m.C, m.k, clean(e.target.value));
$('moveBtn').onclick = play;
for (const btn of all('[data-mode]'))
  btn.onclick = () => {
    quantity = btn.dataset.mode === 'quantity';
    setup();
  };
for (const el of all('.drawing svg')) {
  const move = (e) => seek(position(el, e.clientX));
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId);
    move(e);
  };
  el.onpointermove = (e) => {
    if (el.hasPointerCapture(e.pointerId)) move(e);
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
      document.fullscreenElement || document.webkitFullscreenElement ? 'shrink' : 'expand',
    ),
  );
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey || $('helpBox').open) return;
  const k = e.key.toLowerCase();
  if (k.startsWith('arrow') && e.target.tagName === 'INPUT') return;
  const move = (delta) => {
    const list = rows();
    go(list[(list.findIndex((s) => s.hash === q.hash) + delta + list.length) % list.length].hash);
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
