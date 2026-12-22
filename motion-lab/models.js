const { PI, cos, sin, log1p, sqrt, abs } = Math;
const T = String.raw;
const speed = (t) => sin(0.3 * t) + log1p(t) - 2;
// Exact primitive, normalized to zero at home. Keep all turning times unrounded.
const primitive = (t) => (1 - cos(0.3 * t)) / 0.3 + (1 + t) * log1p(t) - 3 * t;
function crossing(a, b) {
  const sign = Math.sign(speed(a));
  for (let i = 0; i < 54; i++) {
    const m = (a + b) / 2;
    if (Math.sign(speed(m)) === sign) a = m;
    else b = m;
  }
  return (a + b) / 2;
}
const turns = [crossing(0, 5), crossing(10, 15), crossing(15, 20)];
const car = {
  car: true,
  expr: T`\sin(0.3t)+\ln(t+1)-2`,
  unit: 'mi',
  duration: 'min',
  a: 0,
  b: 30,
  x0: 0,
  v: speed,
  V: primitive,
  roots: turns,
  marks: [0, turns[0], 10, turns[1], 15, turns[2], 30],
};
const drive = [
  { id: 'ten', title: '10 分钟后离家多远？', time: 10 },
  { id: 'fifteen', title: '15 分钟后离家多远？', time: 15 },
  { id: 'homes', title: '两家相距多远？', time: 30 },
  { id: 'journey', title: '汽车实际行驶的路程', time: 30, mode: 'travel' },
].map((row) => ({ ...car, ...row }));
const vocabulary = {
  ...car,
  id: 'terms',
  title: '速度、速率与路程',
  time: 15,
  mode: 'travel',
  label: '辨析',
};
function linear(standard) {
  const scale = standard ? 1.5 : 2;
  return {
    id: 'linear',
    title: '转向前与转向后',
    mode: 'travel',
    time: 4,
    a: 0,
    b: 4,
    x0: 0,
    expr: standard ? '3-1.5t' : '3-2t',
    v: (t) => 3 - scale * t,
    V: (t) => 3 * t - (scale * t * t) / 2,
    roots: [3 / scale],
    marks: standard ? [0, 1, 2, 3, 4] : [0, 1, 1.5, 2, 3, 4],
  };
}
function particle(standard, later) {
  const [a, b, x0] = later ? [1, 2, -2] : [0, 3, 5];
  const roots = (standard ? [0.5, (1 + sqrt(3)) / 2] : [1, (1 + sqrt(5)) / 2]).filter((t) => t > a);
  const marks = [a, ...roots, ...(later ? [] : [1, 2]), b];
  return {
    id: later ? 'later' : 'initial',
    title: later ? '从第 1 秒求位置' : '从初始位置出发',
    mode: 'position',
    a,
    b,
    x0,
    time: b,
    expr: standard ? '4t^3-6t^2+1' : 't^3-2t^2+1',
    v: standard ? (t) => 4 * t ** 3 - 6 * t * t + 1 : (t) => t ** 3 - 2 * t * t + 1,
    V: standard ? (t) => t ** 4 - 2 * t ** 3 + t : (t) => t ** 4 / 4 - (2 * t ** 3) / 3 + t,
    roots,
    marks: [...new Set(marks)].sort((u, v) => u - v),
  };
}
const cosine = {
  id: 'cosine',
  title: '由导数恢复函数值',
  mode: 'position',
  a: -PI,
  b: 1.5 * PI,
  x0: 12,
  time: 1.5 * PI,
  expr: T`\cos t`,
  v: cos,
  V: sin,
  roots: [-PI / 2, PI / 2],
  marks: [-PI, -PI / 2, 0, PI / 2, PI, 1.5 * PI],
  keys: ['-\\pi', '-\\pi/2', '0', '\\pi/2', '\\pi', '3\\pi/2'],
  duration: '',
  scalar: true,
};
const accel = {
  id: 'accel',
  title: '从加速度到位置',
  mode: 'acc',
  time: 2,
  a: 0,
  b: 2.5,
  x0: 8,
  unit: 'cm',
  expr: '6t^2-4t+2',
  v: (t) => 6 * t * t - 4 * t + 2,
  V: (t) => 2 * t ** 3 - 2 * t * t + 2 * t,
  roots: [],
  marks: [0, 1 / 3, 1, 2, 2.5],
};
const intro = {
  ...linear(false),
  id: 'intro',
  time: 2.5,
  mode: 'net',
  title: '变化率与净变化',
  sample: true,
};
const summary = {
  ...linear(false),
  id: 'summary',
  x0: 2,
  time: 3,
  mode: 'position',
  title: '净变化与路程',
  sample: true,
};
function chapter(edition, rows, labels, groups) {
  const topic = edition === 'long' ? '9.4' : '8.2';
  return rows.map((row, i) => {
    const g = groups?.[i] || String(i + 1);
    const cuts = [row.a, ...row.roots, row.b];
    const displacement = (t) => row.V(t) - row.V(row.a);
    const position = (t) => row.x0 + displacement(t);
    const stops = cuts.map(position);
    const distance = (t) => pieces(cuts, t, row.V).reduce((total, s) => total + abs(s.value), 0);
    return {
      edition,
      topic,
      hash: '#' + edition + '/' + topic + '/' + g,
      group: g.split('/')[0],
      label: labels[i],
      mode: 'net',
      duration: 's',
      unit: '',
      ...row,
      cuts,
      displacement,
      position,
      distance,
      stops,
    };
  });
}
export const lessons = {
  long: chapter(
    'long',
    [
      intro,
      ...drive,
      vocabulary,
      particle(false, false),
      particle(false, true),
      linear(false),
      cosine,
      summary,
    ],
    ['导入', '1a', '1b', '1c', '1d', '辨析', '2a', '2b', '3', '4', '小结']
  ),
  standard: chapter(
    'standard',
    [accel, ...drive, vocabulary, particle(true, false), particle(true, true), linear(true)],
    ['1', '2a', '2b', '2c', '2d', '辨析', '3a', '3b', '4'],
    ['1', '2/a', '2/b', '3/a', '3/b', '4', '5/a', '5/b', '6']
  ),
};
export function resolve(hash) {
  const ref = hash.replace(/^#standard\/8\.2\/([235])$/, '#standard/8.2/$1/a');
  const rows = ref.startsWith('#standard/') ? lessons.standard : lessons.long;
  return rows.find((r) => r.hash === ref) || rows[0];
}
export function equivalent(row) {
  const list = lessons[row.edition === 'standard' ? 'long' : 'standard'];
  const mapped =
    { accel: 'initial', intro: 'terms', summary: 'terms', cosine: 'initial' }[row.id] || row.id;
  return list.find((e) => e.id === mapped);
}
// Split at every sign change before taking absolute values.
export function pieces(cuts, t, V) {
  const sections = [];
  for (let i = 1; i < cuts.length; i++) {
    const a = cuts[i - 1],
      b = Math.min(cuts[i], t);
    if (a >= b) break;
    sections.push({ a, b, value: V(b) - V(a) });
  }
  return sections;
}
export function view(m, mode, x0) {
  const initial = x0 ?? m.x0;
  const position = (t) => initial + m.displacement(t);
  if (mode === 'acc')
    return {
      f: (t) => 12 * t - 4,
      F: m.v,
      cuts: [0, 1 / 3, 2, m.b],
      from: 2,
      base: 18,
      input: 'a(t)=12t-4',
      output: T`v(t)=18+\int_2^t a(u)\,du`,
      name: 'v',
      key: 'a',
      rateUnit: 'cm/s²',
      valueUnit: 'cm/s',
      position,
    };
  const start = m.scalar ? '-\\pi' : m.a;
  const key = m.scalar ? "H'" : 'v';
  const name =
    mode === 'travel' ? 'D' : mode === 'net' ? (m.scalar ? 'ΔH' : 'Δx') : m.scalar ? 'H' : 'x';
  const integrand = mode === 'travel' ? '|v(u)|' : key + '(u)';
  const base = mode === 'position' ? initial : 0;
  const output =
    name.replace('Δ', '\\Delta ') +
    T`(t)=${base !== 0 ? base + '+' : ''}\int_{${start}}^t${integrand}\,du`;
  const input = mode === 'travel' ? T`|v(t)|=\left|${m.expr}\right|` : key + '(t)=' + m.expr;
  return {
    f: mode === 'travel' ? (t) => abs(m.v(t)) : m.v,
    F: mode === 'travel' ? m.distance : mode === 'position' ? position : m.displacement,
    cuts: m.cuts,
    from: m.a,
    base,
    input,
    output,
    name,
    key: mode === 'travel' ? '|v|' : key,
    rateUnit: m.unit ? m.unit + '/' + m.duration : '',
    valueUnit: m.unit,
    position,
  };
}
