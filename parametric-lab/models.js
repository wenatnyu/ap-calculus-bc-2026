const { sin, cos, sqrt, exp, PI, abs, cbrt } = Math;
const T = String.raw;
export const turn = cbrt(0.5);
const parabola = {
  id: 'parabola',
  expr: T`x=2t,\quad y=t^2-1`,
  cart: T`y=\tfrac14x^2-1`,
  interval: [-1, 2],
  domain: T`-1\le t\le 2`,
  bounds: [-2.35, 4.35, -1.35, 3.35],
  step: 1,
  marks: [-1, 0, 1, 2],
  start: 1,
  point: (t) => [2 * t, t * t - 1],
  velocity: (t) => [2, 2 * t],
  slope: (t) => t,
  rate: () => 1,
  second: () => 0.5,
};
function orbit(rx, ry) {
  const circle = rx === ry;
  return {
    id: circle ? 'circle' : 'ellipse',
    expr: circle ? T`x=2\cos t,\quad y=2\sin t` : T`x=3\cos t,\quad y=4\sin t`,
    cart: circle ? 'x^2+y^2=4' : T`\frac{x^2}9+\frac{y^2}{16}=1`,
    interval: [0, 2 * PI],
    domain: T`0\le t\le 2\pi`,
    bounds: [-rx - 0.45, rx + 0.45, -ry - 0.45, ry + 0.45],
    step: 1,
    orbit: true,
    marks: [0, PI / 2, PI, (3 * PI) / 2, 2 * PI],
    start: PI / 4,
    point: (t) => [rx * cos(t), ry * sin(t)],
    velocity: (t) => [-rx * sin(t), ry * cos(t)],
    slope: (t) => (-ry * cos(t)) / (rx * sin(t)),
    rate: (t) => ry / (rx * sin(t) ** 2),
    second: (t) => -ry / (rx ** 2 * sin(t) ** 3),
  };
}
function root(k) {
  return {
    id: 'root',
    expr: k === 1 ? T`x=\sqrt t,\quad y=\tfrac14(t^2-4)` : T`x=\sqrt t,\quad y=\tfrac12(t^2-2)`,
    cart: k === 1 ? T`y=\tfrac{x^4}4-1,\ x\ge0` : T`y=\tfrac{x^4}2-1,\ x\ge0`,
    interval: [0, 3],
    domain: T`0\le t\le 3`,
    bounds: [-0.18, 1.95, -1.2, k * 2.25 - 0.75],
    step: 1,
    marks: [0, 1, 2, 3],
    start: 1,
    point: (t) => [sqrt(t), (k * t * t) / 4 - 1],
    velocity: (t) => [t === 0 ? null : 0.5 / sqrt(t), (k * t) / 2],
    slope: (t) => k * t ** 1.5,
    rate: (t) => 1.5 * k * sqrt(t),
    second: (t) => 3 * k * t,
  };
}
const exponential = {
  id: 'exp',
  expr: T`x=e^{2t},\quad y=\cos t`,
  cart: T`y=\cos(\tfrac12\ln x),\ x\ge e^{-2}`,
  interval: [-1, 1.8],
  domain: T`-1\le t\le1.8`,
  bounds: [-1.5, 38, -0.38, 1.2],
  step: 5,
  yStep: 0.25,
  marks: [-1, 0, PI / 4, PI / 2],
  start: PI / 2,
  point: (t) => [exp(2 * t), cos(t)],
  velocity: (t) => [2 * exp(2 * t), -sin(t)],
  slope: (t) => -sin(t) / (2 * exp(2 * t)),
  rate: (t) => (2 * sin(t) - cos(t)) / (2 * exp(2 * t)),
  second: (t) => (2 * sin(t) - cos(t)) / (4 * exp(4 * t)),
  breaks: [Math.atan(0.5)],
};
const polynomial = {
  id: 'polynomial',
  expr: T`x=t^3+1,\quad y=t^4+t`,
  cart: T`y=x\sqrt[3]{x-1}`,
  interval: [-1.2, 1.25],
  domain: T`-1.2\le t\le1.25`,
  bounds: [-1, 3.25, -0.75, 4],
  step: 1,
  marks: [-1, 0, turn, 1],
  start: 1,
  point: (t) => [t ** 3 + 1, t ** 4 + t],
  velocity: (t) => [3 * t * t, 4 * t ** 3 + 1],
  slope: (t) => (4 * t) / 3 + 1 / (3 * t * t),
  rate: (t) => 4 / 3 - 2 / (3 * t ** 3),
  second: (t) => (4 / 3 - 2 / (3 * t ** 3)) / (3 * t * t),
  breaks: [0, turn],
};
const first = T`\frac{dy}{dx}=\frac{y'(t)}{x'(t)},\quad x'(t)\ne0`;
const second = T`\frac{d^2y}{dx^2}=\frac{m'(t)}{x'(t)},\quad m=\frac{dy}{dx}`;
const ellipse = orbit(3, 4);
function chapter(topic, rows) {
  return rows.map(([label, title, curve, mode, hint, answer, opts], i) => ({
    ...curve,
    label,
    title,
    topic,
    group: i + 1,
    hash: '#standard/' + topic + '/' + (i + 1),
    mode,
    hint,
    answer,
    ...opts,
  }));
}
export const chapters = {
  9.1: chapter('9.1', [
    [
      '引例',
      '一个参数，两个坐标',
      parabola,
      'path',
      '用第 1 题作示例。拖动任一分量图，读出同一时刻的横、纵坐标，再看它们如何组成平面上的点。',
      [T`t\longmapsto P(t)=(f(t),g(t))`, 'x=f(t),\\qquad y=g(t)'],
      { sample: true, start: -0.5 },
    ],
    [
      '1',
      '从表格描出有向曲线',
      parabola,
      'path',
      '点选表格中的参数值。比较 t = −1 和 t = 1，两点高度相同，但横坐标不同。箭头表示 t 增大的方向。',
      [T`P(t)=(2t,t^2-1)`, T`(-2,0)\ \to\ (0,-1)\ \to\ (4,3)`, T`x'(t)=2>0`],
      { table: true, start: -1 },
    ],
    [
      '2',
      '代入消去参数',
      parabola,
      'path',
      '沿用第 1 题的参数区间。按「消参」，比较蓝色轨迹与延伸的虚线。直角坐标方程本身没有指定运动方向。',
      [
        T`t=\frac x2,\quad y=\left(\frac x2\right)^2-1`,
        T`y=\frac{x^2}4-1`,
        T`-1\le t\le2\implies -2\le x\le4`,
      ],
      { start: 1.5 },
    ],
    [
      '3',
      '用恒等式消去参数',
      orbit(2, 2),
      'path',
      '从最右端出发，随参数增大逆时针转一圈。按「消参」，观察点到原点的距离为何保持不变。',
      [
        T`\cos t=\frac x2,\quad\sin t=\frac y2`,
        T`\left(\frac x2\right)^2+\left(\frac y2\right)^2=1`,
        T`x^2+y^2=4`,
      ],
    ],
    [
      '求导',
      '由分量变化率求斜率',
      parabola,
      'slope',
      '用第 1 题作示例。横坐标的变化率为 2。让第二点靠近第一点，观察割线斜率怎样趋近切线斜率。',
      [T`\frac{dy}{dt}=\frac{dy}{dx}\frac{dx}{dt}`, first],
      { sample: true, secant: true, start: 0.5 },
    ],
    [
      '4',
      '根式参数的斜率',
      root(1),
      'slope',
      '原题范围是 t ≥ 0。拖到左端点，比较横坐标对 t 的导数与曲线对 x 的右导数。',
      [
        T`x'=\frac1{2\sqrt t},\qquad y'=\frac t2`,
        T`\frac{dy}{dx}=t^{3/2},\quad t>0`,
        T`y=\frac{x^4}4-1\implies y'_+(0)=0`,
      ],
    ],
    [
      '5',
      '指定时刻的切线',
      exponential,
      'slope',
      '原题给定 t ≥ −1。选择 π/2 回到题设时刻，先读出切点，再确定斜率。主图两轴刻度不同。',
      [
        T`P(\tfrac\pi2)=(e^\pi,0)`,
        T`m=\left.\frac{-\sin t}{2e^{2t}}\right|_{t=\pi/2}=-\frac{1}{2e^\pi}`,
        T`y=-\frac{x-e^\pi}{2e^\pi}`,
      ],
    ],
  ]),
  9.2: chapter('9.2', [
    [
      '公式',
      '再除一次横向变化率',
      ellipse,
      'curve',
      '用第 2 题的椭圆作示例。沿上半圈前进，斜率随 t 增大，横坐标却减小。两者相除，二阶导数为负。',
      [T`\frac{d}{dx}=\frac{1}{x'(t)}\frac{d}{dt},\quad x'(t)\ne0`, second],
      { sample: true },
    ],
    [
      '1',
      '根式参数的二阶导数',
      root(2),
      'curve',
      '这里 y 的二次项系数是 1/2。求出斜率后对 t 求导，再除以横坐标的变化率。图中仅展示非负参数的一段。',
      [
        T`x'=\frac1{2\sqrt t},\quad y'=t`,
        T`m=2t^{3/2},\qquad m'=3\sqrt t`,
        T`\frac{d^2y}{dx^2}=6t,\quad t>0`,
        T`y=\frac{x^4}2-1\implies y''_+(0)=0`,
      ],
    ],
    [
      '2',
      '椭圆的上下两支',
      ellipse,
      'curve',
      '上半圈向左，下半圈向右。斜率随 t 的变化率在两支上都为正，但二阶导数的符号不同。试着点 π。',
      [
        T`x'=-3\sin t,\quad y'=4\cos t`,
        T`m=-\frac43\cot t,\quad m'=\frac43\csc^2t`,
        T`\frac{d^2y}{dx^2}=-\frac4{9\sin^3t},\quad \sin t\ne0`,
      ],
    ],
    [
      '3',
      '在 t = 1 判断凹向',
      polynomial,
      'curve',
      '选取 1 回到原题。再观察 t 在 0 与 ∛(1/2) 之间时切线如何转动。该段上曲线递增，凹向却为下。',
      [
        T`m=\frac{4t^3+1}{3t^2}=\frac43t+\frac1{3t^2}`,
        T`m'=\frac43-\frac2{3t^3}`,
        T`\frac{d^2y}{dx^2}=\frac{\frac43-\frac2{3t^3}}{3t^2}`,
        T`\left.\frac{d^2y}{dx^2}\right|_{t=1}=\frac29>0\quad\text{(concave up)}`,
      ],
    ],
  ]),
};
export function resolve(hash) {
  return (
    Object.values(chapters)
      .flat()
      .find((q) => q.hash === hash) || chapters['9.1'][0]
  );
}
const clean = (v) => (abs(v) < 1e-12 ? 0 : v);
export function values(q, t) {
  const [x, y] = q.point(t).map(clean);
  const [dx, dy] = q.velocity(t).map((v) => (v === null ? null : clean(v)));
  const end = dx === null,
    vertical = dx === 0;
  return {
    x,
    y,
    dx,
    dy,
    vertical,
    end,
    m: vertical ? null : clean(q.slope(t)),
    rate: vertical ? null : clean(q.rate(t)),
    second: vertical ? null : clean(q.second(t)),
  };
}
