// Each branch is traced continuously. Horizontal/vertical tangents use the
// gradient at the selected point, never a finite difference between pixels.
const { sqrt, cbrt, sin, cos, PI, abs, sign, exp, log } = Math,
  T = String.raw;
const sq = (x) => sqrt(Math.max(0, x));
const branch = (a, b, fn) => ({ a, b, fn });
function root(f, a, b) {
  const s = sign(f(a));
  for (let j = 0; j < 58; j++) {
    const m = (a + b) / 2;
    if (sign(f(m)) === s) a = m;
    else b = m;
  }
  return (a + b) / 2;
}
const step = (label, u, i = 0) => [label, u, i];
function oval(rx, ry) {
  const circle = rx === ry;
  return {
    tex: circle ? T`x^2+y^2=${rx * rx}` : '3x^2+2y^2=16',
    formula: circle ? T`y'=-\frac{x}{y}` : T`y'=-\frac{3x}{2y}`,
    branches: [branch(0, 2 * PI, (t) => [rx * cos(t), ry * sin(t)])],
    value: (x, y) => (x / rx) ** 2 + (y / ry) ** 2 - 1,
    grad: (x, y) => [(2 * x) / rx ** 2, (2 * y) / ry ** 2, 2 / rx ** 2, 0, 2 / ry ** 2],
    axes: ['θ', 'rad'],
    u: PI / 3,
    marks: [step('顶部', PI / 2), step('底部', 1.5 * PI), step('左端', PI), step('右端', 0)],
  };
}
const circular = {
  ...oval(2, 2),
  marks: [
    step('上交点', PI / 3),
    step('下交点', (5 * PI) / 3),
    step('顶部', PI / 2),
    step('右端', 0),
  ],
  paired: true,
};
const r = sqrt(0.6),
  s = -cbrt(0.45);
const cusp = {
  tex: 'y^2+3x=5x^3',
  formula: T`y'=\frac{15x^2-3}{2y}`,
  branches: [
    branch(-0.9, 0.9, (t) => {
      const x = r + t * t;
      return [x, t * sqrt(5 * x * (x + r))];
    }),
    branch(0, 2 * PI, (t) => {
      const x = ((cos(t) - 1) * r) / 2;
      return [x, (sin(t) * r * sqrt(5 * (r - x))) / 2];
    }),
  ],
  value: (x, y) => y * y + 3 * x - 5 * x ** 3,
  grad: (x, y) => [3 - 15 * x * x, 2 * y, -30 * x, 0, 2],
  u: sqrt(1 - r),
  marks: [
    step('上支', sqrt(1 - r)),
    step('下支', -sqrt(1 - r)),
    step('竖切', 0),
    step('左环', PI / 2, 1),
  ],
};
const a4 = -cbrt(1 / 2),
  f4 = (x) => x ** 4 + 2 * x;
const ymin = root((y) => y ** 3 - 2 * y - f4(a4), -2, -1.4);
const quartic = {
  tex: 'y^3-2x=x^4+2y',
  formula: T`y'=\frac{4x^3+2}{3y^2-2}`,
  branches: [
    branch(-2.11, 2.11, (t) => {
      const y = ymin + t * t;
      const f = (x) => f4(x) - (y ** 3 - 2 * y);
      return [abs(t) < 1e-7 ? a4 : t < 0 ? root(f, -4, a4) : root(f, a4, 4), y];
    }),
  ],
  value: (x, y) => y ** 3 - 2 * y - f4(x),
  grad: (x, y) => [-4 * x ** 3 - 2, 3 * y * y - 2, -12 * x * x, 0, 6 * y],
  u: sqrt(-ymin),
  marks: [
    step('原点', sqrt(-ymin)),
    step('水平', 0),
    step('竖切 1', sqrt(rFor() - ymin)),
    step('竖切 2', sqrt(-rFor() - ymin)),
  ],
};
function rFor() {
  return sqrt(2 / 3);
}
const disc = (y) => 16 * y ** 4 + 60 * y ** 3 + 120;
const hi = root(disc, -2, -1),
  lo = root(disc, -4, -3);
