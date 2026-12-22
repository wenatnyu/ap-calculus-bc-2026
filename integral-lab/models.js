// Each array follows the question groups in its packet. A row may contain multiple experiments.
const { sin, cos, sqrt, PI, exp, log, abs, asin } = Math,
  T = String.raw;
const model = (name, a, b, f, F, opts = {}) => ({
  name,
  a,
  b,
  lo: Math.min(a, b),
  hi: Math.max(a, b),
  f,
  F,
  ...opts,
});
const area = (m, a, b, opts = {}) => ({ ...m, a, b, ...opts });
const sums = (m, n, mode = 'R', opts = {}) => ({ ...m, n, mode, kind: 'sum', ...opts });
const option = (label, m) => ({ ...m, label });
const cases = (labels, ...ms) => ms.map((m, i) => option(labels[i], m));
const q = (title, models) => ({ title, parts: Array.isArray(models) ? models : [models] });
const up = model(
  'x^2+1',
  1,
  3,
  (x) => x * x + 1,
  (x) => x ** 3 / 3 + x,
);
const down = model(
  '10-x^2',
  -1,
  2,
  (x) => 10 - x * x,
  (x) => 10 * x - x ** 3 / 3,
);
const bends = cases(['凹向上', '凹向下'], sums(up, 4, 'T'), sums(down, 3, 'T'));
const speed = (t) =>
  model(
    '60',
    t,
    4,
    () => 60,
    (x) => 60 * x,
    {
      variable: 't',
      unit: 'mi',
      symbol: 'v',
      hint: '速度乘以时间得到路程。拖动终点，每多走一小时，路程就多 60 英里。',
    },
  );
const entry = model(
  'g(x)',
  2,
  6,
  (x) => 2 + 0.3 * (x - 2) ** 2,
  (x) => 2 * x + 0.1 * (x - 2) ** 3,
  { demo: true },
);
const hill = model(
  '4x-x^2/2',
  2,
  8,
  (x) => 4 * x - (x * x) / 2,
  (x) => 2 * x * x - x ** 3 / 6,
);
const sketch = (n, mode, a, b, f) => sums(model('f(x)', a, b, f, null, { demo: true }), n, mode);
const intro = sums(
  model('f(x)', -1, 6, (x) => ((x + 2.2) * (x - 2.2) * (x - 5)) / 5, null, { demo: true }),
  4,
  'R',
);
const table = (mode, t = [0, 3, 6, 9, 12], customers = false) =>
  sums(
    {
      lo: 0,
      hi: t.at(-1),
      a: 0,
      b: t.at(-1),
      t,
      y: customers ? [37, 44, 36, 42, 48] : [7, 13, 18, 23, 27],
      customers,
    },
    4,
    mode,
  );
