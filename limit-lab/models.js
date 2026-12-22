// For a removable singularity f evaluates the extension. "gap" retains the original hole.
// "dots" are [x, y, hollow], "va" splits curves at vertical asymptotes.
const T = String.raw;
const { sin, cos, tan, abs, PI, E, sqrt, exp, log, log10 } = Math;
function pt(label, tex, f, c, r = 2, opt = {}) {
  return { kind: 'point', label, tex, f, c, r, ...opt };
}
function gap(label, tex, f, c, r = 2, opt = {}) {
  return pt(label, tex, f, c, r, { gap: true, ...opt });
}
function pole(label, tex, f, c, r = 2, opt = {}) {
  return pt(label, tex, f, c, r, { val: null, va: [c], ...opt });
}
function far(label, tex, f, limit, opt = {}) {
  return { kind: 'far', label, tex, f, limit, side: 1, ...opt };
}
function ivt(label, tex, f, a, b, k, opt = {}) {
  return { kind: 'ivt', label, tex, f, a, b, k, ...opt };
}
function interpolate(points, x, hermite = false) {
  const i = points.findIndex(([a]) => a >= x);
  if (i <= 0) return x === points[0][0] ? points[0][1] : NaN;
  const [a, y, v] = points[i - 1],
    [b, z, w] = points[i];
  const t = (x - a) / (b - a);
  if (!hermite) return y + (z - y) * t;
  return (
    y +
    t * (b - a) * v * (1 - t) ** 2 +
    (z - y) * t * t * (3 - 2 * t) -
    t * t * (1 - t) * (b - a) * w
  );
}
const graph = { example: true, tex: 'f(x)' };
const named = (q, label) => ({ ...q, label });
const open = (x, y) => [x, y, true];
const parabola = (label, val, jump = false) =>
  pt(label, 'f(x)', (x) => (jump && x > -3 ? 1 + (x + 3) ** 2 : 4 - (x + 3) ** 2), -3, 2.3, {
    ...graph,
    val,
    dots: jump ? [open(-3, 4), open(-3, 1)] : [open(-3, 4)],
    ys: [-1, 6],
    hint: '读实心点得到函数值。让两个动点从不同方向靠近，比较它们趋向的高度。',
  });
