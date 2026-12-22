const T = String.raw;
const { abs, sin, cos, exp } = Math;
const fact = [1];
for (let i = 1; i <= 100; i++) fact.push(fact[i - 1] * i);
const all = T`I=(-\infty,\infty)`;
const power = (n, base = 'x') => (n === 0 ? '1' : n === 1 ? base : T`${base}^{${n}}`);
const over = (top, bottom) => (bottom ? T`\frac{${top}}{${bottom}}` : top);
const factorial = (n) => (n < 2 ? '' : n + '!');
const alternating = (n) => (n % 2 ? '-' : '');
const trig = (n, k) => alternating(n) + over(power(k), factorial(2 * n + 1));
const centered = (c) => (c === 0 ? 'x' : c < 0 ? '(x+' + -c + ')' : '(x-' + c + ')');
const finite = {
  c: 0,
  r: 1,
  left: 'conditional',
  start: 1,
  formula: T`\sum_{n=1}^{\infty}\frac{x^n}n`,
  exact: (n) => over(power(n), n),
  term: (x, n) => x ** n / n,
  ratio: (x, n) => (abs(x) * n) / (n + 1),
  principle: T`L(x)=|x|`,
  hint: '左端是交错调和级数，右端是调和级数。两端的比值极限都是 1，收敛性却不同。',
};
const point = {
  c: 0,
  r: 0,
  formula: T`\sum_{n=0}^{\infty}\frac{(2n)!}{n!}x^{2n}`,
  exact: (n) => (n ? over(2 * n + '!' + power(2 * n), factorial(n)) : '1'),
  term: (x, n) => (fact[2 * n] / fact[n]) * x ** (2 * n),
  ratio: (x, n) => 2 * (2 * n + 1) * x * x,
  principle: T`\left|\frac{u_{n+1}}{u_n}\right|=2(2n+1)x^2`,
  hint: '即使开始几项在变小，对固定的非零 x，项比最终也会超过 1 并趋于无穷。',
};
const everywhere = {
  c: 0,
  r: Infinity,
  formula: T`\sum_{n=0}^{\infty}\frac{x^{3n}}{n!}`,
  exact: (n) => over(power(3 * n), factorial(n)),
  term: (x, n) => x ** (3 * n) / fact[n],
  ratio: (x, n) => abs(x) ** 3 / (n + 1),
  principle: T`\left|\frac{u_{n+1}}{u_n}\right|=\frac{|x|^3}{n+1}`,
  hint: '固定任意非零 x，即使开始几项变大，项比也会趋于 0。所有实数都在收敛区间内。',
};
const generic = [finite, point, everywhere];
const overview = {
  demo: true,
  variants: ['有限半径', '仅中心', '全体实数'],
  build: (_, id) => generic[id],
  x: -1,
  answer: [
    T`|x-c|<R\ \Rightarrow\ \text{absolute convergence}`,
    T`|x-c|>R\ \Rightarrow\ \text{divergence}`,
    '半径有限且非零时，分别检验左右端点。',
    T`R=0:\ I=\{c\},\qquad R=\infty:\ I=\mathbb R`,
  ],
};
const radii = [
  {
    label: '中心',
    title: '移动展开中心',
    adjust: 'center',
    demo: true,
    x: 1.5,
    build: (c) => ({
      c,
      r: 1,
      formula: T`\sum_{n=0}^{\infty}${centered(c)}^n`,
      exact: (n) => power(n, centered(c)),
      term: (x, n) => (x - c) ** n,
      ratio: (x) => abs(x - c),
      principle: T`\sum_{n=0}^{\infty}a_n(x-c)^n`,
      hint: '这里各项系数都取 1。移动中心 c，再点「中心」，观察从第二项开始的所有项。',
    }),
    answer: [T`x=c\ \Rightarrow\ S(c)=a_0`, '中心取零时，幂的底数为 x。'],
  },
  { ...overview, label: '范围', title: '三种收敛范围', mode: 'sum' },
  {
    ...overview,
    label: '判别',
    title: '比值极限与端点',
    mode: 'ratio',
    x: 0.8,
    answer: [
      T`L=\lim_{n\to\infty}|u_{n+1}/u_n|`,
      '小于 1 时绝对收敛，大于 1 时发散，等于 1 时需换用其他判别法。',
      '中心处直接代回原级数。每个非中心点的比值极限都为零时半径无穷大，都为无穷大时半径为零。',
    ],
  },
  {
    label: '1',
    title: '中心 5 的两个端点',
    c: 5,
    r: 3,
    start: 1,
    x: 2,
    formula: T`\sum_{n=1}^{\infty}\frac n{3^n}(x-5)^n`,
    exact: (n) => over(n + power(n, '(x-5)'), power(n, '3')),
    term: (x, n) => n * ((x - 5) / 3) ** n,
    ratio: (x, n) => (((n + 1) / n) * abs(x - 5)) / 3,
    principle: T`L(x)=\frac{|x-5|}3`,
    hint: '比较左、右端点。两端的项都不趋于零，即使符号交替也无法收敛。',
    answer: [T`L<1\iff |x-5|<3`, T`u_n(2)=(-1)^n n,\quad u_n(8)=n`, T`R=3,\qquad I=(2,8)`],
  },
  {
    label: '2',
    title: '等比级数的收敛区间',
    c: 2,
    r: 1,
    x: 1,
    mode: 'sum',
    formula: T`\sum_{n=0}^\infty 3(x-2)^n`,
    exact: (n) => (n ? '3' + power(n, '(x-2)') : '3'),
    term: (x, n) => 3 * (x - 2) ** n,
    ratio: (x) => abs(x - 2),
    principle: T`L(x)=|x-2|`,
    hint: '选左端观察部分和来回振荡，再选右端观察同号项不断累加。两个端点都要排除。',
    answer: [
      T`|x-2|<1,\qquad S(x)=\frac3{3-x}`,
      T`u_n(1)=3(-1)^n,\qquad u_n(3)=3`,
      T`R=1,\qquad I=(1,3)`,
    ],
  },
  {
    label: '3',
    title: '两个端点都收敛',
    c: -2,
    r: 1,
    start: 1,
    x: -3,
    left: 'absolute',
    right: 'absolute',
    formula: T`\sum_{n=1}^{\infty}\frac{(x+2)^{n+1}}{n^3}`,
    exact: (n) => over(power(n + 1, '(x+2)'), n ** 3),
    term: (x, n) => (x + 2) ** (n + 1) / n ** 3,
    ratio: (x, n) => abs(x + 2) * (n / (n + 1)) ** 3,
    principle: T`L(x)=|x+2|`,
    hint: '端点处项比趋于 1。直接代入后，绝对值级数为收敛的 p 级数，p = 3。',
    answer: [
      T`\lim_{n\to\infty}|x+2|(\tfrac n{n+1})^3=|x+2|`,
      T`x=-3,-1:\quad\sum |u_n|=\sum n^{-3}`,
      T`R=1,\qquad I=[-3,-1]`,
    ],
  },
  {
    ...point,
    label: '4',
    title: '只有中心收敛',
    mode: 'ratio',
    x: 0.2,
    answer: [T`x\ne0\ \Rightarrow\ L=\infty`, T`x=0\ \Rightarrow\ S(0)=1`, T`R=0,\qquad I=\{0\}`],
  },
  {
    ...everywhere,
    label: '5',
    title: '在整条实轴上收敛',
    mode: 'ratio',
    x: 2,
    answer: [T`x\ne0\ \Rightarrow\ L=0,\qquad S(0)=1`, T`S(x)=e^{x^3},\qquad R=\infty`, all],
  },
];
const exponential = {
  label: '指数',
  title: '指数函数的展开',
  formula: T`f(x)=e^x`,
  exact: (n) => over(power(n), factorial(n)),
  term: (x, n) => x ** n / fact[n],
  f: exp,
  domain: [-3, 3],
  y: [-2, 10],
  x: 2,
  principle: T`\sum_{n=0}^\infty\dfrac{x^n}{n!}`,
  hint: '各阶导数在原点都等于 1。移动取值点，再增加项数，比较同一位置的函数值与部分和。',
  answer: [T`f^{(n)}(0)=1`, T`e^x=1+x+\frac{x^2}{2!}+\frac{x^3}{3!}+\cdots`, all],
};
const sine = {
  label: '正弦',
  title: '正弦的奇次幂',
  formula: T`f(x)=\sin x`,
  domain: [-6.4, 6.4],
  y: [-1.7, 1.7],
  x: 3,
  term: (x, n) => ((-1) ** n * x ** (2 * n + 1)) / fact[2 * n + 1],
  exact: (n) => trig(n, 2 * n + 1),
  f: sin,
  power: (n) => 2 * n + 1,
  principle: T`\sum_{n=0}^\infty \frac{(-1)^nx^{2n+1}}{(2n+1)!}`,
  hint: '每加入一项，最高次幂增加 2。即使在原点附近已非常接近，远离原点时仍可能相差很大。',
  answer: [
    T`f^{(2n)}(0)=0,\quad f^{(2n+1)}(0)=(-1)^n`,
    T`\sin x=x-\frac{x^3}{3!}+\frac{x^5}{5!}-\frac{x^7}{7!}+\cdots`,
    all,
  ],
};
const cosine = {
  label: '余弦',
  title: '余弦的偶次幂',
  formula: T`f(x)=\cos x`,
  domain: sine.domain,
  y: sine.y,
  x: 3,
  term: (x, n) => ((-1) ** n * x ** (2 * n)) / fact[2 * n],
  exact: (n) => alternating(n) + over(power(2 * n), factorial(2 * n)),
  f: cos,
  power: (n) => 2 * n,
  principle: T`\sum_{n=0}^\infty \frac{(-1)^nx^{2n}}{(2n)!}`,
  hint: '所有奇数阶导数在原点都等于零。改变项数，观察每条部分和曲线关于纵轴对称。',
  answer: [
    T`f^{(2n+1)}(0)=0,\quad f^{(2n)}(0)=(-1)^n`,
    T`\cos x=1-\frac{x^2}{2!}+\frac{x^4}{4!}-\frac{x^6}{6!}+\cdots`,
    all,
  ],
};
const geometric = {
  label: '等比',
  title: '函数与级数的适用范围',
  formula: T`f(x)=\frac1{1+x}`,
  domain: [-1.6, 1.6],
  y: [-2, 6],
  x: 0.8,
  r: 1,
  pole: -1,
  exact: (n) => alternating(n) + power(n),
  term: (x, n) => (-x) ** n,
  f: (x) => 1 / (1 + x),
  principle: T`\sum_{n=0}^\infty(-1)^nx^n`,
  hint: '拖到 x = 1。函数仍有定义，部分和却在 0 和 1 之间振荡。曲线的定义域与级数的收敛区间要分开看。',
  answer: [T`\frac1{1+x}=1-x+x^2-x^3+\cdots`, T`|-x|<1,\qquad I=(-1,1)`],
};
const basics = [exponential, sine, cosine, geometric];
const taylor = [
  {
    demo: true,
    label: '公式',
    title: '从泰勒到麦克劳林',
    adjust: 'center',
    x: 2,
    build: (c) => ({
      ...exponential,
      c,
      principle: T`\sum_{n=0}^{\infty}\frac{f^{(n)}(c)}{n!}(x-c)^n`,
      exact: (n) =>
        over((c === 0 ? '' : T`e^{${c}}`) + (n || !c ? power(n, centered(c)) : ''), factorial(n)),
      term: (x, n) => (exp(c) * (x - c) ** n) / fact[n],
    }),
    hint: '以指数函数为例。移动中心 c，观察部分和曲线在哪个位置最贴近原函数。中心取零就得到麦克劳林展开。',
    answer: [
      T`e^x=e^c\sum_{n=0}^\infty\frac{(x-c)^n}{n!}`,
      '一般函数需要余项趋于零，才能用泰勒级数表示它。',
    ],
  },
  {
    ...exponential,
    label: '1',
    title: '指数函数的导数与系数',
    route: '2/a',
    coef: (n) => 1,
    hint: '第 k 阶导数在零点等于 1。第 k 次幂的系数还要再除以 k!。',
  },
  {
    ...sine,
    label: '2',
    title: '正弦函数的导数与系数',
    route: '2/b',
    coef: (n) => [0, 1, 0, -1][n % 4],
    hint: '导数在原点的值按 0、1、0、−1 循环。这里的项数只计形式上系数非零的项。',
  },
  ...basics,
  {
    label: '起点',
    title: '改变等比级数的起始指标',
    adjust: 'index',
    x: 0.7,
    domain: [-1.6, 1.6],
    y: [-2, 6],
    r: 1,
    pole: 1,
    build: (k) => ({
      start: k,
      formula: T`f(x)=\frac{${power(k)}}{1-x}`,
      exact: (n) => power(n),
      term: (x, n) => x ** n,
      f: (x) => x ** k / (1 - x),
      principle: T`\sum_{n=${k}}^\infty x^n`,
    }),
    hint: '取首项系数 a = 1，公比 r = x。改变起始指标 k，首项随之改变，收敛区间不变。',
    answer: [
      T`\sum_{n=k}^{\infty}ar^n=\frac{ar^k}{1-r},\quad |r|<1`,
      T`\sum_{n=0}^\infty x^n=\frac1{1-x},\quad |x|<1`,
    ],
  },
  {
    label: '3',
    title: '向正弦级数代入平方',
    formula: T`f(x)=\sin(x^2)`,
    x: 1.8,
    domain: [-2.5, 2.5],
    y: sine.y,
    exact: (n) => trig(n, 4 * n + 2),
    term: (x, n) => sine.term(x * x, n),
    f: (x) => sin(x * x),
    power: (n) => 4 * n + 2,
    principle: T`\sum_{n=0}^\infty\frac{(-1)^nx^{4n+2}}{(2n+1)!}`,
    hint: '每个幂次都翻倍，阶乘中的数字保持原样。取四项时，观察末项的次数。',
    answer: [
      T`u=x^2,\qquad u^{2n+1}=x^{4n+2}`,
      T`x^2-\frac{x^6}{3!}+\frac{x^{10}}{5!}-\frac{x^{14}}{7!}+\cdots`,
      all,
    ],
  },
  {
    label: '4',
    title: '指数级数乘以平方',
    formula: T`f(x)=x^2e^x`,
    x: 1.7,
    domain: [-2.5, 2],
    y: [-1, 20],
    exact: (n) => over(power(n + 2), factorial(n)),
    term: (x, n) => x ** (n + 2) / fact[n],
    f: (x) => x * x * exp(x),
    power: (n) => n + 2,
    principle: T`\sum_{n=0}^\infty\frac{x^{n+2}}{n!}`,
    hint: '每一项的幂次增加 2，系数不变。与上一题的平方代入对照。',
    answer: [
      T`x^2\sum_{n=0}^{\infty}\frac{x^n}{n!}`,
      T`x^2+x^3+\frac{x^4}{2!}+\frac{x^5}{3!}+\cdots`,
      all,
    ],
  },
];
// The display interval has |x| ≤ 1.2. The 32-term series is well beyond display precision.
const primitiveTerm = (x, n) => ((-1) ** n * x ** (14 * n + 8)) / (fact[2 * n + 1] * (14 * n + 8));
const primitive = (x) => sum({ term: primitiveTerm, start: 0 }, x, 32);
const operations = [
  ...basics,
  {
    label: '1',
    title: '逐项求导',
    variants: ['原函数', '导数'],
    variant: 1,
    x: 1,
    domain: [-1.2, 1.2],
    build: (_, id) =>
      id
        ? {
            start: 1,
            formula: T`f'(x)=5x^4e^{x^5}`,
            principle: T`\sum_{n=1}^\infty\frac{5n x^{5n-1}}{n!}`,
            exact: (n) => over(5 * n + power(5 * n - 1), factorial(n)),
            term: (x, n) => (5 * n * x ** (5 * n - 1)) / fact[n],
            power: (n) => 5 * n - 1,
            f: (x) => 5 * x ** 4 * exp(x ** 5),
            y: [-2, 32],
          }
        : {
            formula: T`f(x)=e^{x^5}`,
            principle: T`\sum_{n=0}^\infty\frac{x^{5n}}{n!}`,
            exact: (n) => over(power(5 * n), factorial(n)),
            term: (x, n) => x ** (5 * n) / fact[n],
            power: (n) => 5 * n,
            f: (x) => exp(x ** 5),
            y: [-1, 8],
          },
    hint: '常数项的导数为零。切换「原函数」和「导数」，比较同一下标 n 对应的幂次与系数。',
    answer: [
      T`\frac{d}{dx}\frac{x^{5n}}{n!}=\frac{5nx^{5n-1}}{n!},\quad n\ge1`,
      T`f'(x)=5x^4+5x^9+\frac52 x^{14}+\cdots`,
      T`f'(x)=5x^4e^{x^5}`,
      all,
    ],
  },
  {
    label: '2',
    title: '换元后逐项积分',
    variants: ['被积函数', '积分'],
    variant: 1,
    x: 1.1,
    domain: [-1.2, 1.2],
    build: (_, id) =>
      id
        ? {
            formula: T`F(x)=\int_0^x\sin(t^7)\,dt`,
            principle: T`\sum_{n=0}^\infty\frac{(-1)^nx^{14n+8}}{(14n+8)(2n+1)!}`,
            exact: (n) =>
              alternating(n) +
              over(power(14 * n + 8), 14 * n + 8 + (n ? T`\cdot ${2 * n + 1}!` : '')),
            term: primitiveTerm,
            power: (n) => 14 * n + 8,
            f: primitive,
            y: [-0.02, 0.31],
          }
        : {
            formula: T`f(x)=\sin(x^7)`,
            principle: T`\sum_{n=0}^\infty\frac{(-1)^nx^{14n+7}}{(2n+1)!}`,
            exact: (n) => trig(n, 14 * n + 7),
            term: (x, n) => sine.term(x ** 7, n),
            power: (n) => 14 * n + 7,
            f: (x) => sin(x ** 7),
            y: sine.y,
          },
    hint: '逐项积分时，每一项的幂次加一，并除以新幂次。下限是 0，所以 F(0) = 0。',
    answer: [
      T`\sin(t^7)=t^7-\frac{t^{21}}{3!}+\frac{t^{35}}{5!}-\cdots`,
      T`F(x)=\frac{x^8}8-\frac{x^{22}}{22\cdot3!}+\frac{x^{36}}{36\cdot5!}-\frac{x^{50}}{50\cdot7!}+\cdots`,
      all,
    ],
  },
];
function chapter(topic, items) {
  return items.map((q, i) => {
    const route = q.route || String(i + 1 - (topic === '10.14' && i > 2 ? 1 : 0));
    return { ...q, topic, hash: '#standard/' + topic + '/' + route, group: route.split('/')[0] };
  });
}
export const chapters = {
  10.13: chapter('10.13', radii),
  10.14: chapter('10.14', taylor),
  10.15: chapter('10.15', operations),
};
export const resolve = (h) =>
  Object.values(chapters)
    .flat()
    .find((q) => q.hash === h || q.hash === h + '/a') || chapters['10.13'][0];
export function build(q, adjust = 0, variant = q.variant || 0) {
  const m = { start: 0, power: (n) => n, r: Infinity, c: 0, ...q, ...q.build?.(adjust, variant) };
  if (q.build) for (const key of ['title', 'hint', 'label', 'answer']) if (q[key]) m[key] = q[key];
  const span = m.r === 0 ? 1 : m.r === Infinity ? 3 : 1.5 * m.r;
  m.domain =
    q.adjust === 'center' && q.topic === '10.13'
      ? [-3.5, 3.5]
      : m.domain || [m.c - span, m.c + span];
  return m;
}
export const classify = (m, x) => {
  const d = abs(x - m.c);
  if (d < m.r || d === 0) return 'absolute';
  if (d > m.r) return 'diverge';
  return (x < m.c ? m.left : m.right) || 'diverge';
};
export function sum(m, x, count) {
  let total = 0,
    correction = 0;
  for (let i = 0; i < count; i++) {
    const v = m.term(x, m.start + i) - correction;
    const next = total + v;
    correction = next - total - v;
    total = next;
  }
  return total;
}
export const coefficient = (m, n) => m.coef(n) / fact[n];
