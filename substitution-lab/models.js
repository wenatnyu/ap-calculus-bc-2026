const { PI, E, sin, cos, asin, exp, log, sqrt, abs, min, max } = Math;
const T = String.raw;

// Each example gives u = g(x), f(u), and a primitive F(u).
// Both graphs and the signed area use that same change of variable.
const linear = {
  title: '一次式的五次幂',
  range: [2 / 3, 2],
  start: 0.82,
  g: (x) => 3 * x - 4,
  dg: (x) => 3,
  f: (u) => u ** 5 / 3,
  F: (u) => u ** 6 / 18,
  before: T`(3x-4)^5`,
  after: T`\tfrac13u^5`,
  inner: '3x-4',
  diff: '3',
  steps: [T`\frac13\int u^5\,du=\frac{u^6}{18}+C`, T`\frac{(3x-4)^6}{18}+C`],
  hint: '打开「同刻度」比较两幅图。新变量的区间宽度是原来的三倍，而高度只有原来的三分之一，有向面积保持不变。',
};
const cubic = (k) => ({
  title: '三次式的五次幂',
  range: [-1.55, 0.7],
  start: 0.35,
  g: (x) => x ** 3 + 4,
  dg: (x) => 3 * x * x,
  f: (u) => k * u ** 5,
  F: (u) => (k * u ** 6) / 6,
  before: T`${3 * k}x^2(x^3+4)^5`,
  after: k === 1 ? 'u^5' : '2u^5',
  inner: 'x^3+4',
  diff: '3x^2',
  steps: [T`${3 * k}x^2\,dx=${k === 1 ? '' : '2'}\,du`, T`\frac{(x^3+4)^6}{${6 / k}}+C`],
  hint:
    k === 1
      ? '外面的因子恰好是内函数的导数。把动点移到原点附近，观察新变量的变化有多慢。'
      : '这里的系数是 6。内函数的导数只提供了 3，所以换元后还要保留因子 2。',
});
const radical = {
  title: '根号内的一次式',
  range: [1.25, 3.5],
  g: (x) => 4 * x - 5,
  dg: (x) => 4,
  f: (u) => sqrt(u) / 4,
  F: (u) => u ** 1.5 / 6,
  before: T`\sqrt{4x-5}`,
  after: T`\tfrac14\sqrt u`,
  inner: '4x-5',
  diff: '4',
  steps: [T`\frac14\int u^{1/2}\,du=\frac{u^{3/2}}6+C`, T`\frac16(4x-5)^{3/2}+C`],
  hint: '从根号为零的点开始。内函数每增加 4 个单位，原变量只增加 1 个单位。',
};
const square = {
  title: '根式的平方',
  range: [0.25, 4.84],
  start: 0.57,
  g: (x) => sqrt(x) - 1,
  dg: (x) => 0.5 / sqrt(x),
  f: (u) => 2 * u * u,
  F: (u) => (2 * u ** 3) / 3,
  before: T`\frac{(\sqrt{x}-1)^2}{\sqrt{x}}`,
  after: '2u^2',
  inner: T`\sqrt{x}-1`,
  diff: T`\frac{1}{2\sqrt{x}}`,
  steps: [
    T`\frac{dx}{\sqrt{x}}=2\,du\quad(x>0)`,
    T`2\int u^2\,du=\frac23u^3+C`,
    T`\frac23(\sqrt{x}-1)^3+C`,
  ],
  hint: '分母里的根号正好来自内函数的导数。沿横轴向右拖动，同样长的区间对应的新区间会变短。',
};
const cosine = {
  title: '余弦换元与负号',
  range: [0, PI],
  start: 0.24,
  g: cos,
  dg: (x) => -sin(x),
  f: (u) => -exp(u),
  F: (u) => -exp(u),
  before: T`\sin x\,e^{\cos x}`,
  after: T`-e^u`,
  inner: T`\cos x`,
  diff: T`-\sin x`,
  steps: [T`\sin x\,dx=-du`, T`-\int e^u\,du=-e^u+C`, T`-e^{\cos x}+C`],
  hint: '向右拖动上图，注意下图的点向左走。下图曲线在横轴下方，积分方向又反转，所以仍有正贡献。',
};
const phase = {
  title: '余弦中的一次式',
  range: [-0.5, PI - 0.5],
  start: 0.62,
  g: (x) => 2 * x + 1,
  dg: (x) => 2,
  f: (u) => cos(u) / 2,
  F: (u) => sin(u) / 2,
  before: T`\cos(2x+1)`,
  after: T`\tfrac12\cos u`,
  inner: '2x+1',
  diff: '2',
  steps: [T`\frac12\int\cos u\,du=\frac12\sin u+C`, T`\frac12\sin(2x+1)+C`],
  hint: '下图在横向拉长了两倍，高度就要减半。观察上下两图各自经过零点的位置。',
};
const cot = {
  title: '把余切写成商',
  range: [PI / 30, (3 * PI) / 10],
  turn: PI / 6,
  start: 0.2,
  g: (x) => sin(3 * x),
  dg: (x) => 3 * cos(3 * x),
  f: (u) => 1 / (3 * u),
  F: (u) => log(abs(u)) / 3,
  before: T`\cot(3x)`,
  after: T`\frac{1}{3u}`,
  inner: T`\sin(3x)`,
  diff: T`3\cos(3x)`,
  steps: [
    T`\cot(3x)=\frac{\cos(3x)}{\sin(3x)}`,
    T`\frac13\int\frac{du}{u}=\frac13\ln|u|+C`,
    T`\frac13\ln|\sin(3x)|+C`,
  ],
  hint: '图中只取正弦为正的一段。经过 π/6 后，新变量开始减小。两端的正弦相等时，正负贡献互相抵消。',
};
const fraction = {
  title: '用分母换元',
  range: [-1.5, 2],
  start: 0.6,
  g: (x) => 3 + exp(x),
  dg: exp,
  f: (u) => 1 / u,
  F: log,
  before: T`\frac{e^x}{3+e^x}`,
  after: T`\frac1u`,
  inner: T`3+e^x`,
  diff: T`e^x`,
  steps: [T`\int\frac{du}{u}=\ln|u|+C`, T`3+e^x>0`, T`\ln(3+e^x)+C`],
  hint: '分子恰好等于分母的导数。分母始终为正，回代后可以去掉绝对值。',
};
const unchanged = {
  direct: true,
  g: (x) => x,
  dg: (x) => 1,
  inner: 'x',
  diff: '1',
  mode: 'bounds',
};
const sum = {
  ...unchanged,
  title: '按加法拆项',
  range: [-2, 2],
  component: exp,
  f: (x) => exp(x) + 3,
  F: (x) => exp(x) + 3 * x,
  before: T`(e^x+3)`,
  after: T`e^x+3`,
  steps: [T`\int e^x\,dx+\int 3\,dx`, T`e^x+3x+C`],
  hint: '这里可以直接分开积分。下图虚线表示指数函数，实线与虚线的竖直距离始终是 3。',
};
const simple = {
  ...unchanged,
  title: '先化简对数',
  range: [0.25, 3],
  f: (x) => 2 / x,
  F: (x) => 2 * log(abs(x)),
  before: T`\frac{\ln(e^{2x})}{x^2}`,
  after: T`\frac{2}{x}`,
  steps: [T`\ln(e^{2x})=2x`, T`\frac{2x}{x^2}=\frac2x\qquad(x\ne0)`, T`2\ln|x|+C`],
  hint: '两个表达式给出完全相同的曲线。原式在零点没有定义，图中展示正半轴。',
};
const identity = {
  title: '余弦平方的降幂',
  range: [0, PI],
  mode: 'bounds',
  g: (x) => 2 * x,
  dg: (x) => 2,
  f: (u) => (1 + cos(u)) / 4,
  F: (u) => (u + sin(u)) / 4,
  before: T`\cos^2x`,
  after: T`\tfrac14(1+\cos u)`,
  inner: '2x',
  diff: '2',
  extra: T`\cos^2x=\tfrac12(1+\cos 2x)`,
  steps: [
    T`\cos^2x=1-\sin^2x`,
    T`\cos^2x=\frac{1+\cos 2x}{2}`,
    T`\int \cos^2x\,dx=\frac{x}{2}+\frac{\sin 2x}{4}+C`,
  ],
  hint: '这里用讲义中的倍角式演示降幂。先除以二，再因换元除以二，得到四分之一。',
};
const cube = {
  title: '余弦的三次幂',
  range: [0, PI],
  turn: PI / 2,
  mode: 'bounds',
  start: 0.5,
  g: sin,
  dg: cos,
  f: (u) => 1 - u * u,
  F: (u) => u - u ** 3 / 3,
  before: T`\cos^3x`,
  after: '(1-u^2)',
  inner: T`\sin x`,
  diff: T`\cos x`,
  extra: T`\cos^3x=(1-\sin^2x)\cos x`,
  steps: [T`\int(1-u^2)\,du=u-\frac13u^3+C`, T`\sin x-\frac13\sin^3x+C`],
  hint: '留出一个余弦因子作微分。继续拖到 π，观察下图怎样折返。上图后半段的负贡献正好抵消前半段。',
};
const shift = {
  title: '用新变量改写分子',
  range: [-0.75, 3],
  g: (x) => x + 1,
  dg: (x) => 1,
  f: (u) => (u - 1) / sqrt(u),
  F: (u) => (2 * u ** 1.5) / 3 - 2 * sqrt(u),
  before: T`\frac{x}{\sqrt{x+1}}`,
  after: T`\frac{u-1}{\sqrt{u}}`,
  inner: T`x+1`,
  diff: '1',
  extra: 'x=u-1',
  steps: [T`\int(u^{1/2}-u^{-1/2})\,du`, T`\frac23(x+1)^{3/2}-2\sqrt{x+1}+C`],
  hint: '横坐标平移一个单位，宽度不变。原变量必须从分子中消失，原式的定义域为 x > −1。',
};
const inverse = {
  title: '配成反正弦',
  range: [-0.48, 0.48],
  g: (x) => 2 * x,
  dg: (x) => 2,
  f: (u) => 0.5 / sqrt(1 - u * u),
  F: (u) => 0.5 * asin(u),
  before: T`\frac1{\sqrt{1-4x^2}}`,
  after: T`\frac{1}{2\sqrt{1-u^2}}`,
  inner: '2x',
  diff: '2',
  steps: [T`\frac12\int\frac{du}{\sqrt{1-u^2}}`, T`\frac12\arcsin(2x)+C`],
  hint: '当原变量接近 ±0.5，新变量就接近 ±1。微分提供二分之一的系数。',
};
const example = {
  title: '反向使用链式法则',
  mode: 'chain',
  example: true,
  range: [-1.5, 1.5],
  turn: 0,
  start: 0.75,
  g: (x) => x * x,
  dg: (x) => 2 * x,
  f: (u) => u,
  F: (u) => (u * u) / 2,
  before: T`2x\cdot x^2`,
  after: 'u',
  inner: 'x^2',
  diff: '2x',
  steps: [
    T`\frac{d}{dx}F(g(x))=F'(g(x))\,g'(x)`,
    T`\int F'(g(x))\,g'(x)\,dx=F(g(x))+C`,
    T`\int 2x\cdot x^2\,dx=\frac12x^4+C`,
  ],
  hint: '示例用平方函数作内层。把动点从右移到左，下图经过同一个点两次。内层斜率变号，所以复合函数的导数也变号。',
};

