import { chapters, models, topics } from './models.js';
import { jet, shapes } from './implicit.js';
import { implicitGraph, functionGraph, picture, pick, fmt } from './plots.js';
const $ = (id) => document.getElementById(id),
  all = (s) => [...document.querySelectorAll(s)];
const { abs, min, max, round } = Math;
const T = String.raw;
const math = (s) => katex.renderToString(s, { throwOnError: true });
const eq = (s) => '<div class="eq">' + math(T`\displaystyle ` + s) + '</div>';
const press = (el, on) => el.setAttribute('aria-pressed', String(on));
function icon(el, id) {
  if (el.dataset.icon === id && el.firstElementChild) return;
  el.dataset.icon = id;
  el.setAttribute('aria-label', el.title);
  el.innerHTML = '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
}
all('button[data-icon]').forEach((e) => icon(e, e.dataset.icon));
function fit() {
  for (const el of all('.eq,.legend .name')) {
    el.style.fontSize = '';
    if (el.clientWidth && el.scrollWidth > el.clientWidth + 1) {
      const font = parseFloat(getComputedStyle(el).fontSize);
      el.style.fontSize = (font * 0.96 * el.clientWidth) / el.scrollWidth + 'px';
    }
  }
}
function goto(hash) {
  history.replaceState(null, '', hash);
  init();
}

const routes = Object.values(chapters).flat();
let q,
  st,
  grid = true,
  animation = 0;
