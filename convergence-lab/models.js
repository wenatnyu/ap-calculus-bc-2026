const T = String.raw;
const { abs, sqrt, cbrt, LN2, PI } = Math;
const sign = (n) => (n % 2 ? -1 : 1);
const inv = (n) => 1 / n,
  square = (n) => 1 / n ** 2,
  root = (n) => 1 / sqrt(n),
  alt = (n) => sign(n) / n;
const fact = [1];
for (let i = 1; i <= 170; i++) fact[i] = fact[i - 1] * i;
const example = (label, title, formula, term, rule, hint, answer, options = {}) => ({
  label,
  title,
  formula,
  term,
  rule,
  hint,
  answer,
  ...options,
});
const b = (comparison, other) => ({ comparison, other });
const upper = T`0<a_n\le b_n,\quad \sum b_n<\infty`;
const limit = T`0<\lim_{n\to\infty}\frac{a_n}{b_n}<\infty`;
const compare = (label, title, formula, term, comparison, other, L, hint, answer, options = {}) =>
  example(label, title, formula, term, limit, hint, answer, {
    ...b(comparison, other),
    limit: L,
    mode: 'test',
    ...options,
  });
const comparison = [
  example(
    '直接',
    '比较方向',
    T`\tfrac{1}{n^2+n}`,
    (n) => 1 / (n * n + n),
    T`0<a_n\le b_n`,
    '换一组合适的不等式。用较大级数的收敛性控制上界，或用较小级数的发散性控制下界。试着切换到部分和。',
    [
      T`\sum b_n<\infty\implies\sum a_n<\infty`,
      T`\sum a_n=\infty\implies\sum b_n=\infty`,
      '正项使部分和单调递增。较大级数收敛时，较小级数的部分和有上界。只需从某项起满足不等式。',
    ],
    {
      example: true,
      mode: 'term',
      choices: [
        { name: '收敛上界', ...b(T`1/n^2`, square) },
        { name: '发散下界', formula: T`1/n`, term: inv, ...b(T`1/\sqrt n`, root) },
      ],
    },
  ),
  example(
    '1',
    '几何级数作上界',
    T`\tfrac1{3+2^n}`,
    (n) => 1 / (3 + 2 ** n),
    upper,
    '比较分母，再观察倒数的大小关系。切换到部分和，紫色点给出蓝色点的上界。',
    [
      T`0<\frac1{3+2^n}<\frac1{2^n}`,
      T`\sum_{n=1}^\infty(1/2)^n=1`,
      '几何级数收敛。由直接比较法，原级数收敛。',
    ],
    { ...b(T`2^{-n}`, (n) => 2 ** -n), mode: 'term', n: 5 },
  ),
  example(
    '2',
    '比较方向对吗？',
    T`\tfrac1{4^n-3}`,
    (n) => 1 / (4 ** n - 3),
    T`n\ge 2,\quad \sum (1/k)^n<\infty\ (k>1)`,
    '两个比较级数都收敛。选取不同底数，观察哪一个能从上方控制原级数。比值图中的水平线表示两项相等。',
    [
      T`\frac1{4^n}<\frac1{4^n-3}\le\frac1{3^n}\quad(n\ge2)`,
      T`4^n-3^n\ge4^{n-1}\ge4>3`,
      '收敛的下界不足以判定。右侧是收敛上界，因此原级数收敛。',
    ],
    {
      first: 2,
      n: 4,
      mode: 'term',
      choices: [
        { name: '底数 4', ...b(T`4^{-n}`, (n) => 4 ** -n) },
        { name: '底数 3', ...b(T`3^{-n}`, (n) => 3 ** -n) },
      ],
    },
  ),
  example(
    '3',
    '平方倒数作上界',
    T`\tfrac1{7n^2+4}`,
    (n) => 1 / (7 * n * n + 4),
    upper,
    '后一项与前一项的大小关系能判断单调性。这里要比较的是两个级数在同一位置的项。',
    [
      T`0<\frac1{7n^2+4}<\frac1{7n^2}`,
      T`\sum\frac1{7n^2}=\frac17\sum\frac1{n^2}`,
      '取 p = 2 的收敛级数作上界，原级数收敛。',
    ],
    { ...b(T`1/(7n^2)`, (n) => 1 / (7 * n * n)), mode: 'term' },
  ),
  compare(
    '极限',
    '同阶的两组正项',
    T`\tfrac{2n+1}{n^3}`,
    (n) => (2 * n + 1) / n ** 3,
    T`1/n^2`,
    square,
    2,
    '两组比值都趋近 2。换成另一组，再比较部分和，看看单凭这个 2 能否判定收敛。',
    [
      T`a_n/b_n\to L,\quad 0<L<\infty`,
      T`\tfrac L2 b_n<a_n<\tfrac{3L}2 b_n\quad(n\ge N_0)`,
      '最终为正且满足上述极限的两个级数同敛散。图中两组分别使用平方倒数和调和级数。',
    ],
    {
      example: true,
      choices: [
        { name: '平方倒数' },
        {
          name: '调和级数',
          formula: T`\tfrac{2n+1}{n^2}`,
          term: (n) => (2 * n + 1) / n ** 2,
          ...b('1/n', inv),
        },
      ],
    },
  ),
  compare(
    '4',
    '提取最高次幂',
    T`\tfrac{2n^2-2}{5n^5+3n+1}`,
    (n) => (2 * n * n - 2) / (5 * n ** 5 + 3 * n + 1),
    T`1/n^3`,
    (n) => n ** -3,
    2 / 5,
    '分子和分母的次数相差 3。第一项为 0，第二项开始为正。拖动观察同一位置的两项之比。',
    [T`\frac{a_n}{b_n}=\frac{2n^5-2n^3}{5n^5+3n+1}\to\frac25`, '与 p = 3 的级数同敛，原级数收敛。'],
  ),
  compare(
    '5',
    '二次分母',
    T`\tfrac1{5n^2+5n+5}`,
    (n) => 1 / (5 * n * n + 5 * n + 5),
    T`1/n^2`,
    square,
    1 / 5,
    '分子分母同时除以平方项，观察低次项的影响怎样减小。',
    [T`\frac{a_n}{b_n}=\frac1{5+5/n+5/n^2}\to\frac15`, '与 p = 2 的级数同敛，原级数收敛。'],
  ),
  compare(
    '6',
    '根号里的主项',
    T`\tfrac1{\sqrt{3n+2}}`,
    (n) => 1 / sqrt(3 * n + 2),
    T`1/\sqrt n`,
    root,
    1 / sqrt(3),
    '比值趋向正数。再看部分和，通项变小能否保证级数有有限的和？',
    [
      T`\frac{a_n}{b_n}=\sqrt{\frac n{3n+2}}\to\frac1{\sqrt3}`,
      '比较级数的 p = 1/2，不大于 1。原级数发散。',
    ],
  ),
  compare(
    '7',
    '略去有限首项',
    T`\tfrac{n^3-7}{2n^5+n^2+n+1}`,
    (n) => (n ** 3 - 7) / (2 * n ** 5 + n * n + n + 1),
    T`1/n^2`,
    square,
    1 / 2,
    '第一项是负数。切换「从 2 起」观察正项尾部。部分和整体平移，敛散性保持不变。',
    [
      T`n\ge2\implies n^3-7>0`,
      T`\frac{n^2(n^3-7)}{2n^5+n^2+n+1}\to\frac12`,
      '正项尾部与 p = 2 的级数同敛，原级数收敛。',
    ],
    { choices: [{ name: '从 1 起' }, { name: '从 2 起', first: 2 }] },
  ),
  compare(
    '8',
    '指数与幂的增长',
    T`\tfrac{n\,3^n}{4n^3+2}`,
    (n) => (n * 3 ** n) / (4 * n ** 3 + 2),
    T`3^n/n^2`,
    (n) => 3 ** n / n ** 2,
    1 / 4,
    '分母是多项式，分子含指数。比较两项的比值与各项本身的增长趋势。',
    [
      T`\frac{a_n}{b_n}=\frac{n^3}{4n^3+2}\to\frac14`,
      T`b_n=3^n/n^2\to\infty`,
      '比较级数的通项不趋零，原级数也发散。',
    ],
    { max: 36 },
  ),
  compare(
    '9',
    '分子与根式',
    T`\tfrac n{\sqrt{n^3+n}}`,
    (n) => n / sqrt(n ** 3 + n),
    T`1/\sqrt n`,
    root,
    1,
    '当两组点几乎重合时，查看比值与水平线之间的距离。',
    [T`\frac{a_n}{b_n}=\sqrt{\frac{n^3}{n^3+n}}\to1`, '与 p = 1/2 的级数同发散。'],
  ),
];

