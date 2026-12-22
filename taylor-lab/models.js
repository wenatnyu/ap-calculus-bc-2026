const T = String.raw;
const { abs, exp, log, cos, sin, max, sqrt } = Math;
export const fact = (k) => {
  let v = 1;
  for (let j = 2; j <= k; j++) v *= j;
  return v;
};
const expo = { tex: 'e^x', a: -1.6, b: 1.6, c: 0, deriv: (k, x) => exp(x), kind: 'exp', rate: 1 };
const cubic = {
  tex: T`\tfrac65(x-2)^3-\tfrac9{10}(x-2)+\tfrac{11}{10}`,
  a: 0.6,
  b: 3.4,
  c: 2,
  cap: 3,
  kind: 'cubic',
  deriv: (k, x) =>
    [1.2 * (x - 2) ** 3 - 0.9 * (x - 2) + 1.1, 3.6 * (x - 2) ** 2 - 0.9, 7.2 * (x - 2), 7.2][k] ??
    0,
};
const logarithm = {
  tex: T`\ln x`,
  a: 0.2,
  b: 1.8,
  c: 1,
  kind: 'log',
  deriv: (k, x) => (k ? ((-1) ** (k - 1) * fact(k - 1)) / x ** k : log(x)),
};
const cosine = {
  tex: T`\cos x`,
  a: -1.4,
  b: 1.4,
  c: 0,
  kind: 'cos',
  deriv: (k, x) => [cos(x), -sin(x), -cos(x), sin(x)][k % 4],
};
const third = {
  tex: T`(8x+2)^{3/2}`,
  a: 0.5,
  b: 3.5,
  c: 2,
  kind: 'third',
  deriv: (k, x) => (k === 0 ? (8 * x + 2) ** 1.5 : 12 * sqrt(8 * x + 2)),
};
const definition = T`P_n(x)=\sum_{k=0}^n \frac{f^{(k)}(c)}{k!}(x-c)^k`;
const error = T`R_n(x)=f(x)-P_n(x)`;
export const boundRule = T`|R_n(x)|\le\frac{M|x-c|^{n+1}}{(n+1)!}`;
const intro = [
  {
    ...cubic,
    label: '中心',
    title: '移动展开中心',
    mode: 'curve',
    x: 2.8,
    n: 0,
    move: [1.1, 2.9],
    example: true,
    hint: '讲义示意图未指定函数。试着移动中心 c，水平线始终通过蓝色曲线上的中心点。再增加阶数，观察两条曲线如何贴合。',
    answer: [T`P_0(x)=f(c),\qquad P_n(c)=f(c)`, T`c=0\quad\Rightarrow\quad\text{Maclaurin}`],
  },
  {
    ...expo,
    label: '斜率',
    title: '高度与斜率',
    mode: 'curve',
    n: 0,
    x: 1,
    hint: '从零阶开始，两条曲线在中心处等高。点「＋」升到一阶，比较它们在中心处的斜率。',
    answer: [T`P(0)=f(0)=1`, T`P'(0)=f'(0)=1`],
  },
  {
    ...expo,
    label: '一阶',
    title: '切线与一阶近似',
    mode: 'curve',
    n: 1,
    x: 0.7,
    hint: '把动点拉回中心，再向两边拖动。观察直线和曲线间的竖直距离。',
    answer: [T`P_1(x)=f(c)+f'(c)(x-c)`, 'P_1(x)=1+x'],
  },
  {
    ...expo,
    label: '二阶',
    title: '加上二次项',
    mode: 'curve',
    n: 2,
    x: 1.1,
    hint: '按「−」退回切线，再升到二阶。观察二次项怎样改变中心附近的弯曲程度。',
    answer: [T`P_2''(0)=2a_2=1`, T`P_2(x)=1+x+\frac{x^2}2`],
  },
  {
    ...expo,
    label: '公式',
    title: '从导数到系数',
    mode: 'coeff',
    n: 3,
    x: 1.1,
    example: true,
    move: [-0.8, 0.8],
    hint: '以指数函数为例，点下图的柱子选择阶数。移动中心会同时改变导数值和系数，回到 c = 0 就得到麦克劳林多项式。',
    answer: [definition, T`P_n(x)=\sum_{k=0}^n\frac{f^{(k)}(0)}{k!}x^k\quad(c=0)`],
  },
  {
    ...expo,
    tex: 'e^{2x}',
    a: -0.8,
    b: 0.8,
    deriv: (k, x) => 2 ** k * exp(2 * x),
    rate: 2,
    label: '1',
    title: '指数函数的三阶近似',
    mode: 'residual',
    n: 3,
    x: 0.2,
    hint: '下图放大从中心到动点之间的余项。余项为正时，多项式的值低于函数值。比较三阶与四阶的误差。',
    answer: [
      T`f^{(k)}(0)=2^k`,
      T`P_3(x)=1+2x+2x^2+\tfrac43x^3`,
      T`P_3(0.2)=\tfrac{559}{375}\approx1.490667`,
      T`e^{0.4}\approx1.491825`,
    ],
  },
  {
    ...logarithm,
    label: '2',
    title: '对数函数的四阶近似',
    mode: 'residual',
    n: 4,
    x: 1.1,
    hint: '横向增量是 x − 1。把动点从 1.1 拖到 0.9，比较中心两侧余项的符号与大小。',
    answer: [
      T`h=x-1,\quad f(1)=0`,
      T`P_4(x)=h-\tfrac12 h^2+\tfrac13 h^3-\tfrac14 h^4`,
      T`P_4(1.1)\approx0.09530833`,
      T`\ln(1.1)\approx0.09531018`,
    ],
  },
  {
    ...third,
    label: '3',
    title: '从三阶导数找四次项',
    mode: 'secant',
    x: 3.2,
    n: 4,
    hint: '蓝线表示题目给出的三阶导函数。把动点拉向 2，割线斜率趋近四阶导数值。再除以 4! 就得到了四次项系数。',
    answer: [
      T`f^{(4)}(x)=12\sqrt{8x+2}`,
      T`f^{(4)}(2)=36\sqrt{2}`,
      T`a_4=\frac{36\sqrt2}{24}=\frac32\sqrt2`,
    ],
  },
];
const bounds = [
  {
    ...expo,
    label: '余项',
    title: '余项的方向与大小',
    mode: 'residual',
    n: 2,
    x: -1,
    example: true,
    hint: '动点从左向右穿过中心，二阶近似的余项会变号。竖直距离始终是余项的绝对值。',
    answer: [error, T`|R_n(x)|=|f(x)-P_n(x)|`],
  },
  {
    ...expo,
    label: '定理',
    title: '从导数估计误差',
    mode: 'bound',
    n: 2,
    x: 1,
    example: true,
    hint: '取中心与动点之间的导数绝对值上界 M。拖动 x，看导数的最大值和区间宽度怎样共同影响误差界。',
    answer: [T`M\ge \max_{t\text{ between } c,x}|f^{(n+1)}(t)|`, boundRule],
  },
  {
    ...cosine,
    label: '1',
    title: '余弦的四阶误差界',
    mode: 'bound',
    n: 4,
    x: 0.2,
    hint: '先用 1 作导数绝对值上界，再选「区间最大值」。比较两次误差界，实际误差保持不变。',
    answer: [
      T`P_4(0.2)=1-\tfrac{0.2^2}{2!}+\tfrac{0.2^4}{4!}`,
      T`f^{(5)}(t)=-\sin t,\quad M=1`,
      T`|R_4(0.2)|\le\tfrac{0.2^5}{5!}=\tfrac1{375000}`,
      T`M_{\min}=\sin(0.2)`,
    ],
  },
  {
    ...expo,
    a: 0,
    b: 1,
    label: '2',
    title: '用三阶多项式近似 e',
    mode: 'bound',
    n: 3,
    x: 1,
    hint: '各阶导函数都是指数函数。拖动到 1，区间上最大的导数值为 e。按「＋」查看升一阶后误差界如何改变。',
    answer: [
      T`P_3(1)=1+1+\tfrac12+\tfrac16=\tfrac83`,
      T`M=e,\quad|R_3(1)|\le\tfrac e{24}\approx0.11326`,
    ],
  },
  {
    ...expo,
    tex: 'e^{x-1}',
    deriv: (k, x) => exp(x - 1),
    a: 0,
    b: 3,
    c: 1,
    label: '3',
    title: '全区间的最低阶数',
    mode: 'order',
    n: 4,
    x: 3,
    uniform: true,
    hint: '区间固定为 [0, 3]。最远点距中心 2，导数绝对值最大为 e²。点选下图的柱子，找到误差界第一次小于 1 的阶数。',
    answer: [
      T`M=e^2,\quad \max_{[0,3]}|x-1|=2`,
      T`B_n=\frac{e^2\,2^{n+1}}{(n+1)!}`,
      T`\frac{B_{n+1}}{B_n}=\frac{2}{n+2}`,
      T`B_4\approx1.9704,\quad B_5\approx0.6568`,
      T`n_{\min}=5`,
    ],
  },
];
function chapter(topic, list) {
  return list.map((item, i) => ({
    cap: 8,
    ...item,
    topic,
    group: i + 1,
    hash: '#standard/' + topic + '/' + (i + 1),
  }));
}
export const chapters = { 10.11: chapter('10.11', intro), 10.12: chapter('10.12', bounds) };
export const resolve = (hash) =>
  Object.values(chapters)
    .flat()
    .find((q) => q.hash === hash) || chapters['10.11'][0];