const water = table('R', [0, 4, 6, 10, 13]);
const coffee = table('T', [0, 2, 3, 6, 10], true);
const equals = cases(
  ['a', 'b', 'c'],
  ...[
    model(
      '(4+x)^2',
      0,
      6,
      (x) => (4 + x) ** 2,
      (x) => (4 + x) ** 3 / 3,
    ),
    model(
      'x^2',
      4,
      10,
      (x) => x * x,
      (x) => x ** 3 / 3,
    ),
    model(
      '6(4+6x)^2',
      0,
      1,
      (x) => 6 * (4 + 6 * x) ** 2,
      (x) => (4 + 6 * x) ** 3 / 3,
    ),
  ].map((m) =>
    sums(m, 6, 'R', {
      hint: '改变积分区间时，高度和宽度会一起变化。保持分段数相同，比较 a、b、c 的每一项与总和。',
    }),
  ),
);
const sumsLessons = {
  'L7.1': [
    q('从恒速图读路程', speed(1)),
    ...['L', 'R', 'M'].flatMap((mode, i) =>
      [2, 4, 6].map((n) =>
        q(['左端点', '右端点', '中点'][i] + '矩形 · ' + n + ' 等分', sums(up, n, mode)),
      ),
    ),
    q(
      '作图 · 左端点',
      sketch(5, 'L', 1, 3, (x) => 10 - x * x),
    ),
    q(
      '作图 · 右端点',
      sketch(8, 'R', 1, 4, (x) => 4.6 + 1.4 * cos(((x - 1.8) * Math.PI) / 1.7)),
    ),
    q(
      '作图 · 中点',
      sketch(6, 'M', 2, 4, (x) => 4.2 + (x - 3.1) ** 2 * (3.4 + 1.7 * (x - 3.1))),
    ),
    q('水箱 · 不等宽分段', water),
    q('水箱 · 上界与下界', water),
    q('比较取样点', sums(up, 4, 'M')),
  ],
  'L7.2': [
    q('矩形与求和记号', sums(up, 4, 'L')),
    q('从有限和到定积分', sums(up, 12)),
    ...[2, 4, 6].map((n) => q('梯形法 · ' + n + ' 等分', sums(up, n, 'T'))),
    q('抛物线 · 梯形法', sums(down, 3, 'T')),
    q('比较估值与准确值', sums(down, 3, 'T')),
    q('顾客服务率 · 增量', coffee),
    q('初值与累计人数', { ...coffee, init: 200 }),
    q('凹向与梯形误差', bends),
  ],
  6.2: [
    q('从左端点取样', sums(entry, 4, 'L')),
    q('矩形和的含义', sums(entry, 4, 'L')),
    ...['L', 'R', 'M', 'T'].map((mode, i) =>
      q(['左端点和', '右端点和', '中点和', '梯形和'][i], sums(hill, 3, mode)),
    ),
    q('递增函数 · 估计方向', sums(up, 4, 'L')),
    q(
      '递减函数 · 估计方向',
      sums(
        model(
          '1+(4-x)^2',
          1,
          3,
          (x) => 1 + (4 - x) ** 2,
          (x) => x - (4 - x) ** 3 / 3,
        ),
        4,
        'R',
      ),
    ),
    q('梯形与凹向', bends),
    ...['R', 'L', 'M', 'T'].map((mode, i) =>
      q('流量表 · ' + ['右端点和', '左端点和', '中点和', '梯形和'][i], table(mode)),
    ),
  ],
  6.3: [
    ...['右端点矩形', '分段宽度的极限', '两种求和记号', '从极限到积分'].map((title, i) =>
      q(title, { ...intro, n: [4, 8, 12, 32][i] }),
    ),
    q(
      '将积分写成求和式',
      sums(
        model(
          'x^2-3',
          2,
          6,
          (x) => x * x - 3,
          (x) => x ** 3 / 3 - 3 * x,
        ),
        6,
      ),
    ),
    q('一个和 · 三个积分', equals),
    q(
      '从展开式识别积分',
      sums(
        model(
          T`\frac1{x+3}`,
          0,
          2,
          (x) => 1 / (x + 3),
          (x) => log(3 + x),
        ),
        8,
      ),
    ),
    q('十个矩形与极限', sums(model(T`\cos x`, 0, 1, cos, sin), 10)),
  ],
};

// Exact primitives for circular arcs and line segments.
const arc = (x, r = 2) => sqrt(Math.max(0, r * r - x * x));
const disk = (x, r = 2) =>
  (x * arc(x, r) + r * r * (asin(Math.max(-1, Math.min(1, x / r))) + PI / 2)) / 2;
