import { model, lessons, equivalent, increment, variants } from './models.js';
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
  x,
  mode,
  options,
  grid = true,
  playing = '',
  direction = 1,
  stamp,
  step;
const active = (v) => abs(x - v) < 1e-7;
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
    '../' + (long ? 'long-unit-9-notes/' : 'unit-6-notes/') + m.topic + '.html#q-' + m.group;
  $('title').textContent = m.title;
  document.title = m.topic + ' · ' + label + ' · ' + m.title + ' | FTC 实验室';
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
  const cut = long ? 6 : 4;
  $('questions').innerHTML = buttons(rows().slice(0, cut)) + buttons(rows().slice(cut));
  all('[data-hash]').forEach((el) => (el.onclick = () => goto(el.dataset.hash)));
  const key = (t, i) =>
    m.id === 'cube' && i === 3
      ? tex`\sqrt[3]{\pi/2}`
      : m.id === 'cube' && i === 4
        ? tex`\sqrt[3]{\pi}`
        : m.id === 'double' && i === 2
          ? '5/19'
          : m.id === 'double' && i === 3
            ? '1/3'
            : m.id === 'poly' && i === 1
              ? '-4/3'
              : String(t);
  $('marks').innerHTML = m.marks
    .map((v, i) => `<button title="x ≈ ${fmt(v, 5)}" data-stop="${v}">${math(key(v, i))}</button>`)
    .join('');
  all('[data-stop]').forEach((el) => (el.onclick = () => goToX(+el.dataset.stop)));
}
function controls() {
  let s = '';
  if (m.id === 'table') {
    const choices = m.table.map((t) => `<button data-jump="${t}" title="x = ${t}">${t}</button>`);
    const cells = m.table.map(
      (t) =>
        `<button class="answerCell" data-value="${t}" title="核对 F(${t})" aria-expanded="false">?</button>`
    );
    s = `<div id="cells" style="grid-template-columns:auto repeat(${m.table.length},1fr)"><span>x</span>${choices.join('')}<span>F(x)</span>${cells.join('')}</div>`;
  }
  if (m.variant) {
    s =
      '<small>定理演示 · 选取 ' +
      math(tex`f(t)=\sin t`) +
      '</small><div class="row" id="variants">积分限' +
      variants
        .map(
          ([id, lit]) =>
            `<button data-v="${id}" aria-pressed="${id === m.variant}">${math(lit)}</button>`
        )
        .join('') +
      '</div>';
  }
  if (m.id === 'general') {
    s =
      '<small>演示函数　' +
      math('h(t)') +
      '</small><div class="row">' +
      [
        ['sine', tex`\sin t`],
        ['line', 't-2'],
        ['flat', '1'],
      ]
        .map(
          ([k, name]) =>
            `<button data-sample="${k}" aria-pressed="${(options.sample || 'sine') === k}">${math(name)}</button>`
        )
        .join('') +
      '</div>';
  }
  if (m.adjustable || m.id === 'constant') {
    const isC = m.id === 'constant';
    const v = isC ? m.C : m.a;
    s += `<div class="row"><label for="offset">${isC ? '常数 C' : '固定下限 a'}</label><input id="offset" type="range" min="${m.graph && !isC ? 0 : -2}" max="${m.graph && !isC ? 5 : 2}" value="${v}" step="0.05"/><output id="offsetOut" for="offset">${v}</output></div>`;
  }
  $('settings').innerHTML = s;
  for (const el of all('[data-jump]')) el.onclick = () => goToX(+el.dataset.jump);
  for (const el of all('[data-value]'))
    el.onclick = () => {
      const i = +el.dataset.value,
        show = el.getAttribute('aria-expanded') !== 'true';
      el.setAttribute('aria-expanded', String(show));
      el.innerHTML = show ? math(m.answers[i]) : '?';
      goToX(i);
    };
  for (const el of all('[data-v]'))
    el.onclick = () => {
      options.variant = el.dataset.v;
      rebuild();
      $('settings').querySelector('[aria-pressed=true]').focus({ preventScroll: true });
    };
  for (const el of all('[data-sample]'))
    el.onclick = () => {
      options.sample = el.dataset.sample;
      rebuild();
    };
  const setTrack = (el) =>
    el.style.setProperty('--pct', (100 * (el.value - el.min)) / (el.max - el.min) + '%');
  if ($('offset')) setTrack($('offset'));
  if ($('offset'))
    $('offset').oninput = (e) => {
      setTrack(e.target);
      const v = +e.target.value;
      options[m.id === 'constant' ? 'C' : 'a'] = v;
      $('offsetOut').textContent = fmt(v);
      rebuild(false);
    };
}
function rebuild(refresh = true) {
  stop();
  m = model(m.hash, options);
  if (refresh) controls();
  showExpressions();
  setMode(mode);
}
function showExpressions() {
  const f = m.graph
    ? 'f(t)'
    : m.id === 'general'
      ? 'h(t)=' + m.sample
      : 'f(t)=' + m.expr.replace(/^\((.*)\)$/, '$1');
  $('function').innerHTML = (m.sample || m.illustration ? '示例　' : '') + math(f);
  $('integral').innerHTML = math(m.integral, true);
}
function setMode(next) {
  stop();
  mode = next;
  $('stepRow').hidden = mode !== 'limit';
  all('[data-mode]').forEach((el) => press(el, el.dataset.mode === mode));
  explain(m, mode);
  redraw();
}
function init() {
  stop();
  options = {};
  m = model(location.hash, options);
  x = m.start;
  direction = 1;
  step = 0.85;
  $('solution').hidden = true;
  $('reveal').setAttribute('aria-expanded', 'false');
  $('questions').closest('aside').scrollTop = 0;
  navigation();
  controls();
  showExpressions();
  setMode(m.mode);
}
function redraw() {
  if (!m) return;
  drawAxes(m, grid);
  update();
  fit();
}
function range(el, t) {
  el.style.setProperty('--pct', 100 * t + '%');
  el.value = round(t * el.max);
}
function goToX(v) {
  stop();
  x = clamp(v, ...m.range);
  update();
}
function update() {
  const [a, b] = m.range;
  const inc = increment(m, x, step === 0 ? 0 : max(0.0001, step ** 3 * (b - a) * 0.18));
  range($('where'), (x - a) / (b - a));
  range($('step'), step);
  $('pos').textContent = fmt(x, 4);
  $('stepValue').textContent = fmt(inc.h, 5);
  for (const el of all('[data-stop]')) press(el, active(+el.dataset.stop));
  for (const el of all('[data-jump]')) press(el, active(+el.dataset.jump));
  $('where').setAttribute('aria-valuetext', fmt(x, 4));
  $('step').setAttribute('aria-valuetext', fmt(inc.h, 6));
  live(m, x, mode, inc);
  draw(m, x, mode, inc);
}
function stop() {
  playing = '';
  icon($('moveBtn'), 'play');
  icon($('shrinkBtn'), 'play');
}
function play(kind) {
  const same = playing === kind;
  stop();
  if (same) return;
  if (kind === 'h') {
    if (mode !== 'limit') setMode('limit');
    if (step <= 0.005) step = 1;
    icon($('shrinkBtn'), 'pause');
  } else {
    if (active(m.range[1])) direction = -1;
    if (active(m.range[0])) direction = 1;
    icon($('moveBtn'), 'pause');
  }
  playing = kind;
  stamp = performance.now();
  requestAnimationFrame(tick);
}
function tick(t) {
  if (!playing) return;
  if ($('helpBox').open) stamp = t;
  if (t - stamp >= 30) {
    const elapsed = min(90, t - stamp);
    stamp = t;
    const [a, b] = m.range;
    if (playing === 'x') {
      x = clamp(x + (direction * (b - a) * elapsed) / 9200, a, b);
      if (x <= a || x >= b) direction *= -1;
    } else {
      step = max(0, step - elapsed / 5100);
      if (step <= 0.006) {
        step = 0;
        stop();
      }
    }
    update();
  }
  if (playing) requestAnimationFrame(tick);
}
$('where').oninput = (e) => goToX(m.range[0] + ((m.range[1] - m.range[0]) * +e.target.value) / 10000);
$('step').oninput = (e) => {
  stop();
  step = +e.target.value / 1000;
  update();
};
$('moveBtn').onclick = () => play('x');
$('shrinkBtn').onclick = () => play('h');
for (const el of all('[data-mode]')) el.onclick = () => setMode(el.dataset.mode);
for (const el of all('.drawing svg')) {
  let inv;
  function drag(e) {
    const v = chartInput(el, e.clientX);
    if (v === undefined) return;
    const value = inv(v);
    const pin = m.marks.find((t) => abs(t - value) < (m.range[1] - m.range[0]) * 0.008);
    goToX(pin ?? value);
  }
  el.onpointerdown = (e) => {
    const t = chartInput(el, e.clientX);
    const closer = m.invertLow && abs(t - m.lo(x)) < abs(t - m.hi(x));
    inv = el.id === 'integrand' ? (closer ? m.invertLow : m.inverse) : (v) => v;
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
    ' ': () => play('x'),
    m: () => play('h'),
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
