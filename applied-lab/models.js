import { implicit } from './implicit.js';
import { answers } from './answers.js';
const { sqrt, PI, hypot, atan, abs, cbrt } = Math,
  T = String.raw;
const point = (label, u) => [label, u, 0];
const row = (label, title, key, hint, opts = {}) => ({ label, title, key, hint, ...opts });
// Each state returns the quantity and its rate. For the traffic problem the
// horizontal scale is seconds while both given speeds are in miles per hour.
const traffic = {
  tex: 'x^2+y^2=z^2',
  formula: T`xx'+yy'=zz'`,
  extra: T`x'=70,\quad y'=-60\quad(\mathrm{mph})`,
  a: -35,
  b: 36,
  u: 0,
  axes: ['t', 's'],
  out: ['z', 'mi', 'z′', 'mph'],
  marks: [
    point('接近', -32),
    point('最近', (-20 * 3600) / 8500),
    point('观测', 0),
    point('驶离', 29),
  ],
  fn: (t) => {
    const x = 0.8 + (70 * t) / 3600,
      y = 0.6 - (60 * t) / 3600,
      z = hypot(x, y);
    return { x, y, value: z, rate: (70 * x - 60 * y) / z };
  },
};
const plus = {
  tex: 'y^2=3x^4+6x',
  formula: T`2y\,y'=(12x^3+6)x'`,
  extra: T`x=1+2t,\qquad y>0`,
  a: -0.4,
  b: 0.4,
  u: 0,
  axes: ['t', ''],
  out: ['y', '', 'y′', ''],
  marks: [point('x = 0.5', -0.25), point('x = 1', 0), point('x = 1.5', 0.25)],
  fn: (t) => {
    const x = 1 + 2 * t,
      y = sqrt(3 * x ** 4 + 6 * x);
    return { x, value: y, rate: (12 * x ** 3 + 6) / y };
  },
};
const tank = (h) => (PI * h ** 3) / 108;
const closest = {
  tex: T`y=\sqrt x,\quad P=(5,0)`,
  formula: T`D^2=(x-5)^2+x`,
  extra: T`(D^2)'=2x-9`,
  a: 0,
  b: 9,
  u: 2.6,
  axes: ['x', ''],
  out: ['D²', '', '(D²)′', ''],
  marks: [point('端点', 0), point('最近', 4.5), point('正上方', 5), point('右侧', 8)],
  fn: (x) => ({ x, y: sqrt(x), value: (x - 5) ** 2 + x, rate: 2 * x - 9 }),
};
const particle = {
  tex: 'x=t^3-15t^2+72t-9',
  formula: T`v=3(t-4)(t-6)`,
  extra: T`a=6t-30,\quad 3\le t\le9`,
  a: 3,
  b: 9,
  u: 4,
  axes: ['t', 's'],
  out: ['x', 'cm', 'v', 'cm/s'],
  marks: [3, 4, 5, 6, 9].map((t) => point(t + ' s', t)),
  fn: (t) => ({
    value: t ** 3 - 15 * t * t + 72 * t - 9,
    rate: 3 * (t - 4) * (t - 6),
    acc: 6 * t - 30,
  }),
};
export const models = {
  traffic,
  plus,
  closest,
  particle,
  minus: {
    ...plus,
    extra: T`x=1+2t,\qquad y<0`,
    fn: (t) => {
      const { x, value, rate } = plus.fn(t);
      return { x, value: -value, rate: -rate };
    },
  },
  triangle: {
    tex: 'a^2+b^2=c^2',
    formula: T`c'=\frac{aa'+bb'}{c}`,
    extra: T`a=3+t,\qquad b=4-\tfrac12 t`,
    a: -2.5,
    b: 5,
    u: 0,
    axes: ['t', 's'],
    out: ['c', 'm', 'c′', 'm/s'],
    marks: [point('缩短', -2), point('最短', -0.8), point('3 · 4 · 5', 0), point('增长', 3)],
    fn: (t) => {
      const x = 3 + t,
        y = 4 - t / 2,
        z = hypot(x, y);
      return { x, y, value: z, rate: (x - 0.5 * y) / z };
    },
  },
  ladder: {
    tex: 'x^2+h^2=25',
    formula: T`h'=-\frac{x}{h}x'`,
    extra: T`x=1+t,\quad x'=1\ \mathrm{m/s}`,
    a: 0,
    b: 3.9,
    u: 2,
    axes: ['t', 's'],
    out: ['h', 'm', 'h′', 'm/s'],
    marks: [point('开始', 0), point('x = 3', 2), point('x = 4', 3), point('靠近地面', 3.9)],
    fn: (t) => {
      const x = 1 + t,
        y = sqrt(25 - x * x);
      return { x, y, value: y, rate: -x / y };
    },
  },
  shadow: {
    tex: T`\frac{6}{z}=\frac{2}{z-x}`,
    formula: T`z=\frac{3x}{2},\quad z'=\frac32 x'`,
    extra: T`x=1+t,\quad x'=1\ \mathrm{m/s}`,
    a: 0,
    b: 7,
    u: 3,
    axes: ['t', 's'],
    out: ['z', 'm', 'z′', 'm/s'],
    marks: [point('靠近灯', 0), point('中段', 3), point('远处', 7)],
    fn: (t) => ({ x: 1 + t, value: 1.5 * (1 + t), rate: 1.5 }),
  },
  plane: {
    tex: 'x^2+h^2=z^2',
    formula: T`z'=\frac{x}{z}x'`,
    extra: T`x=0.2t,\quad h=3\ \mathrm{km}`,
    a: -40,
    b: 40,
    u: -20,
    axes: ['t', 's'],
    out: ['z', 'km', 'z′', 'km/s'],
    marks: [point('接近', -25), point('正上方', 0), point('飞离', 25)],
    fn: (t) => {
      const x = 0.2 * t,
        z = hypot(x, 3);
      return { x, value: z, rate: (0.2 * x) / z };
    },
  },
  rectangle: {
    tex: T`A=\ell w`,
    formula: T`A'=\ell'w+\ell w'`,
    extra: T`\ell=5+3t,\quad w=4+2t`,
    a: -1,
    b: 2,
    u: 0,
    axes: ['t', 's'],
    out: ['A', 'cm²', 'A′', 'cm²/s'],
    marks: [point('前 1 秒', -1), point('题设时刻', 0), point('后 1 秒', 1), point('后 2 秒', 2)],
    fn: (t) => {
      const x = 5 + 3 * t,
        y = 4 + 2 * t;
      return { x, y, value: x * y, rate: 3 * y + 2 * x };
    },
  },
  rocket: {
    tex: T`\tan\theta=\frac{s}{2000}`,
    formula: T`\theta'=\frac{s'/2000}{1+(s/2000)^2}`,
    extra: T`s=50t^2,\quad s'=100t`,
    a: 0,
    b: 13,
    u: 10,
    axes: ['t', 's'],
    out: ['θ', 'rad', 'θ′', 'rad/s'],
    marks: [
      point('起飞', 0),
      point('转速峰值', (1600 / 3) ** 0.25),
      point('45°', sqrt(40)),
      point('10 s', 10),
    ],
    fn: (t) => {
      const y = 50 * t * t;
      return { y, value: atan(y / 2000), rate: t / 20 / (1 + (y / 2000) ** 2) };
    },
  },
  cone: {
    tex: T`r=\tfrac12h,\quad V=\tfrac{\pi}{12}h^3`,
    formula: T`9=\frac\pi4 h^2 h'`,
    extra: T`V=9t,\qquad h'=\frac{36}{\pi h^2}`,
    a: tank(2),
    b: tank(10),
    u: tank(6),
    axes: ['t', 'min'],
    out: ['h', 'ft', 'h′', 'ft/min'],
    marks: [2, 4, 6, 10].map((h) => point('h = ' + h, tank(h))),
    fn: (t) => {
      const h = cbrt((108 * t) / PI);
      return { x: h / 2, value: h, rate: 36 / (PI * h * h) };
    },
  },
  productMax: {
    tex: 'x+y=30',
    formula: T`P=x(30-x)`,
    extra: T`P'=30-2x`,
    a: -5,
    b: 35,
    u: 9,
    axes: ['x', ''],
    out: ['P', '', 'P′', ''],
    marks: [point('负数', -4), point('x = 0', 0), point('相等', 15), point('x = 30', 30)],
    fn: (x) => ({ x, y: 30 - x, value: x * (30 - x), rate: 30 - 2 * x }),
  },
  box: {
    tex: T`V=x(30-2x)(14-2x)`,
    formula: T`V'=4(3x-35)(x-3)`,
    extra: T`0<x<7`,
    a: 0,
    b: 7,
    u: 2,
    axes: ['x', 'in'],
    out: ['V', 'in³', 'V′', 'in²'],
    marks: [point('未切', 0), point('小切口', 1), point('极大', 3), point('压平', 7)],
    fn: (x) => ({
      x,
      y: 14 - 2 * x,
      z: 30 - 2 * x,
      value: x * (14 - 2 * x) * (30 - 2 * x),
      rate: 4 * (3 * x - 35) * (x - 3),
    }),
  },
  cable: {
    tex: T`L=\sqrt{144+x^2}+\sqrt{784+(30-x)^2}`,
    formula: T`L'=\frac{x}{L_1}-\frac{30-x}{L_2}`,
    extra: T`0\le x\le 30`,
    a: 0,
    b: 30,
    u: 16,
    axes: ['x', 'ft'],
    out: ['L', 'ft', 'L′', ''],
    marks: [point('左端', 0), point('最短', 9), point('中点', 15), point('右端', 30)],
    fn: (x) => {
      const l = hypot(x, 12),
        r = hypot(30 - x, 28);
      return { x, l, r, value: l + r, rate: x / l - (30 - x) / r };
    },
  },
  speed: {
    ...particle,
    tex: T`|v|=3|(t-4)(t-6)|`,
    out: ['|v|', 'cm/s', 'v', 'cm/s'],
    fn: (t) => {
      const p = particle.fn(t);
      return { ...p, value: abs(p.rate) };
    },
  },
};
const demo = row(
  '步骤',
  '同一时刻的两个变化率',
  'ladder',
  '梯长固定为 5 m，底端匀速远离墙面，顶端为什么越滑越快？也可以切换为身高 2 m 的人走过 6 m 高的路灯，比较人和影子尖端的速度。',
  {
    example: true,
    choices: [
      ['梯子', 'ladder'],
      ['影子', 'shadow'],
    ],
  },
);
const area = row(
  '1',
  '矩形面积的增长率',
  'rectangle',
  '把题设时刻记作 t = 0。长、宽每秒各增加 3 cm、2 cm。彩色边带表示两条边各自的瞬时贡献，比较面积和增长率的单位。',
);
const chase = row(
  '2',
  '路口两车的距离变化',
  'traffic',
  '从观测时刻前后比较。向东的汽车远离路口，警车向南接近路口。横轴用秒，式中的撇号表示对小时求导，速度按英里每小时计算。已知距离每小时增加 20 英里，反推汽车速度。',
);
const maxProd = row(
  '1',
  '固定和的最大乘积',
  'productMax',
  '两个正数是长方形的边长。切换到负数，观察带符号的乘积。两个实数相加等于 30 时，乘积在哪一点最大？',
);
const near = row(
  '2',
  '曲线上最近的点',
  'closest',
  '比较正上方的点和左边的点。距离与距离的平方在同一点最小，最短线段与曲线的切线垂直。',
);
const box = row(
  '3',
  '无盖纸盒的最大容积',
  'box',
  '切去四个边长为 x 的正方形，再把纸板折起。两个端点只展示退化情形，不能做成纸盒。切换展开图核对底面尺寸。',
  {
    choices: [
      ['折起', 'box'],
      ['展开图', 'net'],
    ],
  },
);
const cable = row(
  '4',
  '两塔之间的最短拉线',
  'cable',
  '底座相距 30 ft。把左塔顶沿地面反射，虚线是两段拉线总长的下界。拖动地桩，让两段在反射后连成直线。',
  {
    choices: [
      ['镜像法', 'cable'],
      ['原图', 'plain'],
    ],
  },
);
const strategy = { ...box, label: '策略', title: '定义可行域，检查端点', example: true };
const applications = {
  'long/6.2': [
    demo,
    area,
    chase,
    row(
      '3',
      '摄像机跟踪火箭',
      'rocket',
      '火箭升得越来越快。摄像机也一直转得越来越快吗？观察仰角和转速的峰值。速度以弧度每秒表示。',
    ),
    row(
      '4',
      '锥形容器的水面上升速度',
      'cone',
      '每分钟流入 9 ft³。横截面面积随水深增大，同样的水量带来的高度变化逐渐减小。比较水深 2、4、6 ft 时的速度。',
    ),
    row(
      '小结',
      '区分量与变化率',
      'cone',
      '注水速度是体积对时间的变化率，水面速度是高度对时间的变化率。水深加倍时，后者变成原来的几分之一？',
      { example: true },
    ),
  ],
  'standard/4.4': [
    row(
      '建模',
      '变化的直角三角形',
      'triangle',
      '两条直角边同时在变。观察 a 每秒增加 1 m，b 每秒减少 0.5 m 时，斜边的长度先减小再增大。',
      { example: true },
    ),
    row(
      '求导',
      '对时间同时求导',
      'triangle',
      '每一条边都是时间的函数，两边求导后都要乘以对应的变化率。切换到梯子，观察斜边不变时两条直角边的变化。',
      {
        example: true,
        choices: [
          ['三边变', 'triangle'],
          ['梯长固定', 'ladder'],
        ],
      },
    ),
    {
      ...chase,
      label: '路口',
      example: true,
      hint: '用一组示例数据追踪两车。警车接近路口时 y′ 为负。横轴用秒，式中的撇号表示对小时求导，速度按英里每小时计算。',
    },
    row(
      '飞机',
      '飞机和观察者的距离',
      'plane',
      '飞机以 0.2 km/s 向右平飞。x 是相对于观察者的有向水平位移。距离最小时，飞机的速度和距离的变化率各是多少？',
      { example: true },
    ),
  ],
  'standard/4.5': [
    row(
      '求导',
      '同一个 x 对应两种速度',
      'plus',
      '把题设时刻记作 t = 0。x 以每单位时间 2 个单位的速度增长。切换上、下两支，比较同一时刻的 y′。',
      {
        choices: [
          ['上支', 'plus'],
          ['下支', 'minus'],
        ],
      },
    ),
    demo,
    { ...area, label: '矩形' },
    { ...chase, label: '路口' },
  ],
  'long/6.3': [maxProd, near, box, cable, strategy],
  'standard/5.10': [strategy, maxProd, near, box, cable],
  'standard/5.11': [
    strategy,
    { ...near, label: '1' },
    { ...cable, label: '2' },
    row(
      '3a',
      '粒子到达的最右位置',
      'particle',
      '沿数轴观察粒子运动。位置的极值可能在速度为零的时刻，也可能在端点。点下方时刻，比较这些位置。',
      { part: 'a' },
    ),
    row(
      '3b',
      '粒子的最大速率',
      'speed',
      '速率是速度的绝对值。除端点和加速度为零的时刻外，还要检查速度变号造成的尖点。',
      { part: 'b' },
    ),
  ],
};
export const topics = [
  ['隐式求导', 'long/6.1', 'standard/3.2', 'standard/5.12'],
  ['相关变化率', 'long/6.2', 'standard/4.4', 'standard/4.5'],
  ['最优化', 'long/6.3', 'standard/5.10', 'standard/5.11'],
];
export const chapters = Object.fromEntries(
  Object.entries({ ...implicit, ...applications }).map(([id, list]) => {
    const [edition, chapter] = id.split('/'),
      topic = topics.findIndex((t) => t.includes(id));
    return [
      id,
      list.map((r, i) => {
        const group = Math.min(i + 1, answers[id].length),
          solution = answers[id][group - 1];
        return {
          ...r,
          id,
          edition,
          chapter,
          group,
          topic,
          solution: r.part ? [solution[r.part === 'a' ? 0 : 1]] : solution,
          hash: '#' + id + '/' + group + (r.part ? '/' + r.part : ''),
        };
      }),
    ];
  }),
);
