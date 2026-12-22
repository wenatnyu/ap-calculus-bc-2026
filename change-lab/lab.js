import {
  lessons,
  resolve,
  modes,
  initial,
  model,
  fmt,
  waterParts,
  amounts,
  times,
  rates,
} from './models.js';
import { drawPlots } from './plots.js';
const $ = (id) => document.getElementById(id),
  all = (s) => [...document.querySelectorAll(s)];
const { min, max, abs, round } = Math;
const clamp = (t, a, b) => max(a, min(t, b));
const press = (el, on) => el.setAttribute('aria-pressed', String(on));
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
const math = (expr) => katex.renderToString(expr, { throwOnError: true });
const eq = (expr) => '<div class="eq">' + math('\\displaystyle ' + expr) + '</div>';
let row,
  state,
  m,
  draw,
  grid = true,
  playing = false,
  frame,
  last;
const go = (hash) => {
  history.replaceState(null, '', hash);
  init();
};
$('long').onclick = () => (location.href = '../motion-lab/#long/9.4/1');
$('motion').onclick = () => (location.href = '../motion-lab/#standard/8.2/1');
$('standard').onclick = () => go(lessons[0].hash);
function init() {
  stop();
  row = resolve(location.hash);
  state = initial(row);
  const label = row.label === '导入' ? row.label : '第 ' + row.label + ' 题';
  $('num').href = $('back').href = '../unit-8-notes/8.3.html#q-' + row.group;
  $('num').textContent = '8.3　·　' + label;
  $('title').textContent = row.title;
  document.title = '8.3 · ' + label + ' · ' + row.title + ' | 净变化实验室';
  $('questions').innerHTML = lessons
    .map(
      (item) =>
        `<button data-hash="${item.hash}" title="${item.title}" aria-label="${item.label} ${item.title}" aria-pressed="${item === row}">${item.label}</button>`
    )
    .join('');
  all('[data-hash]').forEach((el) => (el.onclick = () => go(el.dataset.hash)));
  $('modes').innerHTML = modes[row.id]
    .map((name, i) => `<button data-mode="${i}">${name}</button>`)
    .join('');
  all('[data-mode]').forEach(
    (el) =>
      (el.onclick = () => {
        stop();
        state.mode = +el.dataset.mode;
        setup();
      })
  );
  $('caption').textContent = row.caption;
  $('hint').textContent = row.hint;
  $('solution').hidden = true;
  $('reveal').setAttribute('aria-expanded', 'false');
  $('solution').innerHTML = row.answer
    .map((expr) => (/[\u4e00-\u9fff]/.test(expr) ? '<p>' + expr + '</p>' : eq(expr)))
    .join('');
  $('questions').closest('aside').scrollTop = 0;
  settings();
  setup();
}
function settings() {
  const id = row.id;
  $('settings').innerHTML = '';
  if (id === 'rate' || id === 'shop') {
    const isQ = id === 'rate';
    $('settings').innerHTML =
      `<small>${isQ ? '导入示例 · 单位为每小时的变化量' : '示例客流 · 活动持续 5 小时，无人离店。'}</small>
   <div class="row"><label for="offset">${isQ ? '初始量' : '平均客流（人/h）'}</label>
   <input id="offset" type="range" min="0" max="${isQ ? 20 : 60}" value="${state.k}" step="1"><output for="offset" id="offsetOut"></output></div>`;
    $('offset').oninput = (e) => {
      state.k = +e.target.value;
      setup();
    };
  }
  if (id === 'pump' || id === 'stock') {
    const isR = id === 'pump';
    const line = (list, name) =>
      '<span>' +
      name +
      '</span>' +
      list
        .map(
          (a, i) =>
            `<button data-sample="${times[i]}" class="${list === times ? 'time' : 'reading'}" title="跳到第 ${times[i]} 小时">${a}</button>`
        )
        .join('');
    $('settings').innerHTML =
      `<div id="observations">${line(times, 't')}${line(isR ? rates : amounts, isR ? 'R(t)' : 'W(t)')}</div>
  <small>${isR ? '流率表 · 时间 h，流率 L/h' : '水量表 · 时间 h，水量 L'}</small>`;
  }
}
function setup() {
  m = model(row, state);
  all('[data-mode]').forEach((el) => press(el, +el.dataset.mode === state.mode));
  if ($('offset')) {
    const el = $('offset');
    el.style.setProperty('--pct', (100 * state.k) / +el.max + '%');
    $('offsetOut').textContent = state.k;
  }
  function expression(s) {
    return (s.startsWith('示例') ? '示例　' : '') + math(s.replace(/^示例　/, ''));
  }
  $('function').innerHTML = expression(m.title1);
  $('integral').innerHTML = (row.id === 'pump' ? '估计　' : '') + math(m.title2);
  $('principle').innerHTML = eq(m.principle);
  $('marks').innerHTML = m.ticks
    .map((t) => `<button title="第 ${t} 小时" data-sample="${t}">${t}</button>`)
    .join('');
  all('[data-sample]').forEach((el) => (el.onclick = () => move(+el.dataset.sample)));
  $('where').max = row.id === 'stock' ? times.length - 1 : m.maxT * 100;
  redraw();
}
function redraw() {
  if (!m) return;
  draw = drawPlots(row, m, state.mode, grid);
  update();
  fit();
}
const pair = (name, value, cls = '') =>
  `<div class="entry"><span>${name}</span><strong class="${cls}">${value}</strong></div>`;
