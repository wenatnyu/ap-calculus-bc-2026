import { questions } from './questions.js';
import { lessons } from './models.js';
import { draw, pick, fmt, ivtBounds } from './plots.js';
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
  for (const el of all('.eq,.legend .name,.math-box')) {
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

let key,
  index,
  q,
  grid = true,
  zoom = false,
  side,
  k,
  d,
  frame,
  playing,
  stamp;
const rows = () => questions[key],
  isLong = (s) => s.startsWith('L'),
  topic = (s) => s.replace(/^L/, '');
const hash = (s, i) => '#' + (isLong(s) ? 'long' : 'standard') + '/' + topic(s) + '/' + (i + 1);
const current = () => lessons[key].groups[index];
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const clean = (s) =>
  s
    .replace(/^Example /, '例 ')
    .replace(/^Notes /, '')
    .replace(/ · [^·]*$/, (m) => (s.split(' · ').length > 2 ? '' : m));
function solution() {
  return rows()
    [index].answers.map(([title, s, ink]) => {
      const parts = s
        .split(/\\\((.*?)\\\)/g)
        .map((v, i) => (i % 2 ? '<span class="math-box">' + math(v) + '</span>' : escape(v)));
      return (
        '<section><b>' +
        escape(title) +
        '</b>' +
        (ink ? eq(ink) : '') +
        '<p>' +
        parts.join('') +
        '</p></section>'
      );
    })
    .join('');
}
function init() {
  const [, edition, t, n] = location.hash.match(/^#(long|standard)\/(1\.\d+)\/(\d+)$/) || [];
  key = (edition === 'long' ? 'L' : '') + t;
  if (!questions[key]) key = 'L1.1';
  index = rows()[+n - 1] ? +n - 1 : 0;
  const label = clean(rows()[index].label),
    long = isLong(key);
  document.title = topic(key) + ' · ' + label + ' | 极限与连续实验室';
  $('title').textContent = label;
  $('num').href = $('back').href =
    '../' + (long ? 'long-' : '') + 'unit-1-notes/' + topic(key) + '.html#q-' + (index + 1);
  const target = current()[0];
  for (const btn of all('[data-version]')) {
    const version = btn.dataset.version === 'long';
    press(btn, long === version);
    btn.onclick = () => {
      if (long === version) return;
      // Prefer a shared model. Fall back to the corresponding lesson topic.
      const entries = Object.entries(lessons).filter(([s]) => isLong(s) === version);
      for (const [s, { groups }] of entries) {
        const i = groups.findIndex((g) => g[0] === target);
        if (i >= 0) {
          goto(hash(s, i));
          return;
        }
      }
      const standard = [3, 6, 15, 11],
        longs = [1, 1, 1, 1, 2, 2, 2, 3, 1, 4, 4, 4, 4, 3, 3, 4];
      const num = +topic(key).slice(2) - 1;
      goto(hash((version ? 'L' : '') + '1.' + (version ? longs : standard)[num], 0));
    };
  }
  $('topic').innerHTML = Object.entries(lessons)
    .filter(([s]) => isLong(s) === long)
    .map(([s, e]) => `<option value="${s}">${topic(s)} · ${e.title}</option>`)
    .join('');
  $('topic').value = key;
  $('topic').onchange = (e) => goto(hash(e.target.value, 0));
  $('questions').innerHTML =
    '<div class="subrow" style="--n:' +
    min(6, rows().length) +
    '">' +
    rows()
      .map(
        (g, i) =>
          `<button data-hash="${hash(key, i)}" title="${g.label}" aria-label="${i + 1} · ${g.label}" aria-pressed="${index === i}">${i + 1}</button>`,
      )
      .join('') +
    '</div>';
  for (const btn of all('[data-hash]')) btn.onclick = () => goto(btn.dataset.hash);
  $('solution').hidden = true;
  $('reveal').setAttribute('aria-expanded', 'false');
  $('solution').innerHTML = solution();
  $('variants').hidden = current().length < 2;
  $('variants').innerHTML = current()
    .map((m, i) => `<button data-part="${i}">${m.label.replaceAll('-', '−')}</button>`)
    .join('');
  for (const btn of all('[data-part]')) btn.onclick = () => select(+btn.dataset.part);
  grid = true;
  press($('gridBtn'), true);
  select(0);
  document.querySelector('aside').scrollTop = 0;
}
const cfg = {
  point: [
    '距离 δ',
    '从两侧逼近',
    '减小距离，跟踪动点的高度。两侧越来越接近时，再检查目标位置本身的函数值。',
  ],
  ride: ['时间差', '从平均到瞬时', '逐渐减小时间差，观察斜率。'],
  ivt: [
    '高度 k',
    '端点与交点',
    '拖动水平线。严格介于两个端点高度之间时，连续性保证至少一个内点解。',
  ],
  growth: ['输入 x', '函数值比较', ''],
  far: ['距离 |x|', '观察远端', '沿选定方向走向远处。观察动点与固定水平线之间的距离会不会趋于零。'],
};
function table() {
  if (!q.table) {
    $('samples').replaceChildren();
    $('samples').hidden = true;
    return;
  }
  $('samples').hidden = false;
  $('samples').style.setProperty('--size', q.table.length);
  $('samples').innerHTML =
    '<div><i>x</i><i>f(x)</i></div>' +
    q.table
      .map(
        ([x, y]) =>
          `<button data-x="${x}" data-y="${y}" title="x = ${fmt(x)}" ${x === q.c ? 'disabled' : ''}><span>${fmt(x)}</span><span>${y === null ? '—' : fmt(y, 5)}</span></button>`,
      )
      .join('');
  for (const btn of all('[data-x]'))
    btn.onclick = () => {
      if (q.kind === 'ivt') change(+btn.dataset.y);
      else {
        side = Math.sign(+btn.dataset.x - q.c);
        change(abs(+btn.dataset.x - q.c));
      }
    };
}
function select(part) {
  stop();
  q = current()[part];
  for (const btn of all('[data-part]')) press(btn, +btn.dataset.part === part);
  side = q.side || 0;
  zoom = false;
  k = q.param?.[3];
  const { kind, c } = q;
  d =
    kind === 'point'
      ? (q.d ?? [1, 0.5, 0.25, 0.2, 0.1, 0.01, 0.001].find((v) => v <= q.r / 2))
      : kind === 'ivt'
        ? q.k
        : kind === 'ride'
          ? abs(q.d)
          : 10;
  $('num').textContent =
    (isLong(key) ? '长课版' : '标准版') +
    ' ' +
    topic(key) +
    ' · ' +
    (index + 1) +
    (q.example ? ' · 示意' : '');
  $('adjust').hidden = !q.param;
  $('settings').hidden = !q.param && current().length < 2;
  if (q.param) {
    const [label, min, max, value, step] = q.param;
    $('valueLabel').textContent = label;
    Object.assign($('value'), { min, max, value, step });
  }
  const modes =
    kind === 'point'
      ? [
          ...(!q.only
            ? [
                [-1, '左侧'],
                [0, '双侧'],
                [1, '右侧'],
              ]
            : []),
          ['zoom', '放大'],
        ]
      : kind === 'far' && !q.only
        ? [
            [-1, '−∞'],
            [1, '+∞'],
          ]
        : [];
  $('modes').hidden = !modes.length;
  $('modes').innerHTML = modes
    .map(([id, label]) => `<button data-mode="${id}">${label}</button>`)
    .join('');
  for (const btn of all('[data-mode]'))
    btn.onclick = () => {
      if (btn.dataset.mode === 'zoom') zoom = !zoom;
      else side = +btn.dataset.mode;
      change(d);
    };
  const marks =
    kind === 'point'
      ? [d, 0.1, 0.01, 0.001, 0.0001].filter((v) => v <= q.r / 2)
      : kind === 'far'
        ? [4, 10, 100, ...(q.max ? [] : q.wave ? [200] : [1000, 10000])]
        : kind === 'growth'
          ? [1, 10, 100, 1000]
          : kind === 'ivt'
            ? [q.f(q.a), q.k, q.f(q.b)]
            : q.date
              ? [0, 32, 50, 90]
              : [q.d < 0 ? 1 : abs(q.d), 0.1, 0.01, 0.001];
  $('marks').innerHTML = [...new Set(marks)]
    .map(
      (v) =>
        `<button data-mark="${v}">${q.kind === 'ivt' && v === q.k ? '原题' : fmt(v, 5)}</button>`,
    )
    .join('');
  for (const btn of all('[data-mark]')) btn.onclick = () => change(+btn.dataset.mark);
  $('parameter').textContent = q.date ? '年份差' : cfg[kind][0];
  $('caption').textContent =
    q.bound && kind === 'point'
      ? '比较上下界'
      : kind === 'point'
        ? '动点与函数值'
        : q.date
          ? '年份与输入'
          : cfg[kind][1];
  $('hint').textContent =
    q.hint ||
    (q.bound && kind === 'point'
      ? '观察界宽随距离的变化。只有上下界趋向同一个有限值时，才能由这组界确定极限。'
      : kind === 'point' && q.va?.includes(q.c)
        ? '比较渐近线两侧的符号。箭头代表动点已移出可见范围，可参考读数。'
        : kind === 'far' && q.wave
          ? '视窗随动点移动。比较不断向远处移动时的波峰、波谷和振幅。'
          : cfg[kind][2]);
  $('expression').innerHTML = math(T`\displaystyle ` + q.tex);
  $('principle').innerHTML = q.rule ? eq(q.rule) : '';
  $('principle').hidden = !q.rule;
  table();
  $('plot').style.cursor = kind === 'ivt' ? 'ns-resize' : 'ew-resize';
  redraw();
  fit();
}
// Logarithmic controls make the last several decimal places accessible on small screens.
function span() {
  if (q.kind === 'ivt') return ivtBounds(q).slice(2);
  if (q.date) return [0, 100];
  if (q.kind === 'ride') return [q.d < 0 ? q.c - q.a : q.b - q.c, 0.0001];
  if (q.kind === 'point' && q.table) {
    const left = q.c - q.table[0][0],
      right = q.table.at(-1)[0] - q.c;
    return [side < 0 ? left : side > 0 ? right : min(left, right), 0.0001];
  }
  if (q.kind === 'point') return [q.r / 2, 0.0001];
  if (q.kind === 'growth') return [1, 1000];
  return [4, q.max || (q.wave ? 200 : 10000)];
}
function slider(t, inverse = false) {
  const [a, b] = span();
  if (q.kind === 'ivt' || q.date) return inverse ? (t - a) / (b - a) : a + (b - a) * t;
  return inverse ? Math.log(t / a) / Math.log(b / a) : a * (b / a) ** t;
}
function change(x) {
  stop();
  const [a, b] = span();
  d = min(max(a, b), max(min(a, b), x));
  if (q.date) d = round(d);
  redraw();
}
function redraw() {
  if (!q || !$('plot').clientWidth) return;
  const { kind, axis = 'x', c } = q;
  const target = q.target || (c === Math.E ? 'e' : String(c));
  const right =
    kind === 'point'
      ? axis + T`\to ` + '{' + target + '}' + (side ? (side < 0 ? '^-' : '^+') : '')
      : kind === 'far'
        ? T`x\to ` + (side === 1 ? '+' : '-') + T`\infty`
        : kind === 'ivt'
          ? '[' + q.a + ',' + q.b + ']'
          : kind === 'ride'
            ? q.date
              ? 't=' + fmt(d)
              : 't_0=' + c
            : T`x\ge1`;
  if ($('bounds').dataset.tex !== right) {
    $('bounds').dataset.tex = right;
    $('bounds').innerHTML = math(right);
  }
  for (const btn of all('[data-mode]'))
    press(btn, btn.dataset.mode === 'zoom' ? zoom : +btn.dataset.mode === side);
  for (const btn of all('[data-x]')) {
    const x = +btn.dataset.x;
    press(
      btn,
      kind === 'ivt'
        ? abs(+btn.dataset.y - d) < 1e-8
        : abs(abs(x - c) - d) < 1e-8 && (!side || side === Math.sign(x - c)),
    );
  }
  for (const btn of all('[data-mark]')) press(btn, abs(+btn.dataset.mark - d) < 1e-8);
  $('where').value = round(slider(d, true) * 10000);
  $('where').style.setProperty('--pct', slider(d, true) * 100 + '%');
  if (q.param)
    $('value').style.setProperty(
      '--pct',
      ((k - q.param[1]) / (q.param[2] - q.param[1])) * 100 + '%',
    );
  $('where').setAttribute('aria-valuetext', fmt(d, 7));
  $('pos').textContent = fmt(d, 5);
  if (q.param) $('read').textContent = fmt(k);
  const { rows, legend, summary } = draw($('plot'), { q, d, grid, side, zoom, k });
  $('legend').innerHTML = legend
    .map(([label, color]) => `<span style="--tone:${color};color:${color}">${label}</span>`)
    .join('');
  $('slope').textContent = summary;
  $('numbers').innerHTML = rows
    .map(
      ([title, value, color]) =>
        `<div class="entry"><span>${title}</span><strong style="${color ? 'color:' + color : ''}">${value}</strong></div>`,
    )
    .join('');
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
  icon($('moveBtn'), 'pause');
  const start = slider(d, true);
  stamp = performance.now() - (start > 0.9 ? 0 : start) * 8800;
  frame = requestAnimationFrame(tick);
}
function tick(time) {
  if (!playing) return;
  if ($('helpBox').open) {
    stop();
    return;
  }
  const t = max(0, min(1, (time - stamp) / 8800));
  d = slider(t);
  if (q.date) d = round(d);
  redraw();
  if (t >= 1) stop();
  else frame = requestAnimationFrame(tick);
}
$('moveBtn').onclick = play;
$('where').oninput = (e) => change(slider(+e.target.value / 10000));
$('value').oninput = (e) => {
  stop();
  k = +e.target.value;
  redraw();
};
const plot = $('plot');
function drag(e) {
  const x = pick(plot, e, q.kind === 'ivt');
  if (x === null) return;
  if (q.kind === 'point' || q.kind === 'ride') change(abs(x - q.c));
  else if (q.kind === 'far') change(abs(x));
  else change(x);
}
plot.onpointerdown = (e) => {
  plot.setPointerCapture(e.pointerId);
  drag(e);
};
plot.onpointermove = (e) => {
  if (plot.hasPointerCapture(e.pointerId)) drag(e);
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
  if (e.target.tagName === 'SELECT' || (k.startsWith('arrow') && e.target.tagName === 'INPUT'))
    return;
  const move = (delta) => {
    goto(hash(key, (index + delta + rows().length) % rows().length));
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