const ast = T`b_n=|a_n|,\quad b_n\downarrow0`;
const rational = (n) => (-sign(n) * (n + 5)) / ((n + 2) * (n + 3));
const alternating = [
  example(
    '条件',
    '交错与夹逼',
    T`\tfrac{(-1)^{n+1}}n`,
    (n) => -alt(n),
    ast,
    '换一下首项符号。奇数和偶数部分和的上下位置交换，间距依然逐渐缩小。',
    [
      T`b_n\to0,\quad 0<b_{n+1}\le b_n`,
      '符号交替，项幅最终单调不增且趋零时，奇偶部分和趋向同一极限，级数收敛。',
    ],
    {
      mode: 'sum',
      example: true,
      choices: [
        { name: '首项为正', total: LN2 },
        { name: '首项为负', formula: T`\tfrac{(-1)^n}n`, term: alt, total: -LN2 },
      ],
    },
  ),
  example(
    '递减',
    '如何验证递减？',
    T`(-1)^{n+1}\tfrac{n+5}{(n+2)(n+3)}`,
    rational,
    T`b_n-b_{n+1}\ge0\iff\frac{b_{n+1}}{b_n}\le1`,
    '采用第 2 题的项幅。比较相邻两个点的高度，再观察差与比。证明必须对整个尾部成立。',
    [
      '当各项的项幅为正时，可以用作差、作商，也可以用连续延拓函数的导数验证单调性。',
      T`b_n-b_{n+1}=\frac{n+8}{(n+2)(n+3)(n+4)}>0`,
    ],
    { example: true, mode: 'test' },
  ),
  example(
    '1',
    '交错调和级数',
    T`\tfrac{(-1)^n}n`,
    alt,
    ast,
    '注意首项是负数。分别观察有符号项、正的项幅和奇偶部分和。',
    [
      T`b_{n+1}=\frac1{n+1}<\frac1n,\quad b_n\to0`,
      '各项符号交替，满足交错级数判别条件，级数收敛。',
    ],
    { mode: 'sum', total: -LN2 },
  ),
  example(
    '2',
    '有理式项幅',
    T`(-1)^{n+1}\tfrac{n+5}{(n+2)(n+3)}`,
    rational,
    ast,
    '通分比较相邻项幅。部分和在总和两侧来回变化，振幅逐渐减小。',
    [
      T`b_n=\frac{n+5}{(n+2)(n+3)}\to0`,
      T`b_n-b_{n+1}=\frac{n+8}{(n+2)(n+3)(n+4)}>0`,
      '由交错级数判别法，级数收敛。',
    ],
    { mode: 'test' },
  ),
  example(
    '3',
    '项幅是否趋零？',
    T`(-1)^{n+1}\tfrac{n+7}n`,
    (n) => (-sign(n) * (n + 7)) / n,
    T`b_n=1+\tfrac7n`,
    '项幅始终在减小。比较较大的两个相邻下标，观察部分和之间的间距。',
    [T`b_n\to1,\quad a_{2k}\to-1,\quad a_{2k-1}\to1`, '通项不趋零，原级数发散。'],
    { mode: 'term', n: 20 },
  ),
  example(
    '4',
    '余弦生成的符号',
    T`\tfrac{\cos(n\pi)}n`,
    alt,
    T`\cos(n\pi)=(-1)^n`,
    '观察第 1、2、3 项的符号。与本节第 1 题对照，两题的点列完全相同。',
    [T`a_n=(-1)^n/n,\quad 1/n\downarrow0`, '由交错级数判别法，级数收敛。'],
    { mode: 'term', total: -LN2 },
  ),
  example(
    '5',
    '两组符号相乘',
    T`\tfrac{(-1)^n\cos(n\pi)\,n}{n^2+1}`,
    (n) => n / (n * n + 1),
    T`(-1)^n\cos(n\pi)=(-1)^{2n}`,
    '两个因子都随奇偶改变符号。检查乘积是否仍然交替，再和调和级数比较。',
    [T`a_n=\frac n{n^2+1}>0,\quad\frac{a_n}{1/n}\to1`, '两组符号相消，与调和级数同发散。'],
    { mode: 'term', positive: true },
  ),
];

