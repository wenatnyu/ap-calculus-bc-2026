// Routes follow the worksheet groups, including the shared pages of 6.4.
const { PI: p, sin, cos, cbrt } = Math;
const tex = String.raw;
const identity = (x) => x,
  one = () => 1,
  zero = () => 0;
const intro = [
  ['table', '1a', '从图像读出累积量', 'area', 2],
  ['min', '1b', '累积量在哪里最小？', 'area', 3],
  ['max', '1c', '累积量在哪里最大？', 'area', 1.5],
  ['constant', '1d', '原函数中的常数', 'area', 2.5],
  ['slope', '1e', '高度与切线斜率', 'limit', 1.25],
  ['chain', '定理', '上限移动得有多快？', 'ends', 1],
];
const standard = [
  ['intro', '导入', '从固定起点开始累积', 'area', 2],
  ['table', '1a', '从图像读出累积量', 'area', 3],
  ['slope', '定理', '高度与切线斜率', 'limit', 1],
  ['both', '变式', '两个端点都在移动', 'ends', 0.8],
];
const exercises = [
  ['poly', '1', '上限就是 x', 'area', 1.5],
  ['cube', '2', '上限是 x³', 'ends', 1],
  ['general', '3', '上限是 4x', 'ends', 0.75],
  ['odd', '4', '对称端点与奇函数', 'ends', 1],
  ['double', '5', '上下限一起变', 'ends', 0.8],
];
function chapter(edition, topic, rows) {
  const paths =
    edition === 'long'
      ? rows.map((_, i) => String(i + 1))
      : ['1', '2', '3', '4', '5/a', '5/b', '5/c', '6/a', '6/b'];
  return rows.map(([id, label, title, mode, start], i) => ({
    id,
    label,
    title,
    mode,
    start,
    edition,
    topic,
    group: paths[i].split('/')[0],
    hash: '#' + edition + '/' + topic + '/' + paths[i],
  }));
}
export const lessons = {
  long: chapter('long', '9.1', [
    ...intro,
    ...exercises,
    ['both', '小结', '两个端点都在移动', 'ends', 0.8],
  ]),
  standard: chapter('standard', '6.4', [...standard, ...exercises]),
};
export function resolve(hash) {
  const key = hash.replace(/^#standard\/6\.4\/([56])$/, '#standard/6.4/$1/a');
  const rows = key.startsWith('#standard/') ? lessons.standard : lessons.long;
  return rows.find((e) => e.hash === key) || rows[0];
}
export function equivalent(row) {
  const set = row.edition === 'long' ? lessons.standard : lessons.long;
  return (
    set.find((e) => e.id === row.id) || set.find((e) => e.id === (row.id === 'chain' ? 'both' : 'table'))
  );
}
const graphs = {
  long: {
    range: [0, 4],
    marks: [0, 1, 1.5, 2, 3, 4],
    table: [0, 1, 2, 3, 4],
    answers: ['0', '1', '1', tex`\tfrac14`, '0'],
    joints: [1, 2],
    roots: [1.5, 4],
    f: (t) => (t <= 1 ? 1 : t <= 2 ? 3 - 2 * t : t / 2 - 2),
    H: (t) => (t <= 1 ? t : t <= 2 ? 1.25 - (t - 1.5) ** 2 : (t - 4) ** 2 / 4),
  },
  standard: {
    range: [0, 5],
    marks: [0, 1, 2, 3, 4, 5],
    table: [0, 1, 2, 3, 4, 5],
    answers: ['0', tex`\tfrac52`, '4', '5', tex`\tfrac{11}2`, '5'],
    joints: [2, 3],
    roots: [4],
    f: (t) => (t <= 2 ? 3 - t : t <= 3 ? 1 : 4 - t),
    H: (t) => (t <= 2 ? 3 * t - (t * t) / 2 : t <= 3 ? t + 2 : 5.5 - (t - 4) ** 2 / 2),
  },
};
const fixed = (a) => ({
  lo: () => a,
  dlo: zero,
  a,
  lower: String(a),
  hi: identity,
  dhi: one,
  upper: 'x',
  speed: '1',
  inverse: identity,
});
const paired = {
  lo: (x) => 2 * x,
  dlo: () => 2,
  lower: '2x',
  lowSpeed: '2',
  hi: (x) => 3 * x,
  dhi: () => 3,
  upper: '3x',
  speed: '3',
  inverse: (t) => t / 3,
  invertLow: (t) => t / 2,
};
const cube = { hi: (x) => x ** 3, dhi: (x) => 3 * x * x, upper: 'x^3', speed: '3x^2', inverse: cbrt };
const trig = { f: sin, H: (t) => -cos(t), expr: tex`\sin t`, roots: [-2 * p, -p, 0, p, 2 * p] };
const powers = {
  f: (t) => t * t - t,
  H: (t) => t ** 3 / 3 - (t * t) / 2,
  expr: '(t^2-t)',
  roots: [0, 1],
};
const generic = {
  line: { f: (t) => t - 2, H: (t) => (t * t) / 2 - 2 * t, roots: [2], sample: 't-2' },
  sine: { ...trig, sample: tex`\sin t` },
  flat: { f: one, H: identity, roots: [], sample: '1' },
};
export const variants = [
  ['plain', 'x'],
  ['cube', 'x^3'],
  ['reverse', '-x'],
  ['both', '2x,3x'],
];
function make(row, options) {
  const G = graphs[row.edition];
  const a = options.a ?? 0;
  switch (row.id) {
    case 'poly':
      return {
        ...fixed(2),
        range: [-2.5, 2.5],
        marks: [-2, -4 / 3, 0, 1, 2, 2.5],
        f: (t) => 3 * t * t + 4 * t,
        H: (t) => t ** 3 + 2 * t * t,
        expr: '(3t^2+4t)',
        roots: [-4 / 3, 0],
      };
    case 'cube':
      return {
        ...fixed(p / 2),
        ...cube,
        ...trig,
        lower: tex`\pi/2`,
        range: [-1.8, 1.8],
        marks: [-1, 0, 1, cbrt(p / 2), cbrt(p), 1.8],
      };
    case 'general':
      return {
        ...fixed(1),
        ...generic[options.sample || 'sine'],
        expr: 'h(t)',
        upper: '4x',
        speed: '4',
        hi: (x) => 4 * x,
        dhi: () => 4,
        inverse: (t) => t / 4,
        range: [-0.5, 1.5],
        marks: [-0.5, 0, 0.25, 0.5, 1, 1.5],
      };
    case 'odd':
      return {
        range: [-2, 2],
        marks: [-2, -1, 0, 1, 2],
        lo: (x) => -x,
        dlo: () => -1,
        lower: '-x',
        lowSpeed: '-1',
        hi: identity,
        dhi: one,
        upper: 'x',
        speed: '1',
        inverse: identity,
        invertLow: (t) => -t,
        f: (t) => 5 * t,
        H: (t) => 2.5 * t * t,
        expr: '5t',
        roots: [0],
      };
    case 'double':
      return { ...paired, ...powers, range: [-0.6, 1.15], marks: [-0.5, 0, 5 / 19, 1 / 3, 0.5, 1] };
    case 'chain':
    case 'both': {
      const variant = options.variant || (row.id === 'both' ? 'both' : 'cube');
      const sample = {
        ...trig,
        variant,
        illustration: true,
        range: [-1.75, 1.75],
        marks: [-1.5, -1, 0, 1, 1.5],
      };
      if (variant === 'both') return { ...sample, ...paired };
      const transform =
        variant === 'reverse'
          ? { hi: (x) => -x, dhi: () => -1, upper: '-x', speed: '-1', inverse: (t) => -t }
          : variant === 'cube'
            ? cube
            : {};
      return { ...sample, ...fixed(a), ...transform, adjustable: true };
    }
    default: {
      const adjustable = row.edition === 'standard' && row.id !== 'table';
      const C = row.id === 'constant' ? (options.C ?? 1) : 0;
      return {
        ...fixed(adjustable ? a : 0),
        ...G,
        adjustable,
        C,
        graph: true,
        expr: 'f(t)',
        H: (t) => G.H(t) + C,
      };
    }
  }
}
export function model(hash, options = {}) {
  const row = resolve(hash),
    m = make(row, options);
  const F = (x) => m.H(m.hi(x)) - m.H(m.lo(x));
  const right = (x) => m.f(m.hi(x)) * m.dhi(x),
    left = (x) => m.f(m.lo(x)) * m.dlo(x);
  const dF = (x) => right(x) - left(x);
  const [a, b] = m.range;
  const span = [m.lo(a), m.hi(a), m.lo(b), m.hi(b), 0];
  if (m.adjustable && !m.graph) span.push(-2, 2);
  return {
    ...row,
    ...m,
    F,
    dF,
    left,
    right,
    tRange: [Math.min(...span), Math.max(...span)],
    integral: tex`F(x)=\int_{${m.lower}}^{${m.upper}}${m.expr}\,dt`,
  };
}
// Split at each root. The sign of a contribution also depends on orientation.
export function contributions(m, x) {
  const l = m.lo(x),
    r = m.hi(x),
    a = Math.min(l, r),
    b = Math.max(l, r);
  const ends = [a, ...m.roots.filter((t) => t > a && t < b), b];
  return ends
    .slice(1)
    .map((t, i) => ({ a: ends[i], b: t, value: (m.H(t) - m.H(ends[i])) * Math.sign(r - l) }));
}
export function increment(m, x, step) {
  // The two worksheet polylines only exist on their closed intervals.
  const [l, r] = m.range;
  const h = x + step <= r ? step : x - step >= l ? -step : 0;
  const nx = x + h,
    delta = m.F(nx) - m.F(x);
  return { h, nx, delta, rate: h === 0 ? m.dF(x) : delta / h };
}
