const { exp, log, abs, max, LN2 } = Math;
const T = String.raw;

// k is always the signed coefficient in y′ = k y, or the low-density
// relative rate in y′ = k y (1 − y/L). The factored coefficient is k/L.
const exponential = [
  {
    id: '1',
    label: '引例',
    title: '增长因子与初值',
    expression: T`5(1.5)^t`,
    derivative: T`(\ln 1.5)y`,
    sample: true,
    C: 5,
    k: log(1.5),
    end: 5,
    start: 1,
    hint: '每过一个单位时间，数量就乘以同一个因子。拖动 k 穿过零，观察变化因子怎样穿过 1。',
    solution: [T`y(t)=ab^t=ae^{(\ln b)t}`, T`a=y(0),\quad k=\ln b`, T`y'=(\ln b)y,\quad b=e^k`],
  },
  {
    id: '2/a',
    label: '1',
    title: '动物体重',
    sample: true,
    C: 3,
    k: 0.2,
    end: 8,
    start: 3,
    name: 'W',
    hint: '体重增加得有多快，取决于当前体重。切换到「按数量」，观察经过原点的直线。',
    solution: [T`\frac{dW}{dt}=kW,\qquad k>0`],
  },
  {
    id: '2/b',
    label: '2',
    title: '细菌数量',
    sample: true,
    C: 500,
    k: -0.5,
    end: 8,
    start: 2,
    name: 'B',
    hint: '图中 k 带符号。把衰减系数单独记为正数时，方程前要补上负号。数量越少，下降越慢。',
    solution: [T`\frac{dB}{dt}=-kB,\qquad k>0`, T`B(t)=B(0)e^{-kt}`],
  },
  {
    id: '3',
    label: '推导',
    title: '从通解到初值',
    sample: true,
    C: 4,
    k: 0.3,
    end: 6,
    start: 2,
    hint: '滑动初值 C 穿过零。正解和负解之间还有一条平衡解，分离变量除以 y 时要单独检查它。',
    solution: [
      T`\frac{dy}{y}=k\,dt\quad(y\ne0)`,
      T`\ln|y|=kt+C_1`,
      T`y=Ce^{kt},\qquad C=y(0)`,
      T`C=0\Longrightarrow y\equiv0`,
    ],
  },
  {
    id: '4/a',
    label: '3',
    title: '指数增长',
    C: 5,
    k: 6,
    end: 0.5,
    start: 0.25,
    hint: '观察起点处的橙色切线。初值为 5 时，初始斜率等于 6 乘以 5。',
    solution: [T`y'=6y,\quad y(0)=5`, T`y(t)=5e^{6t}`],
  },
  {
    id: '4/b',
    label: '4',
    title: '指数衰减',
    C: 4,
    k: -3,
    end: 1.5,
    start: 0.5,
    variable: 'x',
    hint: '正的初值与负的比例常数使曲线下降。沿着横轴移动，观察切线怎样逐渐变平。',
    solution: [T`y'=-3y,\quad y(0)=4`, T`y(x)=4e^{-3x}`],
  },
  {
    id: '5',
    label: '5',
    title: '两次称重与预测',
    expression: T`3\left(\tfrac43\right)^{t/3}`,
    derivative: T`\left(\frac{\ln(4/3)}3\right)W`,
    C: 3,
    k: log(4 / 3) / 3,
    end: 8,
    start: 3,
    name: 'W',
    units: ['月', 'lb', 'lb/月'],
    hint: '空心点是两次实测体重。用三个月的数据确定曲线，再移到第 5 个月读出预测值。',
    solution: [
      T`W(0)=3,\qquad W(3)=4`,
      T`k=\tfrac13\ln\tfrac43`,
      T`W(t)=3\left(\tfrac43\right)^{t/3}`,
      T`W(5)\approx4.846\ \mathrm{lb}`,
    ],
  },
  {
    id: '6',
    label: '比较',
    title: '增长与衰减',
    C: 5,
    k: 2,
    end: 1.5,
    start: 1,
    hint: '用下方两个按钮切换讲义中的例子。比较相隔一个时间单位的两点，观察数量比。',
    solution: [T`5e^{2t}=5(e^2)^t,\quad e^2>1`, T`7e^{-3t}=7(e^{-3})^t`, T`0<e^{-3}<1`],
  },
  {
    id: '7',
    label: '6',
    title: '倍增时间与半衰期',
    expression: T`100\cdot 2^{t/7}`,
    derivative: T`\dfrac{\ln2}7P`,
    C: 100,
    k: LN2 / 7,
    end: 16,
    start: 7,
    name: 'P',
    sample: true,
    units: ['年', '人', '人/年'],
    hint: '用 100 人作示例。改变起始人口，观察翻倍所用的时间。再把 k 变成相反数，比较半衰期。',
    solution: [
      T`2C=Ce^{7k}\qquad(C>0)`,
      T`k=\frac{\ln2}7\approx0.09902\ \mathrm{yr}^{-1}`,
      T`T_{1/2}=\frac{\ln2}{|k|}\quad(k<0)`,
    ],
  },
];