const graph = model(
  'f(x)',
  0,
  12,
  (x) =>
    x <= 4 ? arc(x - 2) : x < 6 ? x - 4 : x < 7 ? 2 : x < 9 ? 2 * (8 - x) : (2 * (x - 12)) / 3,
  (x) =>
    x <= 4
      ? disk(x - 2)
      : 2 * PI +
        (x < 6
          ? (x - 4) ** 2 / 2
          : x < 7
            ? 2 + 2 * (x - 6)
            : x < 9
              ? 5 - (x - 8) ** 2
              : 1 + (x - 12) ** 2 / 3),
  {
    cuts: [4, 6, 7, 8, 9],
    hint: '半圆贡献正面积。直线在横轴下方的部分贡献负值，比较有向积分与几何面积。',
  },
);
const leak = model(
  'R(t)',
  0,
  9,
  (x) => (x < 2 ? 2 : x < 6 ? 2 + arc(x - 4) : (2 * (9 - x)) / 3),
  (x) => (x < 2 ? 2 * x : x < 6 ? 2 * x + disk(x - 4) : 15 + 2 * PI - (9 - x) ** 2 / 3),
  {
    cuts: [2, 6],
    symbol: 'R',
    unit: 'gal',
    variable: 't',
    hint: '前六分钟的区域可以拆成矩形和半圆，最后三分钟是三角形。速率与时间相乘给出水量。',
  },
);
const particle = model(
  'v(t)',
  0,
  10,
  (x) => (x < 5 ? 10 - 5 * x : x < 7 ? -15 : x < 8 ? 15 * (x - 8) : 5 * (x - 8)),
  (x) =>
    x < 5
      ? 10 * x - 2.5 * x * x
      : x < 7
        ? -12.5 - 15 * (x - 5)
        : x < 8
          ? -50 + 7.5 * (x - 8) ** 2
          : -50 + 2.5 * (x - 8) ** 2,
  {
    cuts: [2, 5, 7, 8],
    symbol: 'v',
    variable: 't',
    unit: 'cm',
    hint: '有向积分是位移。位移取绝对值得两位置间的距离。速率的积分给出实际行程。',
    distance: true,
  },
);
const root = model(
  T`\sqrt{x-1}`,
  2,
  3,
  (x) => sqrt(x - 1),
  (x) => (2 / 3) * (x - 1) ** 1.5,
  { lo: 1, hi: 5 },
);
const line = model(
  'x/3-1',
  -2,
  4,
  (x) => x / 3 - 1,
  (x) => (x * x) / 6 - x,
  { cuts: [3] },
);
const absolute = model(
  '|x-2|',
  0,
  5,
  (x) => abs(x - 2),
  (x) => ((x - 2) * abs(x - 2)) / 2,
  { cuts: [2] },
);
const absComp = model(
  'f(x)',
  -2,
  4,
  (x) => (x < 0 ? -arc(x + 1, 1) : x < 2 ? arc(x - 1, 1) : x - 2),
  (x) => (x < 0 ? -disk(x + 1, 1) : x < 2 ? disk(x - 1, 1) - PI / 2 : (x - 2) ** 2 / 2),
  {
    cuts: [0, 2],
    hint: '先积分再取绝对值，两个半圆会抵消。先取绝对值，两个半圆的面积都会被计入。',
    distance: true,
  },
);
const jump = model(
  'g(x)',
  1,
  5,
  (x) => (x < 2 ? 3 : 4 - x),
  (x) => (x < 2 ? 3 * (x - 1) : 3 + 2 * (x - 2) - (x - 2) ** 2 / 2),
  { cuts: [2, 4], jump: 2, hint: '在跳跃点 2 处分段。单个端点处的函数值不改变积分。' },
);
const zero = area(graph, 4, 4, {
  hint: '上下限相等时，没有可累积的宽度。拖动终点观察两侧的积分。',
});
const reverse = area(graph, 12, 0, { hint: '交换积分上下限，积分变号。区域的几何面积保持不变。' });
const times = { ...graph, k: 3, hint: '改变系数时，高度和有向积分一同乘以这个系数。' };
const split = { ...graph, split: 4, hint: '移动分割点，观察两段积分此消彼长，总和不变。' };
const linear = [1, -1].map((z) =>
  model(
    'f' + (z > 0 ? '+' : '-') + 'g',
    0,
    3,
    (x) => x + z * (3 - x),
    (x) => (x * x) / 2 + z * (3 * x - (x * x) / 2),
    {
      components: [(x) => x, (x) => 3 - x],
      hint: '虚线示例为 f(x) = x 和 g(x) = 3 − x。逐点相加或相减后，面积也对应相加或相减。',
      z,
    },
  ),
);
// A family of continuous functions with the three specified integrals.
// The perturbation integrates to zero over [-2, 1], but not over [0, 1].
const givens = [
  [5, 1, 1, 0],
  [-2, 5, 1, 0],
  [-2, 1, 1, 2],
  [0, 1, 1, 0],
  [1, -2, 3, 0],
  [5, 5, 1, -1],
].map(([a, b, r, s], i) => {
  const f = (x, p) => (x < 1 ? (8 * (1 - x)) / 9 + p * (1 - x * x) : (-3 * (x - 1)) / 8);
  const F = (x, p) =>
    x < 1 ? 4 - (4 * (1 - x) ** 2) / 9 + p * (x - x ** 3 / 3 - 2 / 3) : 4 - (3 * (x - 1) ** 2) / 16;
  const g = (x) => (16 * (1 - x)) / 9,
    G = (x) => 8 - (8 * (1 - x) ** 2) / 9;
  return option(
    'abcdef'[i],
    model(
      ['f(x)', 'f(x)', 'f(x)+2g(x)', 'f(x)', '3f(x)', 'f(x)-g(x)'][i],
      a,
      b,
      (x, p) => r * f(x, p) + s * g(x),
      (x, p) => r * F(x, p) + s * G(x),
      {
        lo: -2,
        hi: 5,
        cuts: [0, 1],
        family: true,
        hint:
          i === 3
            ? '改变形状，前两段完整积分仍为 4 和 −3，但 0 到 1 的积分改变了。因此原题信息不足。'
            : '示意曲线满足原题给出的三个积分。尝试改变形状，观察给定区间上的积分是否变化。',
      },
    ),
  );
});
const nums = cases(['同限', '反向', '倍数', '分段'], zero, reverse, times, split);
const plus = cases(['相加', '相减'], ...linear);
const areas = {
  6.1: [
    q(
      '曲线与横轴',
      cases(
        ['上方', '下方', '跨轴'],
        ...[2, -2, 0].map((v) =>
          model(
            'f(x)',
            0,
            2 * PI,
            (x) => sin(x) + v,
            (x) => -cos(x) + v * x,
            { demo: true, cuts: [PI] },
          ),
        ),
      ),
    ),
    q('公路旅行 · 路程', speed(0)),
    q('单位 · 速率乘时间', leak),
    q('漏水量 · 分块求和', leak),
    q('位置差与行程', cases(['a · 0→10', 'b · 2→8'], particle, area(particle, 2, 8))),
  ],
  'L8.1': [
    q(
      '三个区间的积分',
      cases(['0 → 4', '4 → 8', '8 → 12'], area(graph, 0, 4), area(graph, 4, 8), area(graph, 8, 12)),
    ),
    q('合并区间', cases(['0 → 8', '0 → 12'], area(graph, 0, 8), graph)),
    q(
      '列式 · 三次曲线',
      model(
        'x^3/9',
        -2,
        3,
        (x) => x ** 3 / 9,
        (x) => x ** 4 / 36,
      ),
    ),
    q(
      '列式 · 二次曲线',
      model(
        '3x^2/4-2x-1',
        -1,
        4,
        (x) => 0.75 * x * x - 2 * x - 1,
        (x) => 0.25 * x ** 3 - x * x - x,
      ),
    ),
    q(
      '水平切片 · 对 y 积分',
      model(
        T`\sqrt{y-1}`,
        1,
        5,
        (x) => sqrt(x - 1),
        (x) => (2 / 3) * (x - 1) ** 1.5,
        {
          horizontal: true,
          variable: 'y',
          hint: '上下拖动终点。每条水平切片从 y 轴延伸到抛物线的右支。',
        },
      ),
    ),
    q(
      '抛物线下的面积',
      model(
        '4-x^2',
        -2,
        1,
        (x) => 4 - x * x,
        (x) => 4 * x - x ** 3 / 3,
        { hi: 2 },
      ),
    ),
    q('平移的平方根', root),
    q('直线跨越横轴', line),
    q('同限与反向积分', nums.slice(0, 2)),
    q('常数倍与分割', nums.slice(2)),
    q('积分的线性性质', plus),
    q('已知积分 · 组合', givens.slice(0, 3)),
    q('条件是否充分', givens.slice(3)),
    q('有向积分与总面积', graph),
  ],
  6.6: [
    q('正向与反向积分', cases(['1 · 正向', '2 · 反向'], graph, reverse)),
    q('积分的基本性质', nums),
    q('和与差的积分', plus),
    q('反向积分与倍数', cases(['3 · 7→6', '4 · 12→8'], area(graph, 7, 6), area(times, 12, 8))),
    q('由已知积分推断', givens),
    q('分段函数的积分', cases(['6 · 跳跃', '7 · 绝对值'], jump, absolute)),
    q('绝对值放在哪里', cases(['8 · 外侧', '9 · 内侧'], absComp, { ...absComp, mode: 'total' })),
    q('核对计算器结果', cases(['10 · 根式', '11 · 直线'], root, line)),
  ],
};

