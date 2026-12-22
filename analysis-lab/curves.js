import { model as m, cube, vertical } from './models.js';
const T = String.raw,
  { sqrt, cbrt, abs, sign, PI, cos, sin } = Math;
const demo = { demo: true };
// Graph-only prompts use explicit illustrative branches. Preserve each open
// endpoint separately so a jump cannot be mistaken for a vertical tangent.
export const peaks = m(
  'f(x)',
  -3.2,
  3.3,
  (x) =>
    x < -2
      ? 5 - 4 * (x + 2) ** 2
      : x < -1
        ? 3.5 + 1.5 * cos(PI * (x + 2))
        : x < 0
          ? 2.8 + 0.8 * cos(PI * x)
          : x < 1
            ? 2 - 1.6 * cos(PI * (x - 1))
            : x < 2
              ? 0.4 + 3.6 * (x - 1) ** 2
              : 4 - 4 * (x - 2),
  (x) =>
    x < -2
      ? -8 * (x + 2)
      : x < -1
        ? -1.5 * PI * sin(PI * (x + 2))
        : x < 0
          ? -0.8 * PI * sin(PI * x)
          : x < 1
            ? 1.6 * PI * sin(PI * (x - 1))
            : x < 2
              ? 7.2 * (x - 1)
              : x === 2
                ? NaN
                : -4,
  null,
  [-2, -1, 0, 1, 2],
  {
    ...demo,
    derCuts: [2],
    derHoles: [
      [2, 7.2],
      [2, -4],
    ],
  },
);
export const domains = ['全域', '从 2 起', '半开区间'].map((tag, i) =>
  m(
    T`(x-3)^2+1` + (i === 1 ? T`,\ x\ge2` : i === 2 ? T`,\ 2\le x<5` : ''),
    i ? 2 : 0,
    i === 2 ? 5 : 6,
    (x) => (i === 2 && x === 5 ? NaN : (x - 3) ** 2 + 1),
    (x) => (i === 2 && x === 5 ? NaN : 2 * (x - 3)),
    null,
    i === 2 ? [2, 3, 5] : [2, 3],
    {
      ...demo,
      tag,
      x: 3,
      holes: i === 2 ? [[5, 5]] : [],
      derHoles: i === 2 ? [[5, 4]] : [],
      solids: i ? [[2, 2]] : [],
    },
  ),
);
export const endpoints = ['[1, 6]', '(1, 6]', '(1, 5]'].map((tag, i) =>
  m(
    'f(x)',
    1,
    i === 2 ? 5 : 6,
    (x) =>
      x === 1 && i
        ? NaN
        : x <= 2.5
          ? 4.25 - (x - 2.5) ** 2
          : x <= 4
            ? 3.875 + 0.375 * cos(((x - 2.5) * PI) / 1.5)
            : 3.5 + 0.125 * (x - 4) ** 2 + 0.375 * (x - 4) ** 3,
    (x) =>
      x === 1 && i
        ? NaN
        : x <= 2.5
          ? 5 - 2 * x
          : x <= 4
            ? (-PI / 4) * sin(((x - 2.5) * PI) / 1.5)
            : 0.25 * (x - 4) + 1.125 * (x - 4) ** 2,
    null,
    [1, 2.5, 4, i === 2 ? 5 : 6],
    {
      ...demo,
      tag,
      x: 2.5,
      holes: i ? [[1, 2]] : [],
      derHoles: i ? [[1, 3]] : [],
      solids: [...(i ? [] : [[1, 2]]), i === 2 ? [5, 4] : [6, 7]],
    },
  ),
);
export const types = [
  m(
    T`4+\sqrt[3]{x-3}`,
    1,
    5,
    (x) => (x === 5 ? NaN : 4 + cbrt(x - 3)),
    (x) => (x === 5 || x === 3 ? NaN : 1 / (3 * cbrt((x - 3) ** 2))),
    null,
    [1, 3, 5],
    {
      ...demo,
      x: 3,
      tag: '竖直',
      vertical: [3],
      holes: [[5, 4 + cbrt(2)]],
      solids: [[1, 4 - cbrt(2)]],
      caps: [0, 4],
    },
  ),
  m(
    'f(x)',
    1,
    5,
    (x) => (x === 5 ? NaN : x < 4 ? 5 - (x - 3) ** 2 : 4 + 0.8 * sqrt(x - 4)),
    (x) => (x === 4 || x === 5 ? NaN : x < 4 ? 6 - 2 * x : 0.4 / sqrt(x - 4)),
    null,
    [1, 3, 4, 5],
    { ...demo, x: 4, tag: '尖点', holes: [[5, 4.8]], solids: [[1, 1]], caps: [0, 6] },
  ),
  m(
    '2(x-2)^3+3',
    1,
    3,
    (x) => 2 * (x - 2) ** 3 + 3,
    (x) => 6 * (x - 2) ** 2,
    null,
    [1, 2, 3],
    {
      ...demo,
      x: 2,
      tag: '水平',
      solids: [
        [1, 1],
        [3, 5],
      ],
    },
  ),
];
export const critical = [
  m(
    T`\tfrac13x^3-9x+24`,
    -5.5,
    5.5,
    (x) => x ** 3 / 3 - 9 * x + 24,
    (x) => x * x - 9,
    (x) => 2 * x,
    [-3, 3],
    { tag: '三次函数' },
  ),
  m(
    T`\frac1{\sqrt{4-x^2}}`,
    -2,
    2,
    (x) => (abs(x) < 2 ? 1 / sqrt(4 - x * x) : NaN),
    (x) => (abs(x) < 2 ? x / (4 - x * x) ** 1.5 : NaN),
    (x) => (abs(x) < 2 ? (4 + 2 * x * x) / (4 - x * x) ** 2.5 : NaN),
    [-2, 0, 2],
    { x: 0, tag: '根式分母', poles: [-2, 2], caps: [2, 4, 7] },
  ),
];
export const closed = m(
  'x^3-3x^2+1',
  -0.5,
  4,
  (x) => x ** 3 - 3 * x * x + 1,
  (x) => 3 * x * (x - 2),
  (x) => 6 * (x - 1),
  [-0.5, 0, 2, 4],
  {
    solids: [
      [-0.5, 0.125],
      [4, 17],
    ],
  },
);
export const cusp = m(
  T`2x-3\sqrt[3]{x^2}`,
  -1,
  3,
  (x) => 2 * x - 3 * cbrt(x * x),
  (x) => (x ? 2 - 2 / cbrt(x) : NaN),
  (x) => (x ? 2 / (3 * cbrt(x ** 4)) : NaN),
  [-1, 0, 1, 3],
  {
    x: 0,
    solids: [
      [-1, -5],
      [3, 6 - 3 * cbrt(9)],
    ],
    caps: [0, 12, 10],
  },
);
export const graphA = m(
  'f(x)',
  -3,
  4,
  (x) => (x === 4 ? NaN : x >= 1 ? 2 + (x - 1) / 3 : x < 0 ? 3 + 2 * cos((PI * x) / 3) : 5 - x * x),
  (x) =>
    x === 1 || x === 4 ? NaN : x > 1 ? 1 / 3 : x < 0 ? ((-2 * PI) / 3) * sin((PI * x) / 3) : -2 * x,
  null,
  [-3, 0, 1, 4],
  {
    ...demo,
    tag: '第 1 题',
    solids: [
      [-3, 1],
      [1, 2],
    ],
    holes: [
      [1, 4],
      [4, 3],
    ],
    cuts: [1],
    derHoles: [
      [1, -2],
      [1, 1 / 3],
      [4, 1 / 3],
    ],
  },
);
const left = (x) => (x < -1 ? (x + 2) ** 3 + 2 : -3 * x);
const leftD = (x) => (x === -1 ? NaN : x < -1 ? 3 * (x + 2) ** 2 : -3);
const right = (x) => 1 - (2 * (x - 1)) / 3;
export const graphB = m(
  'f(x)',
  -3,
  4,
  (x) => (x === -3 ? NaN : x < 1 ? left(x) : right(x)),
  (x) => (x === -3 || x === 1 ? NaN : x < 1 ? leftD(x) : -2 / 3),
  null,
  [-3, -2, -1, 1, 4],
  {
    ...demo,
    tag: '第 2 题',
    x: -1,
    cuts: [1],
    derCuts: [-1, 1],
    derHoles: [
      [-3, 3],
      [-1, 3],
      [-1, -3],
      [1, -3],
      [1, -2 / 3],
    ],
    holes: [
      [-3, 1],
      [1, -3],
    ],
    solids: [
      [1, 1],
      [4, -1],
    ],
  },
);
export const branches = [
  m('f(x)', -3, 1, left, leftD, null, [-3, -2, -1, 1], {
    ...demo,
    x: -1,
    tag: '左支',
    derCuts: [-1],
    derHoles: [
      [-1, 3],
      [-1, -3],
    ],
    solids: [
      [-3, 1],
      [1, -3],
    ],
  }),
  m('f(x)', 1, 4, right, () => -2 / 3, null, [1, 4], {
    ...demo,
    tag: '右支',
    solids: [
      [1, 1],
      [4, -1],
    ],
  }),
];
export const jumps = m(
  'f(x)',
  0,
  6,
  (x) =>
    x === 1
      ? 5
      : x < 1
        ? 4 - 3 * (x - 1) ** 2
        : x <= 2.5
          ? 3 + cos((PI * (x - 1)) / 1.5)
          : x < 3.5
            ? 4 - 0.5 * (x - 3.5) ** 2
            : x === 3.5
              ? 3.25
              : x <= 5
                ? 2.9 + 1.1 * cos((PI * (x - 3.5)) / 1.5)
                : 1.8 + 0.6 * (x - 5) ** 2,
  (x) =>
    [1, 2.5, 3.5].includes(x)
      ? NaN
      : x < 1
        ? -6 * (x - 1)
        : x < 2.5
          ? (-PI / 1.5) * sin((PI * (x - 1)) / 1.5)
          : x < 3.5
            ? 3.5 - x
            : x <= 5
              ? ((-1.1 * PI) / 1.5) * sin((PI * (x - 3.5)) / 1.5)
              : 1.2 * (x - 5),
  null,
  [0, 1, 2.5, 3.5, 5, 6],
  {
    ...demo,
    cuts: [1, 2.5, 3.5],
    holes: [
      [1, 4],
      [2.5, 3.5],
      [3.5, 4],
    ],
    solids: [
      [0, 1],
      [1, 5],
      [2.5, 2],
      [3.5, 3.25],
      [6, 2.4],
    ],
  },
);
export const turns = m(
  'f(x)',
  1.7,
  8,
  (x) =>
    x <= 5 ? 2 + 0.5 * (x - 5) ** 2 * (x - 2) : x <= 6 ? 2 + (x - 5) ** 2 : 3 - 0.7 * sqrt(x - 6),
  (x) =>
    x === 6 ? NaN : x < 5 ? 1.5 * (x - 3) * (x - 5) : x < 6 ? 2 * (x - 5) : -0.35 / sqrt(x - 6),
  null,
  [3, 5, 6],
  { ...demo, caps: [0, 7] },
);
export const sketch = m(
  T`x^3-\tfrac32x^2+2`,
  -1.15,
  2.15,
  (x) => x ** 3 - 1.5 * x * x + 2,
  (x) => 3 * x * (x - 1),
  (x) => 6 * x - 3,
  [0, 1],
);
const motion = { names: ['x', 'v', 'a'], variable: 't', motion: true };
export const journey = m(
  T`\frac{8t}{1+t^2}`,
  -3,
  3,
  (t) => (8 * t) / (1 + t * t),
  (t) => (8 * (1 - t * t)) / (1 + t * t) ** 2,
  (t) => (16 * t * (t * t - 3)) / (1 + t * t) ** 3,
  [-1, 0, 1],
  motion,
);
export const sharp = m(
  T`(x^2-4)^{2/3}`,
  -3.5,
  3.5,
  (x) => cbrt((x * x - 4) ** 2),
  (x) => (abs(x) === 2 ? NaN : (4 * x) / (3 * cbrt(x * x - 4))),
  (x) => (abs(x) === 2 ? NaN : (4 * (x * x - 12)) / (9 * cbrt((x * x - 4) ** 4))),
  [-2, 0, 2],
  { caps: [0, 8, 10] },
);
export const trig = m(
  T`\tfrac{x}{2}-\sin x`,
  0,
  2 * PI,
  (x) => x / 2 - sin(x),
  (x) => 0.5 - cos(x),
  sin,
  [0, PI / 3, PI, (5 * PI) / 3, 2 * PI],
  { x: PI / 3 },
);
// The W graph occurs as f′ in several slides and as f″ in 5.6.
// Anchor both primitives at zero. Adding constants never affects its signs.
const g = (t) => (t <= 2 ? 1.5 * t * t - 0.5 * t ** 3 : 2 - (t - 2) ** 2);
const G = (t) => (t <= 2 ? 0.5 * t ** 3 - t ** 4 / 8 : 2 + 2 * (t - 2) - (t - 2) ** 3 / 3);
const H = (t) =>
  t <= 2 ? t ** 4 / 8 - t ** 5 / 40 : 1.2 + 2 * (t - 2) + (t - 2) ** 2 - (t - 2) ** 4 / 12;