const basic = [
  parabola('实心顶点', 4),
  parabola('空心顶点', null),
  parabola('改变点值', 1),
  parabola('跳跃', 1, true),
  parabola('独立点值', 2, true),
];
const jump = pt('跳跃', 'f(x)', (x) => (x - 3) ** 2 + (x < 3 ? -1 : 2), 3, 2.4, {
  ...graph,
  dots: [open(3, -1)],
  hint: '先沿一侧靠近，再换另一侧。两条曲线是否靠近同一高度？',
});
function multi(c, side = 0) {
  return pt(
    c === 3 ? '3⁻' : 'x = ' + c,
    'f(x)',
    (x) => (x <= -2 ? x + 3 : x < 1 ? (x + 1) ** 2 - 3 : 5 - (x - 3) ** 2),
    c,
    1.75,
    {
      ...graph,
      xs: [-5, 6],
      ys: [-4.5, 6],
      side,
      dots: [[-2, 1], open(-2, -2), open(1, 1), [1, -2]],
      hint: '比较左侧的直线、中间的开口向上抛物线和右侧的开口向下抛物线。空心点不计入函数值。',
    },
  );
}
const dF = [multi(1), multi(0), multi(3, -1)];
const construct = [-2, 3].map((c) =>
  pt('x = ' + c, 'g(x)', (x) => (x <= -2 ? 3 : 1 + 0.6 * (x + 2)), c, 3, {
    example: true,
    xs: [-5, 5],
    dots: [[-2, 3], open(-2, 1), open(3, 4), [3, -1]],
    hint: '这是一种满足题设的画法。在两个接点分别检验左右极限和点值。',
  }),
);
const claims = {
  a: T`\lim_{x\to-1^+}f(x)=1`,
  b: T`\lim_{x\to2}f(x)=2`,
  c: T`\lim_{x\to1^-}f(x)=1`,
  d: T`\lim_{x\to1^+}f(x)=2`,
  e: T`\lim_{x\to1}f(x)\ \mathrm{DNE}`,
  f: T`\lim_{x\to0^-}f(x)=\lim_{x\to0^+}f(x)`,
  g: T`\lim_{x\to2}f(x)\ \mathrm{DNE}`,
};
function statement(c, side, label) {
  return pt(
    label,
    'f(x)',
    (x) => (x < -1 || x > 3 ? NaN : x < 0 ? x * x : x < 1 ? sqrt(x) : 2),
    c,
    1.5,
    {
      ...graph,
      rule: claims[label[0]],
      hint: '判断上面的命题是否成立。DNE 表示极限不存在。注意区分单侧趋近、双侧趋近和点值。',
      xs: [-1.3, 3.3],
      ys: [-0.35, 2.6],
      dots: [[-1, 1], open(1, 1), [1, 2], open(2, 2), [3, 2]],
      side,
      only: c === -1,
    },
  );
}
const inv = pole('无穷', T`\frac1x`, (x) => 1 / x, 0, 3, { ys: [-6, 6] });
const oscillate = pt('振荡', T`\sin\frac1x`, (x) => sin(1 / x), 0, 0.5, {
  val: null,
  osc: 1,
  hint: '不断减小距离。即使在很小的范围内，函数仍反复取到 1 和 −1。密集振荡区以色带示意。',
});
const L11 = [
  [basic[0]],
  ...basic.map((q) => [q]),
  [basic[2]],
  [jump],
  [jump],
  [multi(-2)],
  dF,
  [multi(-1), multi(-3), multi(-2), multi(1)],
  [jump, inv, oscillate],
  construct,
  [statement(-1, 1, 'a · −1⁺'), statement(2, 0, 'b · 2'), statement(1, -1, 'c · 1⁻')],
  [
    statement(1, 1, 'd · 1⁺'),
    statement(1, 0, 'e · 1'),
    statement(0, 0, 'f · 0'),
    statement(2, 0, 'g · 2'),
  ],
  [statement(2, 0, 'g · 2')],
];
const poly = pt('多项式', 'x^2+2x-4', (x) => x * x + 2 * x - 4, -1);
const factor = [
  gap('约去 x', T`\frac{4x^2-5x}x`, (x) => 4 * x - 5, 0),
  gap('约去 x + 7', T`\frac{2x^2+13x-7}{x+7}`, (x) => 2 * x - 1, -7),
];
const radical = gap('分子有理化', T`\frac{\sqrt{x+4}-3}{x-5}`, (x) => 1 / (sqrt(x + 4) + 3), 5, 5, {
  rule: T`\frac{1}{\sqrt{x+4}+3}\quad(x\ne5)`,
});
const difference = gap('差商', T`\frac{(x+h)^2-3(x+h)-(x^2-3x)}h`, (h, x) => 2 * x + h - 3, 0, 2, {
  axis: 'h',
  param: ['x', -3, 5, 2, 0.1],
  rule: T`2x+h-3\quad(h\ne0)`,
  hint: '固定 x，让 h 趋向 0。再改变 x，看看空心点的高度怎样变化。',
});
const piece = pt(
  '分段式',
  T`f(x)=\begin{cases}\sqrt{11-x}&x<-5\\ \frac{x+3}{5-x^2}&x\ge-5\end{cases}`,
  (x) => (x < -5 ? sqrt(11 - x) : (x + 3) / (5 - x * x)),
  -5,
  2.5,
  { dots: [open(-5, 4)] },
);
const piece2 = [-1, E].map((c) =>
  pt(
    c < 0 ? 'x = −1' : 'x = e',
    'g(x)',
    (x) => (x < -1 ? sqrt(10 - x * x) : x <= E ? (26 - 5 * x * x) / 7 : 3 * log(x)),
    c,
    2,
    {
      xs: [-3.2, 4.5],
      dots: [open(-1, 3), [E, (26 - 5 * E * E) / 7], open(E, 3)],
      rule: T`g(x)=\begin{cases}\sqrt{10-x^2}&x<-1\\(26-5x^2)/7&-1<x\le e\\\ln(x^3)&x>e\end{cases}`,
      hint: '留意每段的不等号。分界点处的取值和从旁边靠近的高度要分开读。',
    },
  ),
);
const cosdiff = (x) => (x ? (2 * sin(x / 2) ** 2) / x : 0);
const trig = [
  gap('sin x / x', T`\frac{\sin x}x`, (x) => (x ? sin(x) / x : 1), 0, 2.5),
  gap('x / sin x', T`\frac x{\sin x}`, (x) => (x ? x / sin(x) : 1), 0, 2),
  gap('1 − cos x', T`\frac{1-\cos x}{x}`, cosdiff, 0, 3),
  gap('cos x − 1', T`\frac{\cos x-1}{x}`, (x) => -cosdiff(x), 0, 3),
].map((q) => ({ ...q, hint: '角度用弧度表示。分母在原点为零，比较两侧的读数能帮助判断极限。' }));
const sin3 = gap('sin 3x', T`\frac{\sin 3x}x`, (x) => (x ? sin(3 * x) / x : 3), 0, 1.4);
const cos2 = gap('cos² x', T`\frac{\cos^2x-1}{x(\cos x+1)}`, (x) => -cosdiff(x), 0, 2.5);
const L12 = [
  [basic[2]],
  [poly, factor[0], radical],
  [poly, pt('根式', T`\sqrt{3x-2}`, (x) => sqrt(3 * x - 2), 2, 1.3)],
  factor,
  [radical],
  [difference],
  [piece],
  piece2,
  trig,
  [sin3, gap('tan 4x', T`\frac{\tan 4x}{8x}`, (x) => (x ? tan(4 * x) / (8 * x) : 0.5), 0, 0.32)],
  [cos2],
  [factor[1], piece, sin3],
];
const vertical = [3, -4].map((c) =>
  pt('x = ' + c, T`\frac{x^2+2x-8}{x^2+x-12}`, (x) => (x - 2) / (x - 3), c, 3, {
    va: [3],
    dots: [open(-4, 6 / 7)],
    val: null,
    xs: [-6, 6],
    ys: [-4, 6],
    rule: T`\frac{x-2}{x-3}\quad(x\ne -4,3)`,
    hint: '两个使分母为零的位置有什么区别？切换位置，再放大观察。',
  }),
);
const horiz = far('水平线', T`\frac{\sqrt{x^2}+2}{x-1}`, (x) => (abs(x) + 2) / (x - 1), [-1, 1], {
  rule: T`\sqrt{x^2}=|x|`,
});
const endRat = [
  far('二次 / 一次', T`\frac{x^2+4}{3x-5}`, (x) => (x * x + 4) / (3 * x - 5), [null, null]),
  far('一次 / 一次', T`\frac{x+4}{3x-5}`, (x) => (x + 4) / (3 * x - 5), [1 / 3, 1 / 3]),
  far('一次 / 二次', T`\frac{x+4}{3x^2-5}`, (x) => (x + 4) / (3 * x * x - 5), [0, 0]),
];
const powers = [
  far(
    '二次根式',
    T`\frac{\sqrt{4x^2+x-2}}{3x-1}`,
    (x) => sqrt(4 * x * x + x - 2) / (3 * x - 1),
    [-2 / 3, 2 / 3],
    { rule: T`\sqrt{x^2}=|x|` },
  ),
  far(
    '四次根式',
    T`\frac{\sqrt{4x^4+x-2}}{3x^2-1}`,
    (x) => sqrt(4 * x ** 4 + x - 2) / (3 * x * x - 1),
    [2 / 3, 2 / 3],
    { rule: T`\sqrt{x^4}=x^2` },
  ),
];
const exponentials = [
  far('−4e¹ᐟˣ', T`-4e^{1/x}`, (x) => -4 * exp(1 / x), [-4, -4]),
  far('5e⁻ˣ', T`5e^{-x}`, (x) => 5 * exp(-x), [null, 0], { only: true, max: 100 }),
];
const waves = [
  far('sin x / x', T`\frac{\sin x}x`, (x) => sin(x) / x, [0, 0], {
    side: -1,
    bound: [(x) => -1 / abs(x), (x) => 1 / abs(x)],
    wave: true,
  }),
  far('−3 cos(1/x)', T`-3\cos(1/x)`, (x) => -3 * cos(1 / x), [-3, -3]),
  far('sin x', T`\sin x`, sin, [null, null], { wave: true }),
  far('5x cos x', T`5x\cos x`, (x) => 5 * x * cos(x), [null, null], {
    wave: true,
    bound: [(x) => -5 * abs(x), (x) => 5 * abs(x)],
  }),
];
const growthCurves = [
  ['x²', (x) => 2 * log10(x)],
  ['x³', (x) => 3 * log10(x)],
  ['x¹⁰', (x) => 10 * log10(x)],
  ['2ˣ', (x) => x * log10(2)],
  ['eˣ', (x) => x * log10(E)],
  ['4ˣ', (x) => x * log10(4)],
  ['ln x', (x) => log10(log(x))],
];
function growth(first = 0, last = 7) {
  return {
    kind: 'growth',
    label: '增长率',
    tex: T`\log_{10} f(x)`,
    curves: growthCurves.slice(first, last),
    hint: '纵轴每上升 1 格，函数值扩大 10 倍。右侧显示原始数值。注意 ln 1 = 0，在对数轴上没有对应点。',
  };
}
const squeeze = pt('振荡', T`x^2\cos\frac1{x^2}`, (x) => x * x * cos(1 / (x * x)), 0, 1.2, {
  val: null,
  bound: [(x) => -x * x, (x) => x * x],
  osc: 2,
  rule: T`-x^2\le x^2\cos(1/x^2)\le x^2`,
});
const sandwich = pt('夹逼', T`x^2\sin\frac1x`, (x) => x * x * sin(1 / x), 0, 1.5, {
  example: true,
  val: null,
  bound: [(x) => -x * x, (x) => x * x],
  osc: 1,
  rule: T`-x^2\le x^2\sin(1/x)\le x^2`,
});
const asym = [named(inv, '竖直线'), far('水平线', T`\frac1x`, (x) => 1 / x, [0, 0])];
const L13 = [
  asym,
  [gap('反例', T`\frac{x-a}{x-a}`, () => 1, 2, 2, { rule: 'a=2', example: true }), inv],
  vertical,
  [horiz],
  [endRat[2], endRat[1], endRat[0]],
  [growth(0, 3)],
  [growth(3)],
  [growth()],
  endRat,
  [horiz],
  [powers[0], ...exponentials],
  waves,
  [sandwich],
  [squeeze],
  [...asym, sandwich],
];
const holeRat = [2, -5].map((c) =>
  pt('x = ' + c, T`\frac{x^2-8x+12}{x^2+3x-10}`, (x) => (x - 6) / (x + 5), c, 3, {
    va: [-5],
    val: null,
    dots: [open(2, -4 / 7)],
    xs: [-9, 5],
    ys: [-10, 10],
    rule: T`\frac{x-6}{x+5}\quad(x\ne2,-5)`,
  }),
);
const rootOpt = {
  only: true,
  side: 1,
  hint: '左侧在实数定义域以外。检查右极限是否等于端点的函数值。',
};
const joins = [-1, 2].map((c) =>
  pt('x = ' + c, 'g(x)', (x) => (x < -1 ? (x - 1) ** 2 : x < 2 ? x + 2 : 2 ** x), c, 2, {
    xs: [-2, 3.5],
    dots: [open(-1, 4), [-1, 1], [2, 4]],
    rule: T`g(x)=\begin{cases}(x-1)^2&x<-1\\x+2&-1\le x<2\\2^x&x\ge 2\end{cases}`,
  }),
);
const domains = [
  pole('分式', T`\frac{x-5}{x+1}`, (x) => (x - 5) / (x + 1), -1, 4, { ys: [-10, 10] }),
  pt('根式', T`\sqrt{7x+3}`, (x) => sqrt(7 * x + 3), -3 / 7, 3, {
    ...rootOpt,
    target: T`-\frac37`,
  }),
];
function combined(reciprocal) {
  return [0, -5].map((c) =>
    pt(
      'x = ' + c,
      reciprocal ? T`\frac{3x}{x\sqrt{x+5}}` : T`\frac{3x\sqrt{x+5}}x`,
      (x) => (reciprocal ? 3 / sqrt(x + 5) : 3 * sqrt(x + 5)),
      c,
      3,
      {
        xs: [-6, 4],
        ys: reciprocal ? [-1, 6] : [-1, 10],
        dots: [open(0, reciprocal ? 3 / sqrt(5) : 3 * sqrt(5))],
        va: reciprocal ? [-5] : [],
        val: c === 0 || reciprocal ? null : 0,
        side: c === 0 ? 0 : 1,
        only: c === -5,
      },
    ),
  );
}
const five = [4, 0].map((c) =>
  pt('x = ' + c, T`\frac{5}{2-\sqrt x}`, (x) => 5 / (2 - sqrt(x)), c, 4, {
    xs: [-1, 10],
    ys: [-30, 30],
    va: [4],
    dots: [[0, 2.5]],
    side: c === 4 ? 0 : 1,
    only: c === 0,
  }),
);
const exampleIvt = ivt('介值', 'f(x)', (x) => 2 - x + 1.5 * sin(PI * x), 0, 4, 0, {
  example: true,
  hint: '上下拖动水平线，尝试找到同一高度的三个交点。再把水平线移到端点值范围以外。',
});
const cubic = ivt('找零点', 'x^3-2x-5', (x) => x ** 3 - 2 * x - 5, 2, 3, 0, {
  dots: [[1, -6]],
  hint: '比较 x = 1、2、3 的函数值。观察水平线过零时，哪两个相邻点的高度一负一正？',
});
const polyC = pt('多项式', 'x^2-1', (x) => x * x - 1, 1, 3);
const compare = [
  pt('左图', 'f(x)', (x) => x ** 3 - 3 * x, 0, 2.3, { example: true }),
  named({ ...inv, example: true }, '右图'),
];
const breaks = [
  gap('空洞', 'f(x)', (x) => 4 - (x - 3) ** 2, 2, 2.7, { example: true }),
  pole('无穷', 'f(x)', (x) => 3 + 1 / (x - 3), 3, 3, { example: true, ys: [-2, 6] }),
  pt('跳跃', 'f(x)', (x) => (x < 3 ? x / 2 + 1 : 5 - (x - 4) ** 2), 3, 3, {
    example: true,
    dots: [open(3, 2.5)],
  }),
];
const L14 = [
  compare,
  [basic[1], jump, basic[2], basic[0]],
  [
    polyC,
    inv,
    pt('根式', T`\sqrt{x}`, sqrt, 0, 4, rootOpt),
    pt('指数', 'e^x', exp, 0),
    pole('对数', T`\ln x`, log, 0, 3, { side: 1, only: true, ys: [-5, 2] }),
    pt('正弦', T`\sin x`, sin, 0, 6),
  ],
  breaks,
  holeRat,
  [pt('端点', T`\sqrt{2x-3}`, (x) => sqrt(2 * x - 3), 1.5, 3, { ...rootOpt, target: T`\frac32` })],
  joins,
  domains,
  [
    ...combined(true).map((q) => named(q, '4 · ' + q.label)),
    ...five.map((q) => named(q, '5 · ' + q.label)),
  ],
  [exampleIvt],
  [cubic],
  [basic[0], cubic],
];
// Standard unit. Use Hermite interpolation only to model the motion between the read-off points.
const bike = [
  [0, 0, 950],
  [2, 1060, 150],
  [3, 1120, 0],
  [6, 800, 0],
  [8, 1300, 580],
];
function ride(label, c, d, extra = {}) {
  return {
    kind: 'ride',
    label,
    c,
    d,
    tex: 'D(t)',
    example: true,
    f: (t) => interpolate(bike, t, true),
    a: 0,
    b: 8,
    tangent: c === 2 ? 150 : null,
    hint: '曲线按讲义读数拟合。移动第二个点，比较有向距离的变化和时间的变化。',
    ...extra,
  };
}
const notation = ['牛顿', '莱布尼茨'].map((s, i) =>
  ride(s, 2, 2, {
    tex: 's(t)=t^2',
    f: (t) => t * t,
    tangent: 4,
    b: 5,
    rule: i ? T`\frac{ds}{dt}=2t` : T`\dot s(t)=2t`,
    hint: '两位奠基人用过不同的记号。以位置函数为例，减小时间差，观察割线怎样靠近切线。',
  }),
);
const bison = {
  tex: 'b(t)',
  b: 100,
  f: (t) => 100 * exp(-t / 40),
  bison: true,
  hint: '原题没有给出种群数据。这里用一条假想曲线演示年份与变化率的含义，纵轴为假设头数。',
};
const S11 = [
  notation,
  [ride('全程', 0, 8)],
  [ride('1b · 第 6 分', 2, 4), ride('1c · 第 3 分', 2, 1)],
  [ride('割线', 2, 1)],
  [ride('切线', 2, 0.5)],
  [
    ride('2a · 年份', 0, 90, { ...bison, date: true }),
    ride('2b · 50 年', 0, 50, bison),
    ride('2c · 末段', 32, -0.001, bison),
  ],
];
const three = [1, null, 3].map((v, i) =>
  pt(['左图', '中图', '右图'][i], 'f(x)', (x) => (x * x) / 4, 2, 2.5, {
    example: true,
    val: v,
    dots: [open(2, 1)],
    xs: [-1, 4.5],
  }),
);
function read(c) {
  return pt(
    'x = ' + c,
    'f(x)',
    (x) => (x < -3 ? 2 - (x + 4) ** 2 : x < -2 ? x + 4 : x < 2 ? x * x - 2 : 1 + exp(2 - x)),
    c,
    1.7,
    {
      example: true,
      xs: [-5.6, 5.6],
      dots: [open(-3, 1), [-3, 0], [-2, 2], open(1, -1), open(2, 2), [2, 3]],
    },
  );
}
const S12 = [
  three,
  ...three.map((q) => [q]),
  [1, -3, 2].map(read),
  [1, -2, 0, -3].map(read),
  [pt('趋近 10', 'f(x)', (x) => x + 3, 7, 3, { example: true, unknown: true })],
  [
    pt('不相等', 'f(x)', () => 0, 1, 2, { val: 1, dots: [open(1, 0)], example: true }),
    pt('相等', 'f(x)=x', (x) => x, 1),
  ],
];
const S13 = [[jump], [jump], [multi(-2)], dF, [multi(-1), multi(1), multi(-2)], construct];
const tableA = [
  [-4.4, 2.43],
  [-4.001, 2.499],
  [-4, 2.5],
  [-3.999, 2.501],
  [-3.5, 2.68],
];
const tableB = [
  [1.99, 4.85],
  [1.999, 4.999],
  [2, 5],
  [2.001, 5.001],
  [2.01, 5.15],
];
const tableLine = [2.9, 2.99, 3.01, 3.1].map((x) => [x, x + 1]);
const tableRat = gap('函数表', T`\frac{x^3-4x^2-7x+10}{x+2}`, (x) => x * x - 6 * x + 5, -2, 0.25, {
  rule: T`x^2-6x+5\quad(x\ne-2)`,
  d: 0.1,
  table: [-2.1, -2.001, -2, -1.999, -1.9].map((x) => [x, x === -2 ? null : x * x - 6 * x + 5]),
});
function tableExample(tbl, outer = false) {
  const c = tbl[2][0],
    transform = (x) => (outer ? cos(x) : x);
  return pt(
    outer ? '复合函数' : '原函数',
    outer ? T`\cos(f(x))` : 'f(x)',
    (x) => transform(interpolate(tbl, x)),
    c,
    c < 0 ? 0.5 : 0.01,
    {
      example: true,
      unknown: true,
      d: 0.001,
      table: tbl.filter(([x]) => x !== c),
      xs: [tbl[0][0], tbl[4][0]],
      dots: tbl.filter(([x]) => x !== c).map(([x, y]) => [x, transform(y)]),
      hint: '实心点对应原表数据。中间读数用分段直线插值，中心值采用估计，不能据此证明极限。',
    },
  );
}
const S14 = [
  [
    gap('图与表', 'f(x)', (x) => x + 1, 3, 0.25, {
      d: 0.1,
      example: true,
      dots: tableLine,
      table: tableLine,
    }),
  ],
  [tableExample(tableA)],
  [tableRat],
  [{ ...tableRat, d: 0.001, hint: '比较小数点后两位的表格估值和更多有效数字的计算结果。' }],
  [tableExample(tableB, true), tableExample(tableB)],
];
const lawOpt = {
  example: true,
  unknown: true,
  hint: '原题只给极限。这里选取满足条件的示例曲线，比较各项与它们的和。',
};
const piecesOpt = {
  example: true,
  hint: '原题只给极限与点值。式中 h(5) 固定取值为 3。切换各项，比较空心点和实心点。',
};
const S15 = [
  [pt('常数倍', 'x+x=2x', (x) => 2 * x, 1, 2, { example: true })],
  [
    pt('和', T`f(-x)+\frac{g(x)}2`, (x) => 3 - x + (1 + 2 * x), 1, 1, lawOpt),
    pt('第一项', 'f(-x)', (x) => 3 - x, 1, 1, lawOpt),
    pt('第二项', T`\frac{g(x)}2`, (x) => 1 + 2 * x, 1, 1, lawOpt),
  ],
  [
    pt('复合', 'f(f(x))', () => -1, 4, 0.65, {
      example: true,
      rule: T`f(x)=1.5x-5\quad (x\approx4)`,
      hint: '把内层函数的输出代入外层。注意外层在 1 附近是一段水平线。',
    }),
    pt('内层', 'f(x)', (x) => 1.5 * x - 5, 4, 0.65, graph),
    pt('外层', 'f(u)', () => -1, 1, 1, { example: true, axis: 'u' }),
  ],
  [
    pt('合并', 'h(x)[f(x)+2g(x)]-h(5)', (x) => x * (x + 1 + 2 * (4 - x)) - 3, 5, 2, {
      ...piecesOpt,
      val: 12,
      dots: [open(5, 17)],
    }),
    ...[
      ['f', 6, 1, 1],
      ['g', -1, 2, -1],
      ['h', 5, 3, 1],
    ].map(([s, l, v, m]) =>
      pt(s, s + '(x)', (x) => l + m * (x - 5), 5, 2, { ...piecesOpt, val: v, dots: [open(5, l)] }),
    ),
  ],
  [piece],
  piece2,
];
const S16 = [
  [poly, pt('常数', '6', () => 6, 2)],
  factor,
  [
    pole('无穷', T`\frac{x^2+4x+3}{x+6}`, (x) => (x * x + 4 * x + 3) / (x + 6), -6, 3, {
      ys: [-40, 20],
    }),
  ],
  trig,
  [
    sin3,
    gap(
      'sin 7x',
      T`\frac{\sin 7x}{\sin 9x}`,
      (x) => (x ? sin(7 * x) / sin(9 * x) : 7 / 9),
      0,
      0.26,
    ),
    cos2,
  ],
];
const S17 = [
  [
    radical,
    gap('分母有理化', T`\frac{x-10}{3-\sqrt{x-1}}`, (x) => -(3 + sqrt(x - 1)), 10, 6, {
      rule: T`-(3+\sqrt{x-1})\quad (x\ne10)`,
    }),
  ],
  [
    gap('第 3 题', T`\frac{x}{\frac1{x-4}+\frac14}`, (x) => 4 * (x - 4), 0, 2, {
      rule: T`4(x-4)\quad (x\ne0,4)`,
    }),
    gap(
      '第 4 题',
      T`\frac{\frac{1}{(x+3)^2}-\frac19}x`,
      (x) => -(x + 6) / (9 * (x + 3) ** 2),
      0,
      1.5,
      { rule: T`-\frac{x+6}{9(x+3)^2}\quad (x\ne0,-3)` },
    ),
  ],
];
function inside(label, c, bound, rule) {
  return pt(label, 'f(x)', (x, k) => bound[0](x) * (1 - k) + k * bound[1](x), c, 1, {
    bound,
    rule,
    param: ['权重', 0, 1, 0.5, 0.05],
    example: true,
    hint: '拖动权重，把蓝线从下界移到上界。观察靠近目标时，蓝线的高度能否随权重改变。',
  });
}
const S18 = [
  [sandwich],
  [squeeze],
  [
    inside(
      '第 2 题',
      2,
      [(x) => -x * x + 2 * x - 3, (x) => 2 * x + 1],
      T`-x^2+2x-3\le f(x)\le2x+1`,
    ),
    inside(
      '第 3 题',
      0,
      [(x) => cos((PI * x) / 2) + 2, (x) => x * x + 3],
      T`\cos(\pi x/2)+2\le f(x)\le x^2+3`,
    ),
  ],
  [
    gap('第 4 题', T`\frac{1-\cos x}{2x}`, (x) => cosdiff(x) / 2, 0, 1, {
      bound: [() => -0.5, (x) => x * x + 0.5],
      rule: T`-\tfrac12\le f(x)\le x^2+\tfrac12`,
    }),
    pt('第 5 题', T`x^3\sin\frac1x`, (x) => x ** 3 * sin(1 / x), 0, 1, {
      val: null,
      osc: 1,
      bound: [(x) => -abs(x ** 3), (x) => abs(x ** 3)],
      rule: T`-|x^3|\le g(x)\le|x^3|`,
    }),
    {
      ...trig[1],
      label: '第 6 题',
      hint: '图中的两条界在原点高度相同。比较函数读数和上下界的距离。',
      r: 1,
      bound: [(x) => 1 - x * x, (x) => 1 + x * x],
      rule: T`1-x^2\le h(x)\le1+x^2`,
    },
  ],
];
const S19 = [
  [
    gap('1a', 'f(x)', (x) => (x < 5 ? 2 * x - 1 : 14 - x), 5, 2, {
      rule: T`\begin{cases}2x-1 & x<5\\14-x & x>5\end{cases}`,
    }),
    pt('1b', 'f(x)', (x) => (x < 5 ? -2 * x + 14 : 5 * x - 24), 5, 3.4, {
      example: true,
      dots: [open(5, 4), [2, 10], [3, 8], [4, 6], [6, 6], [7, 11], [8, 16]],
      table: [
        [2, 10],
        [3, 8],
        [4, 6],
        [5, 1],
        [6, 6],
        [7, 11],
        [8, 16],
      ],
    }),
    pt('1c', 'f(x)', (x) => (x <= 5 ? x - 1 : 6 - x), 5, 2, {
      example: true,
      xs: [1, 6.5],
      dots: [open(5, 1)],
    }),
  ],
  [
    pt('绝对值', T`\frac{|x-4|}{x-4}`, (x) => Math.sign(x - 4), 4, 2, {
      val: null,
      dots: [open(4, 1), open(4, -1)],
      side: -1,
    }),
  ],
];
const vaTan = [1, 3, 5, 7].map((i) => (i * PI) / 4);
const S110 = [
  compare,
  breaks,
  [
    ...holeRat,
    ...[-1, 1].map((c) =>
      pt('x = ' + c, T`\frac{x+1}{x^4-1}`, (x) => 1 / ((x - 1) * (x * x + 1)), c, 1.5, {
        va: [1],
        val: null,
        dots: [open(-1, -0.25)],
        xs: [-3, 3],
        ys: [-3, 3],
        rule: T`\frac{1}{(x-1)(x^2+1)}\quad(x\ne\pm1)`,
      }),
    ),
  ],
  [
    ...vaTan.map((c, i) =>
      pole((i ? 2 * i + 1 : '') + 'π/4', T`\tan(2x)`, (x) => tan(2 * x), c, 1.2, {
        target: (i ? 2 * i + 1 : '') + T`\pi/4`,
        va: vaTan,
        xs: [0, 2 * PI],
        ys: [-6, 6],
      }),
    ),
    polyC,
  ],
];
const S111 = [
  L14[1],
  joins,
  [
    pt('第 2 题', 'f(x)', (x) => (x < 4 ? 3 * x + 1 : x / 2 - 1), 4, 3, {
      dots: [open(4, 13)],
      rule: T`\begin{cases}3x+1&x<4\\x/2-1&x\ge4\end{cases}`,
    }),
    pt('第 3 题', 'g(x)', (x) => (x < -1 ? x * x + 2 * x - 1 : x - 1), -1, 3, {
      val: 5,
      dots: [open(-1, -2)],
      rule: T`\begin{cases}x^2+2x-1&x<-1\\x-1&x>-1\\5&x=-1\end{cases}`,
    }),
  ],
  [
    pt('参数', 'h(x)', (x, k) => (x <= -2 ? 2 - x * x : 4 * x + k), -2, 1.5, {
      param: ['k', 0, 12, 3, 0.1],
      dynamic: (k) => [open(-2, k - 8)],
      rule: T`h(x)=\begin{cases}2-x^2&x\le-2\\4x+k&x>-2\end{cases}`,
      hint: '改变 k，让右侧直线的空心点与左支的实心点重合。',
    }),
  ],
];
const S112 = [
  [
    ...domains,
    pole('对数', T`\ln(2x+1)`, (x) => log(2 * x + 1), -0.5, 3, {
      side: 1,
      only: true,
      ys: [-5, 3],
    }),
  ],
  [
    gap('第 1 题', T`\frac{x^2-x}x`, (x) => x - 1, 0),
    ...combined(false).map((q) => named(q, '2 · ' + q.label)),
    ...five.map((q) => named(q, '3 · ' + q.label)),
  ],
  [0, 4].map((c) =>
    pole('x = ' + c, T`\ln\left(\frac{x}{x-4}\right)`, (x) => log(x / (x - 4)), c, 4, {
      va: [0, 4],
      xs: [-5, 9],
      ys: [-5, 5],
      side: c === 0 ? -1 : 1,
      only: true,
      hint: '对数的真数必须为正。从允许的方向靠近两个边界，观察各自的行为。',
    }),
  ),
  [0, 3, 5].map((c) =>
    pt(
      'x = ' + c,
      'f(x)',
      (x) => (x <= 0 ? x * x - 2 * x - 1 / 7 : x <= 3 ? 3 / (x - 7) : (7 * x - 15) / (4 * x - 20)),
      c,
      2,
      {
        xs: [-2, 9],
        ys: [-8, 9],
        va: [5],
        dots: [open(0, -3 / 7), [0, -1 / 7], [3, -0.75]],
        rule: T`\begin{cases}x^2-2x-\frac17&x\le0\\ \frac{3}{x-7}&0<x\le3\\ \frac{7x-15}{4x-20}&x>3\end{cases}`,
      },
    ),
  ),
];
function repair(tex, c, b) {
  const original = gap('原式', tex, (x) => x + b, c, 3);
  return [
    original,
    {
      ...original,
      label: '补点',
      param: [c === 6 ? 'a' : '点值', c + b - 3, c + b + 3, c + b - 1, 0.1],
      useParam: true,
      hint: '改变实心点的高度，让它刚好补上空洞。此时点值与极限怎样比较？',
    },
  ];
}
const S113 = [
  repair('x+1', 1, 1).map((q) => ({ ...q, example: true, tex: 'f(x)' })),
  repair(T`\frac{x^2-1}{x-1}`, 1, 1),
  repair(T`\frac{x^2+6x+8}{x+4}`, -4, 2),
  repair(T`\frac{x^2-3x-18}{x-6}`, 6, 3),
];
const S114 = [
  vertical,
  [
    pole('第 4 题', T`\frac{1-x}{x-3}`, (x) => (1 - x) / (x - 3), 3, 2, { ys: [-9, 7], side: 1 }),
    pole('第 5 题', T`\frac{x-3}{(x-1)^2}`, (x) => (x - 3) / (x - 1) ** 2, 1, 2.5, {
      ys: [-12, 1],
    }),
  ],
];
const S115 = [
  [horiz],
  L13[4],
  [growth()],
  [
    ...endRat,
    far(
      '二次 / 二次',
      T`\frac{(x+5)(x-2)}{(4x-3)^2}`,
      (x) => ((x + 5) * (x - 2)) / (4 * x - 3) ** 2,
      [1 / 16, 1 / 16],
    ),
  ],
  powers,
  exponentials,
  waves,
];
const tab = [
  [0, 1],
  [3, -5],
  [4, 3],
  [8, 7],
  [9, -1],
];
const S116 = [
  [exampleIvt],
  [
    ivt('第 1 题', 'x^2-x+1', (x) => x * x - x + 1, -1, 5, 8),
    ivt('第 2 题', T`\frac1{x-1}`, (x) => 1 / (x - 1), 3, 5, 1 / 3),
  ],
  [
    [4, 9, 1],
    [0, 4, 2],
  ].map(([a, b, k], i) =>
    ivt('第 ' + (3 + i) + ' 题', 'f(x)', (x) => interpolate(tab, x), a, b, k, {
      example: true,
      dots: tab,
      table: tab,
      hint: '折线是一种可能的连接方式。只看底色区间内表格给出的点，哪些相邻点能够保证目标值出现？',
    }),
  ),
];
export const lessons = {};
function register(names, groups, long = false) {
  names.forEach((title, i) => {
    lessons[(long ? 'L' : '') + '1.' + (i + 1)] = { title, groups: groups[i] };
  });
}
register(
  ['读图与单侧极限', '代数与三角极限', '渐近线与夹逼', '连续性与介值定理'],
  [L11, L12, L13, L14],
  true,
);
register(
  [
    '瞬时变化率',
    '极限的定义',
    '单侧极限',
    '从表格估计极限',
    '极限的运算法则',
    '代数化简',
    '方法选择',
    '夹逼定理',
    '多种表示',
    '间断点类型',
    '点上的连续性',
    '连续区间',
    '可去间断',
    '无穷极限',
    '无穷远处的极限',
    '介值定理',
  ],
  [S11, S12, S13, S14, S15, S16, S17, S18, S19, S110, S111, S112, S113, S114, S115, S116],
);
