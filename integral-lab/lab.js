import { chapters, labels } from './models.js';
import { answers } from './answers.js';
import { fmt, pick, sumsPlot, pieces, integrand, primitive } from './plots.js';
import { cap, defaultK, fromPointer, improper } from './improper.js';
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

let q,
  m,
  x,
  p,
  mode,
  grid,
  main,
  second,
  marks,
  frame,
  playing = false;
const rows = () => chapters[q.key];
const modes = {
  L: '左端',
  R: '右端',
  M: '中点',
  T: '梯形',
  signed: '有向',
  total: '面积',
  family: '原函数族',
  single: '单条',
  ftc: '端点差',
  slope: '切线',
  trend: '增减',
  bend: '凹向',
};
const graphIds = ['plot', 'accumulation'];
const plain = (id, s) => {
  if ($(id).textContent !== s) $(id).textContent = s;
};
const formula = (id, s) => {
  if ($(id).dataset.math !== s) {
    $(id).dataset.math = s;
    $(id).innerHTML = id === 'principle' ? eq(s) : math(s);
    fit();
  }
};
const number = (t, d = 5) => (typeof t === 'number' ? fmt(t, d) : t);
const tex = (n) => {
  if (n === Math.PI / 2) return '\\pi/2';
  if (n === Math.PI) return '\\pi';
  if (Math.abs(n - 1 / 3) < 1e-12) return '1/3';
  if (Math.abs(n + 5 / 3) < 1e-12) return '-5/3';
  return String(+n.toPrecision(6));
};
function display({
  expression,
  principle,
  summary,
  description,
  answer,
  values,
  lower,
  total,
  position,
  caption,
  legend,
}) {
  formula('expression', expression);
  if (lower) formula('primitive', lower);
  if (m.kind === 'sum' && !m.t) {
    const [method, result] = summary.split(' = ');
    $('bounds').innerHTML = method[0] + '<sub>' + method.slice(1) + '</sub> = ' + result;
  } else plain('bounds', summary);
  plain('total', total || '');
  plain('hint', description);
  plain('caption', caption);
  plain('slope', answer);
  plain('pos', position);
  formula('principle', principle);
  $('numbers').innerHTML = values
    .map(
      ([key, value]) =>
        `<div class="entry"><span>${key}</span><strong>${number(value, 6)}</strong></div>`,
    )
    .join('');
  const key = JSON.stringify(legend);
  if ($('legend').dataset.key !== key) {
    $('legend').dataset.key = key;
    $('legend').innerHTML = legend
      .map(([color, label]) => `<span style="--tone:${color}">${label}</span>`)
      .join('');
  }
}
function init() {
  stop();
  q =
    Object.values(chapters)
      .flat()
      .find((r) => r.hash === location.hash) || chapters['L7.1'][0];
  const { key, edition, topic, group, long, title } = q;
  grid = true;
  press($('gridBtn'), true);
  for (const btn of ['standard', 'long']) {
    press($(btn), edition === btn);
    $(btn).onclick = () => {
      if (edition === btn) return;
      const map = {
        'L7.1': '6.2',
        'L7.2': '6.3',
        'L8.1': '6.6',
        'L8.2': '6.7',
        'L8.3': '6.7',
        6.1: 'L7.1',
        6.2: 'L7.1',
        6.3: 'L7.2',
        6.5: 'L8.1',
        6.6: 'L8.1',
        6.7: 'L8.2',
        6.13: 'L8.2',
      };
      goto(chapters[map[key]][0].hash);
    };
  }
  $('chapter').innerHTML = Object.keys(labels)
    .filter((k) => k.startsWith('L') === long)
    .map((k) => `<option value="${k}">${k.replace('L', '')} · ${labels[k]}</option>`)
    .join('');
  $('chapter').value = key;
  $('chapter').onchange = (e) => goto(chapters[e.target.value][0].hash);
  document.title = topic + ' · ' + title + ' | 积分实验室';
  plain('title', title);
  plain('num', (long ? '长课版' : '标准版') + ' ' + topic + '　·　第 ' + group + ' 组');
  $('num').href = $('back').href =
    '../' +
    (long ? 'long-' : '') +
    'unit-' +
    topic.split('.')[0] +
    '-notes/' +
    topic +
    '.html#q-' +
    group;
  const count = rows().length;
  $('questions').innerHTML =
    `<div class="subrow" style="--cols:${count <= 8 ? count : Math.ceil(count / 2)}">` +
    rows()
      .map(
        (r) =>
          `<button data-hash="${r.hash}" title="${r.title}" aria-label="第 ${r.group} 组 ${r.title}" aria-pressed="${r === q}">${r.group}</button>`,
      )
      .join('') +
    '</div>';
  for (const e of all('[data-hash]')) e.onclick = () => goto(e.dataset.hash);
  $('solution').innerHTML = answers[key][group - 1]
    .map(
      (s) =>
        '<div>' +
        s
          .split(/\\\((.*?)\\\)/g)
          .map((v, i) => (i % 2 ? math(v) : v.replaceAll('<', '&lt;')))
          .join('') +
        '</div>',
    )
    .join('');
  $('solution').hidden = true;
  $('reveal').setAttribute('aria-expanded', 'false');
  $('parts').hidden = q.parts.length <= 1;
  $('parts').innerHTML = q.parts
    .map((r, i) => `<button data-part="${i}">${r.label || ''}</button>`)
    .join('');
  for (const e of all('[data-part]')) e.onclick = () => choose(+e.dataset.part);
  $('questions').closest('aside').scrollTop = 0;
  choose(0);
}
function choose(i) {
  stop();
  const old = m;
  m = q.parts[i];
  const { kind, t } = m;
  for (const e of all('[data-part]')) press(e, +e.dataset.part === i);
  let choices = [];
  if (kind === 'sum')
    choices = t && (m.customers || t[1] !== 3) ? ['L', 'R', 'T'] : ['L', 'R', 'M', 'T'];
  else if (kind === 'anti') choices = ['family', 'single'];
  else if (kind === 'def') choices = ['ftc', 'slope'];
  else if (kind === 'behavior') choices = ['trend', 'bend'];
  else if (kind !== 'imp') choices = ['signed', 'total'];
  mode = m.mode || choices[0];
  if (kind === 'behavior' && [2, 4].includes(q.group)) mode = 'bend';
  $('modes').hidden = !choices.length;
  $('modes').innerHTML = choices
    .map((choice) => `<button data-mode="${choice}">${modes[choice]}</button>`)
    .join('');
  for (const e of all('[data-mode]'))
    e.onclick = () => {
      stop();
      mode = e.dataset.mode;
      if (m.t) x = mode === 'M' ? 2 : 4;
      configure();
    };
  x =
    kind === 'sum'
      ? q.key === '6.3' && q.group === 6 && q.parts.includes(old) && old !== q.parts[i]
        ? x
        : t && mode === 'M'
          ? 2
          : m.n
      : kind === 'imp'
        ? defaultK(m)
        : m.b;
  p =
    kind === 'sum'
      ? 1
      : kind === 'imp'
        ? m.p || defaultK(m)
        : kind === 'anti'
          ? m.anchor
            ? m.anchor[1] - m.F(m.anchor[0])
            : 0
          : (m.k ?? m.split ?? (m.family ? 0 : m.a));
  $('proof').hidden = !['imp', 'def', 'anti', 'behavior'].includes(kind);
  $('charts').classList.toggle('split', !$('proof').hidden);
  $('plot').style.cursor = m.horizontal ? 'ns-resize' : 'ew-resize';
  configure();
}
function configure() {
  const { kind, lo, hi, t, variable = 'x', cuts = [], anchor } = m;
  second = null;
  if (kind === 'sum') {
    const n = mode === 'M' ? 2 : 4;
    main = t ? ['累计段数', 1, n, 1] : ['分段数 n', 1, 96, 1];
    if (!t) second = ['查看第 i 段', 1, x, 1];
    marks = t ? Array.from({ length: n }, (_, j) => j + 1) : [2, 4, 6, 12, 32, 96];
  } else if (kind === 'imp') {
    main = [
      m.type.startsWith('exp') ? '距离 r' : m.type === 'pole' ? '右侧 k' : '指数 k',
      0,
      cap(m),
      0.01,
    ];
    marks = cap(m) === 6 ? [0, 1, 2, 3, 4, 6] : cap(m) === 3 ? [0, 0.5, 1, 2, 3] : [0, 1, 2, 3, 4];
    if (m.vary) second = ['指数 p', 0.5, 4, 0.05];
    if (m.type === 'pole') second = ['左侧 k', 0, 4, 0.01];
  } else {
    main = [
      kind === 'behavior' ? '上限 t' : kind === 'anti' ? '动点 ' + variable : '终点 ' + variable,
      lo,
      hi,
      'any',
    ];
    const pivots =
      kind === 'behavior'
        ? [0, 2, 3, 4, 4 + Math.SQRT2, 6]
        : [
            lo,
            ...(anchor ? [anchor[0]] : [m.a]),
            ...(cuts.length > 4 ? [4, 8] : cuts),
            ...(lo < 0 && hi > 0 ? [0] : []),
            m.b,
            hi,
          ];
    marks = [...new Set(pivots)].sort((a, b) => a - b);
    if (kind === 'anti') second = ['积分常数 C', -12, 12, 'any'];
    else if (m.family) second = ['曲线形状', -2, 2, 0.05];
    else if (m.k) second = ['倍数 k', -4, 4, 0.25];
    else if (m.split) second = ['分割点 c', lo, hi, 'any'];
    else if (kind !== 'behavior') second = ['起点 a', lo, hi, 'any'];
  }
  for (const e of all('[data-mode]')) press(e, e.dataset.mode === mode);
  $('second').hidden = !second;
  $('settings').hidden = !second && $('parts').hidden;
  for (const [id, s] of [
    ['where', main],
    ['param', second],
  ]) {
    if (!s) continue;
    const [name, min, max, step] = s;
    Object.assign($(id), { min, max, step });
    $(id).labels[0].textContent = name;
  }
  $('marks').innerHTML =
    marks
      .map(
        (z, j) =>
          `<button data-mark="${j}">${abs(abs(z) - Math.PI) < 1e-7 ? (z < 0 ? '−π' : 'π') : abs(abs(z) - Math.PI / 2) < 1e-7 ? (z < 0 ? '−π/2' : 'π/2') : fmt(z, 3)}</button>`,
      )
      .join('') + '<button id="original">原题</button>';
  for (const e of all('[data-mark]'))
    e.onclick = () => {
      stop();
      setX(marks[+e.dataset.mark]);
    };
  $('original').onclick = () => {
    const i = q.parts.indexOf(m);
    m = null;
    choose(i);
  };
  redraw();
}
function setX(value) {
  const [, lo, hi, step] = main;
  x = min(hi, max(lo, step === 'any' ? value : round(value / step) * step));
  redraw();
}
$('where').oninput = (e) => {
  stop();
  setX(+e.target.value);
};
$('param').oninput = (e) => {
  stop();
  p = +e.target.value;
  if (m.anchor) {
    const goal = m.anchor[1] - m.F(m.anchor[0]);
    if (abs(p - goal) < 0.11) p = goal;
  }
  redraw();
};
const chartNames = {
  blue: '#186497',
  teal: '#047665',
  purple: '#69508c',
  red: '#ac393a',
  orange: '#c15417',
};
const { blue, teal, purple, red, orange } = chartNames;
function drawSums() {
  const { lo, hi, t, y, f, F, customers } = m,
    tab = !!t;
  const n = tab ? (mode === 'M' ? 2 : 4) : x;
  const tr = mode === 'T',
    mid = mode === 'M';
  const cells = [];
  for (let j = 0; j < n; j++) {
    const h = mid ? 2 : 1;
    const l = tab ? t[j * h] : lo + (j * (hi - lo)) / n,
      r = tab ? t[(j + 1) * h] : lo + ((j + 1) * (hi - lo)) / n;
    const c = mode === 'R' ? r : mid ? (l + r) / 2 : l;
    const v = tab ? y[t.indexOf(c)] : f(c);
    const yr = tr ? (tab ? y[j + 1] : f(r)) : v;
    cells.push({ l, r, p: c, v, yl: v, yr, value: ((r - l) * (v + yr)) / 2 });
  }
  const i = (tab ? x : p) - 1,
    cell = cells[i];
  const s = cells.slice(0, tab ? x : n).reduce((a, c) => a + c.value, 0);
  const exact = F ? F(hi) - F(lo) : null,
    err = s - exact;
  sumsPlot($('plot'), grid, m, mode, cells, i);
  const samplePos = mode === 'L' ? 'x_{i-1}' : mode === 'R' ? 'x_i' : T`\frac{x_{i-1}+x_i}2`;
  let principle = tab
    ? tr
      ? T`A_i=\Delta t_i\,\frac{R(t_{i-1})+R(t_i)}{2}`
      : T`A_i=\Delta t_i\, R(c_i)`
    : tr
      ? T`T_n=\sum_{i=1}^n\frac{f(x_{i-1})+f(x_i)}2\,\Delta x`
      : T`${mode}_n=\sum_{i=1}^n f\!\left(${samplePos}\right)\Delta x`;

  // Show the actual change of variables for each of the summation exercises.
  if (q.key === '6.3' && mode === 'R') {
    const term = [
      T`x_i=-1+\frac{7i}n,\quad \Delta x=\frac7n`,
      T`A_i=\frac7n f\!\left(-1+\frac{7i}n\right)`,
      T`R_n=\frac7n\sum_{i=1}^n f\!\left(-1+\frac{7i}n\right)`,
      T`\lim_{n\to\infty} R_n=\int_{-1}^6 f(x)\,dx`,
      T`R_n=\frac4n\sum_{i=1}^n\left[\left(2+\frac{4i}n\right)^2-3\right]`,
      T`R_n=\frac6n\sum_{i=1}^n\left(4+\frac{6i}n\right)^2`,
      T`R_n=\sum_{i=1}^n\frac{2/n}{3+2i/n}`,
      T`R_n=\frac1n\sum_{i=1}^n\cos\frac in`,
    ][q.group - 1];
    principle = term;
  }
  if (q.key === 'L7.2' && q.group === 2 && !tr)
    principle = T`\lim_{n\to\infty}${mode}_n=\int_1^3 (x^2+1)\,dx`;
  const width = cell.r - cell.l;
  const values = [
    ['第 ' + (i + 1) + ' 段', ['[', fmt(cell.l), ', ', fmt(cell.r), ']'].join('')],
    ['宽度', width],
    tr ? ['两端均高', (cell.yl + cell.yr) / 2] : ['取样点', cell.p],
    ['这一段的贡献', cell.value],
  ];
  const unit = tab ? (customers ? ' 人' : ' gal') : '';
  if (tab) {
    values.push(['累计估值', fmt(s) + unit]);
    if (m.init) values.push(['加上初始 200 人', fmt(s + m.init) + ' 人']);
  } else if (F) {
    values.push(
      ['准确积分', exact],
      [abs(err) < 1e-10 ? '误差' : err < 0 ? '低估' : '高估', abs(err)],
    );
  } else values.push(['当前示意和', s]);
  const summary = tab ? '累计 ' + x + ' / ' + n + ' 段' : mode + n + ' = ' + fmt(s, 6);
  let hint = tab
    ? customers
      ? '表格只给出这些时刻的速率。' +
        (m.init ? '总人数要加上起初已服务的 200 人。' : '每段平均速率乘该段时长，逐段累加。')
      : '流量递增，左端点和给出下界，右端点和给出上界。' +
        (mid ? '用两段宽 6 的区间才能取到表中的中点。' : '表中没有给出区间内部的曲线。')
    : m.hint ||
      (m.demo ? '依原图重建的示意曲线。着重观察分段和取样位置。' : '') +
        (q.key === '6.3'
          ? '从左端 a 出发，第 i 个右端点是 a + iΔx。分段越细，和越接近定积分。'
          : tr
            ? '比较弦与曲线的位置。弦在上方的区间会高估，弦在下方的区间会低估。'
            : '拖动图形查看单个矩形。改变分段数，比较估值与曲线下的有向积分。');
  if (q.key === '6.3' && !m.hint) {
    const tips = [
      '选择右端点，观察横轴下方的矩形如何贡献负值。',
      '增大 n，观察宽度趋于零。每块矩形也变窄，但总和不必趋于零。',
      '选中一段，找出求和中的第 i 项。分段等宽时可以把宽度提出求和号。',
      '从有限个矩形出发，令分段数趋向无穷。积分记录这列和的极限。',
      '从 2 开始，每次前进 4/n，再代入函数。',
      '',
      '每个分母都能写成 3 加当前取样点。',
      '10 表示分段数。尝试更多矩形，比一比余弦曲线下的准确面积。',
    ];
    hint = (m.demo ? '按题图示意。' : '') + tips[q.group - 1];
  }
  if (q.key === 'L7.2' && [1, 2].includes(q.group))
    hint =
      q.group === 1
        ? '拖动图中选中的矩形。每一项都是取样高度乘以区间宽度。'
        : '同一个积分可以用不同的和逼近。先增大分段数，再比较不同方法的误差。';
  display({
    expression: tab
      ? T`R(t)\quad(\mathrm{${customers ? 'people/h' : 'gal/min'}})`
      : m.name === 'f(x)' || m.name === 'g(x)'
        ? m.name
        : 'f(x)=' + m.name,
    principle,
    summary,
    description: hint,
    answer: tab ? fmt(s + (m.init || 0)) + unit : 'Δx = ' + fmt((hi - lo) / n),
    values,
    position: String(x),
    caption: (m.demo ? '示意 · ' : '') + modes[mode] + (tr ? '和' : '取样'),
    legend: tab
      ? [
          [blue, '表格数据'],
          [teal, '已累计'],
          [orange, '当前段'],
        ]
      : [
          [blue, m.demo ? '示意曲线' : '被积函数'],
          [teal, tr ? '梯形' : '矩形'],
          ['#d9875a', '局部差异'],
          [orange, '当前段'],
        ],
  });
}