const anti = (name, prim, lo, hi, f, F, b, opts = {}) =>
  model(name, lo, b, f, F, { hi, prim, kind: 'anti', ...opts });
const def = (m, prim, opts = {}) => ({ ...m, kind: 'def', prim, ...opts });
const powerCases = cases(
  ['n = 2', 'n = ½', 'n = −2', 'n = −1'],
  anti(
    'x^2',
    'x^3/3',
    -2,
    2,
    (x) => x * x,
    (x) => x ** 3 / 3,
    1,
  ),
  anti(T`\sqrt x`, T`\tfrac23x^{3/2}`, 0, 4, sqrt, (x) => (2 * x ** 1.5) / 3, 2),
  anti(
    'x^{-2}',
    '-1/x',
    0.5,
    4,
    (x) => 1 / (x * x),
    (x) => -1 / x,
    1,
  ),
  anti('1/x', T`\ln|x|`, 0.25, 4, (x) => 1 / x, log, 1, {
    hint: '指数是 −1，幂法则的分母会为零。此时用对数。这里只画正半轴，负半轴可以另选常数。',
  }),
);
const sine = anti(T`\sin x`, T`-\cos x`, -PI, PI, sin, (x) => -cos(x), PI / 2, {
  cuts: [-PI / 2, 0, PI / 2],
});
const cosine = anti(T`\cos x`, T`\sin x`, -PI, PI, cos, sin, 0, { cuts: [-PI / 2, 0, PI / 2] });
const expCase = anti('e^x', 'e^x', -2, 2, exp, exp, 1);
const rate = anti(
  't^2-6t+2',
  T`\tfrac13 t^3-3t^2+2t`,
  0,
  7,
  (x) => x * x - 6 * x + 2,
  (x) => x ** 3 / 3 - 3 * x * x + 2 * x,
  3,
  {
    variable: 't',
    symbol: 'v',
    out: 's',
    hint: '位置图的切线斜率等于速度。速度图的斜率是加速度。',
    acc: (x) => 2 * x - 6,
  },
);
const direct = def(up, T`x^3/3+x`);
const neg = def(
  model(
    '4-6x',
    -2,
    5,
    (x) => 4 - 6 * x,
    (x) => 4 * x - 3 * x * x,
  ),
  '4x-3x^2',
);
const shaded = model(
  'f(x)',
  0,
  3,
  (x) => (x < 2 ? 1 - (x - 1) ** 2 : (x - 3) ** 2 - 1),
  (x) => (x < 2 ? x * x - x ** 3 / 3 : 1 + (x - 3) ** 3 / 3 - (x - 3)),
  {
    cuts: [2],
    mode: 'total',
    hint: '在 x = 2 处分开。求几何面积时，把第二段的负贡献翻到横轴上方。',
  },
);
const motion = cases(
  ['加速度 → 速度', '速度 → 位置'],
  anti(
    '12t-4',
    '6t^2-4t',
    0,
    3,
    (t) => 12 * t - 4,
    (t) => 6 * t * t - 4 * t,
    2,
    { variable: 't', symbol: 'a', out: 'v', anchor: [2, 18], unit: 'cm/s' },
  ),
  anti(
    '6t^2-4t+2',
    '2t^3-2t^2+2t',
    0,
    3,
    (t) => 6 * t * t - 4 * t + 2,
    (t) => 2 * t ** 3 - 2 * t * t + 2 * t,
    3,
    { variable: 't', symbol: 'v', out: 's', anchor: [0, 8], unit: 'cm' },
  ),
);
const antiderivatives = {
  'L8.2': [
    q('从速度到位置', rate),
    q(
      '逐项求原函数',
      cases(
        ['左', '中', '右'],
        anti(
          '2x^3-5x+7',
          T`\tfrac12x^4-\tfrac52x^2+7x`,
          -2,
          2,
          (x) => 2 * x ** 3 - 5 * x + 7,
          (x) => 0.5 * x ** 4 - 2.5 * x * x + 7 * x,
          1,
        ),
        anti(
          'x^4-3x^3+5x^2-x+5',
          T`\tfrac15 x^5-\tfrac34x^4+\tfrac53x^3-\tfrac12x^2+5x`,
          -1.5,
          3,
          (x) => x ** 4 - 3 * x ** 3 + 5 * x * x - x + 5,
          (x) => x ** 5 / 5 - 0.75 * x ** 4 + (5 * x ** 3) / 3 - (x * x) / 2 + 5 * x,
          1,
        ),
        anti(
          T`\sqrt x-4`,
          T`\tfrac23x^{3/2}-4x`,
          0,
          9,
          (x) => sqrt(x) - 4,
          (x) => (2 * x ** 1.5) / 3 - 4 * x,
          4,
        ),
      ),
    ),
    q('积分幂法则', powerCases),
    q('常数与原函数族', powerCases[0]),
    q(
      '化简后再积分',
      cases(
        ['左', '中', '右'],
        anti(
          '9-x^2',
          '9x-x^3/3',
          -4,
          4,
          (x) => 9 - x * x,
          (x) => 9 * x - x ** 3 / 3,
          3,
        ),
        anti(
          '6x^{-2}-x^{-3}',
          T`-6/x+1/(2x^2)`,
          0.5,
          3,
          (x) => 6 / x ** 2 - 1 / x ** 3,
          (x) => -6 / x + 0.5 / x ** 2,
          1,
        ),
        anti(
          '2x^2-4x+7',
          T`\tfrac23x^3-2x^2+7x`,
          0.15,
          3,
          (x) => 2 * x * x - 4 * x + 7,
          (x) => (2 * x ** 3) / 3 - 2 * x * x + 7 * x,
          2,
          { hint: '约分前分母是 x，因此排除 0。这里选取正半轴观察。' },
        ),
      ),
    ),
    q('微积分基本定理', direct),
    q(
      '用原函数计算定积分',
      def(
        model(
          '3x^2+x-2',
          2,
          6,
          (x) => 3 * x * x + x - 2,
          (x) => x ** 3 + 0.5 * x * x - 2 * x,
        ),
        T`x^3+\tfrac12x^2-2x`,
      ),
    ),
    q('代入负的下限', neg),
    q('绝对值 · 拆分区间', area(absolute, 0, 3, { hi: 3, split: 2 })),
    q(
      '抛物线与直线',
      model(
        'f(x)',
        0,
        2,
        (x) => (x <= 1 ? x * x : 2 - x),
        (x) => (x < 1 ? x ** 3 / 3 : 5 / 6 - 0.5 * (2 - x) ** 2),
        { cuts: [1], split: 1 },
      ),
    ),
    q('跨轴区域的面积', shaded),
    q('三条积分关系', cases(['原函数', '定积分', '总面积'], powerCases[0], direct, shaded)),
  ],
  'L8.3': [
    q(
      '根式与分数指数',
      anti(
        'x^{2/5}+4x^{-3/4}',
        T`\tfrac57x^{7/5}+16x^{1/4}`,
        0.1,
        4,
        (x) => x ** 0.4 + 4 * x ** -0.75,
        (x) => (5 * x ** 1.4) / 7 + 16 * x ** 0.25,
        1,
      ),
    ),
    q(
      '四种基本原函数',
      cases(['对数', '指数', '余弦', '正弦'], powerCases[3], expCase, cosine, sine),
    ),
    q(
      '用初值确定常数',
      anti(
        '3x^2-x+4',
        T`x^3-\tfrac12x^2+4x`,
        -1,
        3,
        (x) => 3 * x * x - x + 4,
        (x) => x ** 3 - 0.5 * x * x + 4 * x,
        2,
        { anchor: [2, 8] },
      ),
    ),
    q(
      '根式与初值',
      anti(
        T`3\sqrt x+3`,
        '2x^{3/2}+3x',
        0,
        3,
        (x) => 3 * sqrt(x) + 3,
        (x) => 2 * x ** 1.5 + 3 * x,
        1,
        { anchor: [1, 4] },
      ),
    ),
    q(
      '两次积分 · 两个常数',
      cases(
        ['一阶导数', '原函数'],
        { ...cosine, b: PI / 2, anchor: [PI / 2, 2], symbol: "y''", out: "y'" },
        anti(
          T`\sin x+1`,
          T`-\cos x+x`,
          -PI,
          PI,
          (x) => sin(x) + 1,
          (x) => -cos(x) + x,
          PI / 2,
          { anchor: [PI / 2, 3 * PI], symbol: "y'", out: 'y' },
        ),
      ),
    ),
    q('由加速度求位置', motion),
    q('运动的两次积分', motion),
  ],
  6.7: [
    q(
      '原函数与竖直平移',
      anti(
        '6x',
        '3x^2',
        -2,
        2,
        (x) => 6 * x,
        (x) => 3 * x * x,
        1,
      ),
    ),
    q('求导与积分的幂法则', powerCases),
    q(
      '三种幂函数组合',
      cases(
        ['1', '2', '3'],
        powerCases[0],
        anti(
          '5x^3+6/x^3-1',
          T`\tfrac54x^4-3/x^2-x`,
          0.5,
          2,
          (x) => 5 * x ** 3 + 6 / x ** 3 - 1,
          (x) => 1.25 * x ** 4 - 3 / x ** 2 - x,
          1,
        ),
        anti(
          T`\sqrt{x}+3/\sqrt{x}`,
          T`\tfrac23x^{3/2}+6\sqrt{x}`,
          0.1,
          6,
          (x) => sqrt(x) + 3 / sqrt(x),
          (x) => (2 * x ** 1.5) / 3 + 6 * sqrt(x),
          1,
        ),
      ),
    ),
    q('正弦与余弦的原函数', cases(['正弦', '余弦'], sine, cosine)),
    q('原函数的端点差', direct),
    q(
      '用端点差求积分',
      cases(
        ['4', '5', '6'],
        neg,
        def(
          model(
            T`\sqrt x-1/x^2`,
            1,
            4,
            (x) => sqrt(x) - 1 / x ** 2,
            (x) => (2 * x ** 1.5) / 3 + 1 / x,
          ),
          T`\tfrac23x^{3/2}+1/x`,
        ),
        def(
          model(
            T`4\sin x`,
            0,
            PI / 2,
            (x) => 4 * sin(x),
            (x) => -4 * cos(x),
          ),
          T`-4\cos x`,
        ),
      ),
    ),
    q(
      '用净变化还原终值',
      anti(
        'x^2-2',
        'x^3/3-2x',
        0,
        3,
        (x) => x * x - 2,
        (x) => x ** 3 / 3 - 2 * x,
        3,
        { anchor: [1, -2], hint: '在 x = 1 的已知值上加从 1 到终点的净变化，得到终值。' },
      ),
    ),
  ],
};
// The curved stretch of the packet has no supplied formula. A quadratic
// matches its endpoints and the marked zero near 5.4.
const behavior = model(
  'f(t)',
  1,
  3,
  (x) => (x < 2 ? 2 : x < 4 ? 6 - 2 * x : x < 6 ? (x - 4) ** 2 - 2 : 2),
  (x) =>
    x < 2
      ? 2 * x
      : x < 4
        ? 5 - (x - 3) ** 2
        : x < 6
          ? 4 + (x - 4) ** 3 / 3 - 2 * (x - 4)
          : 8 / 3 + 2 * (x - 6),
  {
    lo: 0,
    hi: 7,
    cuts: [2, 3, 4, 4 + sqrt(2), 6],
    kind: 'behavior',
    demo: true,
    variable: 't',
    offset: 5,
  },
);
const slopeLessons = {
  6.5: [
    ...['累积函数的单调性', '凹向与拐点', '极大值与极小值', '拐点与区间最大值'].map((t, i) =>
      q(t, { ...behavior, b: [3, 4, 4 + sqrt(2), 3][i] }),
    ),
    q('上限的变化速度', { ...behavior, a: 0, offset: 0, chain: true }),
  ],
};
const imp = (type, opts = {}) => ({ kind: 'imp', type, ...opts });
const harmonic = imp('power', { p: 1 }),
  finite = imp('power', { p: 4 }),
  pole = imp('pole');
