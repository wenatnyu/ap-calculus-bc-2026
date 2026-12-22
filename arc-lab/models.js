const { PI, sin, cos, sqrt, hypot, abs, acos, max } = Math;
const T = String.raw;
const cubic = {
  id: 'cubic',
  a: 1,
  b: 9,
  example: true,
  formula: T`y=2+\tfrac{x(x-6)^2}{18}`,
  point: (x) => [x, 2 + (x * (x - 6) ** 2) / 18],
  derivative: (x) => [1, ((x - 2) * (x - 6)) / 6],
  rate: T`\sqrt{1+\left(\tfrac{(x-2)(x-6)}{6}\right)^2}`,
  points: (m) => [4 - sqrt(max(0, 4 + 6 * m)), 4 + sqrt(max(0, 4 + 6 * m))],
};
const exact = {
  id: 'exact',
  a: 1,
  b: 4,
  formula: T`y=\tfrac1{12}(x^2+8)^{3/2}`,
  point: (x) => [x, (x * x + 8) ** 1.5 / 12],
  derivative: (x) => [1, (x * sqrt(x * x + 8)) / 4],
  rate: T`1+\tfrac{x^2}4`,
  primitive: (x) => x ** 3 / 12 + x,
  points: (m) => [sqrt(4 * sqrt(1 + m * m) - 4)],
};
const sine = {
  id: 'sine',
  a: 0,
  b: PI,
  formula: T`y=\sin x`,
  point: (x) => [x, sin(x)],
  derivative: (x) => [1, cos(x)],
  rate: T`\sqrt{1+\cos^2 x}`,
  points: (m) => [acos(m)],
};
const circle = {
  id: 'circle',
  a: 0,
  b: 2 * PI,
  formula: T`(x,y)=(\cos t,\sin t)`,
  point: (t) => [cos(t), sin(t)],
  derivative: (t) => [-sin(t), cos(t)],
  rate: '1',
  primitive: (t) => t,
};
const line = {
  id: 'line',
  a: 0,
  b: 2,
  formula: T`(x,y)=(1-4t,7t)`,
  point: (t) => [1 - 4 * t, 7 * t],
  derivative: () => [-4, 7],
  rate: T`\sqrt{65}`,
  primitive: (t) => sqrt(65) * t,
};
export const cart = T`L=\int_a^b\sqrt{1+[f'(x)]^2}\,dx`;
export const param = T`L=\int_a^b\sqrt{[x'(t)]^2+[y'(t)]^2}\,dt`;
export const chord = T`\ell_i=\sqrt{(\Delta x_i)^2+(\Delta y_i)^2}`;
const polygon = T`S_n=\sum_{i=1}^n\ell_i`;
export const steps = [
  [
    T`\ell_i=\sqrt{(x_i-x_{i-1})^2+(y_i-y_{i-1})^2}`,
    '连接相邻两点。橙色弦是直角三角形的斜边，把每段弦长加起来就得到折线长。',
  ],
  [chord, '用横坐标增量和纵坐标增量表示两条直角边。下降时纵向增量为负，长度仍取正值。'],
  [
    T`\ell_i=\sqrt{(\Delta x_i)^2+(\tfrac{\Delta x_i}{\Delta x_i})^2(\Delta y_i)^2}`,
    '每个子区间的宽度为正。在纵向增量的平方前乘以 1，弦长不变。',
  ],
  [
    T`\ell_i=\sqrt{(\Delta x_i)^2+(\tfrac{\Delta y_i}{\Delta x_i})^2(\Delta x_i)^2}`,
    '调整乘法顺序，将弦的斜率单独写出。选另一段弦，比较斜率的正负。',
  ],
  [
    T`\ell_i=\sqrt{\left[1+(\tfrac{\Delta y_i}{\Delta x_i})^2\right](\Delta x_i)^2}`,
    '提出公共因子。相同的水平宽度下，斜率的绝对值越大，斜边越长。',
  ],
  [
    T`\ell_i=\sqrt{1+\left(\tfrac{\Delta y_i}{\Delta x_i}\right)^2}\,\Delta x_i`,
    '横坐标从左向右增加，所以从根号提出的区间宽度是正数。',
  ],
  [
    T`L=\lim_{n\to\infty}\sum_{i=1}^n\sqrt{1+\left(\tfrac{\Delta y_i}{\Delta x_i}\right)^2}\,\Delta x_i`,
    '等分时，分段数越多，每段越窄。按「加倍」观察折线长逼近弧长。',
  ],
  [
    T`\frac{f(x_i)-f(x_{i-1})}{x_i-x_{i-1}}=f'(c_i)`,
    '函数在每个闭子区间上连续、内部可导。中值定理保证至少有一条平行于橙色弦的切线。',
  ],
  [
    T`f'(c_i)=\frac{\Delta y_i}{\Delta x_i}`,
    '紫色切线与弦的斜率相同。换一段弦，中值点也会跟着移动。',
  ],
  [
    T`S_n=\sum_{i=1}^n\sqrt{1+[f'(c_i)]^2}\,\Delta x_i`,
    '把每段的割线斜率换成对应中值点处的导数，就得到弧长被积函数的黎曼和。',
  ],
  [cart, '被积函数连续，分割加密后得到定积分。切换「积分」，观察曲线变长时阴影面积如何同步增加。'],
];
const cartesian = [
  [
    cubic,
    '引例',
    '用折线测量弧长',
    'sum',
    4,
    '点「加倍」把每段弦分成两段，比较折线长和弧长。原图未给出函数，这里用一条示例三次曲线。',
    [T`d=\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}`, polygon, T`L=\lim_{n\to\infty}S_n`],
  ],
  [
    cubic,
    '公式',
    '弧长微元',
    'integral',
    8,
    '拖动橙点。切线越陡，同样一小段水平距离对应的弧长越大。第二幅图的阴影面积就是走过的长度。',
    [T`ds=\sqrt{1+[f'(x)]^2}\,dx`, cart],
  ],
  [
    exact,
    '1',
    '可精确计算的弧长',
    'integral',
    4,
    '根号内恰好是完全平方。移动终点，比较累积的长度与两点之间的直线距离。',
    [
      T`y'=\tfrac{x\sqrt{x^2+8}}4`,
      T`1+(y')^2=\tfrac{(x^2+4)^2}{16}`,
      T`L=\int_1^4(1+x^2/4)\,dx`,
      T`=\left[x+\tfrac{x^3}{12}\right]_1^4=\tfrac{33}4`,
    ],
  ],
  [
    sine,
    '2',
    '正弦曲线的弧长',
    'integral',
    6,
    '到最高点时，纵向变化率为零，弧长因子恰好等于 1。观察下图，其他位置的弧长因子都大于 1。',
    [T`y'=\cos x`, T`L=\int_0^\pi\sqrt{1+\cos^2x}\,dx`, T`L\approx 3.820197789>\pi`],
  ],
  [
    cubic,
    '证明 Ⅰ',
    '从距离公式到割线斜率',
    'detail',
    4,
    '',
    steps.slice(0, 6).map((row) => row[0]),
    1,
  ],
  [
    cubic,
    '证明 Ⅱ',
    '从中值定理到弧长积分',
    'detail',
    4,
    '',
    steps.slice(6).map((row) => row[0]),
    8,
  ],
];
const parameterized = [
  [
    circle,
    '回顾',
    '从直角坐标到参数方程',
    'detail',
    8,
    '绕圆一周时，横向增量有正有负。先平方再相加，向左移动也贡献正的长度。即使切线竖直，参数公式仍然适用。',
    [chord, T`\sqrt{1+(y'/x')^2}\,|x'|=\sqrt{(x')^2+(y')^2}\quad(x'\ne0)`, param],
  ],
  [
    circle,
    '公式',
    '按参数累积弧长',
    'integral',
    8,
    '选择「两圈」再播放。曲线的形状不变，但重复走过的部分会继续计入路程。',
    [T`v(t)=\sqrt{[x'(t)]^2+[y'(t)]^2}`, param],
  ],
  [
    circle,
    '1',
    '绕单位圆一周',
    'integral',
    8,
    '圆周上运动方向不断改变，速率始终是 1。到达终点时，起点和终点重合，走过的长度仍然是 2π。',
    [T`x'=-\sin t,\quad y'=\cos t`, T`v(t)=\sqrt{\sin^2t+\cos^2t}=1`, T`L=\int_0^{2\pi}1\,dt=2\pi`],
  ],
  [
    line,
    '2',
    '沿直线向左上方运动',
    'integral',
    4,
    '横坐标减小，纵坐标增加。沿直线一直朝同一方向移动，所以无论分成几段，折线长都恰好等于两端点的距离。',
    [T`x'=-4,\qquad y'=7`, T`v=\sqrt{(-4)^2+7^2}=\sqrt{65}`, T`L=\int_0^2\sqrt{65}\,dt=2\sqrt{65}`],
  ],
];
function chapter(topic, items) {
  return items.map(([q, label, title, mode, n, hint, solution, step], i) => ({
    ...q,
    label,
    title,
    mode,
    n,
    hint,
    solution,
    step,
    topic,
    group: i + 1,
    hash: '#standard/' + topic + '/' + (i + 1),
    example: q.example || (topic === '9.3' && i < 2),
    variable: topic === '8.13' ? 'x' : 't',
  }));
}
export const chapters = { 8.13: chapter('8.13', cartesian), 9.3: chapter('9.3', parameterized) };
export const resolve = (hash) =>
  Object.values(chapters)
    .flat()
    .find((q) => q.hash === hash) || chapters['8.13'][0];
export function speed(q, t) {
  return hypot(...q.derivative(t));
}
export function length(q, a, b) {
  if (q.primitive) return q.primitive(b) - q.primitive(a);
  // Composite Simpson on the smooth Cartesian examples, independent of the chosen polygon.
  const n = 256,
    h = (b - a) / n;
  let value = speed(q, a) + speed(q, b);
  for (let j = 1; j < n; j++) value += (j % 2 === 0 ? 2 : 4) * speed(q, a + j * h);
  return (value * h) / 3;
}
export function partition(q, n, end = q.b) {
  const dt = (end - q.a) / n;
  const vertices = Array.from({ length: n + 1 }, (_, i) => q.point(q.a + i * dt));
  let total = 0;
  const pieces = vertices.slice(1).map(([x, y], i) => {
    const [x0, y0] = vertices[i],
      dx = x - x0,
      dy = y - y0,
      d = hypot(dx, dy);
    const left = q.a + i * dt,
      right = q.a + (i + 1) * dt;
    total += d;
    const c = q.points?.(dy / dx).find((v) => v > left && v < right);
    return { left, right, dx, dy, d, c };
  });
  return { vertices, pieces, total, actual: length(q, q.a, end) };
}
