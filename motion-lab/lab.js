import { resolve, lessons, equivalent, view } from './models.js';
import { fmt, drawAxes, draw, chartInput } from './plots.js';
import { math, explain, live } from './lesson.js';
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
  t,
  mode,
  presentation,
  x0,
  spread,
  grid = true,
  playing = false,
  stamp,
  frame;
const active = (v) => abs(t - v) < 1e-7;
const rows = () => lessons[m.edition];
const goto = (hash) => {
  history.replaceState(null, '', hash);
  init();
};
function other() {
  const dest = equivalent(m);
  goto(dest.hash);
}
function navigation() {
  const long = m.edition === 'long';
  const label = /^\d$/.test(m.label) ? '第 ' + m.label + ' 题' : m.label;
  $('num').textContent = m.topic + '　·　' + label;
  $('num').href = $('back').href =
    '../' + (long ? 'long-unit-9-notes/' : 'unit-8-notes/') + m.topic + '.html#q-' + m.group;
  $('title').textContent = m.title;
  document.title = m.topic + ' · ' + label + ' · ' + m.title + ' | 运动实验室';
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
  const cut = long ? 6 : 5;
  $('questions').innerHTML = buttons(rows().slice(0, cut)) + buttons(rows().slice(cut));
  all('[data-hash]').forEach((el) => (el.onclick = () => goto(el.dataset.hash)));

  $('marks').innerHTML = m.marks
    .map((v, i) => {
      const turn = m.roots.includes(v) || (m.id === 'accel' && i === 1);
      const key = m.keys?.[i] ?? (m.id === 'accel' && i === 1 ? '1/3' : fmt(v));
      return `<button data-stop="${v}" class="${turn ? 'turn' : ''}" title="${turn ? (m.id === 'accel' ? '加速度为零 · ' : '转向 · ') : ''}t ≈ ${fmt(v, 5)}">${math(key)}</button>`;
    })
    .join('');
  all('[data-stop]').forEach((el) => (el.onclick = () => jump(+el.dataset.stop)));
}
function setup() {
  const modes = m.scalar
    ? { net: '净变化', position: '函数值' }
    : m.id === 'accel'
      ? { acc: '加速度', position: '位置', travel: '路程' }
      : m.car
        ? { net: '位移', travel: '路程' }
        : { net: '位移', travel: '路程', position: '位置' };
  $('modes').innerHTML = Object.entries(modes)
    .map(([key, title]) => `<button data-mode="${key}">${title}</button>`)
    .join('');
  for (const btn of all('[data-mode]')) btn.onclick = () => setMode(btn.dataset.mode);
  $('track').hidden = m.scalar;
  if (['initial', 'later'].includes(m.id)) {
    spread = (max(...m.stops) - min(...m.stops)) * 0.5;
    $('settings').innerHTML =
      `<div class="row"><label for="offset">${math('x(' + m.a + ')')}</label><input id="offset" type="range" min="-100" max="100" value="0" step="1"><output id="offsetOut" for="offset"></output></div><small>讲义给定 ${math('x(' + m.a + ')=' + m.x0)}，点重置还原</small>`;
    $('offset').oninput = (e) => {
      x0 = +(m.x0 + (spread * e.target.value) / 100).toFixed(3);
      setMode('position');
    };
  } else
    $('settings').innerHTML = m.sample
      ? '<small>以例 3 的速度函数演示</small>'
      : m.id === 'linear'
        ? '<small>以出发点为原点</small>'
        : '';
}
function setMode(next) {
  stop();
  mode = next;
  presentation = view(m, mode, x0);
  if ($('offset')) {
    $('offsetOut').textContent = fmt(x0);
    $('offset').style.setProperty('--pct', 50 + Number($('offset').value) / 2 + '%');
  }
  for (const btn of all('[data-mode]')) press(btn, btn.dataset.mode === mode);
  $('function').innerHTML = math(presentation.input);
  $('integral').innerHTML = math(presentation.output, true);
  explain(m, mode, presentation);
  redraw();
}
function init() {
  stop();
  m = resolve(location.hash);
  t = m.time;
  x0 = m.x0;
  $('solution').hidden = true;
  $('reveal').setAttribute('aria-expanded', 'false');
  $('questions').closest('aside').scrollTop = 0;
  navigation();
  setup();
  setMode(m.mode);
}
function redraw() {
  if (!m) return;
  drawAxes(m, presentation, mode, grid);
  update();
  fit();
}
function jump(value) {
  stop();
  t = clamp(value, m.a, m.b);
  update();
}
function update() {
  const r = (t - m.a) / (m.b - m.a);
  $('where').value = round(10000 * r);
  $('where').style.setProperty('--pct', 100 * r + '%');
  const key = m.marks.findIndex(active);
  $('pos').innerHTML = m.keys && key >= 0 ? math(m.keys[key]) : fmt(t) + ' ' + m.duration;
  $('where').setAttribute('aria-valuetext', fmt(t) + ' ' + m.duration);
  for (const btn of all('[data-stop]')) press(btn, active(+btn.dataset.stop));
  live(m, presentation, t, mode);
  draw(m, presentation, t, mode);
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
  if (active(m.b)) t = m.a;
  playing = true;
  stamp = performance.now();
  icon($('moveBtn'), 'pause');
  frame = requestAnimationFrame(tick);
}
function tick(now) {
  if (!playing) return;
  if ($('helpBox').open) stamp = now;
  if (now - stamp >= 28) {
    const dt = min(80, now - stamp);
    stamp = now;
    t = min(m.b, t + ((m.b - m.a) * dt) / (m.car ? 15000 : 9500));
    update();
    if (t === m.b) stop();
  }
  if (playing) frame = requestAnimationFrame(tick);
}
$('where').oninput = (e) => jump(m.a + ((m.b - m.a) * +e.target.value) / 10000);
$('moveBtn').onclick = play;
$('change').onclick = () => (location.href = '../change-lab/#standard/8.3/1');
for (const el of all('.drawing svg')) {
  function drag(e) {
    const value = chartInput(el, e.clientX);
    if (value === undefined) return;
    const pin = m.marks.find((v) => abs(value - v) < (m.b - m.a) * 0.009);
    jump(pin ?? value);
  }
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