export const coef = (q, c, k) => q.deriv(k, c) / fact(k);
export function poly(q, c, n, x) {
  let p = 0;
  for (let k = n; k >= 0; --k) p = p * (x - c) + coef(q, c, k);
  return p;
}
// Sum omitted terms directly to preserve small signed errors near the expansion point.
// log is centered at 1 with |x-1| <= .8 throughout the interactive domain.
export function remainder(q, c, n, x) {
  const h = x - c;
  if (!h) return 0;
  if (q.kind === 'cubic') {
    let r = 0;
    for (let j = n + 1; j <= 3; j++) r += coef(q, c, j) * h ** j;
    return r;
  }
  if (q.kind === 'log') {
    let term = ((-1) ** n * h ** (n + 1)) / (n + 1),
      r = term;
    for (let j = n + 2; j <= 240; j++) {
      term *= (-h * (j - 1)) / j;
      r += term;
      if (abs(term) <= abs(r) * 1e-17) break;
    }
    return r;
  }
  if (q.kind === 'cos') {
    let k = n + 1 + (n % 2 === 0 ? 1 : 0),
      term = coef(q, c, k) * h ** k,
      r = term;
    for (; k < 40; k += 2) {
      term *= (-h * h) / ((k + 1) * (k + 2));
      r += term;
    }
    return r;
  }
  let term = coef(q, c, n + 1) * h ** (n + 1),
    r = term;
  for (let j = n + 2; j <= 44; j++) {
    term *= (q.rate * h) / j;
    r += term;
    if (abs(term) <= abs(r) * 1e-17) break;
  }
  return r;
}
export function estimate(q, n, x, tight) {
  const M =
    q.kind === 'cos'
      ? tight && n % 2 === 0
        ? abs(sin(x))
        : 1
      : q.deriv(n + 1, q.uniform ? q.b : max(q.c, x));
  const d = q.uniform ? 2 : abs(x - q.c);
  return { M, d, B: (M * d ** (n + 1)) / fact(n + 1) };
}
// Divided difference of u^(3/2), rationalized to avoid cancellation at x=2.
export function slope(x) {
  const a = sqrt(8 * x + 2),
    b = sqrt(18);
  return (8 * (a * a + a * b + b * b)) / (a + b);
}