const logistic = [
  {
    id: '1',
    label: '读图',
    title: 'S 形增长曲线',
    L: 100,
    k: 0.8,
    C: 5,
    end: 10,
    start: 2,
    hint: '点「拐点」比较上下两图。上图的切线最陡时，下图的变化率达到峰值，此后数量仍在增长。',
    solution: [
      T`0<y(0)<L\Rightarrow\lim_{t\to\infty}y(t)=L`,
      T`y''=ky'\left(1-\frac{2y}{L}\right)`,
      T`y_{\mathrm{inflection}}=\frac L2`,
    ],
  },
  {
    id: '2',
    label: '方程',
    title: '两种形式与平衡解',
    L: 80,
    k: 0.4,
    C: 8,
    end: 18,
    start: 3,
    quantity: true,
    hint: '下图把变化率写成数量的函数。两个零点都对应平衡解。把初值调到容量之上，再观察变化率的符号。',
    solution: [
      T`y'=ky\left(1-\frac yL\right)`,
      T`y'=\frac{k}{L}y(L-y)`,
      T`y\equiv0\quad\text{or}\quad y\equiv L`,
    ],
  },
  {
    id: '3/a',
    label: '1',
    title: '极限与拐点高度',
    L: 3,
    k: 6,
    C: 0.15,
    end: 1.4,
    start: 0.25,
    hint: '固定方程，只改变初值。若初值在零与容量的一半之间，曲线到达拐点的时间会变，高度不变。',
    solution: [T`y'=6y\left(1-\frac y3\right)`, T`L=3,\qquad y_{\mathrm{inflection}}=\tfrac32`],
  },
  {
    id: '3/b',
    label: '2',
    title: '从因式读出容量',
    derivative: T`2y(16-y)`,
    L: 16,
    k: 32,
    C: 1,
    end: 0.25,
    start: 0.05,
    hint: '原式中 2 是因式分解后的系数。改写为标准式时，要从括号里提取 16，所以 k 为 32。',
    solution: [
      T`y'=2y(16-y)=32y\left(1-\frac y{16}\right)`,
      T`L=16,\qquad y_{\mathrm{inflection}}=8`,
    ],
  },
  {
    id: '4/a',
    label: '3',
    title: '增长最快的种群规模',
    L: 100,
    k: 20,
    C: 5,
    end: 0.4,
    start: 0.1,
    quantity: true,
    hint: '在紫色抛物线上找到顶点。横坐标是增长最快时的种群规模，纵坐标才是对应的变化率。',
    solution: [
      T`y'=20y\left(1-\frac y{100}\right)`,
      T`L=100,\qquad y=\frac L2=50`,
      T`y'_{\max}=\frac{kL}{4}=500`,
    ],
  },
  {
    id: '4/b',
    label: '4',
    title: '变化率的最大值',
    derivative: T`4y(7-y)`,
    L: 7,
    k: 28,
    C: 0.35,
    end: 0.3,
    start: 0.05,
    quantity: true,
    hint: '变化率在两个零点正中间达到最大。沿下图拖动到顶点，比较上图的切线。',
    solution: [
      T`y'=4y(7-y)=28y\left(1-\frac y7\right)`,
      T`L=7,\qquad y=\frac72`,
      T`y'_{\max}=\frac{kL}{4}=49`,
    ],
  },
  {
    id: '5',
    label: '通解',
    title: '初值决定曲线位置',
    L: 60,
    k: 0.6,
    C: 6,
    end: 12,
    start: 0,
    hint: '固定容量与 k，改变初值。正初值决定常数 b。初值恰好是容量时，b 为零，曲线变成水平线。',
    solution: [
      T`\left(\frac1y+\frac1{L-y}\right)dy=k\,dt`,
      T`\ln\frac y{L-y}=kt+C\quad(0<y<L)`,
      T`y=\frac{L}{1+be^{-kt}},\quad b=\frac{L-y_0}{y_0}`,
      T`y_0=0\Longrightarrow y\equiv0`,
    ],
  },
  {
    id: '6',
    label: '5',
    title: '公园人数与入园速率',
    expression: T`\dfrac{2500}{1+\tfrac{13}{12}e^{-25t/156}}`,
    derivative: T`\dfrac{P(2500-P)}{15600}`,
    L: 2500,
    k: 25 / 156,
    C: 1200,
    end: 25,
    start: 0,
    name: 'P',
    units: ['小时', '人', '人/时'],
    hint: '把观测时刻设为零。此时园内有 1,200 人，每小时增加 100 人。比较这一刻与入园最快的时刻。',
    solution: [
      T`100=1200k\left(1-\frac{1200}{2500}\right)`,
      T`k=\frac{100}{624}=\frac{25}{156}\ \mathrm{h}^{-1}`,
      T`P'=\frac{P(2500-P)}{15600}`,
    ],
  },
  {
    id: '7',
    label: '6',
    title: '从展开式确定容量',
    derivative: T`\tfrac45y-\tfrac1{150}y^2`,
    L: 120,
    k: 0.8,
    C: 6,
    end: 10,
    start: 2,
    quantity: true,
    hint: '在下图找出使变化率为零的正数。将它设为初值，就能验证对应的平衡解。',
    solution: [T`y'=\frac45y-\frac1{150}y^2`, T`y'=\frac1{150}y(120-y)`, T`L=120`],
  },
];