const W = (x) => -1 + sign(x) * g(abs(x)),
  A = (x) => -x + G(abs(x));
export const w1 = m(
  'f(x)',
  -3.6,
  3.6,
  A,
  W,
  (x) => (abs(x) <= 2 ? 3 * abs(x) - 1.5 * x * x : -2 * (abs(x) - 2)),
  [-3, 1, 3],
  { ...demo, given: 1 },
);
export const second = m(
  'f(x)',
  -3.6,
  3.6,
  (x) => (-x * x) / 2 + sign(x) * H(abs(x)),
  A,
  W,
  [-3, 1, 3],
  { ...demo, tag: '第 3 题 · f″', given: 2 },
);
export const w2 = m(
  'f(x)',
  -4,
  3,
  (x) =>
    x === -4 ? NaN : x < -1 ? 2 - (x + 2) ** 2 : x < 1 ? x * x : 1 + (2 * ((x - 2) ** 3 + 1)) / 3,
  (x) => (x === -4 ? NaN : x < -1 ? -2 * (x + 2) : x < 1 ? 2 * x : 2 * (x - 2) ** 2),
  (x) => (x === -4 || abs(x) === 1 ? NaN : x < -1 ? -2 : x < 1 ? 2 : 4 * (x - 2)),
  [-2, 0, 2],
  {
    ...demo,
    given: 1,
    holes: [[-4, -2]],
    derHoles: [[-4, 4]],
    derSolids: [[3, 2]],
    secondCuts: [-1, 1],
    secondHoles: [
      [-4, -2],
      [-1, -2],
      [-1, 2],
      [1, 2],
      [1, -4],
    ],
  },
);
// Smooth the middle plateau without introducing a jump in f″. At 3, 4
// and 5 the sign changes; the two extrema remain (2,1) and (6,5).
const arcScale = 2 / (18 * Math.exp(-2) - 2);
function arc(t) {
  return arcScale * ((t ** 3 + t * t + 2 * t + 2) * Math.exp(-t) - 2);
}
export const inflect = m(
  'f(x)',
  0.35,
  7.65,
  (x) => 3 + sign(x - 4) * arc(abs(x - 4)),
  (x) => {
    const t = abs(x - 4);
    return arcScale * t * t * (2 - t) * Math.exp(-t);
  },
  (x) => {
    const t = abs(x - 4);
    return arcScale * (x - 4) * (1 - t) * (4 - t) * Math.exp(-t);
  },
  [2, 3, 4, 5, 6],
  { ...demo, x: 3 },
);
export const fourth = m(
  'x^4-2x^2',
  -1.6,
  1.6,
  (x) => x ** 4 - 2 * x * x,
  (x) => 4 * x * (x * x - 1),
  (x) => 12 * x * x - 4,
  [-1, 0, 1],
);
export const quartic = { ...fourth, marks: [-1, -1 / sqrt(3), 0, 1 / sqrt(3), 1] };
export const particle = m(
  T`\tfrac13 t^3-4t^2+12t`,
  0,
  8,
  (t) => t ** 3 / 3 - 4 * t * t + 12 * t,
  (t) => (t - 2) * (t - 6),
  (t) => 2 * t - 8,
  [0, 2, 4, 6, 8],
  { ...motion, x: 3 },
);
export const squares = [1, -1].map((k) =>
  m(
    (k === 1 ? '' : '-') + 'x^2',
    -2,
    2,
    (x) => k * x * x,
    (x) => 2 * k * x,
    () => 2 * k,
    [-1, 0, 1],
    { ...demo, x: 0, tag: k === 1 ? '开口向上' : '开口向下' },
  ),
);
export const inconclusive = [1, -1]
  .map((k) =>
    m(
      (k === 1 ? '' : '-') + 'x^4',
      -1.2,
      1.2,
      (x) => k * x ** 4,
      (x) => 4 * k * x ** 3,
      (x) => 12 * k * x * x,
      [0],
      { ...demo, tag: k === 1 ? 'x⁴' : '−x⁴' },
    ),
  )
  .concat(
    m(
      'x^3',
      -1,
      1,
      (x) => x ** 3,
      (x) => 3 * x * x,
      (x) => 6 * x,
      [0],
      { ...demo, tag: 'x³' },
    ),
  );
