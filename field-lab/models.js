const T = String.raw;
const { abs, exp, sign, sqrt } = Math;
const fields = {
  square: { formula: '2x', slope: (x) => 2 * x, exact: (x, a, b) => b + x * x - a * a, level: 'x=0' },
  product: {
    formula: 'xy',
    slope: (x, y) => x * y,
    exact: (x, a, b) => b * exp((x * x - a * a) / 2),
    level: 'xy=0',
  },
  linear: {
    formula: 'y-2x',
    slope: (x, y) => y - 2 * x,
    exact: (x, a, b) => 2 * x + 2 + (b - 2 * a - 2) * exp(x - a),
    level: 'y=2x',
  },
  mixed: { formula: '1-xy', slope: (x, y) => 1 - x * y, level: 'xy=1', bounds: [-4, 4, -3, 3] },
  sum: {
    formula: 'x+y',
    slope: (x, y) => x + y,
    exact: (x, a, b) => (b + a + 1) * exp(x - a) - x - 1,
    level: 'y=-x',
  },
  // 7.4 Q2 only supplies a picture. This is a compatible field, not a claim of uniqueness.
  choice: {
    formula: 'F(x,y)',
    slope: (x) => (x === -2 ? NaN : (x * (x + 4)) / (x + 2) ** 2),
    exact: (x, a, b) => ((x + 2) * (a + 2) > 0 ? b + (x * x) / (x + 2) - (a * a) / (a + 2) : NaN),
    level: 'x=0\\quad(-3\\le x\\le 3)',
  },
  quotient: {
    formula: T`\dfrac{x+1}{y}`,
    slope: (x, y) => (y === 0 ? NaN : (x + 1) / y),
    level: 'y=-x-1,\\quad y\\ne0',
    exact: (x, a, b) => {
      // Decimal slider values on the two straight branches can differ by a few ulps.
      const constant = b * b - (a + 1) ** 2;
      const c = abs(constant) < 1e-12 ? 0 : constant,
        rad = (x + 1) ** 2 + c;
      // A solution stays in the component containing its initial value.
      if (rad <= 0 || (c <= 0 && (a + 1) * (x + 1) <= 0)) return NaN;
      return sign(b) * sqrt(rad);
    },
  },
  decay: {
    formula: '-0.3y',
    slope: (t, y) => -0.3 * y,
    exact: (t, a, b) => b * exp(-0.3 * (t - a)),
    level: 'y=0',
    bounds: [0, 5, 0, 6],
    variable: 't',
  },
};
export const candidates = [
  { formula: '1+x', slope: (x) => 1 + x },
  { formula: 'x^2', slope: (x) => x * x },
  fields.sum,
  { formula: T`\frac{x}{y}`, slope: (x, y) => (y === 0 ? NaN : x / y) },
  { formula: T`\ln y`, slope: (x, y) => (y <= 0 ? NaN : Math.log(y)) },
];
export const guesses = [
  {
    formula: T`\dfrac{x}{x^2-4}`,
    f: (x) => x / (x * x - 4),
    value: '0',
    gradient: '-\\tfrac14',
    limit: 2,
  },
  {
    formula: T`\dfrac{\tan x}{2+x}`,
    f: (x) => Math.tan(x) / (2 + x),
    value: '0',
    gradient: '\\tfrac12',
    limit: Math.PI / 2,
  },
  { formula: 'e^{x+2}', f: (x) => exp(x + 2), value: 'e^2', gradient: 'e^2' },
  { formula: T`\dfrac{x^2}{2+x}`, f: (x) => (x * x) / (2 + x), value: '0', gradient: '0', left: -2 },
];
const opening = {
  id: 'square',
  label: '引例',
  title: '同一斜率，不同初值',
  point: [1, 1],
  mode: 'family',
  hint: '上下拖动初值点。固定横坐标时，所有解曲线的切线都平行。',
  answer: ['y=x^2+C', 'm(0,y)=0,\\qquad m(1,y)=2'],
};
const product = {
  id: 'product',
  label: '1',
  title: '四个象限的斜率',
  point: [1, -2],
  mode: 'field',
  bounds: [-2, 2, -2, 2],
  dots: true,
  hint: '点选网格上的点，先看坐标轴，再比较四个象限中的斜率符号。',
  answer: ['m=x y,\\qquad m(1,-2)=-2', 'm=0\\iff x=0\\text{ or }y=0'],
};
const linear = {
  id: 'linear',
  label: '2',
  title: '由斜率写出切线',
  point: [1, -2],
  mode: 'single',
  bounds: [-2, 2, -2, 2],
  dots: true,
  hint: '沿着直线 y = 2x 拖动初值点，再从直线上方移到下方，观察切线如何转动。',
  answer: ['m(1,-2)=-4', 'y+2=-4(x-1)'],
};
const chooseField = {
  id: 'sum',
  label: '选择',
  title: '哪一个方程符合图形？',
  point: [0, 1],
  mode: 'field',
  compare: 'slopes',
  hint: '点选候选式，紫色短线对应各选项。检查原点、(0, 1) 和水平短线的位置。',
  answer: [T`m=0\quad\text{on }y=-x`, T`\mathrm{C}\quad\dfrac{dy}{dx}=x+y`],
};
function mixed(edition, which = 0) {
  const pts = [[0, 2], edition === 'long' ? [1, -1] : [-1, -2]];
  return {
    id: 'mixed',
    title: '沿斜率场追踪特解',
    label: edition === 'long' ? 'A · B' : which ? '1b' : '1a',
    mode: 'single',
    pair: pts,
    point: pts[which],
    hint: '切换 A、B 或拖动初值点。观察曲线如何沿短线延伸，经过 xy = 1 时切线水平。曲线由数值积分绘制。',
    answer: [
      T`A\quad y(0)=2,\quad y'(0)=1`,
      edition === 'long' ? T`B\quad y(1)=-1,\quad y'(1)=2` : T`B\quad y(-1)=-2,\quad y'(-1)=-1`,
    ],
  };
}
const introEuler = {
  euler: true,
  point: [0, 0],
  end: 1.5,
  count: 3,
  bounds: [0, 1.5, 0, 3.5],
  tick: [0.25, 0.5],
  formula: '1+y',
  slope: (x, y) => 1 + y,
  exact: Math.expm1,
  hint: '每一步都在上一步的近似点重新计算斜率。选择「误差」比较同一横坐标下的两个高度。',
};
const secondEuler = {
  euler: true,
  point: [1, 3],
  end: 2,
  count: 5,
  bounds: [1, 2, 3, 6],
  tick: [0.2, 0.5],
  formula: '2x',
  slope: (x) => 2 * x,
  exact: (x) => x * x + 2,
  hint: '保持起点和终点不变，增加步数，观察折线与精确解之间的间距。',
};
function chapter(edition, topic, list) {
  return list.map((q, i) => {
    const route = q.route || String(i + 1);
    return {
      bounds: [-3, 3, -3, 3],
      tick: [1, 1],
      variable: 'x',
      ...fields[q.id],
      ...q,
      topic,
      edition,
      group: route.split('/')[0],
      hash: '#' + edition + '/' + topic + '/' + route,
    };
  });
}
export const chapters = {
  10.1: chapter('long', '10.1', [
    opening,
    product,
    linear,
    mixed('long'),
    chooseField,
    {
      id: 'product',
      title: '从初值到解曲线',
      label: '小结',
      point: [0, 1],
      mode: 'single',
      example: true,
      hint: '示例采用第 1 题的方程。拖动初值点，比较切线与解曲线，观察局部斜率怎样决定下一小段的方向。',
      answer: [T`m_0=F(x_0,y_0)`, T`y-y_0=m_0(x-x_0)`],
    },
  ]),
  7.3: chapter('standard', '7.3', [
    opening,
    {
      ...product,
      point: [1, 1],
      answer: ['m(1,1)=1,\\quad m(2,2)=4', 'm(-1,1)=-1,\\quad m(2,-2)=-4', 'm=0\\iff xy=0'],
    },
    {
      ...linear,
      mode: 'field',
      bounds: [-1, 2, -2, 2],
      title: '逐行画出斜率场',
      point: [1, 2],
      answer: [
        'm=y-2x,\\quad m=0\\iff y=2x',
        T`\begin{array}{c|rrrr}y\backslash x &-1&0&1&2\\\hline 2&4&2&0&-2\\1&3&1&-1&-3\\0&2&0&-2&-4\\-1&1&-1&-3&-5\\-2&0&-2&-4&-6\end{array}`,
      ],
    },
    {
      id: 'mixed',
      mode: 'single',
      label: '3a',
      title: '特解在一点的切线',
      point: [-1, -2],
      hint: '在指定点求斜率，再用点斜式确定切线。拖动初值点可观察其他特解。曲线由数值积分绘制。',
      answer: ['m=1-(-1)(-2)=-1', 'y+2=-(x+1)', 'y=-x-3'],
    },
    { ...chooseField, label: '4' },
  ]),
  7.4: chapter('standard', '7.4', [
    { ...mixed('standard'), route: '1/a' },
    { ...mixed('standard', 1), route: '1/b' },
    {
      route: '2',
      id: 'choice',
      mode: 'field',
      label: '2',
      title: '哪条曲线符合初值和斜率？',
      point: [0, 0],
      compare: 'functions',
      hint: '先检查初值，再检查原点处的切线。点选字母可叠加候选曲线。示意场与题图相符，仅凭图形无法唯一确定方程。',
      answer: [
        T`\mathrm{D}\quad y=\dfrac{x^2}{x+2}`,
        T`y'=\dfrac{x(x+4)}{(x+2)^2}`,
        T`y(0)=0,\qquad y'(0)=0`,
        '示意场按选项 D 的导数重建。导数在 x = −4 和 x = 0 处为零，只有后者在题图范围内。候选曲线只画包括 x = 0 的分支。',
      ],
    },
    {
      route: '3',
      id: 'quotient',
      label: '3',
      title: '找出斜率为 −1 的点',
      point: [0, -1],
      mode: 'field',
      hint: '试着沿斜率为 −1 的短线移动。整条横轴上分母为零，空心点不能取。切到「特解」看曲线的终点。',
      answer: [T`\dfrac{x+1}{y}=-1\iff y=-x-1,\quad y\ne 0`, T`(x,y)\ne(-1,0)`],
    },
    {
      route: '4',
      id: 'decay',
      label: '4',
      title: '同一行的斜率相同吗？',
      point: [0, 5],
      mode: 'field',
      compare: 'decay',
      hint: '固定高度，水平拖动初值点。题图各列向右逐渐变陡，紫色短线用 −0.3t 示意这种趋势。',
      answer: [
        T`y=5\Rightarrow \dfrac{dy}{dt}=-1.5\quad(\forall t)`,
        '同一行的斜率应相同，因此题图不符。',
      ],
    },
  ]),
  7.5: chapter('standard', '7.5', [
    {
      ...introEuler,
      label: '1①',
      title: '第一步 · 沿切线前进',
      step: 1,
      answer: ['m_0=1+0=1,\\quad y=x', 'y_1=0+0.5(1)=0.5'],
    },
    {
      ...introEuler,
      label: '1②',
      title: '第二步 · 更新斜率',
      step: 2,
      answer: ['m_1=1+0.5=1.5', 'y-0.5=1.5(x-0.5)', 'y_2=0.5+0.5(1.5)=1.25'],
    },
    {
      ...introEuler,
      label: '1③',
      title: '第三步 · 到达终点',
      step: 3,
      answer: ['m_2=1+1.25=2.25', 'y-1.25=2.25(x-1)', 'y_3=1.25+0.5(2.25)=2.375'],
    },
    {
      ...secondEuler,
      label: '2 步长',
      title: '确定步长与递推式',
      step: 0,
      answer: [T`h=\dfrac{2-1}{5}=0.2`, T`x_{n+1}=x_n+h`, T`y_{n+1}=y_n+2x_nh`],
    },
    {
      ...secondEuler,
      label: '2 表格',
      title: '逐行计算欧拉近似',
      step: 5,
      answer: ['y_1=3.4,\\quad y_2=3.88', 'y_3=4.44,\\quad y_4=5.08', 'f(2)\\approx y_5=5.8'],
    },
  ]),
};
export function resolve(hash) {
  const all = Object.values(chapters).flat();
  return all.find((q) => q.hash === hash || q.hash === hash + '/a') || all[0];
}
export function euler(q, n) {
  const [a, b] = q.point,
    h = (q.end - a) / n;
  const steps = [];
  let y = b;
  for (let i = 0; i <= n; i++) {
    const x = a + i * h,
      m = q.slope(x, y),
      exact = q.exact(x);
    steps.push({ x, y, m, exact, error: abs(y - exact) });
    y += h * m;
  }
  return { steps, h };
}
// Both directions begin at the selected point. For y' = 1−xy use RK4 on a fine mesh.
export function trace(q, [a, b], to) {
  const n = Math.max(1, Math.ceil(abs(to - a) * 100)),
    h = (to - a) / n;
  const data = [[a, b]],
    f = q.slope;
  let y = b;
  for (let i = 1; i <= n; i++) {
    const x = a + i * h;
    if (q.exact) y = q.exact(x, a, b);
    else {
      const k1 = f(x - h, y),
        k2 = f(x - h / 2, y + (h * k1) / 2),
        k3 = f(x - h / 2, y + (h * k2) / 2),
        k4 = f(x, y + h * k3);
      y += (h * (k1 + 2 * k2 + 2 * k3 + k4)) / 6;
    }
    if (!Number.isFinite(y)) break;
    data.push([x, y]);
  }
  return data;
}
