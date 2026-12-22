const { sin, cos, exp, PI, acos, sqrt, cbrt, abs, sign, floor } = Math;
const tex = String.raw;
const inf = Infinity;
const models = {
  power: {
    ode: tex`y'=\frac{x^2}{y}`,
    slope: (x, y) => (x * x) / y,
    start: [0, 1],
    view: [-3, 3, -4, 4],
    root: (x) => (2 * x ** 3) / 3,
    bounds: (c) => [cbrt(-1.5 * c), inf],
    general: tex`y=\pm\sqrt{\tfrac23x^3+C}`,
    solution: [
      tex`y\,dy=x^2\,dx,\quad y\ne0`,
      tex`\tfrac12 y^2=\tfrac13 x^3+C_1`,
      tex`y=\pm\sqrt{\tfrac23x^3+C}`,
    ],
    hint: '上下两支都能满足方程。试着把初值从正数移到负数，看穿过初始点的是哪一支。',
  },
  cosine: {
    ode: tex`y'=y^2\sin x`,
    slope: (x, y) => y * y * sin(x),
    start: [0, 1],
    view: [-5, 5, -4, 4],
    reciprocal: cos,
    equilibrium: 0,
    general: tex`y=\frac1{\cos x+C}`,
    solution: [
      tex`y^{-2}\,dy=\sin x\,dx`,
      tex`-\tfrac1y=-\cos x+C_1`,
      tex`y=\frac1{\cos x+C}\quad\text{or}\quad y\equiv0`,
    ],
    hint: '分离时除以了 y²。把初值移到横轴，就能找到被除掉的常数解。',
  },
  cube: {
    ode: tex`y'=x^2y^2`,
    slope: (x, y) => x * x * y * y,
    start: [1, 1],
    view: [-3, 4, -4, 4],
    reciprocal: (x) => -(x ** 3) / 3,
    equilibrium: 0,
    general: tex`-\frac1y=\frac{x^3}3+C`,
    solution: [
      tex`-\tfrac1y=\tfrac{x^3}3+C`,
      tex`-1=\tfrac13+C\ \Rightarrow\ C=-\tfrac43`,
      tex`y=\frac3{4-x^3},\quad x<\sqrt[3]{4}`,
    ],
    hint: '打开「其他分支」。虚线也满足微分方程，但无法跨过竖直渐近线与初始点相连。',
  },
  hyperbola: {
    ode: tex`y'=\frac{2x}y`,
    slope: (x, y) => (2 * x) / y,
    start: [2, 1],
    view: [-4, 4, -4, 4],
    root: (x) => 2 * x * x,
    bounds: (c, a) => (c > 0 ? [-inf, inf] : a > 0 ? [sqrt(-c / 2), inf] : [-inf, -sqrt(-c / 2)]),
    general: tex`y=\pm\sqrt{2x^2+C}`,
    solution: [
      tex`y\,dy=2x\,dx`,
      tex`1=2(2)^2+C,\quad C=-7`,
      tex`y=\sqrt{2x^2-7},\quad x>\sqrt{7/2}`,
    ],
    hint: '先用初值的正负确定根号分支，再选含初始点的区间。根号为零时，原方程的分母也是零。',
  },
  nested: {
    ode: tex`y'=(y+2)e^x`,
    slope: (x, y) => (y + 2) * exp(x),
    start: [0, -1],
    view: [-3, 2, -4, 4],
    exponent: exp,
    equilibrium: -2,
    general: tex`y+2=Ce^{e^x}`,
    solution: [
      tex`\frac{dy}{y+2}=e^x\,dx`,
      tex`\ln|y+2|=e^x+C_1`,
      tex`y(0)=-1\ \Rightarrow\ C_1=-1`,
      tex`y=e^{e^x-1}-2`,
    ],
    hint: '把初始高度从 −1 移到 −3。平衡解 y = −2 把上升与下降的解曲线隔开。',
  },
  circle: {
    ode: tex`y'=-\frac xy`,
    slope: (x, y) => -x / y,
    start: [0, 3],
    view: [-4, 4, -4, 4],
    root: (x) => -x * x,
    bounds: (c) => [-sqrt(c), sqrt(c)],
    general: tex`x^2+y^2=C`,
    solution: [tex`x^2+y^2=9`, tex`2x+2yy'=0`, tex`y'=-\frac xy,\qquad y\ne0`],
    hint: '整圆无法写成单个 y 关于 x 的函数。上下半圆对应两个解，最左、最右两点处斜率无定义。',
  },
  gaussian: {
    ode: tex`y'=xy`,
    slope: (x, y) => x * y,
    start: [0, 1],
    view: [-2.5, 2.5, -5, 5],
    exponent: (x) => (x * x) / 2,
    equilibrium: 0,
    general: tex`y=Ce^{x^2/2}`,
    solution: [
      tex`dy/y=x\,dx,\quad y\ne0`,
      tex`\ln|y|=x^2/2+C_1`,
      tex`y=Ce^{x^2/2},\quad C\in\mathbb R`,
    ],
    hint: '指数因子始终为正。初始高度改变时，观察解的符号，以及常数 C 为零时的情形。',
  },
  shifted: {
    ode: tex`y'=2xy+4x`,
    slope: (x, y) => 2 * x * (y + 2),
    start: [0, -1],
    view: [-2, 2, -5, 5],
    exponent: (x) => x * x,
    equilibrium: -2,
    general: tex`y=Ce^{x^2}-2`,
    solution: [tex`y'=2x(y+2)`, tex`\ln|y+2|=x^2+C_1`, tex`y=Ce^{x^2}-2`],
    hint: '先提取公因子 2x。按「平衡解」检验 y = −2，此时 C = 0。',
  },
};
const field = {
  mode: 'field',
  general: tex`m=\frac{2x}y,\quad y\ne0`,
  solution: [tex`x=0,\ y\ne0\implies m=0`, tex`y=0:\ m\ \text{undefined}`],
  hint: '逐行看斜率。横轴上分母为零，不能画线段。纵轴上除原点外，斜率都是零。',
};
const tangent = {
  mode: 'field',
  general: tex`y-y_0=m_0(x-x_0)`,
  solution: [tex`m_0=\frac{2(2)}1=4`, tex`y-1=4(x-2)`],
  hint: '橙色切线与这一点的场线方向一致。切换到「特解」，看曲线怎样沿着初始方向延展。',
};
const summary = {
  general: tex`\int\frac{dy}{h(y)}=\int g(x)\,dx`,
  solution: [
    tex`y'=g(x)h(y),\quad h(y)\ne0`,
    tex`\int\frac{dy}{h(y)}=\int g(x)\,dx`,
    tex`h(k)=0\Rightarrow y\equiv k`,
  ],
  hint: '以初值题为例，从解族中选一条经过初始点的曲线。分离时还要单独检查 h(y) = 0 的常数解。',
};
const long = [
  ['1', '例 1', '两支解曲线', 'power'],
  ['2', '例 2', '分离时遗漏的解', 'cosine'],
  ['3', '初值', '初值与最大区间', 'cube', { mode: 'single' }],
  ['4', '斜率 a', '未定义的一行', 'hyperbola', field],
  ['5', '切线 b', '过初始点的切线', 'hyperbola', tangent],
  ['6', '分支 c', '用初值选择分支', 'hyperbola', { mode: 'single' }],
  [
    '7/a',
    '指数 a',
    '沿斜率场描出特解',
    'nested',
    {
      mode: 'single',
      solution: [tex`y(0)=-1,\quad y'(0)=1`],
      hint: '从初始点出发向右延伸。曲线在平衡解上方，切线的斜率为正。',
    },
  ],
  ['7/b', '指数 b', '分离与指数还原', 'nested', { mode: 'single' }],
  ['8', '小结', '从通解到特解', 'cube', summary],
];
const std76 = [
  ['1', '回顾', '圆上的隐函数求导', 'circle', { mode: 'single' }],
  ['2', '1', '保留正负两支', 'power'],
  ['3', '2', '检验平衡解', 'cosine'],
  ['4', '3', '指数形式的解族', 'gaussian'],
  ['5', '4', '提取公因子', 'shifted'],
];
const std77 = [
  ['1', '1', '初值与最大区间', 'cube'],
  ['2', '2', '根号的符号与区间', 'hyperbola'],
  ['3', '3', '平移后的平衡解', 'nested'],
];
function chapter(topic, list) {
  const edition = topic === '10.4' ? 'long' : 'standard';
  return list.map(([route, label, title, id, overrides]) => ({
    ...models[id],
    id,
    topic,
    label,
    title,
    edition,
    mode: topic === '7.7' ? 'single' : 'family',
    ...overrides,
    group: route.split('/')[0],
    hash: '#' + edition + '/' + topic + '/' + route,
    example: topic === '7.6' || (topic === '10.4' && ['1', '2', '4', '8'].includes(route)),
  }));
}
export const chapters = {
  10.4: chapter('10.4', long),
  7.6: chapter('7.6', std76),
  7.7: chapter('7.7', std77),
};
export function resolve(hash) {
  return (
    Object.values(chapters)
      .flat()
      .find((s) => s.hash === hash || s.hash === hash + '/a') || chapters['10.4'][0]
  );
}
// The explicit formula can have several real branches. Keep the component through (a,b).
export function solve(q, a, b) {
  if (q.root) {
    if (b === 0) return null;
    let C = b * b - q.root(a);
    if (abs(C) < 1e-12) C = 0;
    const [left, right] = q.bounds(C, a);
    const f = (x) => sign(b) * sqrt(q.root(x) + C);
    return { C, left, right, f };
  }
  const offset = b - q.equilibrium;
  if (!offset)
    return { C: q.exponent ? 0 : null, f: () => b, left: -inf, right: inf, equilibrium: true };
  if (q.exponent) {
    const C = offset * exp(-q.exponent(a));
    return {
      C,
      left: -inf,
      right: inf,
      f: (x) => q.equilibrium + offset * exp(q.exponent(x) - q.exponent(a)),
    };
  }
  const k = 1 / b - q.reciprocal(a);
  let left = -inf,
    right = inf;
  if (q.id === 'cube') {
    const root = cbrt(3 * k);
    if (a < root) right = root;
    else left = root;
  } else if (abs(k) <= 1) {
    const theta = acos(-k);
    for (const d of [theta, -theta]) {
      const near = d + 2 * PI * floor((a - d) / (2 * PI));
      left = Math.max(left, near);
      right = Math.min(right, near + 2 * PI);
    }
  }
  return { C: q.id === 'cube' ? -k : k, left, right, f: (x) => 1 / (q.reciprocal(x) + k) };
}
