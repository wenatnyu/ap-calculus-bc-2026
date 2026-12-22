import { analysis } from './analysis.js';
import { derivatives } from './derivatives.js';
import { notes } from './answers.js';
import { draw, pick, domain, values, fmt, label, near, clamp } from './plots.js';
const $ = (id) => document.getElementById(id),
  all = (s) => [...document.querySelectorAll(s)];
const { abs, min, max, round, sign } = Math,
  T = String.raw,
  finite = Number.isFinite;
const math = (s) => katex.renderToString(s, { throwOnError: true, strict: false });
const eq = (s) => '<div class="eq">' + math(T`\displaystyle ` + s) + '</div>';
const press = (el, on) => el.setAttribute('aria-pressed', String(on));
const button = (txt, i, selected = false) =>
  `<button data-i="${i}" aria-pressed="${selected}">${txt}</button>`;
function icon(el, id) {
  if (el.dataset.icon === id && el.firstElementChild) return;
  el.dataset.icon = id;
  el.setAttribute('aria-label', el.title);
  el.innerHTML = '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
}
all('button[data-icon]').forEach((el) => icon(el, el.dataset.icon));
function fit() {
  for (const el of all('.eq,.legend .name,#solution .inline')) {
    el.style.fontSize = '';
    if (el.clientWidth && el.scrollWidth > el.clientWidth + 1) {
      const px = parseFloat(getComputedStyle(el).fontSize);
      el.style.fontSize = (px * (el.clientWidth - 1)) / el.scrollWidth + 'px';
    }
  }
}
const lessons = { ...derivatives, ...analysis },
  titles = {
    sec: '割线',
    tan: '切线',
    dual: '双图',
    triple: '三图',
    sides: '左右差商',
    local: '放大',
    table: '数据点',
    mvt: '中值定理',
    ivt: '介值定理',
  };
let q,
  topic,
  edition,
  lesson,
  index,
  s,
  grid = true,
  playing = 0;