function numbers() {
  const { id } = row,
    { t, mode } = state;
  const d = m.delta(t),
    q = m.initial + d;
  const total = m.withBase ? q : d;
  let tab,
    status,
    top,
    bottom = fmt(total) + ' ' + m.unit;
  switch (id) {
    case 'rate':
      top = fmt(m.rate(t)) + ' / h';
      status = '净变化 ' + fmt(d);
      tab =
        pair('初始量', fmt(m.initial)) + pair('净变化', fmt(d), 'gain') + pair('终值', fmt(q), 'net');
      break;
    case 'shore':
      top = fmt(m.rate(t)) + ' ft/h';
      status = '缩短 ' + fmt(-d) + ' ft';
      tab =
        pair('初始距离', '200 ft') +
        pair('距离变化', fmt(d) + ' ft', 'loss') +
        pair('当前距离', bottom, 'net');
      break;
    case 'shop':
      top = fmt(m.rate(t)) + ' 人/h';
      status = q < 200 ? '还差 ' + fmt(200 - q) + ' 人' : '已达目标';
      tab =
        pair('初始人数', '70 人') +
        pair('示例新增', fmt(d) + ' 人', 'gain') +
        pair('示例总人数', bottom, 'net');
      break;
    case 'pump': {
      const parts = waterParts(t, mode),
        i = max(
          0,
          parts.findIndex((p) => t <= p.end)
        ),
        p = parts[i];
      const average = (p.start + p.at) / 2;
      top = times.includes(t) ? fmt(rates[times.indexOf(t)]) + ' L/h' : '表中未给出';
      const contribution = fmt(average) + ' × ' + fmt(p.width) + ' L';
      status = '流入约 ' + fmt(d, 0) + ' L';
      tab =
        pair('第 ' + (i + 1) + ' 段', contribution) +
        pair('估计流入', fmt(d, 1) + ' L', 'gain') +
        pair('估计总量', fmt(q, 1) + ' L', 'net');
      break;
    }
    case 'stock': {
      const i = times.indexOf(t);
      top = fmt(q) + ' L';
      if (!mode) bottom = i ? fmt(amounts[i] - amounts[i - 1]) + ' L' : '—';
      status = '净增 ' + fmt(d) + ' L';
      tab =
        pair('初始水量', '5,000 L') +
        pair('当前水量', fmt(q) + ' L', 'line') +
        pair('净变化', fmt(d) + ' L', 'gain');
      break;
    }
  }
  $('bounds').textContent = top;
  $('total').textContent = bottom;
  $('numbers').innerHTML = tab;
  $('status').textContent = status;
}
function update() {
  const { t } = state;
  $('pos').textContent = fmt(t, 2) + ' h';
  const slider = $('where');
  slider.value = row.id === 'stock' ? times.indexOf(t) : round(t * 100);
  slider.style.setProperty('--pct', (100 * slider.value) / slider.max + '%');
  slider.setAttribute('aria-valuetext', $('pos').textContent);
  for (const el of all('[data-sample]')) press(el, abs(+el.dataset.sample - t) < 1e-7);
  draw(t);
  numbers();
}
function move(v) {
  stop();
  state.t = v;
  update();
}
$('where').oninput = (e) => move(row.id === 'stock' ? times[+e.target.value] : +e.target.value / 100);
for (const el of all('.drawing svg')) {
  const drag = (e) => {
    const x = e.clientX - el.getBoundingClientRect().left;
    const t = clamp((x - el.dataset.left) / (el.dataset.right - el.dataset.left), 0, 1) * m.maxT;
    const snap = m.ticks.reduce((a, b) => (abs(a - t) <= abs(b - t) ? a : b));
    move(row.id === 'stock' || abs(snap - t) < 0.012 * m.maxT ? snap : round(t * 100) / 100);
  };
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId);
    drag(e);
  };
  el.onpointermove = (e) => {
    if (el.hasPointerCapture(e.pointerId)) drag(e);
  };
}
function stop() {
  playing = false;
  cancelAnimationFrame(frame);
  icon($('moveBtn'), 'play');
}
function play() {
  if (playing) return stop();
  playing = true;
  if (state.t === m.maxT) state.t = 0;
  last = performance.now();
  icon($('moveBtn'), 'pause');
  update();
  frame = requestAnimationFrame(tick);
}
function tick(now) {
  if (!playing) return;
  const discrete = row.id === 'stock';
  if ($('helpBox').open) last = now;
  if (now - last >= (discrete ? 1200 : 30)) {
    const elapsed = min(now - last, 100);
    last = now;
    state.t = discrete
      ? times[times.indexOf(state.t) + 1]
      : min(m.maxT, state.t + (elapsed * m.maxT) / 8200);
    update();
    if (state.t === m.maxT) return stop();
  }
  frame = requestAnimationFrame(tick);
}
$('moveBtn').onclick = play;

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
    const list = lessons;
    go(list[(list.findIndex((s) => s.hash === row.hash) + delta + list.length) % list.length].hash);
  };
  const action = {
    ' ': play,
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
