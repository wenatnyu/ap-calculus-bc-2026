import { chapters, resolve, build, sum, classify, coefficient } from './models.js';
import { draw, pointer, fmt } from './plots.js';
const $ = (id) => document.getElementById(id),
  all = (s) => [...document.querySelectorAll(s)];
const math = (s) => katex.renderToString(s, { throwOnError: true });
const eq = (s) => '<div class="eq">' + math('\\displaystyle ' + s) + '</div>';
const press = (btn, on) => btn.setAttribute('aria-pressed', String(on));
const row = (name, value, tone = '') =>
  '<div class="entry"><span>' +
  name +
  '</span><strong class="' +
  tone +
  '">' +
  value +
  '</strong></div>';
const button = (id, title, tooltip = title) =>
  '<button id="' + id + '" title="' + tooltip + '">' + title + '</button>';

const legend = (...entries) =>
  entries
    .filter(Boolean)
    .map(([tone, s]) => '<span style="--key:' + tone + '">' + s + '</span>')
    .join('');
function icon(el, id) {
  if (el.dataset.icon === id && el.firstElementChild) return;
  el.dataset.icon = id;
  el.setAttribute('aria-label', el.title);
  el.innerHTML = '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
}
all('button[data-icon]').forEach((el) => icon(el, el.dataset.icon));
function range(el, v) {
  el.value = v;
  el.style.setProperty('--pct', (100 * (v - el.min)) / (el.max - el.min) + '%');
}
function fit() {
  for (const el of all('.eq,.legend .name')) {
    el.style.fontSize = '';
    if (el.clientWidth && el.scrollWidth > el.clientWidth + 1)
      el.style.fontSize = (97 * el.clientWidth) / el.scrollWidth + '%';
  }
}
let q,
  state,
  playing = false,
  frame = 0,
  stamp = 0;
