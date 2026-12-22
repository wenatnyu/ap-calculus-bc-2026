const T = String.raw;
const { sin, log, exp, PI, abs } = Math;
const partial = T`S_n=\sum_{j=1}^n a_j`;
const definition = T`\sum_{n=1}^\infty a_n=\lim_{N\to\infty} S_N`;
const nth = T`a_n\not\to 0\implies\sum a_n\text{ diverges}`;
const boundary = T`\sum_{n=1}^\infty n^{-p}\text{ converges}\iff p>1`;
const divTest = T`S_n\to S\implies a_n=S_n-S_{n-1}\to0`;
const geometric = T`\sum_{n=k}^\infty ar^n=\frac{ar^k}{1-r}\quad(|r|<1)`;
const prop = T`\int_k^N f(x)\,dx \le \sum_{n=k}^{N-1}f(n)`;
const lower = T`\sum_{n=k+1}^N f(n)\le\int_k^N f(x)\,dx`;
const frac = [-2, 4, -26 / 6, 80 / 24, -242 / 120];
const mono = [
  {
    formula: T`a_n=1-2^{-n}`,
    fn: (n) => 1 - 2 ** -n,
    limits: [0, 1],
    bound: T`0<a_n<1,\quad a_{n+1}>a_n`,
  },
  {
    formula: T`a_n=\frac{1}{n}`,
    fn: (n) => 1 / n,
    limits: [0, 1],
    bound: T`0<a_n\le1,\quad a_{n+1}<a_n`,
  },
  { formula: T`a_n=(-1)^n`, fn: (n) => (-1) ** n, limits: [-1, 1], bound: T`-1\le a_n\le1` },
  { formula: 'a_n=n', fn: (n) => n, bound: T`a_{n+1}>a_n,\quad a_n\to+\infty` },
];
const half = { formula: T`a_n=2^{-n}`, fn: (n) => 2 ** -n, limit: 1, termLimit: 0 };
const harmonic = { formula: T`a_n=\frac1n`, fn: (n) => 1 / n, termLimit: 0, primitive: log };
const osc = { formula: T`a_n=(-1)^n`, fn: (n) => (-1) ** n };
const natural = { formula: T`a_n=n`, fn: (n) => n };
const power = {
  formula: T`a_n=\frac1{n^2}`,
  fn: (n) => 1 / n ** 2,
  termLimit: 0,
  primitive: (x) => -1 / x,
};
const byType = [
  ['等比', half],
  ['调和', harmonic],
  ['平方倒数', power],
  ['交替', osc],
];
const seq = [
  {
    route: '1/a',
    label: '回顾',
    title: '从下标算出前五项',
    formula: T`a_n=1+(-2)^n`,
    fn: (n) => 1 + (-2) ** n,
    mode: 'term',
    max: 10,
    n: 5,
    marks: [1, 3, 5, 10],
    rule: [T`a_{n+1}=1-2(a_n-1)`],
    hint: '先看前五项，再把下标向右移动。负底数的幂随奇偶交替变号。',
    answer: [T`a_1=-1,\ a_2=5,\ a_3=-7`, T`a_4=17,\ a_5=-31`],
  },
  {
    route: '1/b',
    label: '下标',
    title: '数列的项与下标',
    formula: T`-2,\ 4,\ -\tfrac{26}{6},\ \tfrac{80}{24},\ -\tfrac{242}{120}`,
    fn: (n) => frac[n - 1],
    max: 5,
    n: 3,
    mode: 'term',
    marks: [1, 2, 3, 4, 5],
    rule: [T`n\mapsto a_n`],
    hint: '分别选择 1 到 5。横坐标记录下标，点的高度给出对应的项值。讲义只列出这五项。',
    answer: [
      T`a_1=-2,\quad a_2=4,\quad a_3=-\tfrac{26}{6}`,
      T`a_4=\tfrac{80}{24},\quad a_5=-\tfrac{242}{120}`,
    ],
  },
  {
    label: '有界',
    title: '单调与有界能否分开？',
    example: true,
    choices: ['递增', '递减', '振荡', '无界'].map((s, i) => [s, mono[i]]),
    mode: 'term',
    max: 24,
    rule: [],
    hint: '切换示例。观察递增的数列是否总有上界，再观察有上下界的数列是否总是单调。',
    answer: [
      T`(\forall n,\ a_{n+1}\ge a_n)\lor(\forall n,\ a_{n+1}\le a_n)`,
      '单调要求对所有相邻项保持同一方向。有界要求每项都落在一对固定的上下界之间。',
      T`(-1)^n\in[-1,1],\quad n\to+\infty`,
      '交替的例子有界却不单调。自然数列单调却无上界。',
    ],
  },
  {
    label: '部分和',
    title: '从单项到部分和',
    example: true,
    choices: byType.slice(0, 3),
    rule: [partial, T`S_n=S_{n-1}+a_n`],
    hint: '每增加一项，下方部分和增加的量就等于上图这一项的高度。拖动橙点对照两个读数。',
    answer: [
      T`S_1=a_1,\quad S_2=a_1+a_2`,
      T`S_n=a_1+\cdots+a_n`,
      definition,
      '最后一个等式以部分和存在有限极限为前提。',
    ],
  },
  {
    label: '1',
    title: '第四项与第四个部分和',
    formula: T`a_n=2n,\quad 1\le n\le5`,
    fn: (n) => 2 * n,
    n: 4,
    max: 5,
    marks: [1, 2, 3, 4, 5],
    rule: [partial, T`a_n=S_n-S_{n-1}`],
    hint: '在第 3 项和第 4 项之间切换。观察第 4 项给部分和增加了多少。',
    answer: [T`a_4=8`, T`S_4=2+4+6+8=20`],
  },
  {
    label: '定义',
    title: '部分和有没有极限？',
    example: true,
    choices: [
      ['趋近', half],
      ['振荡', osc],
      ['增长', natural],
    ],
    mode: 'sum',
    rule: [definition],
    hint: '切换不同项的表达式。部分和可能趋近固定值，也可能来回跳动，或者无限增大。',
    answer: [
      '部分和数列趋于有限极限时，无穷级数收敛。否则发散。',
      T`\sum_{n=1}^\infty 2^{-n}=1`,
      '交替的正负一使部分和在 −1 与 0 之间振荡。自然数之和无界。',
    ],
  },
  {
    ...half,
    label: '2',
    title: '每次补上剩余的一半',
    mode: 'sum',
    n: 5,
    max: 24,
    rule: [T`S_n=\sum_{j=1}^n2^{-j}`, T`1-S_n=2^{-n}`],
    hint: '每加一项，部分和到 1 的距离就减半。按加号逐项观察。',
    answer: [T`S_n-\tfrac12 S_n=\tfrac12-2^{-n-1}`, T`S_n=1-2^{-n}\to1`],
  },
  {
    label: '3',
    title: '从 200 项到 1000 项',
    formula: T`a_n=\frac{10}{n(n+2)}`,
    fn: (n) => 10 / (n * (n + 2)),
    limit: 7.5,
    n: 200,
    max: 1000,
    marks: [5, 50, 200, 1000],
    mode: 'sum',
    rule: [T`a_n=5\left(\frac1n-\frac1{n+2}\right)`],
    hint: '选 200 和 1000，比一比留下的差值。展开前几项，前后相隔两项的分数可以抵消。',
    answer: [
      T`S_n=5\left(\tfrac32-\tfrac1{n+1}-\tfrac1{n+2}\right)`,
      T`S_{200}\approx7.4504,\quad S_{1000}\approx7.4900`,
      T`\lim_{n\to\infty} S_n=7.5`,
    ],
  },
  {
    ...natural,
    label: '4',
    title: '自然数之和',
    rule: [T`S_n=\frac{n(n+1)}2`],
    hint: '将下标加倍，比较项值和部分和各增长了多少。部分和按二次函数增长。',
    answer: [T`S_n=\frac{n(n+1)}2\to+\infty`, '部分和无界，级数发散。'],
  },
];
const ratio = ['公比 r', -1.5, 1.5, 0.05, 0.5, [-1, -0.5, 0.5, 1]];
const anchor = {
  anchor: true,
  mode: 'term',
  k: 0,
  n: 4,
  max: 10,
  marks: [1, 2, 4, 6],
  rule: [T`a_n=a_jr^{n-j}\quad(n\ge j)`],
};
const geometricQs = [
  {
    ...anchor,
    label: '通项',
    title: '公比和已知项',
    example: true,
    param: ratio,
    geo: 3,
    rule: [T`a_{n+1}=ra_n`],
    hint: '改变公比，观察相邻项如何变化。再切换已知项的下标，用不同的起点描述后续项。',
    answer: [
      T`a_n=a_0r^n=a_1r^{n-1}=a_2r^{n-2}`,
      '等式中的幂从各自已知项之后算起。首个系数对应零次幂，取值为 1。',
    ],
  },
  {
    ...anchor,
    label: '数列 1',
    title: '同一数列的三种起点',
    geo: 1.5,
    r: 2,
    hint: '把第 1 项的 3 向前推一次得到第 0 项。切换下标，比较系数和幂次。',
    answer: [T`a_n=\tfrac32\cdot2^n=3\cdot2^{n-1}`, T`=6\cdot 2^{n-2}`],
  },
  {
    ...anchor,
    label: '数列 2',
    title: '递减数列的三种起点',
    geo: 125,
    r: 0.2,
    hint: '第 0 项是第 1 项的五倍。每向右移一格，数值都乘以五分之一。',
    answer: [T`a_n=125(\tfrac15)^n=25(\tfrac15)^{n-1}`, T`=5(\tfrac15)^{n-2}`],
  },
  {
    label: '判敛',
    title: '公比与收敛条件',
    geo: 1,
    param: ratio,
    k: 0,
    max: 40,
    example: true,
    rule: [geometric],
    hint: '将公比拖到 −1、1 及其两侧。比较交替收敛、交替振荡和单调增长。',
    answer: [
      T`S_N=\frac{a(1-r^{N+1})}{1-r}\quad(r\ne1)`,
      T`|r|<1\implies\lim_{N\to\infty}S_N=\frac{a}{1-r}`,
      geometric,
      '首项非零且公比绝对值至少为 1 时，通项不趋零，级数发散。',
    ],
  },
  {
    route: '5/a',
    label: '级数 1',
    title: '从第 0 项开始相加',
    formula: T`a_n=\frac{3}{4^n}`,
    geo: 3,
    r: 0.25,
    k: 0,
    n: 4,
    max: 16,
    rule: [geometric],
    hint: '下标从 0 开始。选择第 0 项读出首项，再看每项是上一项的几分之一。',
    answer: [T`a_0=3,\quad r=\tfrac14`, T`S=\frac3{1-1/4}=4`],
  },
  {
    route: '5/b',
    label: '级数 2',
    title: '从第 2 项开始相加',
    formula: T`a_n=\frac{3^{n+1}}{4^n}`,
    geo: 27 / 16,
    r: 0.75,
    k: 2,
    n: 10,
    max: 48,
    rule: [geometric],
    hint: '把下标调到 2。这里求和从第 2 项开始，前两项不计入。',
    answer: [T`a_2=\tfrac{27}{16},\quad r=\tfrac34`, T`S=\frac{27/16}{1-3/4}=\tfrac{27}4`],
  },
  {
    label: '3',
    title: '寻找使和为 23 的公比',
    geo: 17,
    k: 0,
    param: ['公比 r', -0.9, 0.9, 0.001, 0.5, [0, 0.25, 0.3, 0.5]],
    goal: 23,
    rule: [T`\frac{17}{1-r}=23`],
    hint: '将公比调到目标线附近，再用等比求和公式精确求解。滑块仅给出近似值。',
    answer: [T`17=23(1-r)`, T`r=1-\tfrac{17}{23}=\tfrac6{23},\quad |r|<1`],
  },
  {
    label: '4',
    title: '三角函数给出的公比',
    k: 3,
    trig: true,
    param: ['自变量 x', 0, 10, 0.01, 7, [0, (3 * PI) / 2, 7, 3 * PI]],
    n: 12,
    max: 64,
    formula: T`a_n=\left(\sin^2\tfrac{x}{3}\right)^n`,
    rule: [T`r=\sin^2(x/3),\quad a_3=r^3`],
    hint: '用弧度计算。比较 x = 7 和 3π/2。后者的公比等于 1，每一项都等于 1。',
    answer: [T`r=\sin^2(7/3)\approx0.522853`, T`f(7)=\frac{r^3}{1-r}\approx0.300`],
  },
];
const test = [
  {
    label: '必要',
    title: '通项趋零就够了吗？',
    example: true,
    choices: byType.slice(0, 2),
    rule: [divTest],
    hint: '切换等比与调和。两组通项都趋近于零，但部分和的行为不同。',
    answer: [
      divTest,
      T`\sum 2^{-n}<\infty,\qquad\sum 1/n=\infty`,
      '通项趋零是级数收敛的必要条件，单凭这个条件无法判定收敛。',
    ],
  },
  {
    label: '判别',
    title: '第 n 项发散判别法',
    example: true,
    choices: [
      ['振荡', osc],
      ['增长', natural],
      ['趋零', harmonic],
    ],
    rule: [nth],
    hint: '通项极限不存在时也可能直接判断。换到趋零的例子，注意判别法的局限。',
    answer: [nth, '若通项趋零，本判别法没有结论。'],
  },
  {
    route: '3/a',
    label: '1',
    title: '看最高次项的比值',
    formula: T`a_n=\frac{3n^3+1}{5n^3-2n^2+1}`,
    fn: (n) => (3 * n ** 3 + 1) / (5 * n ** 3 - 2 * n ** 2 + 1),
    termLimit: 0.6,
    rule: [nth],
    hint: '将分子和分母同除以 n³。对照虚线，观察每次增加的量是否接近零。',
    answer: [
      T`\lim_{n\to\infty}\frac{3+n^{-3}}{5-2/n+n^{-3}}=\tfrac35`,
      '通项极限非零，级数发散。',
    ],
  },
  {
    route: '3/b',
    label: '2',
    title: '按公比衰减的项',
    formula: T`a_n=3(\tfrac12)^n`,
    geo: 3,
    r: 0.5,
    k: 0,
    rule: [nth],
    hint: '通项越来越小。仅用本节的判别法，能断定它收敛吗？',
    answer: [
      T`\lim_{n\to\infty}3(\tfrac12)^n=0`,
      '第 n 项判别法无结论。另用等比判别，公比为二分之一，级数收敛。',
    ],
  },
  {
    route: '4/a',
    label: '3',
    title: '缓慢增长的部分和',
    ...harmonic,
    rule: [nth],
    hint: '比较第 10 项和第 100 项。通项在缩小，部分和仍然在增加。',
    answer: [T`\lim_{n\to\infty}\frac1n=0`, '第 n 项判别法无结论。由积分判别可知调和级数发散。'],
  },
  {
    route: '4/b',
    label: '4',
    title: '两个指数式的比值',
    formula: T`a_n=\frac{2^{n+2}}{2^{n+3}+1}`,
    fn: (n) => 4 / (8 + 2 ** -n),
    termLimit: 0.5,
    rule: [nth],
    hint: '分子、分母同除以 2ⁿ。分母随 n 增大越来越接近 8。',
    answer: [T`a_n=\frac4{8+2^{-n}}\to\tfrac12`, '极限非零，所以发散。'],
  },
  {
    label: '5',
    title: '指数增长与线性增长',
    formula: T`a_n=\frac{e^{4n}}{3n}`,
    fn: (n) => exp(4 * n) / (3 * n),
    max: 12,
    n: 4,
    rule: [nth],
    hint: '指数增长极快，纵轴随下标缩放。比较相邻两项的数值。',
    answer: [
      T`\lim_{x\to\infty}\frac{e^{4x}}{3x}=\lim_{x\to\infty}\frac{4e^{4x}}3=+\infty`,
      '通项趋向正无穷，级数发散。',
    ],
  },
];
const powerLaw = {
  param: ['指数 p', 0.1, 3, 0.05, 1.5, [0.5, 1, 1.5, 2]],
  formula: T`a_n=\frac1{n^p}`,
  p: (x) => x,
  example: true,
};
const integral = [
  {
    ...powerLaw,
    label: '条件',
    title: '把离散的项放到曲线上',
    rule: [T`a_n=f(n),\quad f(x)>0`, T`x<y\implies f(x)\ge f(y)`],
    hint: '这里用连续、正且递减的幂函数作示例。每个整数处的高度等于对应的项值。改变 p，观察矩形和曲线。',
    answer: [
      '要求从某个下标起，函数连续、为正、单调递减，并在每个整数处与项值一致。',
      T`\sum_{n=k}^\infty a_n<\infty\iff\int_k^\infty f(x)\,dx<\infty`,
      '积分与级数同敛散，数值可以不同。',
    ],
  },
  {
    ...powerLaw,
    label: '矩形',
    title: '左右矩形夹住积分',
    rule: [lower, prop],
    hint: '每个矩形宽为 1。选左右端点，比较两种矩形的总面积。下标 N 增大时，矩形个数也随之增加。',
    answer: [lower, prop, '若积分发散，左端点和也发散。若积分收敛，右端点和单调且有上界，故收敛。'],
  },
  {
    route: '3/a',
    label: '1',
    title: '对数分母的反常积分',
    formula: T`a_n=\frac1{n\ln n}`,
    fn: (x) => 1 / (x * log(x)),
    primitive: (x) => log(log(x)),
    k: 2,
    rule: [T`u=\ln x,\qquad du=dx/x`],
    hint: '从 2 开始。积分上限逐渐增大，试着用对数的对数写出这块面积。',
    answer: [
      T`x\ln x>0,\quad (x\ln x)'=1+\ln x>0`,
      T`\int_2^b\frac{dx}{x\ln x}=[\ln(\ln x)]_2^b\to+\infty`,
      '函数正、连续且递减，积分发散，级数也发散。',
    ],
  },
  {
    ...power,
    route: '3/b',
    label: '2',
    title: '平方倒数与曲线下面积',
    rule: [T`\int_1^N\frac{dx}{x^2}=1-\frac1N`],
    hint: '将 N 调大，对照积分值与部分和。二者同时收敛，也可能有不同的极限。',
    answer: [
      T`x^{-2}>0,\quad -2x^{-3}<0\quad(x\ge1)`,
      T`\int_1^\infty x^{-2}dx=1`,
      '平方倒数级数收敛。这里的 1 是反常积分的值。',
    ],
  },
].map((q) => ({ ...q, mode: 'bars', max: 48, n: 5 }));
const pSeries = [
  {
    ...powerLaw,
    label: '临界',
    title: '临界指数在哪里？',
    rule: [boundary],
    hint: '比较临界值 1 两侧的 p。再看积分视图，分辨有界增长和无界增长。',
    answer: [
      T`p>1:\quad\int_1^\infty x^{-p}dx=\frac1{p-1}`,
      T`p=1:\quad\int_1^b\frac{dx}{x}=\ln b\to\infty`,
      T`0<p<1:\quad\frac{b^{1-p}-1}{1-p}\to\infty`,
      '若允许 p 不大于 0，通项不趋零，也发散。',
    ],
  },
  {
    ...harmonic,
    label: '调和',
    title: '越来越慢，仍无上界',
    mode: 'sum',
    max: 4096,
    n: 32,
    marks: [8, 64, 512, 4096],
    rule: [T`\ln(n+1)\le S_n\le1+\ln n`],
    hint: '下标取偶数时，绿色区间标记后半段。连续翻倍，观察每新增一组项的和。对数下界说明部分和没有上界。',
    answer: [
      T`\sum_{j=m+1}^{2m}\frac1j\ge m\cdot\frac1{2m}=\frac12`,
      '每翻倍一次，部分和至少增加二分之一，所以调和级数发散。',
    ],
  },
  {
    route: '3/a',
    label: '1',
    title: '分母为立方',
    formula: T`a_n=\frac1{n^3}`,
    p: () => 3,
    rule: [boundary],
    hint: '读出分母的指数。再切到积分视图，比较矩形的上界和下界。',
    answer: [T`p=3>1`, '由 p 级数判别可知收敛。'],
  },
  {
    route: '3/b',
    label: '2',
    title: '分母为平方根',
    formula: T`a_n=\frac1{\sqrt n}`,
    p: () => 0.5,
    rule: [boundary],
    hint: '把根式改写成幂。比较下标翻倍前后的部分和。',
    answer: [T`\sqrt n=n^{1/2},\quad p=\tfrac12<1`, '由 p 级数判别可知发散。'],
  },
  {
    route: '4/a',
    label: '3',
    title: '指数中含有差',
    formula: T`a_n=\frac1{n^{2k-5}}`,
    p: (x) => 2 * x - 5,
    param: ['参数 k', 2, 4, 0.05, 3, [2.5, 3, 3.25, 3.5]],
    rule: [T`p=2k-5`, boundary],
    hint: '拖动 k，使指数依次小于、等于和大于 1。',
    answer: [T`2k-5>1\iff k>3`, '等号处是发散的调和级数。'],
  },
  {
    route: '4/b',
    label: '4',
    title: '把分母的幂合并',
    formula: T`a_n=\frac1{n(n^{2k})}`,
    p: (x) => 1 + 2 * x,
    param: ['参数 k', -1, 1, 0.05, 0, [-0.5, 0, 0.25, 0.5]],
    rule: [T`p=1+2k`, boundary],
    hint: '先把两个幂相乘，再观察 k 变号时部分和的变化。',
    answer: [T`1+2k>1\iff k>0`, '只有 k 为正数时收敛。'],
  },
  {
    route: '4/c',
    label: '5',
    title: '分母加 5 有影响吗？',
    formula: T`a_n=\frac{n}{n^{4k}+5}`,
    offset: true,
    param: ['参数 k', -0.5, 1, 0.05, 0.5, [0, 0.25, 0.5, 0.75]],
    rule: [T`k>0:\quad \frac{a_n}{1/n^{4k-1}}=\frac{n^{4k}}{n^{4k}+5}`],
    hint: 'k 为正时，比较两项的比值。常数 5 的影响逐渐变小。k 不为正时，观察通项本身。',
    answer: [
      T`k>0:\quad a_n\sim n^{-(4k-1)}`,
      T`4k-1>1\iff k>\tfrac12`,
      '用下一节的极限比较可得上述条件。',
      T`k\le 0\implies a_n\ge n/6`,
      '所以收敛当且仅当 k 大于二分之一。',
    ],
  },
  {
    label: '小结',
    title: '选哪种判别法？',
    example: true,
    choices: byType,
    rule: [nth, boundary],
    hint: '先看通项是否趋零，然后识别等比或幂的结构。选择调和和平方倒数，比较两种部分和。',
    answer: [
      geometric,
      boundary,
      '调和级数是指数为 1 的情形，发散。若通项不趋零，可直接用第 n 项判别法。积分判别还要检查正性、连续性和单调性。',
    ],
  },
];
export const chapters = {};
for (const [i, list] of [seq, geometricQs, test, integral, pSeries].entries()) {
  const topic = '10.' + (i + 1);
  let group = 0;
  chapters[topic] = list.map((q) => {
    group = q.route ? Number(q.route.split('/')[0]) : group + 1;
    return {
      topic,
      group,
      hash: '#standard/' + topic + '/' + (q.route || group),
      mode: 'both',
      k: 1,
      n: 8,
      max: 128,
      ...q,
    };
  });
}
export const resolve = (hash) =>
  Object.values(chapters)
    .flat()
    .find((q) => q.hash === hash || q.hash === hash + '/a') || chapters['10.1'][0];