const product = {
  tex: '3x^2+4xy^2-5y^3=10',
  formula: T`y'=\frac{6x+4y^2}{15y^2-8xy}`,
  branches: [
    branch(-1.69, 1.98, (t) => {
      const y = hi + t * t;
      return [(-4 * y * y + sign(t) * sq(disc(y))) / 6, y];
    }),
    branch(-0.32, 0.68, (t) => {
      const y = lo - t * t;
      return [(-4 * y * y + sign(t) * sq(disc(y))) / 6, y];
    }),
  ],
  value: (x, y) => 3 * x * x + 4 * x * y * y - 5 * y ** 3 - 10,
  grad: (x, y) => [6 * x + 4 * y * y, 8 * x * y - 15 * y * y, 6, 8 * y, 8 * x - 30 * y],
  u: sqrt(1 - hi),
  marks: [
    step('y = 1', sqrt(1 - hi)),
    step('y = 0', sqrt(-hi)),
    step('水平', 0),
    step('另一支', 0.45, 1),
  ],
  separate: true,
};
const cosRel = {
  tex: T`\cos y=2x^2`,
  formula: T`y'=-\frac{4x}{\sin y}`,
  second: T`y''=-\frac4{\sin y}-\frac{16x^2\cos y}{\sin^3 y}`,
  branches: [0, 1, -1].map((j) =>
    branch(0, 2 * PI, (t) => {
      const z = (sin(t) * PI) / 2;
      return [abs(cos(t)) < 1e-8 ? 0 : sign(cos(t)) * sq(0.5 * cos(z)), z + 2 * j * PI];
    }),
  ),
  value: (x, y) => cos(y) - 2 * x * x,
  grad: (x, y) => [-4 * x, -sin(y), -4, 0, -cos(y)],
  u: PI / 3,
  marks: [step('顶部', PI / 2), step('底部', 1.5 * PI), step('右端', 0), step('上一环', PI / 3, 1)],
  separate: true,
};
const polyY = {
  tex: 'y^2-5x^3=3y',
  formula: T`y'=\frac{15x^2}{2y-3}`,
  branches: [
    branch(-1.38, 1.38, (t) => {
      const x = s + t * t;
      return [x, 1.5 + t * sqrt(5 * (x * x + x * s + s * s))];
    }),
  ],
  value: (x, y) => y * y - 3 * y - 5 * x ** 3,
  grad: (x, y) => [-15 * x * x, 2 * y - 3, -30 * x, 0, 2],
  u: -1.17,
  marks: [step('上支', sqrt(-s)), step('竖切', 0), step('原点', -sqrt(-s))],
};
const sine = {
  tex: T`\sin(xy)=10x`,
  formula: T`y'=\frac{10-y\cos(xy)}{x\cos(xy)}`,
  branches: [
    branch(-2.25, 2.25, (t) => [sin(t) / 10, t === 0 ? 10 : (10 * t) / sin(t)]),
    branch(-2, 30, (t) => [0, t]),
  ],
  value: (x, y) => sin(x * y) - 10 * x,
  grad: (x, y) => [
    y * cos(x * y) - 10,
    x * cos(x * y),
    -y * y * sin(x * y),
    cos(x * y) - x * y * sin(x * y),
    -x * x * sin(x * y),
  ],
  u: 1.22,
  marks: [step('左端', -PI / 2), step('交点', 0), step('右端', PI / 2), step('竖直支', 5, 1)],
  unequal: true,
};
const logY = {
  tex: T`3x^3+3=\ln(4y^2)`,
  formula: T`y'=\frac{9x^2y}{2}`,
  branches: [1, -1].map((d) => branch(-1.6, 0.45, (x) => [x, d * 0.5 * exp(1.5 * (x ** 3 + 1))])),
  value: (x, y) => 3 * x ** 3 + 3 - log(4 * y * y),
  grad: (x, y) => [9 * x * x, -2 / y, 18 * x, 0, 2 / (y * y)],
  u: -1,
  marks: [step('题设点', -1), step('水平', 0), step('下支', -1, 1)],
  axes: ['x', ''],
};
const exponential = {
  tex: 'x^2-3=e^y',
  formula: T`y'=\frac{2x}{e^y}`,
  second: T`y''=\frac{2}{e^y}-(y')^2`,
  branches: [-1, 1].map((d) => branch(-3.3, 2.5, (y) => [d * sqrt(3 + exp(y)), y])),
  value: (x, y) => x * x - 3 - exp(y),
  grad: (x, y) => [2 * x, -exp(y), 2, 0, -exp(y)],
  axes: ['y', ''],
  u: 0,
  marks: [step('题设点', 0), step('右支', 0, 1), step('靠近渐近线', -3.2)],
};
const extremum = {
  tex: 'y^3-y=x^2',
  formula: T`y'=\frac{2x}{3y^2-1}`,
  second: T`y''=\frac{2-6y(y')^2}{3y^2-1}`,
  branches: [
    branch(-1, 1, (t) => {
      const y = 1 + t * t;
      return [t * sqrt(y * (y + 1)), y];
    }),
    branch(0, PI * 2, (t) => {
      const y = (cos(t) - 1) / 2;
      return [(sin(t) * sqrt(1 - y)) / 2, y];
    }),
  ],
  value: (x, y) => y ** 3 - y - x * x,
  grad: (x, y) => [-2 * x, 3 * y * y - 1, -2, 0, 6 * y],
  u: 0,
  marks: [step('题设点', 0), step('左侧', -0.42), step('右侧', 0.42), step('下环', PI, 1)],
};
const parabola = {
  tex: 'x^2-y=0',
  formula: T`y'=2x`,
  branches: [branch(-2, 2, (t) => [t, t * t])],
  value: (x, y) => x * x - y,
  grad: (x, y) => [2 * x, -1, 2, 0, 0],
  u: 1,
  axes: ['x', ''],
  marks: [step('左侧', -1), step('顶点', 0), step('右侧', 1)],
};
const line = {
  tex: 'y=x+16',
  formula: "y'=1",
  branches: [branch(-17, 2, (x) => [x, x + 16])],
  value: (x, y) => y - x - 16,
  grad: () => [-1, 1, 0, 0, 0],
  u: -8,
  axes: ['x', ''],
  marks: [step('横截距', -16), step('纵截距', 0)],
};
const ellipse = oval(4 / sqrt(3), 2 * sqrt(2));
export const shapes = {
  parabola,
  line,
  r4: oval(4, 4),
  cusp,
  quartic,
  product,
  circular,
  cosRel,
  polyY,
  sine,
  ellipse,
  logY,
  exponential,
  extremum,
};
export function jet(model, point) {
  const [x, y] = point;
  const [u, v, a, b, d] = model.grad(x, y);
  if (abs(v) < 1e-8) return { singular: abs(u) < 1e-8, m: null, dd: null, dir: [0, 1] };
  const m = -u / v,
    dd = -(a + 2 * b * m + d * m * m) / v;
  return { m, dd, dir: [1, m] };
}
const row = (label, title, key, hint, opts = {}) => ({ label, title, key, hint, ...opts });
const review = row(
  '回顾',
  '显式和隐式表达',
  'parabola',
  '同一条抛物线可以写成 y = x² 或 x² − y = 0。把点拖过顶点，观察切线斜率。',
  { example: true },
);
const eq4 = row(
  '2',
  '提取导数的公因式',
  'quartic',
  '选择「竖切」检查分母为零时的分子，再选「水平」比较。图上的点沿同一条隐曲线移动。',
);
const circle = row(
  '4',
  '圆上的两条切线',
  'circular',
  '在 x = 1 处分别选择上、下两个交点。两个点的纵坐标互为相反数，两条切线的斜率也互为相反数。',
);
export const implicit = {
  'long/6.1': [
    review,
    row(
      '引例',
      '同一横坐标的两支',
      'cusp',
      '点「上支」「下支」比较同一个 x 对应的两个 y，再点「左环」寻找另一条连通分支。',
      { extra: T`y=\pm\sqrt{5x^3-3x}` },
    ),
    row(
      '1',
      '两边同时求导',
      'cusp',
      '沿曲线移动，观察 2yy′ 与 15x² − 3 如何保持相等。在 y = 0 的点上应单独判断切线。',
      { extra: "2yy'+3=15x^2" },
    ),
    eq4,
    row(
      '3',
      '乘积项的两部分',
      'product',
      '对 xy² 求导会产生两项。当前视窗聚焦所选分支，切换「另一支」观察远处的曲线。',
      { extra: T`(4xy^2)'=4y^2+8xyy'` },
    ),
    circle,
    row(
      '5',
      '对隐式方程再求导',
      'cosRel',
      '曲线沿纵向以 2π 为周期重复。切到上一环，比较相同位置的斜率和凹向。',
      { mode: 'local' },
    ),
    row(
      '小结',
      '先求导，再代入',
      'circular',
      '用第 4 题复核运算顺序。先求导，再选上、下两个点代入，竖切点需要单独讨论。',
      { example: true, extra: T`A(x,y)y'=B(x,y)` },
    ),
  ],
  'standard/3.2': [
    row(
      '回顾',
      '直线与整圆',
      'r4',
      '竖直线与圆可能有两个交点。切换直线，对照一个 x 对应的 y 有几个。',
      {
        example: true,
        choices: [
          ['圆', 'r4'],
          ['直线', 'line'],
        ],
      },
    ),
    row(
      '链式',
      '每个 y 都随 x 改变',
      'parabola',
      '用 y = x² 示范。在左侧 y′ 为负，右侧为正。选择不同的外层函数，看 y′ 怎样进入结果。',
      { example: true, chain: true },
    ),
    row(
      '示范',
      '把所有导数放在一起',
      'polyY',
      '先收集含 y′ 的项，再提取 2y − 3。上支和下支都可用同一条导数公式。',
      { extra: T`(2y-3)y'=15x^2` },
    ),
    { ...eq4, label: '1' },
    row(
      '2',
      '正弦中的乘积',
      'sine',
      '横纵轴刻度不同。图窗显示 x = 0 和穿过 (0, 10) 的一支。交点处梯度为零，两支分别有自己的切线。',
      { extra: T`\cos(xy)(y+xy')=10` },
    ),
    { ...circle, label: '3' },
    row(
      '切线',
      '水平与竖直的判据',
      'ellipse',
      '在光滑点，分子为零、分母非零时切线水平。分母为零、分子非零时切线竖直。',
      { example: true },
    ),
    row('4', '椭圆上的水平切线', 'ellipse', '选顶部和底部，比较切线与横轴的方向。', {
      part: 'a',
      start: PI / 2,
    }),
    row(
      '5',
      '椭圆上的竖直切线',
      'ellipse',
      '选左端和右端。这两个点都有 y = 0，切线方程使用 x 表示。',
      { part: 'b', start: 0 },
    ),
  ],
  'standard/5.12': [
    row(
      '判据',
      '斜率与凹向',
      'circular',
      '以圆为例。观察两支在同一横坐标处的切线，再比较各自的凹向。',
      { mode: 'local', example: true },
    ),
    row(
      '1',
      '在指定点判断升降',
      'logY',
      '原式含有 y²，允许正负两支。在指定点检查 y′ 的符号，注意正负分支不会相交。',
    ),
    row(
      '2',
      '在指定点判断凹向',
      'exponential',
      '题设点在左支。观察局部曲线在切线的哪一侧，再切到右支。',
      { mode: 'local' },
    ),
    row(
      '3',
      '判断相对极值',
      'extremum',
      '观察 (0, 1) 附近。导数在该点为零，检查两侧斜率和该点二阶导数。',
      { mode: 'local' },
    ),
  ],
};