export const tests = [{ ...cube, tag: '峰与谷' }, ...inconclusive];
export const errors = [{ ...inconclusive[0], demo: false }, vertical];
export const signCurve = m(
  '2x^3+4x^2+2x',
  -1.42,
  0.15,
  (x) => 2 * x * (x + 1) ** 2,
  (x) => 2 * (3 * x + 1) * (x + 1),
  (x) => 12 * x + 8,
  [-1, -2 / 3, -1 / 3],
  { x: -0.5 },
);
export const stories = ['学生', '里程', '检查', '病例'].map((tag, i) => {
  return m(
    ['50+5t', '40-2t', '3+2t', '30-3t'][i],
    0,
    5,
    (x) => [50, 40, 3, 30][i] + [5, -2, 2, -3][i] * x,
    () => [5, -2, 2, -3][i],
    null,
    [0, 2, 5],
    {
      tag,
      x: 2,
      variable: 't',
      demo: true,
      names: [['N', 'M', 'C', 'N′'][i], ['N′', 'M′', 'C′', 'N″'][i]],
      units: [['人', '英里', '次', '例/月'][i], ['人/年', '英里/时', '次/周', '例/月²'][i]],
    },
  );
});
// Primitive of the sketched derivative on [-3,4]. Preserve zeros, corners,
// signed areas and all labelled points in the source.
const D = (x) =>
  x < -1
    ? 2 - 1.5 * (x + 2) ** 2 + 0.5 * (x + 2) ** 3
    : x < 1
      ? 2 - 1.5 * x * x - 0.5 * x ** 3
      : x < 2
        ? -2 * (x - 1)
        : x < 3
          ? -2 * (x - 3) ** 2
          : x - 3;