export function model(q, v, choice = 0) {
  const m = { ...q, ...q.choices?.[choice]?.[1] };
  if (q.geo != null || q.trig) {
    m.r = q.trig ? (v === 3 * PI ? 0 : sin(v / 3) ** 2) : (q.r ?? v);
    m.first = q.trig ? m.r ** 3 : q.geo;
    m.fn = (n) => m.first * m.r ** (n - q.k);
    if (abs(m.r) < 1) {
      m.limit = m.first / (1 - m.r);
      m.termLimit = 0;
    }
  }
  if (q.p) {
    m.power = q.p(v);
    m.fn = (x) => x ** -m.power;
    if (m.power > 0)
      m.primitive = (x) =>
        m.power === 1 ? log(x) : Math.expm1((1 - m.power) * log(x)) / (1 - m.power);
  }
  if (q.offset) {
    m.fn = (n) => n / (n ** (4 * v) + 5);
    if (v > 0) {
      m.compare = (n) => n ** (1 - 4 * v);
      m.asymptote = 4 * v - 1;
    }
  }
  return m;
}
export function values(m, n) {
  let sum = 0;
  const data = [];
  for (let j = m.k; j <= n; j++) {
    const a = m.fn(j);
    sum += a;
    data.push({ j, a, sum });
  }
  const left = sum - data.at(-1).a,
    right = sum - data[0].a;
  return { data, left, right, integral: m.primitive ? m.primitive(n) - m.primitive(m.k) : null };
}