const improper = {
  6.13: [
    q('两类反常积分', cases(['无穷上限', '内部奇点'], harmonic, pole)),
    q('无限区间的有限面积', finite),
    q('何时收敛', cases(['收敛', '发散'], finite, harmonic)),
    q('对数的无界增长', harmonic),
    q('p 积分的临界值', imp('power', { p: 2, vary: true })),
    q('分别考察两个方向', cases(['负半轴', '正半轴'], imp('expL'), imp('expR'))),
    q('奇点与单侧极限', cases(['上端奇点', '下端奇点'], imp('right'), imp('left'))),
    q('根式的奇异下限', imp('root')),
    q('左右极限各自存在吗', pole),
  ],
};
export const chapters = {
  ...sumsLessons,
  ...areas,
  ...antiderivatives,
  ...slopeLessons,
  ...improper,
};
export const labels = {
  'L7.1': '矩形近似',
  'L7.2': '黎曼和与梯形',
  'L8.1': '定积分',
  'L8.2': '原函数与基本定理',
  'L8.3': '初值与运动',
  6.1: '变化的累积',
  6.2: '黎曼和',
  6.3: '求和记号',
  6.5: '累积函数',
  6.6: '定积分的性质',
  6.7: '原函数与基本定理',
  6.13: '反常积分',
};
for (const [key, list] of Object.entries(chapters))
  list.forEach((r, i) => {
    const long = key.startsWith('L'),
      topic = key.replace('L', ''),
      edition = long ? 'long' : 'standard';
    Object.assign(r, {
      key,
      long,
      topic,
      edition,
      group: i + 1,
      hash: '#' + edition + '/' + topic + '/' + (i + 1),
    });
  });