function chapter(topic, rows) {
  return rows.map((row) => ({
    topic,
    group: row.id.split('/')[0],
    hash: '#standard/' + topic + '/' + row.id,
    variable: 't',
    name: 'y',
    units: ['', '', ''],
    sample: topic === '7.9' && row.id !== '6',
    ...row,
  }));
}
export const chapters = { 7.8: chapter('7.8', exponential), 7.9: chapter('7.9', logistic) };
const all = Object.values(chapters).flat();
export function resolve(hash) {
  return (
    all.find((row) => row.hash === hash || row.hash === hash + '/a') ||
    (hash.startsWith('#standard/7.9') ? chapters['7.9'][0] : all[0])
  );
}
export function model(q, C = q.C, k = q.k, L = q.L) {
  const b = L && C ? (L - C) / C : null;
  const y = (t) => (t === 0 ? C : !C ? 0 : L ? L / (1 + b * exp(-k * t)) : C * exp(k * t));
  const rate = (n) => k * n * (L ? 1 - n / L : 1);
  const dy = (t) => rate(y(t));
  // Only a future inflection can be marked on a trajectory for t ≥ 0.
  const peak = L && C > 0 && C <= L / 2 ? log(b) / k : null;
  const doubling = !L && C !== 0 && k !== 0 ? LN2 / abs(k) : null;
  const end = L ? max(q.end, (peak ?? 0) + 3 / k) : q.end;
  const solve = (n) => {
    if (!C || !k || C === L || n === C) return 0;
    const ratio = L ? (L - n) / n / b : n / C;
    return ratio > 0 ? log(ratio) / (L ? -k : k) : end;
  };
  return { C, k, L, b, y, rate, dy, peak, doubling, end, solve };
}