function goto(n) {
  location.hash = topic + '/' + n;
}
function init() {
  stop();
  const [version, section, id] = location.hash.slice(1).split('/');
  topic = lessons[version + '/' + section] ? version + '/' + section : 'long/5.1';
  [edition, lesson] = topic.split('/');
  const rows = lessons[topic];
  index = Number.isInteger(+id) && +id > 0 && +id < rows.length ? +id : 1;
  q = rows[index];
  $('edition').value = edition;
  $('topic').innerHTML = Object.keys(lessons)
    .filter((t) => t.startsWith(edition + '/'))
    .map((t) => `<option value="${t}">${t.split('/')[1]} · ${lessons[t][0]}</option>`)
    .join('');
  $('topic').value = topic;
  const url =
    '../' +
    (edition === 'long' ? 'long-' : '') +
    'unit-' +
    lesson[0] +
    '-notes/' +
    lesson +
    '.html#q-' +
    index;
  $('num').href = $('back').href = url;
  $('title').textContent = q.title;
  document.title = lesson + ' · ' + q.title + ' | 导数与函数分析实验室';
  $('questions').innerHTML = rows
    .slice(1)
    .map((r, j) => button(r.label, j + 1, index === j + 1))
    .join('');
  $('questions').style.setProperty(
    '--cols',
    rows.length < 6 ? rows.length - 1 : rows.length === 7 ? 3 : 4,
  );
  $('hint').textContent = q.hint;
  $('solution').hidden = true;
  $('reveal').setAttribute('aria-expanded', 'false');
  $('solution').innerHTML = notes[topic][index - 1]
    .map(([name, text]) => {
      const answer = text
        .replace(/\\\((.*?)\\\)/gs, (_, tex) =>
          tex.length > 20 || tex.includes('begin{') ? eq(tex) : math(tex),
        )
        .replaceAll('</div>。', '</div>');
      return '<article><b>' + name + '</b><div>' + answer + '</div></article>';
    })
    .join('');
  $('variants').innerHTML =
    q.models.length < 2
      ? ''
      : q.models.map((m, j) => button(m.tag ?? '图 ' + (j + 1), j, j === 0)).join('');
  document.querySelector('aside').scrollTop = 0;
  choose(0);
}
function choose(j, mode) {
  stop();
  const m = q.models[j];
  const kind = m.mode || q.mode;
  mode = mode || kind;
  const possible = {
    sec: ['sec', 'tan', 'dual'],
    tan: ['tan', 'sec', 'dual'],
    dual: ['dual', 'tan', 'triple'],
    triple: ['triple', 'dual', 'tan'],
    local: ['local', 'tan', 'dual'],
    sides: ['sides', 'dual', 'tan'],
    mvt: ['mvt', 'dual'],
    ivt: ['ivt', 'dual'],
    table: ['table'],
  }[kind].filter((v) => v !== 'triple' || m.e);
  let c = m.c ?? m.x,
    x = m.x;
  if (mode === 'sec' && m.c == null) x = c + (m.b - c) * 0.36;
  if (mode === 'local') x = c + (m.b - c) * 0.45;
  if (mode !== 'sec' && mode !== 'local' && mode !== 'table' && m.c != null) x = c;
  const [lo, hi] = m.interval ?? [m.a, m.b];
  s = { m, x, c, j, mode, z: 1, h: (m.b - m.a) * 0.05, shift: 0, grid };
  if (mode === 'mvt' || mode === 'ivt') s.x = clamp(x, lo, hi);
  all('#variants button').forEach((b, k) => press(b, k === j));
  $('num').innerHTML =
    '<span>' +
    (edition === 'long' ? '长课版' : '标准版') +
    ' ' +
    lesson +
    '</span><span>' +
    index +
    ' / ' +
    (lessons[topic].length - 1) +
    (m.demo ? ' · 示意' : '') +
    '</span>';
  $('modes').innerHTML =
    possible.length < 2 ? '' : possible.map((v) => button(titles[v], v, mode === v)).join('');
  const count = mode === 'triple' ? 3 : mode === 'dual' || mode === 'mvt' ? 2 : 1;
  $('charts').style.setProperty('--count', count);
  const variable = m.variable || 'x';
  s.names = m.names ?? ['f', 'f′', 'f″'];
  $('charts').innerHTML = Array.from({ length: count }, (_, i) => {
    const raw = [m.tex, m.deriv, m.second][i];
    let tex = raw || s.names[i].replaceAll('′', "'") + '(' + variable + ')';
    if (raw && !raw.includes('=') && !/^[A-Za-z]\(.\)$/.test(raw) && !raw.startsWith('\\text'))
      tex = s.names[i].replaceAll('′', "'") + '(' + variable + ')=' + raw;
    const given = i === m.given ? '已知 · ' : '';
    return `<section data-layer="${i}"><div class="legend"><span class="name"><i class="key"></i>${given}${math(tex)}</span><span class="value"></span></div>
   <div class="drawing"><svg id="${['plot', 'derivative', 'secondDerivative'][i]}" role="img" aria-label="${s.names[i]} 图像，可拖动横坐标"></svg></div></section>`;
  }).join('');
  s.plots = all('.drawing svg');
  s.readouts = all('.legend .value');
  for (const svg of s.plots) pointer(svg);
  const showAdj =
    mode === 'sec' || mode === 'table' || mode === 'sides' || (m.given === 1 && m.tex === 'f(x)');
  $('adjust').hidden = !showAdj;
  $('settings').hidden = !showAdj && q.models.length < 2;
  $('adjustLabel').textContent =
    mode === 'sides' ? '左右间距 h' : mode === 'table' || mode === 'sec' ? '起点 a' : '竖直平移';
  $('center').max = mode === 'table' ? m.marks.length - 1 : 10000;
  $('center').value =
    mode === 'table'
      ? m.marks.indexOf(c)
      : mode === 'sides'
        ? 7500
        : mode === 'sec'
          ? ((c - m.a) / (m.b - m.a)) * 10000
          : 5000;
  $('where').max = m.table ? m.marks.length - 1 : 10000;
  $('parameter').textContent = m.table
    ? '终点 x'
    : mode === 'ivt' || mode === 'mvt'
      ? '动点 c'
      : variable === 't'
        ? '时间 t'
        : mode === 'sec'
          ? '动点 x'
          : '位置 x';
  $('marks').innerHTML =
    mode === 'sec'
      ? button('换侧', 'flip') + button('距离 ÷10', 'near') + button('原题', 'reset')
      : mode === 'local'
        ? [1, 10, 100, 1000].map((z) => button('×' + z, z, z === 1)).join('')
        : mode === 'ivt' || mode === 'mvt'
          ? button('寻找 c', 'solve') + button('原题', 'reset')
          : m.marks.map((v, k) => button(label(v), k)).join('');
  const lists = {
    sec: [
      ['割线', 'teal'],
      ['切线', 'orange'],
    ],
    tan: [['切线', 'orange']],
    local: [['切线近似', 'orange']],
    table: [['两点割线', 'teal']],
    sides: [
      ['左割线', 'teal'],
      ['右割线', 'violet'],
      ['切线', 'orange'],
    ],
    dual: [
      ['切线', 'orange'],
      ['正值', 'gain'],
      ['负值', 'negative'],
    ],
    triple: [
      ['切线', 'orange'],
      ['正值', 'gain'],
      ['负值', 'negative'],
    ],
    mvt: [
      ['平均变化率', 'teal'],
      ['切线', 'orange'],
    ],
    ivt: [['目标高度', 'teal']],
  };
  $('legend').innerHTML = m.motion
    ? '<div id="track"><i></i></div><strong id="direction"></strong>'
    : lists[mode]
        .map(([txt, tone]) => `<span style="--tone:var(--${tone})">${txt}</span>`)
        .join('');
  if (m.motion) {
    const points = Array.from({ length: 241 }, (_, i) => m.f(m.a + (i * (m.b - m.a)) / 240));
    s.rail = [min(...points), max(...points)];
  }
  const [caption, principle] = rule();
  $('caption').textContent = caption;
  $('principle').innerHTML = principle ? eq(principle) : '';
  $('principle').hidden = !principle;
  redraw();
  fit();
}
function rule() {
  const { mode, m } = s;
  if (m.motion) return ['粒子运动', T`v(t)=x'(t),\quad a(t)=v'(t)`];
  if (mode === 'table') return ['两点的平均变化率', T`m=\frac{y_2-y_1}{x_2-x_1}`];
  if (mode === 'sec') return ['从差商到导数', T`m=\frac{f(a+h)-f(a)}h,\quad h=x-a`];
  if (mode === 'local') return ['局部线性', T`L(x)=0.001+2x`];
  if (mode === 'sides') return ['分别从左、右靠近', T`m_{\pm}=\frac{f(x\pm h)-f(x)}{\pm h}`];
  if (mode === 'ivt')
    return [
      '介值定理',
      T`${s.names[0]}(c)=${m.target},\quad ${(m.interval ?? [m.a])[0]}<c<${(m.interval ?? [0, m.b])[1]}`,
    ];
  if (mode === 'mvt')
    return ['导数中值定理', T`${s.names[0]}'(c)=\frac{${s.names[0]}(b)-${s.names[0]}(a)}{b-a}`];
  if (mode === 'tan') return ['切线方程', T`y-f(c)=f'(c)(x-c)`];
  if (mode === 'triple')
    return ['三个图像 · 同一个横坐标', T`f\xrightarrow{\ d/dx\ } f'\xrightarrow{\ d/dx\ }f''`];
  if (m.names) return ['变化率与单位', ''];
  if (m.given === 1 && m.tex === 'f(x)')
    return ['原函数可以整体平移', T`\frac{d}{dx}[f(x)+C]=f'(x)`];
  return ['切线斜率与导数', T`m_{\text{tan}}=f'(x)=\frac{dy}{dx}`];
}
function redraw() {
  if (!s) return;
  const { x, c, m, mode } = s;
  const vals = values(s);
  const { y, tangent, sec, slope, bend } = vals;
  const [a, b] = domain(s);
  $('where').value = m.table ? m.marks.indexOf(x) : (10000 * (x - a)) / (b - a);
  for (const id of ['where', 'center']) {
    const input = $(id);
    input.style.setProperty('--pct', (100 * input.value) / input.max + '%');
  }
  $('pos').textContent = label(x);
  $('where').setAttribute('aria-valuetext', label(x));
  $('at').textContent =
    mode === 'sides' ? fmt(s.h) : mode === 'sec' || mode === 'table' ? fmt(c) : fmt(s.shift);
  $('center').setAttribute('aria-valuetext', $('at').textContent);
  s.plots.forEach((el, i) => {
    draw(el, s, i, vals);
    const num = [y, slope, bend][i];
    const small = window.innerWidth < 580;
    const value = finite(num)
      ? fmt(num, small ? 3 : 5) + (m.units?.[i] ? ' ' + m.units[i] : '')
      : i === 0
        ? '无定义'
        : '不存在';
    s.readouts[i].textContent = m.table
      ? '(' + fmt(x) + ', ' + fmt(y) + ')'
      : s.names[i] + '(' + fmt(x, small ? 3 : 4) + ') = ' + value;
  });
  for (const b of all('#marks button')) {
    const i = b.dataset.i;
    if (mode === 'local') press(b, +i === s.z);
    else if (!isNaN(+i)) press(b, near(m.marks[+i], x));
    if (i === 'near') b.disabled = abs(x - c) < 1e-6;
    if (i === 'flip') b.disabled = x === c || (x > c && c === m.a) || (x < c && c === m.b);
  }
  let summary = finite(slope) ? 'm = ' + fmt(slope) : finite(y) ? '无有限导数' : '无定义';
  if (mode === 'sec' || mode === 'table') summary = 'm = ' + fmt(sec);
  if (mode === 'mvt')
    summary =
      near(slope, vals.k) && x > vals.a && x < vals.b
        ? '斜率相等'
        : '斜率差 ' + fmt(slope - vals.k);
  if (mode === 'ivt') summary = '高度差 ' + fmt(y - m.target);
  if (mode === 'local') summary = '误差 ' + fmt(abs(y - vals.f(c) - tangent * (x - c)), 6);
  if (mode === 'sides') summary = '左 ' + fmt(vals.left, 3) + '　右 ' + fmt(vals.right, 3);
  if (mode === 'dual' || mode === 'triple') {
    const phrase = !finite(y)
      ? '无定义'
      : !finite(slope)
        ? '无有限导数'
        : near(slope, 0)
          ? '水平切线'
          : slope > 0
            ? '递增'
            : '递减';
    const shape = !finite(bend)
      ? '二阶导数不存在'
      : near(bend, 0)
        ? '二阶导数为零'
        : bend > 0
          ? '凹向上'
          : '凹向下';
    summary = phrase + (mode === 'triple' && finite(y) ? ' · ' + shape : '');
  }
  if (m.motion) {
    const [low, high] = s.rail;
    $('track').firstChild.style.left = ((y - low) / (high - low)) * 100 + '%';
    $('direction').textContent = near(slope, 0) ? '静止' : slope < 0 ? '← 向左' : '向右 →';
    summary = near(slope, 0)
      ? '速度为零'
      : near(bend, 0)
        ? '加速度为零'
        : slope * bend > 0
          ? '速率增加'
          : '速率减小';
  }
  $('slope').textContent = summary;
  $('numbers').innerHTML = readings(vals);
}
function readings(v) {
  const { m, mode, x, c } = s;
  const { f, y, slope, bend, sec, tangent, left, right, a, b, k } = v;
  const pair = (key, value, kind = '') =>
    `<div class="entry"><span>${key}</span><strong class="${kind}">${value}</strong></div>`;
  const datum = (label, z, digits = 5) => pair(label, fmt(z, digits));
  const polarity = (z) => (!finite(z) ? '不存在' : near(z, 0) ? '= 0' : z > 0 ? '> 0' : '< 0');
  const trend = (name, z) => pair(name, polarity(z), z > 1e-10 ? 'gain' : z < -1e-10 ? 'loss' : '');
  const slopeEq = () => {
    if (!finite(slope)) return pair('切线', m.vertical?.includes(x) ? 'x = ' + fmt(x) : '—');
    const v = m.variable ?? 'x',
      constant = y - slope * x;
    const line = near(slope, 0)
      ? fmt(y)
      : (near(slope, 1) ? '' : near(slope, -1) ? '−' : fmt(slope)) +
        v +
        (near(constant, 0) ? '' : (constant < 0 ? ' − ' : ' + ') + fmt(abs(constant)));
    return pair('切线', 'y = ' + line);
  };
  if (mode === 'table')
    return (
      pair('起点', '(' + fmt(c) + ', ' + fmt(f(c)) + ')') +
      pair('终点', '(' + fmt(x) + ', ' + fmt(y) + ')') +
      datum('纵向变化', y - f(c)) +
      datum('横向变化', x - c) +
      pair('平均变化率', x === c ? '两点重合' : fmt(sec) + ' ' + m.unit)
    );
  if (mode === 'sec')
    return (
      pair('固定点', '(' + fmt(c) + ', ' + fmt(f(c)) + ')') +
      datum('增量 h', x - c, 7) +
      datum('纵向变化', y - f(c), 7) +
      pair('割线斜率', x === c ? '未定义' : fmt(sec, 6)) +
      datum('定点切线斜率', tangent, 6)
    );
  if (mode === 'sides')
    return (
      datum('左差商', left, 6) +
      datum('右差商', right, 6) +
      pair('导数', !finite(y) ? '函数无定义' : finite(slope) ? fmt(slope) : '不存在')
    );
  if (mode === 'local')
    return (
      datum('实际高度', y, 9) +
      datum('切线高度', f(c) + tangent * (x - c), 9) +
      datum('绝对误差', abs(y - f(c) - tangent * (x - c)), 9)
    );
  if (mode === 'mvt' || mode === 'ivt')
    return (
      pair('题设区间', '[' + fmt(a) + ', ' + fmt(b) + ']') +
      pair('端点值', fmt(f(a)) + '，' + fmt(f(b))) +
      (mode === 'ivt'
        ? datum('目标值', m.target) + datum('当前函数值', y)
        : datum('割线斜率', k) + datum('切线斜率', slope)) +
      pair('所选位置', a < x && x < b ? '区间内部' : '不在开区间内')
    );
  if (mode === 'tan')
    return datum('切点横坐标', x) + datum('切点纵坐标', y) + datum('斜率', slope) + slopeEq();
  if (m.motion)
    return (
      datum('位置', y) + datum('速度', slope) + datum('加速度', bend) + datum('速率', abs(slope))
    );
  if (mode === 'dual') return datum('函数值', y) + datum('变化率', slope) + slopeEq();
  return trend('一阶导数', slope) + trend('二阶导数', bend) + pair('切线斜率', fmt(slope));
}
function setX(value, snap = true) {
  const { m, mode, c } = s;
  const [a, b] = domain(s);
  let x = clamp(value, a, b);
  const nearest = (arr) => arr.reduce((p, q) => (abs(p - x) < abs(q - x) ? p : q));
  if (m.table) x = nearest(m.marks);
  else if (snap) {
    const key = nearest(mode === 'sec' ? [c, ...m.marks] : m.marks);
    x = abs(x - key) < (b - a) * 0.008 && key >= a && key <= b ? key : +x.toFixed(8);
  }
  s.x = x;
  redraw();
}
function pointer(svg) {
  const drag = (e) => {
    const x = pick(svg, e.clientX);
    if (x == null) return;
    stop();
    setX(x);
  };
  svg.onpointerdown = (e) => {
    svg.setPointerCapture(e.pointerId);
    drag(e);
  };
  svg.onpointermove = (e) => {
    if (svg.hasPointerCapture(e.pointerId)) drag(e);
  };
}
$('where').oninput = () => {
  stop();
  const [a, b] = domain(s);
  const v = +$('where').value;
  setX(s.m.table ? s.m.marks[v] : a + (v * (b - a)) / 10000, false);
};
$('center').oninput = () => {
  stop();
  const { m, mode } = s,
    p = +$('center').value / 10000;
  if (mode === 'sides') s.h = (m.b - m.a) * 0.05 * 10 ** ((p - 0.75) * 4);
  else if (mode === 'sec') s.c = +(m.a + p * (m.b - m.a)).toFixed(6);
  else if (mode === 'table') s.c = m.marks[+$('center').value];
  else s.shift = +(10 * p - 5).toFixed(2);
  redraw();
};
function buttons(id, handler) {
  $(id).onclick = (e) => {
    const el = e.target.closest('button');
    if (!el) return;
    stop();
    handler(el.dataset.i);
  };
}
buttons('questions', (n) => goto(n));
buttons('variants', (j) => choose(+j));
buttons('modes', (v) => choose(s.j, v));
buttons('marks', (i) => {
  const { mode, m, x, c, z } = s;
  if (i === 'reset') choose(s.j, mode);
  else if (i === 'flip') setX(2 * c - x, false);
  else if (i === 'near') setX(c + (x - c) / 10, false);
  else if (i === 'solve') setX(findPoint(), false);
  else if (mode === 'local') {
    s.z = +i;
    setX(c + ((x - c) * z) / s.z, false);
  } else setX(m.marks[+i], false);
});
// Look for sign changes only inside the prompt's prescribed interval.
// The balloon interpolant can supply more than one interior solution.
function findPoint() {
  const { m, mode } = s,
    { a, b, k } = values(s);
  const diff = mode === 'ivt' ? (x) => m.f(x) - m.target : (x) => m.d(x) - k;
  const hits = [];
  let lo = a;
  for (let i = 1; i <= 200; i++) {
    let hi = a + ((b - a) * i) / 200;
    if (hi < b && near(diff(hi), 0)) hits.push(hi);
    else if (diff(lo) * diff(hi) < 0) {
      let l = lo,
        r = hi;
      for (let n = 0; n < 52; n++) {
        const mid = (l + r) / 2;
        if (diff(l) * diff(mid) <= 0) r = mid;
        else l = mid;
      }
      hits.push((l + r) / 2);
    }
    lo = hi;
  }
  return hits.find((t) => t > s.x + 1e-7) ?? hits[0] ?? s.x;
}
$('topic').onchange = () => (location.hash = $('topic').value + '/1');
$('edition').onchange = () => {
  const next = $('edition').value;
  const map =
    edition === 'long'
      ? { 2.3: '2.4', 5.1: '5.2', 5.2: '5.3', 5.3: '5.6' }
      : {
          2.3: '2.3',
          2.4: '2.3',
          5.1: '2.3',
          5.2: '5.1',
          5.3: '5.2',
          5.4: '5.2',
          5.5: '5.1',
          5.6: '5.3',
          5.7: '5.3',
          5.8: '5.3',
          5.9: '5.3',
        };
  location.hash = next + '/' + (map[lesson] || lesson) + '/1';
};
function stop() {
  if (playing) cancelAnimationFrame(playing);
  playing = 0;
  icon($('moveBtn'), 'play');
}
function play() {
  if (playing) {
    stop();
    return;
  }
  const start = performance.now(),
    [a, b] = domain(s),
    { m, x, c, mode } = s;
  const t0 = x === b ? 0 : (x - a) / (b - a);
  const from = x !== c ? x : c >= (a + b) / 2 ? a : b;
  icon($('moveBtn'), 'pause');
  function tick(now) {
    const elapsed = (now - start) / 1000;
    if (mode === 'sec') {
      setX(c + (from - c) * 10 ** (-elapsed * 0.85), false);
      if (elapsed > 5.5) {
        stop();
        return;
      }
    } else if (m.table) {
      const list = m.marks.filter((k) => k !== c);
      setX(list[(max(0, list.indexOf(x)) + Math.floor(elapsed / 0.9)) % list.length]);
    } else setX(a + (b - a) * ((t0 + elapsed / 10) % 1), false);
    playing = requestAnimationFrame(tick);
  }
  playing = requestAnimationFrame(tick);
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
  s.grid = grid;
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
  if (e.target.tagName === 'SELECT' || (e.target.tagName === 'INPUT' && k.startsWith('arrow')))
    return;
  const move = (delta) =>
    goto(1 + ((index - 1 + delta + lessons[topic].length - 1) % (lessons[topic].length - 1)));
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