const P = (x) =>
  x < -1
    ? 2 * (x + 2) - 0.5 * (x + 2) ** 3 + 0.125 * (x + 2) ** 4
    : x < 1
      ? 3.25 + 2 * x - 0.5 * x ** 3 - 0.125 * x ** 4
      : x < 2
        ? 4.625 - (x - 1) ** 2
        : x < 3
          ? 3.625 - (2 * ((x - 3) ** 3 + 1)) / 3
          : 3.625 - 2 / 3 + (x - 3) ** 2 / 2;
export const candidate = m('f(x)', -3, 4, P, D, null, [-3, 1, 3, 4], {
  ...demo,
  given: 1,
  derSolids: [
    [-3, 0],
    [4, 1],
  ],
});
// A piecewise quintic Hermite interpolant through the measured heights,
// slopes and zero second derivatives. No interpolated time is original data.
const obs = [
  [0, 0, 0],
  [5, 40, 10],
  [15, 70, 3],
  [20, 65, 2],
  [30, 80, 4],
];
function balloonAt(t, order) {
  const i = obs.findLastIndex(([x]) => x <= t && x < 30);
  const [a, y, v] = obs[Math.max(0, i)],
    [b, z, w] = obs[Math.max(0, i) + 1],
    h = b - a,
    s = (t - a) / h;
  const r = z - y - v * h,
    p = (w - v) * h;
  const A = 10 * r - 4 * p,
    B = -15 * r + 7 * p,
    C = 6 * r - 3 * p;
  return order === 0
    ? y + h * v * s + s ** 3 * (A + s * (B + s * C))
    : v + (s * s * (3 * A + s * (4 * B + 5 * s * C))) / h;
}
export const balloon = m(
  'h(t)',
  0,
  30,
  (t) => balloonAt(t, 0),
  (t) => balloonAt(t, 1),
  null,
  [0, 5, 15, 20, 30],
  {
    ...demo,
    variable: 't',
    names: ['h', 'v'],
    units: ['ft', 'ft/min'],
    solids: obs.map(([x, y]) => [x, y]),
    derSolids: obs.map(([x, , v]) => [x, v]),
  },
);
