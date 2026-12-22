const { PI, sin, cos, exp, tan, atan, abs, sign, hypot, log1p } = Math;
const T = String.raw;
export const minus = (p, q) => [p[0] - q[0], p[1] - q[1]];
export const plus = (p, q) => [p[0] + q[0], p[1] + q[1]];
export const scale = (p, s) => [p[0] * s, p[1] * s];
export const dot = (p, q) => p[0] * q[0] + p[1] * q[1];
export const norm = (p) => hypot(...p);
const pair = {
  arrow: true,
  interval: [0, 1],
  start: 0.7,
  mode: 'slide',
  formula: T`\mathbf v=\langle x_B-x_A,y_B-y_A\rangle`,
  law: T`\|\mathbf v\|=\sqrt{v_x^2+v_y^2}`,
};
const circle = {
  interval: [0, 10 * PI],
  start: PI,
  marks: [
    ['起点', 0],
    ['¼ 圈', 2.5 * PI],
    ['半圈', 5 * PI],
    ['一圈', 10 * PI],
  ],
  formula: T`\mathbf r(t)=\langle 5\sin\tfrac t5,\,5\cos\tfrac t5\rangle`,
  r: (t) => [5 * sin(t / 5), 5 * cos(t / 5)],
  v: (t) => [cos(t / 5), -sin(t / 5)],
  a: (t) => [-sin(t / 5) / 5, -cos(t / 5) / 5],
  length: (t) => t,
  scales: [2, 10],
};
const drift = {
  interval: [0, 14],
  start: 2,
  marks: [
    ['起点', 0],
    ['t = 4', 4],
    ['t = 8', 8],
  ],
  mode: 'components',
  formula: T`\mathbf v(t)=\left\langle 2e^{-t/4},\,\tfrac{t-4}{t+5}\right\rangle`,
  initial: [0, 0],
  assumed: true,
  r: (t) => [8 * (1 - exp(-t / 4)), t - 9 * log1p(t / 5)],
  v: (t) => [2 * exp(-t / 4), (t - 4) / (t + 5)],
  a: (t) => [-0.5 * exp(-t / 4), 9 / (t + 5) ** 2],
  scales: [1, 2],
};
const rules = [
  {
    name: '数乘',
    formula: T`2\mathbf r(t)=\langle2t,2t^2\rangle`,
    law: T`(2\mathbf r)'=2\mathbf r'`,
    r: (t) => [2 * t, 2 * t * t],
    v: (t) => [2, 4 * t],
  },
  {
    name: '相加',
    formula: T`\mathbf r+\mathbf s=\langle2t,t^2+1\rangle`,
    law: T`(\mathbf r+\mathbf s)'=\mathbf r'+\mathbf s'`,
    r: (t) => [2 * t, t * t + 1],
    v: (t) => [2, 2 * t],
  },
  {
    name: '相减',
    formula: T`\mathbf r-\mathbf s=\langle0,t^2-1\rangle`,
    law: T`(\mathbf r-\mathbf s)'=\mathbf r'-\mathbf s'`,
    r: (t) => [0, t * t - 1],
    v: (t) => [0, 2 * t],
  },
  {
    name: '点积',
    scalar: true,
    formula: T`w(t)=\mathbf r\cdot\mathbf s=2t^2`,
    law: T`w'=\mathbf r'\!\cdot\mathbf s+\mathbf r\cdot\mathbf s'`,
    r: (t) => [t, 2 * t * t],
    v: (t) => [1, 4 * t],
  },
  {
    name: '复合',
    formula: T`\mathbf r(2t)=\langle 2t,4t^2\rangle`,
    law: T`\tfrac{d}{dt}\mathbf r(2t)=2\mathbf r'(2t)`,
    r: (t) => [2 * t, 4 * t * t],
    v: (t) => [2, 8 * t],
  },
];
const comparison = [
  {
    name: '直线运动',
    straight: true,
    formula: T`x(t)=t^2,\quad y=0`,
    r: (t) => [t * t, 0],
    v: (t) => [2 * t, 0],
    a: (t) => [2, 0],
    scales: [0.5, 0.5],
  },
  {
    name: '平面运动',
    formula: T`\mathbf r(t)=\langle t,t^2\rangle`,
    r: (t) => [t, t * t],
    v: (t) => [1, 2 * t],
    a: (t) => [0, 2],
    scales: [0.5, 0.5],
  },
];
const derivative = [
  {
    ...pair,
    label: '基础',
    title: '平移后的向量',
    sample: true,
    hint: '拖动 A 或 B 改变向量。播放平移过程，比较两支箭头的方向和长度。',
    solution: [T`\mathbf u=\mathbf v\iff u_x=v_x,\ u_y=v_y`, T`\|\mathbf v\|=\sqrt{v_x^2+v_y^2}`],
  },
  {
    ...pair,
    label: '分量 1',
    title: '由端点求分量与模',
    mode: 'legs',
    start: 0,
    hint: '从 A 出发，先走水平分量，再走竖直分量。拖动终点，观察斜边长度如何变化。',
    solution: [
      T`\overrightarrow{AB}=\langle5-1,4-2\rangle`,
      T`\mathbf v=\langle4,2\rangle`,
      T`\|\mathbf v\|=\sqrt{4^2+2^2}=2\sqrt5`,
    ],
  },
  {
    label: '定义',
    title: '逐分量求导',
    sample: true,
    mode: 'components',
    interval: [0, 2 * PI],
    start: PI / 4,
    formula: T`\mathbf r(t)=\langle 3\cos t,2\sin t\rangle`,
    r: (t) => [3 * cos(t), 2 * sin(t)],
    v: (t) => [-3 * sin(t), 2 * cos(t)],
    scales: [0.6],
    law: T`\mathbf r(t)=\langle f(t),g(t)\rangle`,
    hint: '对照右侧或下方的两条曲线。水平和竖直速度分别等于两条曲线在当前时刻的高度。橙色箭头按图例缩放。',
    solution: [T`\mathbf r'(t)=\langle f'(t),g'(t)\rangle`],
  },
  {
    label: '法则',
    title: '向量求导法则',
    sample: true,
    variants: rules,
    interval: [-1.3, 1.3],
    start: 0.55,
    mode: 'tangent',
    hint: '切换运算法则并拖动参数。点积得到标量，对它求导仍得到标量。',
    operands: T`\mathbf r=\langle t,t^2\rangle,\quad\mathbf s=\langle t,1\rangle`,
    solution: [
      T`(c\mathbf r)'=c\mathbf r'`,
      T`(\mathbf r\pm\mathbf s)'=\mathbf r'\pm\mathbf s'`,
      T`(\mathbf r\cdot\mathbf s)'=\mathbf r'\cdot\mathbf s+\mathbf r\cdot\mathbf s'`,
      T`\tfrac d{dt}\mathbf r(u(t))=\mathbf r'(u(t))u'(t)`,
    ],
  },
  {
    label: '求导 1',
    title: '多项式的导向量',
    mode: 'components',
    interval: [-1.5, 1.25],
    start: 0.55,
    marks: [
      ['t = −1', -1],
      ['−⅔', -2 / 3],
      ['⅔', 2 / 3],
    ],
    formula: T`\mathbf r(t)=\langle 2t^2+4t+1,3t^3-4t\rangle`,
    r: (t) => [2 * t * t + 4 * t + 1, 3 * t ** 3 - 4 * t],
    v: (t) => [4 * t + 4, 9 * t * t - 4],
    scales: [0.2],
    law: T`\mathbf r'(t)=\langle x'(t),y'(t)\rangle`,
    hint: '找到某个速度分量为零的时刻。水平分量为零时，若竖直分量非零，切线竖直。',
    solution: [T`x'=4t+4,\quad y'=9t^2-4`, T`\mathbf r'(t)=\langle4t+4,9t^2-4\rangle`],
  },
  {
    label: '2',
    title: '链式法则中的因子 2',
    mode: 'tangent',
    interval: [-0.7, 0.7],
    start: 0.4,
    chain: true,
    formula: T`\mathbf r(2t)=\langle (2t)^3+5,4t\rangle`,
    r: (t) => [8 * t ** 3 + 5, 4 * t],
    v: (t) => [24 * t * t, 4],
    scales: [0.22],
    law: T`\tfrac d{dt}\mathbf r(2t)=2\mathbf r'(2t)`,
    hint: '虚线箭头代表先求导再代入。橙色箭头代表对整个复合函数求导，方向相同、长度加倍。',
    solution: [
      T`\mathbf r(u)=\langle u^3+5,2u\rangle`,
      T`\mathbf r'(2t)=\langle12t^2,2\rangle`,
      T`\tfrac d{dt}\mathbf r(2t)=\langle24t^2,4\rangle`,
    ],
  },
  {
    label: '3',
    title: '导向量与切线斜率',
    mode: 'tangent',
    interval: [-PI / 2, PI],
    start: (3 * PI) / 4,
    marks: [
      ['竖直', 0],
      ['水平', PI / 2],
      ['3π/4', (3 * PI) / 4],
    ],
    formula: T`\mathbf f(t)=\langle t^2,\sin t\rangle`,
    r: (t) => [t * t, sin(t)],
    v: (t) => [2 * t, cos(t)],
    scales: [0.45],
    law: T`\frac{dy}{dx}=\frac{y'}{x'}\quad(x'\ne0)`,
    hint: '在指定角度处，向量指向右下方。拖到 t = 0，观察分母为零时的竖直切线。',
    solution: [
      T`\mathbf f'(t)=\langle 2t,\cos t\rangle`,
      T`\frac{dy}{dx}=\frac{\cos t}{2t}`,
      T`m\big|_{t=3\pi/4}=-\frac{\sqrt2}{3\pi}`,
    ],
  },
];
const integral = [
  {
    label: '法则',
    title: '两个独立的积分常数',
    sample: true,
    initial: [0, 0],
    interval: [0, 2 * PI],
    start: 1.2,
    scales: [0.65],
    formula: T`\mathbf v(t)=\langle-\sin t,\cos t\rangle`,
    r: (t) => [cos(t), sin(t)],
    v: (t) => [-sin(t), cos(t)],
    law: T`\mathbf r(t)=\langle\cos t+C_1,\sin t+C_2\rangle`,
    hint: '分别改变两个积分常数，观察轨迹的水平和竖直平移。固定时刻的速度向量保持不变。',
    solution: [
      T`\int\langle f(t),g(t)\rangle\,dt`,
      T`=\langle F(t)+C_1,G(t)+C_2\rangle`,
      T`F'=f,\quad G'=g`,
    ],
  },
  {
    label: '1',
    title: '用初值确定积分常数',
    initial: [0, -2],
    interval: [0, 0.7],
    start: 0,
    formula: T`\mathbf v(t)=\langle4e^{2t},2e^t\rangle`,
    r: (t) => [2 * exp(2 * t), 2 * exp(t)],
    v: (t) => [4 * exp(2 * t), 2 * exp(t)],
    scales: [0.15],
    law: T`\mathbf r(t)=\langle2e^{2t}+C_1,2e^t+C_2\rangle`,
    hint: '绿色空心点是目标初值 (2, 0)。改变常数后，再设法使 t = 0 时的动点回到该位置。',
    target: [2, 0],
    solution: [
      T`\mathbf r(0)=\langle 2+C_1,2+C_2\rangle=\langle2,0\rangle`,
      T`C_1=0,\quad C_2=-2`,
      T`\mathbf r(t)=\langle2e^{2t},2e^t-2\rangle`,
    ],
  },
  {
    label: '2',
    title: '原函数族的平移',
    initial: [0, 0],
    interval: [-1.25, 1.25],
    start: 0.48,
    scales: [0.2],
    formula: T`\mathbf v(t)=\langle\sec^2 t,\tfrac1{1+t^2}\rangle`,
    r: (t) => [tan(t), atan(t)],
    v: (t) => [1 / cos(t) ** 2, 1 / (1 + t * t)],
    law: T`\mathbf r(t)=\langle \tan t+C_1,\arctan t+C_2\rangle`,
    hint: '这里选取 −π/2 与 π/2 之间的一段。改变任一常数，只平移曲线，原来的轨迹以浅色保留。',
    solution: [
      T`\int\sec^2t\,dt=\tan t+C_1`,
      T`\int\frac{dt}{1+t^2}=\arctan t+C_2`,
      T`\mathbf r(t)=\langle\tan t,\arctan t\rangle+\mathbf C`,
    ],
  },
  {
    label: '3',
    title: '有向分量的抵消',
    interval: [-1, 1],
    start: 1,
    mode: 'components',
    scales: [0.22],
    odd: true,
    formula: T`\mathbf v(t)=\langle t^3,\sqrt[5]t\rangle`,
    r: (t) => [(t ** 4 - 1) / 4, (5 / 6) * (abs(t) ** 1.2 - 1)],
    v: (t) => [t ** 3, sign(t) * abs(t) ** 0.2],
    law: T`\Delta\mathbf r=\int_{-1}^t\mathbf v(u)\,du`,
    hint: '以原点为起点。到 t = 0 时粒子瞬时静止，再沿原路返回。两分量的正负面积各自抵消，净位移为零。',
    solution: [
      T`\int_{-1}^1 t^3\,dt=\int_{-1}^1\sqrt[5]t\,dt=0`,
      T`\int_{-1}^1\mathbf v(t)\,dt=\langle0,0\rangle`,
    ],
  },
];
const motion = [
  {
    ...circle,
    label: '定义',
    title: '位置、速度与加速度',
    sample: true,
    mode: 'vectors',
    law: T`\mathbf v=\mathbf r',\quad\mathbf a=\mathbf v'`,
    hint: '绿色半径指向粒子，橙色速度沿切线，紫色加速度指向圆心。箭头的显示倍数见图例。',
    solution: [
      T`\mathbf v(t)=\langle x',y'\rangle`,
      T`\mathbf a(t)=\langle x'',y''\rangle`,
      T`\|\mathbf v\|=\sqrt{(x')^2+(y')^2}`,
    ],
  },
  {
    ...circle,
    label: '1',
    title: '圆周运动中的恒定速率',
    mode: 'vectors',
    start: PI,
    law: T`\|\mathbf v\|^2=\cos^2\tfrac t5+\sin^2\tfrac t5`,
    hint: '顺时针播放一周。加速度始终垂直于速度，因此它不断改变速度方向，而速率恒定。',
    solution: [
      T`\mathbf v=\langle\cos\tfrac t5,-\sin\tfrac t5\rangle`,
      T`\|\mathbf v\|=1`,
      T`\mathbf a=\langle-\tfrac15\sin\tfrac t5,-\tfrac15\cos\tfrac t5\rangle`,
    ],
  },
  {
    label: '快慢',
    title: '速率正在怎样变化？',
    sample: true,
    mode: 'distance',
    variants: comparison,
    interval: [-2, 2],
    start: -1,
    law: T`(\|\mathbf v\|)'=\frac{\mathbf v\cdot\mathbf a}{\|\mathbf v\|}\quad(\|\mathbf v\|>0)`,
    hint: '先看直线运动中两箭头的方向，再切到平面运动。速度为零时，上面的商无定义。',
    solution: [
      T`\mathbf v\cdot\mathbf a>0\Rightarrow (\|\mathbf v\|)'>0`,
      T`\mathbf v\cdot\mathbf a<0\Rightarrow (\|\mathbf v\|)'<0`,
    ],
  },
  {
    label: '2',
    title: '对位置向量连续求导',
    mode: 'vectors',
    interval: [-1.25, 1.25],
    start: 0.6,
    scales: [0.18, 0.11],
    formula: T`\mathbf r(t)=\langle2t^3+t,t^2\rangle`,
    r: (t) => [2 * t ** 3 + t, t * t],
    v: (t) => [6 * t * t + 1, 2 * t],
    a: (t) => [12 * t, 2],
    law: T`\mathbf v=\mathbf r',\quad \mathbf a=\mathbf r''`,
    hint: '拖到 t = 0。速度向右，加速度向上，水平加速度在此时变号。',
    solution: [T`\mathbf v=\langle6t^2+1,2t\rangle`, T`\mathbf a=\langle12t,2\rangle`],
  },
  {
    label: '3',
    title: '从速度分量求速率',
    mode: 'components',
    interval: [-0.75, 2.5],
    start: 2,
    marks: [
      ['t = 0', 0],
      ['t = 1', 1],
      ['t = 2', 2],
    ],
    scales: [0.55, 1],
    formula: T`\mathbf r(t)=\langle 3t,e^{-t^2}\rangle`,
    r: (t) => [3 * t, exp(-t * t)],
    v: (t) => [3, -2 * t * exp(-t * t)],
    a: (t) => [0, (4 * t * t - 2) * exp(-t * t)],
    law: T`\|\mathbf v\|=\sqrt{(x')^2+(y')^2}`,
    hint: '水平速度固定为 3。观察 t = 2 处很小的竖直分量，速率仍略大于 3。',
    solution: [
      T`\mathbf v(t)=\langle3,-2te^{-t^2}\rangle`,
      T`\mathbf v(2)=\langle3,-4e^{-4}\rangle`,
      T`\|\mathbf v(2)\|=\sqrt{9+16e^{-8}}\approx3.000894`,
    ],
  },
  {
    ...circle,
    label: '路程',
    title: '路程与位移',
    sample: true,
    start: 10 * PI,
    mode: 'distance',
    law: T`D=\int_{a}^{b}\|\mathbf v(t)\|\,dt`,
    hint: '切换到半圈和一圈，比较走过的弧长与起终点间的距离。粒子回到起点时位移为零，路程仍为整个圆周长。',
    solution: [T`\Delta\mathbf r=\int_a^b\mathbf v(t)\,dt`, T`D=\int_a^b\sqrt{(x')^2+(y')^2}\,dt`],
  },
  {
    label: '4',
    title: '从速度恢复位置与路程',
    mode: 'distance',
    interval: [0, 3],
    start: 3,
    scales: [0.5, 1],
    formula: T`\mathbf v(t)=\langle 2t+1,5\rangle,\ \mathbf r(0)=\langle1,2\rangle`,
    r: (t) => [t * t + t + 1, 5 * t + 2],
    v: (t) => [2 * t + 1, 5],
    a: () => [2, 0],
    marks: [
      ['起点', 0],
      ['t = 1', 1],
      ['t = 2', 2],
      ['t = 3', 3],
    ],
    law: T`\mathbf r(t)=\mathbf r(0)+\int_0^t\mathbf v(u)\,du`,
    hint: '沿曲线测得路程，连结起点与动点得到位移。速率图下的面积等于已行驶的路程。',
    solution: [
      T`\mathbf r(t)=\langle t^2+t+1,5t+2\rangle`,
      T`\mathbf r(3)=\langle13,17\rangle`,
      T`D=\int_0^3\sqrt{(2t+1)^2+25}\,dt`,
      T`D\approx19.650`,
    ],
  },
  {
    ...drift,
    label: '5a',
    title: '何时向右运动？',
    law: T`x'(t)=2e^{-t/4}`,
    hint: '题目只给出速度，演示取原点出发。横向分量逐渐接近零但始终为正，粒子一直向右。',
    solution: [T`x'(t)=2e^{-t/4}>0,\quad t\ge0`],
  },
  {
    ...drift,
    label: '5b',
    title: '何时向上运动？',
    start: 4,
    law: T`y'(t)=\frac{t-4}{t+5}`,
    hint: '以原点为示例起点。拖过 t = 4，比较竖直速度变号前后的方向。在临界时刻，粒子仍向右移动。',
    solution: [T`t+5>0\quad(t\ge0)`, T`y'(t)>0\iff t>4`],
  },
];
function chapter(topic, rows) {
  return rows.map((row, i) => ({
    mode: 'vectors',
    scales: [0.3, 0.2],
    ...row,
    topic,
    group: i + 1,
    hash: '#standard/' + topic + '/' + (i + 1),
  }));
}
export const chapters = {
  9.4: chapter('9.4', derivative),
  9.5: chapter('9.5', integral),
  9.6: chapter('9.6', motion),
};
export const resolve = (hash) =>
  Object.values(chapters)
    .flat()
    .find((q) => q.hash === hash) || chapters['9.4'][0];
export function model(q, index = 0, c = q.initial) {
  const m = { ...q, ...q.variants?.[index] };
  if (c) m.r = (t) => plus(q.r(t), c);
  return m;
}
export function distance(q, t) {
  if (q.length) return q.length(t);
  const a = q.interval[0];
  // Integrate speed, splitting the straight-line turnaround at zero.
  if (q.variants === comparison && q.r === comparison[0].r)
    return t < 0 ? a * a - t * t : a * a + t * t;
  const n = 192,
    h = (t - a) / n;
  let sum = norm(q.v(a)) + norm(q.v(t));
  for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * norm(q.v(a + i * h));
  return (h * sum) / 3;
}
export function snapshot(q, t) {
  const origin = q.r(q.interval[0]),
    p = q.r(t),
    v = q.v(t),
    a = q.a?.(t),
    speed = norm(v);
  const change = minus(p, origin),
    travel = a ? distance(q, t) : null;
  return { p, v, a, speed, origin, change, travel, product: a ? dot(v, a) : null };
}