const ratioRule = T`r_n=\left|\frac{a_{n+1}}{a_n}\right|,\quad L=\lim r_n`;
const ratio = [
  example(
    '回顾',
    '阶乘与指数约分',
    T`n!`,
    (n) => fact[n],
    ratioRule,
    '切换两种增长方式。阶乘每次多出一个新因子，指数每次乘以同一个底数。',
    [T`\frac{(n+1)!}{n!}=n+1,\quad\frac{3^{n+1}}{3^n}=3`],
    {
      choices: [{ name: '阶乘' }, { name: '指数', formula: T`3^n`, term: (n) => 3 ** n }],
      max: 20,
    },
  ),
  example(
    '判别',
    '比值的三种极限',
    T`(3/4)^n`,
    (n) => 0.75 ** n,
    ratioRule,
    '比较比值与 1 的位置。尤其注意两种比值都趋向 1 的级数，切换到部分和对照。',
    [
      T`L<1\implies\sum |a_n|<\infty`,
      T`L>1\implies a_n\not\to0`,
      '极限为 1 时比值判别无法判定。调和级数发散，平方倒数级数收敛。极限为正无穷时也发散。',
    ],
    {
      example: true,
      choices: [
        { name: '衰减' },
        { name: '增长', formula: T`(5/4)^n`, term: (n) => 1.25 ** n },
        { name: '调和', formula: '1/n', term: inv },
        { name: '平方倒数', formula: '1/n^2', term: square },
      ],
    },
  ),
  example(
    '1',
    '调和级数的比值',
    T`1/n`,
    inv,
    ratioRule,
    '每个相邻项比值都小于 1，其极限是多少？和第 2 题对照，比较两列部分和。',
    [T`r_n=n/(n+1)\to1`, '比值判别无法判定。调和级数为 p = 1 的发散级数。'],
  ),
  example(
    '2',
    '平方倒数的比值',
    T`1/n^2`,
    square,
    ratioRule,
    '与第 1 题对照，两题的比值极限相同。最终的敛散判断是否相同？',
    [T`r_n=(n/(n+1))^2\to1`, '比值判别无法判定。用 p = 2 的级数判定收敛。'],
    { total: PI ** 2 / 6 },
  ),
  example(
    '3',
    '指数与多项式',
    T`\tfrac{n^2\,3^{n+1}}{5^n}`,
    (n) => 3 * n * n * 0.6 ** n,
    ratioRule,
    '观察比值从哪里开始小于 1。前几项增长不影响整个尾部的判定。',
    [T`r_n=\frac35\left(\frac{n+1}n\right)^2\to\frac35<1`, '比值极限小于 1，原级数收敛。'],
  ),
  example(
    '4',
    '指数与阶乘',
    T`\tfrac{4^n}{n!}`,
    (n) => 4 ** n / fact[n],
    ratioRule,
    '当比值恰好为 1 时，相邻两项相等。再往右移动，观察通项怎样下降。',
    [T`r_n=\frac4{n+1}\to0`, '比值极限为 0，级数收敛。'],
    { n: 3 },
  ),
  example(
    '5',
    '阶乘下标增加 2',
    T`\tfrac{(2n)!}{n^5}`,
    (n) => fact[2 * n] / n ** 5,
    ratioRule,
    '把下标换为下一项，阶乘多了两个因子。观察比值从小于 1 到快速增长的过程。',
    [
      T`r_n=(2n+2)(2n+1)\left(\frac n{n+1}\right)^5`,
      T`r_n\to\infty`,
      '比值最终大于 1，通项不趋零，原级数发散。',
    ],
    { max: 30, n: 5 },
  ),
];