const definite = { mode: 'bounds', start: 1 };
const time = {
  ...definite,
  title: '换限与回代',
  range: [0, 1],
  variable: 't',
  g: (t) => t ** 3 + 1,
  dg: (t) => 3 * t * t,
  f: (u) => (u * u) / 3,
  F: (u) => u ** 3 / 9,
  before: T`t^2(t^3+1)^2`,
  after: T`\tfrac13u^2`,
  inner: 't^3+1',
  diff: '3t^2',
  bounds: ['0', '1', '1', '2'],
  steps: [
    T`\left[\frac{(t^3+1)^3}{9}\right]_0^1=\frac79`,
    T`\frac13\int_1^2u^2\,du=\left[\frac{u^3}{9}\right]_1^2=\frac79`,
  ],
  hint: '把两端分别代入内函数。上图从 0 到 1，下图从 1 到 2。拖动橙点，比较两块区域的积分值。',
};
const timeSqrt = {
  ...definite,
  title: '三次式换限',
  range: [0, 2],
  variable: 't',
  g: (t) => t ** 3 + 1,
  dg: (t) => 3 * t * t,
  f: (u) => sqrt(u) / 3,
  F: (u) => (2 * u ** 1.5) / 9,
  before: T`t^2\sqrt{t^3+1}`,
  after: T`\tfrac13\sqrt{u}`,
  inner: 't^3+1',
  diff: '3t^2',
  bounds: ['0', '2', '1', '9'],
  steps: [T`\frac13\int_1^9\sqrt u\,du`, T`\left[\frac29u^{3/2}\right]_1^9=\frac{52}{9}`],
  hint: '上图走完一半时，下图只走过新范围的八分之一。微分的系数三分之一保留在积分中。',
};
const sine = {
  ...definite,
  title: '正弦换限',
  range: [0, PI / 2],
  g: sin,
  dg: cos,
  f: sqrt,
  F: (u) => (2 * u ** 1.5) / 3,
  before: T`\cos x\sqrt{\sin x}`,
  after: T`\sqrt{u}`,
  inner: T`\sin x`,
  diff: T`\cos x`,
  bounds: ['0', T`\pi/2`, '0', '1'],
  steps: [
    T`\sin 0=0,\qquad\sin\frac{\pi}{2}=1`,
    T`\int_0^1\sqrt{u}\,du=\left[\frac23u^{3/2}\right]_0^1=\frac23`,
  ],
  hint: '越靠近 π/2，余弦越接近零，下图的点移动得越慢。试着切到微元，比较两个区间的宽度。',
};
const quotient = {
  ...definite,
  title: '分母换限与对数',
  range: [0, E],
  g: (x) => x * x + 4,
  dg: (x) => 2 * x,
  f: (u) => 0.5 / u,
  F: (u) => 0.5 * log(u),
  before: T`\frac{x}{x^2+4}`,
  after: T`\frac{1}{2u}`,
  inner: T`x^2+4`,
  diff: '2x',
  bounds: ['0', 'e', '4', 'e^2+4'],
  steps: [
    T`x\,dx=\frac12du`,
    T`\frac12\big[\ln u\big]_4^{e^2+4}`,
    T`\frac12\ln\left(\frac{e^2+4}4\right)`,
  ],
  hint: '分子只提供分母导数的一半。原来的下限 0 移到 4，新区间不经过对数的奇点。',
};
const lists = {
  10.2: [
    ['1/a', '1左', linear],
    ['1/b', '1右', cubic(1)],
    ['2/a', '2左', radical],
    ['2/b', '2右', square],
    ['3', '法则', example],
    ['4/a', '4左', cosine],
    ['4/b', '4中', phase],
    ['4/c', '4右', cot],
    ['5/a', '5左', fraction],
    ['5/b', '5中', sum],
    ['5/c', '5右', simple],
    ['6', '恒等式', identity],
    ['7', '例题', cube],
    ['8', '小结', { ...example, title: '用求导检验换元', mode: 'micro' }],
  ],
  10.3: [
    ['1', '引例', time],
    ['2', '1', sine],
    ['3', '2', quotient],
    ['4', '特例', shift],
    [
      '5',
      '小结',
      {
        ...time,
        title: '上下限与变量配对',
        example: true,
        steps: [
          T`\int_a^b f(g(x))g'(x)\,dx=\int_{g(a)}^{g(b)}f(u)\,du`,
          T`F(g(b))-F(g(a))`,
          ...time.steps,
        ],
      },
    ],
  ],
  6.9: [
    ['1', '导入', example],
    ['2/a', '1', linear],
    ['2/b', '2', cubic(2)],
    ['2/c', '3', square],
    ['3/a', '4', cosine],
    ['3/b', '5', cot],
    ['4/a', '6', shift],
    ['4/b', '7', inverse],
    ['5/a', '8', timeSqrt],
    ['5/b', '9', sine],
  ],
};
function row(topic, [path, label, item]) {
  const edition = topic === '6.9' ? 'standard' : 'long';
  const [a, b] = item.range;
  const ends = [item.g(a), item.g(b)];
  if (item.turn !== undefined) ends.push(item.g(item.turn));
  return {
    mode: 'micro',
    variable: 'x',
    start: 0.43,
    ...item,
    topic,
    label,
    edition,
    group: path.split('/')[0],
    hash: '#' + edition + '/' + topic + '/' + path,
    mapped: [min(...ends), max(...ends)],
    h: (x) => item.dg(x) * item.f(item.g(x)),
  };
}
export const chapters = Object.fromEntries(
  Object.entries(lists).map(([key, ls]) => [key, ls.map((r) => row(key, r))])
);
export function resolve(hash) {
  const topic = hash.split('/')[1],
    list = Object.hasOwn(chapters, topic) ? chapters[topic] : chapters['10.2'];
  return list.find((q) => q.hash === hash || q.hash === hash + '/a') || list[0];
}

// Invert on the active monotone branch. A turning point has two possible preimages.
export function invert(q, u, near) {
  let [l, r] = q.range;
  if (q.turn !== undefined) {
    if (near > q.turn) l = q.turn;
    else r = q.turn;
  }
  const rising = q.g(r) > q.g(l);
  for (let j = 0; j < 48; j++) {
    const m = (l + r) / 2;
    if (q.g(m) < u === rising) l = m;
    else r = m;
  }
  return (l + r) / 2;
}