function drawArea() {
  const {
    kind,
    horizontal,
    unit = '',
    name,
    variable: v = 'x',
    symbol = 'f',
    out = 'F',
    anchor,
    chain,
  } = m;
  const anti = kind === 'anti',
    def = kind === 'def',
    behavior = kind === 'behavior',
    totalMode = mode === 'total';
  const a = m.k || m.split || m.family || anti || behavior ? m.a : p,
    b = x;
  const factor = m.k ? p : 1;
  const f = (t) => factor * m.f(t, p),
    F = (t) => factor * m.F(t, p);
  const d = f(b),
    sum = F(b) - F(a);
  const parts = anti ? [] : pieces(m, f, F, a, b);
  const geometric = parts.reduce((r, part) => r + abs(part.value), 0);
  const split = m.split ? p : undefined;
  integrand($('plot'), grid, m, f, parts, a, b, totalMode, split);
  const base = horizontal ? 'x=' : symbol + '(' + v + ')=';
  const expression =
    m.symbol === 'v' && m.unit === 'mi'
      ? T`v(t)=60\;\mathrm{mi/h}`
      : behavior
        ? 'f(t)'
        : m.k
          ? 'k f(x)'
          : m.family || m.components || name.endsWith('(' + v + ')')
            ? name
            : base + name;
  const label = (t) => fmt(t, 5) + (unit ? ' ' + unit : '');
  const bounds = 'a = ' + fmt(a, 4) + '　b = ' + fmt(b, 4);
  const interval = (low, high, form, variable = v) =>
    T`\int_{${tex(low)}}^{${tex(high)}} ${form}\,d${variable}`;
  const upper = fmt(b, 5);
  const wrap = (opts) =>
    display({ position: upper, summary: bounds, expression, description: m.hint, ...opts });
  if (anti || behavior || def) {
    const extra = anti ? p : behavior ? m.offset - F(a) : 0;
    const G = (z) => F(z) + extra;
    const slope = d * (chain ? 0.5 : 1);
    const ghost = anti && mode === 'family' ? F : null;
    primitive($('accumulation'), grid, m, G, a, b, slope, ghost);
    const legend = [
      [blue, '被积函数'],
      [purple, behavior ? '累积函数' : '原函数'],
      [orange, '切线'],
    ];
    if (behavior) {
      const input = chain ? 2 * (b - 5) : b;
      const extrema = abs(d) < 1e-8 ? (b < 4 ? '极大值' : '极小值') : d > 0 ? '递增' : '递减';
      const bend =
        abs(b - 4) < 0.00001
          ? '拐点'
          : b === 2 || b === 6
            ? '分段点'
            : b > 4 && b < 6
              ? '凹向上'
              : b > 2 && b < 4
                ? '凹向下'
                : '线性段';
      const trend = mode === 'trend' ? extrema : bend;
      const lower = chain ? T`g(x)=\int_0^{x/2+5}f(t)\,dt` : T`g(x)=5+\int_1^x f(t)\,dt`;
      const principle = chain
        ? T`g'(x)=\tfrac12 f(x/2+5)`
        : mode === 'trend'
          ? T`g'(x)=f(x)`
          : T`g''(x)=f'(x)\quad\text{(where defined)}`;
      const description = chain
        ? '上限每前进 1 个单位，输入 x 需要增加 2 个单位。观察 g 的切线在哪里从正斜率变为负斜率。'
        : (mode === 'trend'
            ? '上图经过横轴并变号时，下图改变增减方向。'
            : '上图递增时，下图切线的斜率增大。上图在 4 附近由减转增，下图改变凹向。') +
          '曲线段按原图示意。';
      wrap({
        summary: '上限 t = ' + upper,
        lower,
        total: 'g(x) = ' + fmt(G(b)),
        answer: trend,
        caption: '累积函数 · 示意',
        principle,
        description,
        values: [
          ['输入 x', input],
          ['上限 t', b],
          ['高度 f(t)', d],
          ['斜率 g′(x)', slope],
          ['函数值 g(x)', G(b)],
        ],
        legend,
      });
    } else if (anti) {
      const lower = out + '(' + v + ')=' + m.prim + '+C';
      const values = [
        [v, b],
        [symbol + '(' + v + ')', d],
      ];
      if (m.acc) values.push(['加速度 a(t)', m.acc(b)]);
      if (anchor) {
        values.push(
          ['给定点', '(' + fmt(anchor[0]) + ', ' + fmt(anchor[1]) + ')'],
          ['偏离初值', G(anchor[0]) - anchor[1]],
          ['净变化', G(b) - G(anchor[0])],
        );
        legend.push([teal, '给定点']);
      }
      values.push([out + '(' + v + ')', label(G(b))]);
      wrap({
        summary: symbol + '(' + v + ') = ' + fmt(d),
        lower,
        total: out + '(' + v + ') = ' + fmt(G(b)),
        answer: 'C = ' + fmt(p),
        caption: anchor ? '初值确定一条曲线' : '同一导数，不同常数',
        principle: anchor
          ? T`C=${out}(${tex(anchor[0])})-\left(${tex(F(anchor[0]))}\right)`
          : T`\frac{d}{d${v}}\left[${m.prim}+C\right]=${m.name}`,
        values,
        description:
          m.hint ||
          (anchor
            ? '移动积分常数，让曲线通过圆环标出的已知点。按「原题」恢复准确常数。'
            : '拖动常数 C，原函数上下平移。相同位置的切线斜率始终相同。'),
        legend,
      });
    } else {
      wrap({
        lower: 'F(x)=' + m.prim,
        total: 'F(b) = ' + fmt(F(b)),
        answer: 'ΔF = ' + fmt(sum),
        caption: mode === 'ftc' ? '终值减去初值' : '切线斜率与高度',
        principle: mode === 'ftc' ? T`\int_a^b f(x)\,dx=F(b)-F(a)` : T`F'(b)=f(b)`,
        values: [
          ['下限处 F(a)', F(a)],
          ['上限处 F(b)', F(b)],
          ['斜率 F′(b)', d],
          ['积分值', sum],
        ],
        description:
          mode === 'ftc'
            ? '在上图拖动终点，用右侧滑杆移动起点。上图的有向积分等于下图两个端点的纵坐标之差。'
            : '上图的当前高度是下图原函数的切线斜率。',
        legend,
      });
    }
    return;
  }
  const integrandName = m.k
    ? 'k f(x)'
    : m.components || m.family
      ? name
      : horizontal
        ? name
        : name.endsWith('(' + v + ')')
          ? name
          : symbol + '(' + v + ')';
  let principle = totalMode
    ? interval(min(a, b), max(a, b), T`\left|${integrandName}\right|`)
    : interval(a, b, m.components || m.family ? '(' + integrandName + ')' : integrandName);
  if (
    !totalMode &&
    !m.components &&
    !m.family &&
    !m.k &&
    name !== 'f(x)' &&
    !m.symbol &&
    !m.horizontal
  ) {
    const form = ['g(x)', '1/x'].includes(name) ? name : T`\left(${name}\right)`;
    principle = interval(a, b, form);
  }
  const capText = m.demo ? '面积示意' : totalMode ? '几何面积' : '有向积分';
  let values = [];
  if (m.split) {
    principle = T`\int_a^b f=\int_a^c f+\int_c^b f`;
    values.push(['起点到 c', F(p) - F(a)], ['c 到终点', F(b) - F(p)]);
  } else if (m.components) {
    values.push(['f 的积分', (b * b - a * a) / 2], ['g 的积分', 3 * (b - a) - (b * b - a * a) / 2]);
  } else if (m.family) {
    values.push(['给定 ∫ f · [−2, 1]', 4], ['给定 ∫ f · [1, 5]', -3], ['给定 ∫ g · [−2, 1]', 8]);
  } else if (m.k) values.push(['原积分', m.F(b) - m.F(a)], ['倍数 k', factor]);
  else
    values.push(['正贡献', label((geometric + sum) / 2)], ['负贡献', label((sum - geometric) / 2)]);
  if (m.distance) values.push(['积分的绝对值', label(abs(sum))]);
  values.push(['有向积分', label(sum)], [m.unit === 'cm' ? '行程' : '几何面积', label(geometric)]);
  if (!totalMode) {
    const [net, total] = values.splice(-2);
    values.push(total, net);
  }
  wrap({
    principle,
    values,
    answer: (totalMode ? 'A = ' : 'I = ') + label(totalMode ? geometric : sum),
    caption: capText,
    description:
      m.hint ||
      (totalMode
        ? '负值部分绕横轴翻转，面积都按正值累加。'
        : '改变上下限的顺序，观察有向积分的符号。切换到「面积」比较几何面积。'),
    legend: [
      [blue, m.demo || m.family ? '示意曲线' : '被积函数'],
      ...(totalMode
        ? [[teal, '几何面积']]
        : [
            [teal, '正贡献'],
            [red, '负贡献'],
          ]),
      [orange, '终点'],
    ],
  });
}
function redraw() {
  if (!m) return;
  if (m.kind === 'sum' && !m.t) {
    p = min(p, x);
    $('param').max = x;
  }
  $('where').value = x;
  for (const id of ['where', 'param']) {
    const el = $(id);
    el.style.setProperty(
      '--pct',
      (100 * ((id === 'where' ? x : p) - Number(el.min))) /
        max(0.0001, Number(el.max) - Number(el.min)) +
        '%',
    );
  }
  if (second) {
    $('param').value = p;
    $('val').value = fmt(p, 4);
  }
  for (const e of all('[data-mark]')) press(e, abs(marks[+e.dataset.mark] - x) < 0.00001);
  if (m.kind === 'sum') drawSums();
  else if (m.kind === 'imp') display(improper(m, x, p, $('plot'), $('accumulation'), grid));
  else drawArea();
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
  const [, lo, hi, step] = main,
    start = performance.now(),
    duration = m.t ? 4000 : m.kind === 'sum' ? 12000 : 9500;
  const initial = x >= hi - 0.00001 || m.kind === 'sum' ? lo : x;
  let last = -100;
  function tick(now) {
    if (!playing) return;
    if (now - last > 35) {
      const next = initial + ((hi - lo) * (now - start)) / duration;
      if (step !== 1 || x !== round(next)) setX(next);
      if (next >= hi) {
        stop();
        return;
      }
      last = now;
    }
    frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
}
$('moveBtn').onclick = play;
for (const id of graphIds) {
  const el = $(id);
  function seek(e) {
    const t = pick(el, e);
    if (t === undefined) return;
    if (m.kind === 'sum') {
      if (m.t) {
        const j = m.t.findIndex((u) => u >= t);
        setX(mode === 'M' ? Math.ceil(j / 2) : j);
      } else {
        p = min(x, max(1, Math.ceil((x * (t - m.lo)) / (m.hi - m.lo))));
        redraw();
      }
    } else if (m.kind === 'imp') {
      const v = fromPointer(m, t, id === 'accumulation');
      if (
        m.type === 'pole' &&
        ((id === 'plot' && t < 0) ||
          (id === 'accumulation' &&
            e.clientY >= el.getBoundingClientRect().top + el.clientHeight / 2))
      ) {
        p = min(4, max(0, round(100 * v) / 100));
        redraw();
      } else setX(v);
    } else {
      const u = m.chain && id === 'accumulation' ? t / 2 + 5 : t;
      const close = marks.find((v) => abs(v - u) < 0.012 * (m.hi - m.lo));
      setX(close ?? u);
    }
  }
  el.onpointerdown = (e) => {
    stop();
    el.setPointerCapture(e.pointerId);
    seek(e);
  };
  el.onpointermove = (e) => {
    if (el.hasPointerCapture(e.pointerId)) seek(e);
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
  if (
    e.target.tagName === 'SELECT' ||
    (e.target.tagName === 'BUTTON' && k === ' ' && e.target.id !== 'moveBtn')
  )
    return;
  if (k.startsWith('arrow') && ['INPUT', 'SELECT'].includes(e.target.tagName)) return;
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