const absRule = T`S_N=\sum_{n=1}^Na_n,\quad A_N=\sum_{n=1}^N|a_n|`;
const absolute = [
  example(
    '分类',
    '保留符号与取绝对值',
    T`\tfrac{(-1)^{n+1}}n`,
    (n) => -alt(n),
    absRule,
    '试着让每项都取绝对值。比较两列部分和，再换一组通项，看看符号抵消起了什么作用。',
    [
      '绝对值级数收敛，原级数必收敛，称为绝对收敛。原级数收敛而绝对值级数发散时，称为条件收敛。原级数发散时，绝对值级数也发散。',
    ],
    {
      example: true,
      choices: [
        { name: '交错调和' },
        { name: '交错平方', formula: T`\tfrac{(-1)^{n+1}}{n^2}`, term: (n) => -sign(n) / n ** 2 },
        { name: '常项幅', formula: T`(-1)^n`, term: sign },
      ],
    },
  ),
  example(
    '1',
    '阶乘与绝对收敛',
    T`\tfrac{(-3)^n}{n!}`,
    (n) => (-3) ** n / fact[n],
    T`b_n=\frac{3^n}{n!},\quad r_n=\frac{b_{n+1}}{b_n}`,
    '取绝对值后只剩正项。考察连续两项的比值，观察两列部分和是否必须趋向同一个数。',
    [T`r_n=\frac3{n+1}\to0<1`, '绝对值级数通过比值判别，原级数绝对收敛。'],
    { n: 9 },
  ),
  example(
    '2',
    '交错的立方根倒数',
    T`\tfrac{(-1)^{n+1}}{\sqrt[3]n}`,
    (n) => -sign(n) / cbrt(n),
    absRule,
    '选择「部分和」单独看有符号的结果。立方根倒数下降缓慢，项数很多时，奇偶部分和依然有可见间距。',
    [
      T`|a_n|=n^{-1/3}\downarrow0`,
      '交错级数收敛，但绝对值级数为发散的 p = 1/3 级数，故原级数条件收敛。',
    ],
    { n: 18 },
  ),
  example(
    '3',
    '通项趋向哪里？',
    T`(-1)^n\tfrac n{n+2}`,
    (n) => (sign(n) * n) / (n + 2),
    T`\sum a_n\text{ converges}\implies a_n\to0`,
    '分别读出两个相邻点的数值。先检查通项极限，再考虑其他判别方法。',
    [T`|a_n|=\frac n{n+2}\to1`, '通项不趋零，原级数发散。'],
    { mode: 'term', n: 20 },
  ),
  example(
    '4',
    '两端的项幅',
    T`\tfrac{(-1)^n n(x+4)^n}{6^n}`,
    (n, x) => n * (-(x + 4) / 6) ** n,
    T`L=\tfrac{|x+4|}6\quad(x\ne-4)`,
    '拖动参数 x，比较中心、两端和区间外的点。中心的各项都为 0。到端点时检查项幅，避免单靠比值极限下结论。',
    [
      T`\frac{|a_{n+1}|}{|a_n|}=\frac{n+1}n\cdot\frac{|x+4|}6\quad(x\ne-4)`,
      T`|x+4|<6\iff -10<x<2`,
      '中心各项均为零。端点的项幅等于 n，区间外比值极限大于 1，均发散。上述开区间内绝对收敛。',
    ],
    { param: [-4, 6, -1], ratio: (x) => abs(x + 4) / 6 },
  ),
  example(
    '5',
    '端点处的两种结果',
    T`\tfrac{(x-1)^n}n`,
    (n, x) => (x - 1) ** n / n,
    T`L=|x-1|\quad(x\ne1)`,
    '选择两个端点。它们的绝对值级数完全相同。改看有符号的部分和，结论还相同吗？',
    [
      T`\frac{|a_{n+1}|}{|a_n|}=\frac n{n+1}|x-1|\quad(x\ne1)`,
      T`|x-1|<1\iff0<x<2`,
      '上述开区间内绝对收敛，中心各项均为零。两个端点的绝对值级数均为调和级数。原级数在 x = 0 条件收敛，在 x = 2 及区间外发散。',
    ],
    { param: [1, 1, 0], ratio: (x) => abs(x - 1) },
  ),
];
const harmonic = T`\tfrac{(-1)^{n+1}}n`;
const errRule = T`|R_N|=|S-S_N|\le|a_{N+1}|`;
const logExample = { total: LN2, n: 8, table: true };
const sum8 = T`1,\ \frac12,\ \frac56,\ \frac7{12},\ \frac{47}{60},\ \frac{37}{60},\ \frac{319}{420},\ \frac{533}{840}`;
// Euler's series transformation converges geometrically for the decreasing magnitudes 1/(5n+2).
function eulerSum() {
  const d = Array.from({ length: 54 }, (_, k) => 1 / (5 * (k + 1) + 2));
  let sum = 0;
  for (let k = 0; k < d.length; k++) {
    sum += d[0] / 2 ** (k + 1);
    for (let j = 0; j < d.length - 1 - k; j++) d[j] -= d[j + 1];
  }
  return sum;
}
const errors = [
  example(
    '项',
    '前八个有符号项',
    harmonic,
    (n) => -alt(n),
    T`a_n=(-1)^{n+1}/n`,
    '先读出符号，再看高度。点选任意一项，比较原题表格中的分数和小数。',
    [
      T`1,-\tfrac12,\tfrac13,-\tfrac14,\tfrac15,-\tfrac16,\tfrac17,-\tfrac18`,
      '奇数项为正，偶数项为负。每一项的绝对值都等于项号的倒数。',
    ],
    { ...logExample, mode: 'term' },
  ),
  example(
    '和',
    '前八个部分和',
    harmonic,
    (n) => -alt(n),
    T`S_N=S_{N-1}+a_N,\quad S_0=0`,
    '选择相邻两个下标。加入负的偶数项，部分和向下走一步。加入正的奇数项，部分和向上走一步。',
    [sum8, T`S_8=533/840\approx0.63452`],
    { ...logExample, mode: 'sum' },
  ),
  example(
    '夹逼',
    '奇偶部分和的夹逼',
    harmonic,
    (n) => -alt(n),
    T`S_{2k}\le S\le S_{2k-1}`,
    '观察奇数与偶数两组点。阴影表示连续两个部分和给出的区间。拖动下标，它的宽度怎样变化？',
    [T`S_{2k}\uparrow \ln2,\quad S_{2k-1}\downarrow\ln2`, T`S=\ln2\approx0.69315`],
    { ...logExample, mode: 'sum' },
  ),
  example(
    '误差',
    '误差与下一项',
    harmonic,
    (n) => -alt(n),
    T`E_N=|\ln 2-S_N|`,
    '同一项数下，比较实际误差和下一项的项幅。点选前八个点，核对原题误差表。',
    [T`0.30685,\ 0.19315,\ 0.14019,\ 0.10981`, T`0.09019,\ 0.07648,\ 0.06638,\ 0.05862`],
    logExample,
  ),
  example(
    '定理',
    '首个遗漏项',
    harmonic,
    (n) => -alt(n),
    errRule,
    '以表中的交错调和级数为例。部分和交替夹住总和，所以从当前部分和到总和的距离不会超过下一步的长度。',
    [
      T`S\in[\min(S_N,S_{N+1}),\max(S_N,S_{N+1})]`,
      errRule,
      '适用于符号交替、项幅单调不增且趋零的尾部。误差界通常比真实误差大。',
    ],
    { example: true, total: LN2 },
  ),
  example(
    '1',
    '误差界严格小于千分之一',
    T`\tfrac{(-1)^n}n`,
    alt,
    T`|R_N|\le\frac1{N+1}`,
    '在 999 和 1000 之间切换，观察上界何时严格低于目标。关闭「局部」可同时看实际误差。首项为负，总和是 −ln 2。',
    [
      T`\frac1{N+1}<10^{-3}\iff N+1>1000`,
      T`N\ge1000`,
      '按下一项的项幅严格小于目标这一充分条件，保留 1000 项即可。实际误差可能更早达标。',
    ],
    { max: 1100, n: 1000, total: -LN2, epsilon: 1e-3, zoom: true },
  ),
  example(
    '2',
    '十项近似的误差上界',
    T`\tfrac{(-1)^{n+1}}{5n+2}`,
    (n) => -sign(n) / (5 * n + 2),
    errRule,
    '保留十项意味着下一项的下标是 11。实际误差仅供对照，证明误差上界只需要下一项的项幅。',
    [
      T`|R_{10}|\le|a_{11}|=\frac1{5(11)+2}=\frac1{57}`,
      '项幅为正，递减且趋零，因此可以使用交错级数误差界。',
    ],
    { n: 10, total: eulerSum() },
  ),
  example(
    '3',
    '用五项夹住总和',
    T`(-1)^{n+1}\tfrac4{n^2}`,
    (n) => (-sign(n) * 4) / n ** 2,
    errRule,
    '图中阴影显示两个相邻部分和给出的区间。第五项为正，第六项为负，观察总和位于第五个部分和的哪一侧。',
    [
      T`S_5=\frac{3019}{900},\quad a_6=-\frac19`,
      T`S_5-\frac19\le S\le S_5+\frac19`,
      T`\frac{973}{300}\le S\le\frac{3119}{900}`,
      '利用下一项为负还能缩小区间。',
      T`\frac{973}{300}\le S\le\frac{3019}{900}`,
    ],
    { mode: 'sum', n: 5, total: PI ** 2 / 3 },
  ),
  example(
    '4',
    '截断到三次阶乘',
    T`\tfrac{(-1)^n}{(2n+1)!}`,
    (n) => sign(n) / fact[2 * n + 1],
    T`f(1)=1-\tfrac1{3!}+\tfrac1{5!}-\cdots`,
    '原题从下标 0 起算。保留 N 项，首个遗漏项的下标是 N。切换保留项数，观察误差界与 0.01 的关系。',
    [T`f(1)=\sin1,\quad S_2=1-\tfrac1{3!}`, T`\left|f(1)-S_2\right|\le\frac1{5!}=\frac1{120}<0.01`],
    { first: 0, n: 2, max: 6, total: Math.sin(1), epsilon: 0.01 },
  ),
];
function chapter(topic, kind, list) {
  return list.map((q, j) => ({
    topic,
    kind,
    group: j + 1,
    hash: '#standard/' + topic + '/' + (j + 1),
    mode: 'test',
    max: 64,
    first: 1,
    n: 12,
    ...q,
  }));
}
export const chapters = {
  10.6: chapter('10.6', 'comparison', comparison),
  10.7: chapter('10.7', 'alternating', alternating),
  10.8: chapter('10.8', 'ratio', ratio),
  10.9: chapter('10.9', 'absolute', absolute),
  '10.10': chapter('10.10', 'errors', errors),
};
export const resolve = (hash) =>
  Object.values(chapters)
    .flat()
    .find((q) => q.hash === hash) || chapters['10.6'][0];
export function data(q, x) {
  // The horizontal coordinate is the last index, except for the n=0 example where it counts retained terms.
  const rows = [];
  let s = 0,
    other = 0;
  for (let k = Math.max(q.first, 1); k <= q.max; k++) {
    const n = q.first === 0 ? k - 1 : k;
    const a = q.term(n, x),
      next = q.term(n + 1, x),
      b = q.other?.(n) ?? abs(a);
    s += a;
    other += b;
    rows[k] = {
      k,
      n,
      a,
      next,
      b,
      s,
      other,
      ratio: a === 0 ? null : abs(next / a),
      test: q.other ? a / b : 0,
      error: q.total == null ? null : abs(q.total - s),
      bound: abs(next),
    };
  }
  return rows;
}