const rows = () => chapters[q.id];
const selected = () => st.m.branches?.[st.branch] || st.m;
function controls(id, items, action, current) {
  const parent = $(id);
  parent.replaceChildren();
  items.forEach(([label, value, tip]) => {
    const btn = document.createElement('button');
    btn.textContent = label;
    btn.title = tip || label;
    btn.setAttribute('aria-label', btn.title);
    btn.onclick = () => action(value);
    if (current !== undefined) press(btn, value === current);
    parent.append(btn);
  });
}
const setHTML = (el, html) => {
  if (el.innerHTML !== html) el.innerHTML = html;
};
const setText = (id, text) => {
  if ($(id).textContent !== text) $(id).textContent = text;
};
function label(id) {
  const [edition, num] = id.split('/');
  return (edition === 'long' ? '长课 ' : '标准 ') + num;
}
const chain = [
  ['y', "(y)'=y'", (v) => v.m],
  ['y²', "(y^2)'=2yy'", (v) => 2 * v.y * v.m],
  ['e⁵ʸ', "(e^{5y})'=5e^{5y}y'", (v) => 5 * Math.exp(5 * v.y) * v.m],
];
function init() {
  stop();
  q =
    routes.find((x) => x.hash === location.hash) ||
    routes.find((x) => x.hash === location.hash + '/a') ||
    routes[0];
  const href =
    '../' +
    (q.edition === 'long' ? 'long-' : '') +
    'unit-' +
    q.chapter.split('.')[0] +
    '-notes/' +
    q.chapter +
    '.html#q-' +
    q.group;
  $('back').href = $('num').href = href;
  $('num').textContent =
    label(q.id) +
    ' · ' +
    (/^\d+$/.test(q.label) ? '例 ' + q.label : q.label) +
    (q.example ? ' · 示意' : '');
  document.title = label(q.id) + ' · ' + q.title + ' | 导数应用实验室';
  $('title').textContent = q.title;
  controls(
    'chapters',
    topics.map(([title], i) => [title, i]),
    (i) => {
      const item = topics[i].slice(1).find((n) => n.startsWith(q.edition)) || topics[i][1];
      goto(chapters[item][0].hash);
    },
    q.topic,
  );
  controls(
    'lessons',
    topics[q.topic].slice(1).map((n) => [label(n), n]),
    (n) => goto(chapters[n][0].hash),
    q.id,
  );
  const col = rows().length <= 5 ? rows().length : Math.ceil(rows().length / 2);
  $('questions').style.setProperty('--cols', col);
  controls(
    'questions',
    rows().map((r) => [r.label, r.hash, r.label + ' · ' + r.title]),
    goto,
    q.hash,
  );
  $('hint').textContent = q.hint;
  $('solution').hidden = true;
  $('solution').innerHTML = q.solution.map(eq).join('');
  $('reveal').setAttribute('aria-expanded', 'false');
  $('gridBtn').setAttribute('aria-pressed', 'true');
  grid = true;
  document.querySelector('aside').scrollTop = 0;
  setup(q.key);
}
function setup(choice) {
  stop();
  const key = ['net', 'plain'].includes(choice) ? q.key : choice;
  const m = q.topic ? models[key] : shapes[key];
  st = {
    m,
    key,
    choice,
    branch: 0,
    grid,
    t: q.start ?? m.u,
    mode: q.mode || (q.topic === 1 ? 'rate' : q.topic === 2 ? 'value' : 'slope'),
    chain: 1,
  };
  const alt = q.choices || [];
  if (q.chain) {
    controls(
      'settings',
      chain.map((c, i) => [c[0], i]),
      (i) => {
        st.chain = i;
        all('#settings button').forEach((b, j) => press(b, i === j));
        info();
        redraw();
      },
      st.chain,
    );
  } else
    controls(
      'settings',
      alt,
      (v) => {
        const prior = st;
        setup(v);
        if (st.m === prior.m || ['plus', 'minus'].includes(key)) {
          st.t = prior.t;
          st.mode = prior.mode;
          updateMode();
        }
      },
      choice,
    );
  controls(
    'marks',
    m.marks.map(([label], i) => [label, i]),
    (i) => {
      stop();
      const [, t, index] = m.marks[i];
      st.branch = index;
      st.t = t;
      redraw();
    },
  );
  controls(
    'modes',
    !q.topic
      ? [
          ['切线', 'slope'],
          ['局部放大', 'local'],
        ]
      : q.topic === 1
        ? [
            ['量', 'value'],
            ['变化率', 'rate'],
          ]
        : [
            ['目标量', 'value'],
            [key === 'speed' ? '速度' : '导数', 'rate'],
          ],
    (mode) => {
      st.mode = mode;
      updateMode();
    },
  );
  $('expression').innerHTML = math(m.tex);
  $('parameter').textContent = m.axes?.[0] || '动点';
  info();
  updateMode();
}
function info() {
  const { m } = st;
  $('caption').textContent = !q.topic ? '隐式求导' : q.topic === 1 ? '对时间求导' : '目标与约束';
  $('principle').innerHTML = [
    m.formula,
    q.chain ? chain[st.chain][1] : q.extra || m.extra || m.second,
  ]
    .filter(Boolean)
    .map(eq)
    .join('');
}
function updateMode() {
  const { m, mode, key } = st,
    rate = mode === 'rate',
    zoom = mode === 'local';
  $('proof').hidden = mode === 'slope';
  all('#modes button').forEach((b, i) => press(b, i === Number(rate || zoom)));
  const legends = q.topic
    ? [
        ['blue', '几何模型'],
        [
          'violet',
          rate ? (key === 'speed' ? '速度' : q.topic === 1 ? '变化率' : '导数') : '函数值',
        ],
        ['orange', rate || key === 'speed' ? '当前值' : '当前切线'],
      ]
    : [['blue', '隐曲线'], ['orange', '切线'], ...(zoom ? [['teal', '二次近似']] : [])];
  $('legend').innerHTML = legends
    .map(([c, s]) => `<span style="--tone:var(--${c})">${s}</span>`)
    .join('');
  $('primitive').textContent = zoom
    ? '局部曲线'
    : !q.topic
      ? ''
      : m.out[rate ? 2 : 0] + '  随 ' + m.axes[0] + ' 的变化';
  redraw();
  fit();
}
const format = (n) =>
  abs(n) > 1e6 || (abs(n) < 0.0005 && abs(n) > 1e-9)
    ? n.toExponential(2).replace('-', '−')
    : fmt(n, 3);