const rows = () => chapters[q.topic];
function go(hash) {
  history.replaceState(null, '', hash);
  init();
}
function navigation() {
  $('num').textContent =
    q.topic +
    ' · ' +
    (q.demo ? '示例 · ' + q.label : /^\d/.test(q.label) ? '第 ' + q.label + ' 题' : q.label);
  $('num').href = $('back').href = '../unit-10-notes/' + q.topic + '.html#q-' + q.group;
  $('title').textContent = q.title;
  document.title = q.topic + ' · ' + q.title + ' | 幂级数实验室';
  for (const btn of all('[data-topic]')) {
    const topic = btn.dataset.topic;
    press(btn, topic === q.topic);
    btn.onclick = () => {
      if (topic === q.topic) return;
      go(chapters[topic][0].hash);
    };
  }
  $('questions').innerHTML =
    '<div class="subrow">' +
    rows()
      .map(
        (r) =>
          '<button data-hash="' +
          r.hash +
          '" aria-pressed="' +
          (q.hash === r.hash) +
          '" title="' +
          r.title +
          '" aria-label="' +
          r.label +
          ' ' +
          r.title +
          '">' +
          r.label +
          '</button>',
      )
      .join('') +
    '</div>';
  all('[data-hash]').forEach((el) => (el.onclick = () => go(el.dataset.hash)));
  $('solution').innerHTML = q.answer
    .map((s) => (/[\u4e00-\u9fff]/.test(s) ? '<p>' + s + '</p>' : eq(s)))
    .join('');

  $('questions').style.setProperty(
    '--cols',
    rows().length === 10 ? 5 : rows().length === 8 ? 4 : 6,
  );
  $('solution').hidden = true;
  $('reveal').setAttribute('aria-expanded', 'false');
  $('questions').closest('aside').scrollTop = 0;
  const modes = q.topic === '10.13' ? ['terms', 'sum', 'ratio'] : ['curve', 'terms', 'error'];
  for (const el of all('[data-mode]')) {
    el.hidden = !modes.includes(el.dataset.mode);
    el.onclick = () => {
      stop();
      state.mode = el.dataset.mode;
      refresh();
    };
  }
  $('plot').setAttribute('aria-label', q.title + '。拖动数轴选择取值点，点按离散图选取末项。');
  $('variants').innerHTML = (q.variants || []).map((v, i) => button('option' + i, v)).join('');
  all('#variants button').forEach(
    (el, i) =>
      (el.onclick = () => {
        stop();
        if (q.topic === '10.13' && i !== state.variant) state.x = [q.x, 0.2, 2][i];
        if (q.topic === '10.15' && q.group === '5')
          state.count = Math.min(24, Math.max(1, state.count + state.variant - i));
        state.variant = i;
        refresh();
      }),
  );
  $('adjustRow').hidden = !q.adjust;
  $('adjustRow').firstElementChild.textContent = q.adjust === 'center' ? '中心 c' : '起始下标 k';
  $('adjust').min = q.adjust === 'center' ? -2 : 0;
  $('adjust').max = q.adjust === 'center' ? 2 : 5;
}
function init() {
  stop();
  q = resolve(location.hash);
  state = {
    grid: true,
    mode: q.mode || (q.topic === '10.13' ? 'terms' : 'curve'),
    x: q.x,
    adjust: q.adjust === 'center' ? 1 : 0,
    variant: q.variant || 0,
    count: q.topic === '10.13' ? 12 : 4,
  };
  navigation();
  press($('gridBtn'), true);
  refresh();
}
const colors = {
  curve: [
    ['blue', '函数'],
    ['orange', '部分和'],
    ['violet', '差值'],
  ],
  terms: [
    ['blue', '正项'],
    ['violet', '负项'],
    ['orange', '末项'],
  ],
  sum: [
    ['blue', '部分和'],
    ['orange', '当前和'],
  ],
  ratio: [
    ['blue', '相邻项比值的绝对值'],
    ['violet', '临界值 1'],
  ],
  error: [
    ['violet', '函数值 − 部分和'],
    ['orange', '当前差值'],
  ],
};
const radius = (r) => (r === Infinity ? '∞' : fmt(r));
const status = { absolute: '绝对收敛', conditional: '条件收敛', diverge: '发散' };
function refresh() {
  const { mode, adjust, variant } = state;
  const m = (state.m = build(q, adjust, variant));
  all('[data-mode]').forEach((b) => press(b, b.dataset.mode === mode));
  all('#variants button').forEach((b, i) => press(b, i === variant));
  range($('adjust'), adjust);
  $('adjustValue').textContent = fmt(adjust);
  $('expression').innerHTML = math(m.formula);
  $('principle').innerHTML = eq(m.principle);
  $('legend').innerHTML = legend(
    ...[...colors[mode], ['teal', '收敛区间']].map(([c, n]) => ['var(--' + c + ')', n]),
  );
  $('caption').textContent =
    q.topic === '10.13' ? '收敛判别' : m.coef ? '从导数到系数' : '幂级数展开式';
  $('xpos').min = m.domain[0];
  $('xpos').max = m.domain[1];
  const { c, r } = m;
  const marks =
    r > 0 && r !== Infinity
      ? [
          ['左端', c - r],
          ['中心', c],
          ['右端', c + r],
          ['区间外', c + r * 1.3],
        ]
      : r === 0
        ? [
            ['−0.2', -0.2],
            ['中心', 0],
            ['0.2', 0.2],
            ['1', 1],
          ]
        : [
            ['左侧', m.domain[0] * 0.9],
            ['中心', c],
            ['右侧', m.domain[1] * 0.9],
          ];
  $('marks').innerHTML =
    button('less', '−', '减少一项') +
    button('more', '+', '增加一项') +
    marks.map(([label, x], i) => button('preset' + i, label, 'x = ' + fmt(x))).join('');
  $('less').onclick = () => set({ count: state.count - 1 });
  $('more').onclick = () => set({ count: state.count + 1 });
  marks.forEach(([, x], i) => {
    const el = $('preset' + i);
    el.dataset.x = x;
    el.onclick = () => set({ x });
  });
  $('hint').textContent = m.hint;
  update();
  fit();
}
function update() {
  const { m, x, count, mode } = state;
  range($('xpos'), x);
  range($('where'), count);
  $('xvalue').textContent = fmt(x);
  $('pos').textContent = count;
  $('less').disabled = count <= 1;
  $('more').disabled = count >= 24;
  all('[data-x]').forEach((b) => press(b, Math.abs(+b.dataset.x - x) < 1e-7));
  const test = classify(m, x),
    s = sum(m, x, count),
    n = count - 1 + m.start,
    k = m.power(n);
  const radiusTopic = q.topic === '10.13';
  const term = m.term(x, n);
  const formula = 'u_{' + n + '}(x)=' + m.exact(n);
  if ($('term').dataset.tex !== formula) {
    $('term').dataset.tex = formula;
    $('term').innerHTML = math(formula);
    fit();
  }
  $('bounds').textContent = 'x = ' + fmt(x);
  $('slope').textContent = radiusTopic || m.pole !== undefined ? status[test] : '末项次数 ' + k;
  const value = fmt(s, 7);
  let entries = '';
  if (radiusTopic) {
    const center = x === m.c;
    const lim = m.r === 0 ? Infinity : m.r === Infinity ? 0 : Math.abs(x - m.c) / m.r;
    entries += row('中心 c　·　半径 R', fmt(m.c) + '　·　' + radius(m.r));
    if (!center)
      entries += row('比值极限 L', radius(lim) + (Math.abs(lim - 1) < 1e-10 ? '（另验）' : ''));
    else entries += row('中心处', '直接代入');
    entries += row('末项　n = ' + n, fmt(term, 6)) + row('部分和', value);
    if (mode === 'ratio' && !center) entries += row('相邻项比值的绝对值', fmt(m.ratio(x, n), 6));
    entries += row('该点的级数', status[test]);
  } else {
    const f = m.f(x),
      error = f - s;
    if (m.coef)
      entries +=
        row('末项导数阶数 k', k) +
        row('第 k 阶导数在 0 的值', fmt(m.coef(k))) +
        row('除以 k! 后的系数', fmt(coefficient(m, k), 6));
    else entries += row('末项下标 n　·　次数', n + '　·　' + k) + row('末项的值', fmt(term, 6));
    entries += row('部分和', value) + row('函数值', fmt(f, 7));
    entries += row(
      '差值（函数值 − 部分和）',
      Number.isFinite(f) && Math.abs(error) < 1e-12 ? '≈ 0' : fmt(error, 6),
    );
  }
  $('numbers').innerHTML = entries;
  draw($('plot'), state);
}
function stop() {
  playing = false;
  cancelAnimationFrame(frame);
  icon($('moveBtn'), 'play');
}
function set(updates) {
  stop();
  Object.assign(state, updates);
  update();
}
function tick(time) {
  if (!playing) return;
  if (time - stamp >= 410) {
    stamp = time;
    state.count++;
    update();
    if (state.count >= 24) {
      stop();
      return;
    }
  }
  frame = requestAnimationFrame(tick);
}
function play() {
  if (playing) {
    stop();
    return;
  }
  if (state.count === 24) state.count = 1;
  playing = true;
  icon($('moveBtn'), 'pause');
  stamp = performance.now() - 200;
  update();
  frame = requestAnimationFrame(tick);
}
$('moveBtn').onclick = play;
$('where').oninput = (e) => set({ count: +e.target.value });
$('xpos').oninput = (e) => set({ x: +e.target.value });
$('adjust').oninput = (e) => {
  stop();
  state.adjust = +e.target.value;
  refresh();
};
const svg = $('plot');
svg.onpointerdown = (e) => {
  if (!e.isPrimary) return;
  const v = pointer(svg, e, state);
  if (!v) return;
  // Keep the same axis and discrete tick spacing throughout the drag.
  state.drag = v.count ? Math.max(8, state.count) : 'x';
  svg.setPointerCapture(e.pointerId);
  set(v);
};
svg.onpointermove = (e) => {
  if (svg.hasPointerCapture(e.pointerId)) set(pointer(svg, e, state));
};
svg.onlostpointercapture = () => {
  state.drag = null;
  update();
};

$('reveal').onclick = () => {
  const show = $('solution').hidden;
  $('solution').hidden = !show;
  $('reveal').setAttribute('aria-expanded', String(show));
  fit();
  if (show) requestAnimationFrame(() => $('solution').scrollIntoView({ block: 'nearest' }));
};
$('gridBtn').onclick = () => {
  state.grid = !state.grid;
  press($('gridBtn'), state.grid);
  update();
};
$('reset').onclick = init;
$('helpBtn').onclick = () => {
  stop();
  $('helpBox').showModal();
};
$('close').onclick = () => $('helpBox').close();
$('focusBtn').onclick = () => {
  const on = document.body.classList.toggle('focus');
  press($('focusBtn'), on);
  if (on) scrollTo(0, 0);
  requestAnimationFrame(() => {
    update();
    fit();
  });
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
  if (k === '+' || k === '=' || k === '-') {
    e.preventDefault();
    stop();
    state.count = Math.max(1, Math.min(24, state.count + (k === '-' ? -1 : 1)));
    update();
    return;
  }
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
  if (typeof action === 'function') {
    e.preventDefault();
    if (!e.repeat) action();
  }
});
window.addEventListener('hashchange', init);
new ResizeObserver(() => {
  update();
  fit();
}).observe($('plot'));
init();
document.fonts.ready.then(fit);