const shown = (n, unit = '') => format(n) + (unit ? ' ' + unit : '');
function details(entries) {
  setHTML(
    $('numbers'),
    entries
      .map(([k, v]) => `<div class="entry"><span>${k}</span><strong>${v}</strong></div>`)
      .join(''),
  );
}
function implicitView() {
  const { m, t } = st,
    p = (st.point = selected().fn(t));
  const [x, y] = p,
    j = (st.jet = jet(m, p)),
    { m: s, dd } = j;
  const classification = j.singular
    ? '交点 · 两条切线'
    : s == null
      ? '竖直切线'
      : abs(s) < 1e-8
        ? '水平切线'
        : s > 0
          ? '递增'
          : '递减';
  const bend = dd == null ? '—' : abs(dd) < 1e-8 ? '二阶导数为零' : dd > 0 ? '凹向上' : '凹向下';
  const dy = j.singular ? '水平支 0，竖直支不存在' : s == null ? '不存在' : format(s);
  setText('bounds', 'P = (' + format(x) + ', ' + format(y) + ')');
  setText('slope', s == null ? classification : 'y′ = ' + dy);
  setText('total', dd == null ? classification : 'y″ = ' + format(dd));
  const extra = q.chain
    ? [[chain[st.chain][0] + ' 对 x 的导数', format(chain[st.chain][2]({ ...j, y }))]]
    : [
        ['二阶导数 y″', j.singular ? '分支分别讨论' : dd == null ? '不存在' : format(dd)],
        ['局部形态', dd == null ? classification : bend],
      ];
  details([['切线斜率', dy], ['一阶判定', classification], ...extra]);
  implicitGraph($('plot'), st, false);
  if (st.mode === 'local') implicitGraph($('accumulation'), st, true);
}
function simulation() {
  const { m, t, key, mode } = st,
    d = (st.data = m.fn(t));
  const { value, rate, x, y } = d;
  const [n, u, r, v] = m.out,
    amount = n + ' = ' + shown(value, u),
    change = r + ' = ' + shown(rate, v);
  const extra = {
    triangle: ['直角边 a, b', [x, y], 'm'],
    ladder: ['底端位置 x', [x], 'm'],
    shadow: ['影长 z − x', [value - x], 'm'],
    plane: ['位移 x', [x], 'km'],
    traffic: ['位置 x, y', [x, y], 'mi'],
    rectangle: ['长、宽', [x, y], 'cm'],
    rocket: ['高度 s', [y], 'ft'],
    cone: ['体积 V', [9 * t], 'ft³'],
    plus: ['横坐标 x', [x], ''],
    minus: ['横坐标 x', [x], ''],
    closest: ['距离 D', [Math.sqrt(value)], ''],
    box: ['底面尺寸', [d.z, y], 'in'],
    cable: ['两段长度', [d.l, d.r], 'ft'],
    particle: ['加速度 a', [d.acc], 'cm/s²'],
    speed: ['加速度 a', [d.acc], 'cm/s²'],
    productMax: ['两个数', [x, y], ''],
  }[key];
  const summary =
    extra[1].map(format).join(key === 'box' ? ' × ' : ', ') + (extra[2] ? ' ' + extra[2] : '');
  const end = key === 'box' && (t === 0 || t === 7);
  setText('bounds', mode === 'value' ? change : amount);
  setText('total', mode === 'rate' ? change : amount);
  setText('slope', end ? '退化 · 不可用' : extra[0] + '  ' + summary);
  details([
    [extra[0], summary],
    [n, shown(value, u)],
    [r, shown(rate, v)],
  ]);
  picture($('plot'), st);
  functionGraph($('accumulation'), st);
}
function redraw() {
  if (!st) return;
  const { m, t, branch } = st,
    { a, b } = selected();
  st.grid = grid;
  const charts = $('charts'),
    split = st.mode !== 'slope';
  charts.classList.toggle('split', split);
  charts.classList.toggle('side', split && (charts.clientWidth > 570 || charts.clientHeight < 300));
  const u = (t - a) / (b - a);
  $('where').value = round(10000 * u);
  const position = m.axes ? shown(t, m.axes[1]) : fmt(u * 100, 1) + '%';
  setText('pos', position);
  $('where').setAttribute('aria-valuetext', position);
  all('#marks button').forEach((el, i) =>
    press(el, m.marks[i][2] === branch && abs(m.marks[i][1] - t) < 1e-7),
  );
  if (q.topic) simulation();
  else implicitView();
  if (!animation) fit();
}
function stop() {
  cancelAnimationFrame(animation);
  animation = 0;
  icon($('moveBtn'), 'play');
}
function play() {
  if (animation) return stop();
  const { a, b } = selected();
  if (st.t >= b - 1e-8) st.t = a;
  const start = performance.now(),
    t = st.t;
  function tick(now) {
    st.t = min(b, t + ((b - a) * max(0, now - start)) / 14000);
    if (st.t >= b) stop();
    redraw();
    if (animation) animation = requestAnimationFrame(tick);
  }
  animation = requestAnimationFrame(tick);
  icon($('moveBtn'), 'pause');
}
$('moveBtn').onclick = play;
$('where').oninput = (e) => {
  stop();
  const { a, b } = selected();
  st.t = a + ((b - a) * Number(e.target.value)) / 10000;
  redraw();
};
for (const el of all('.drawing svg')) {
  const move = (e) => {
    const hit = pick(el, e);
    if (!hit) return;
    [st.t, st.branch] = hit;
    redraw();
  };
  el.onpointerdown = (e) => {
    if (e.button !== 0) return;
    stop();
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
}).observe($('charts'));
init();
document.fonts.ready.then(fit);
