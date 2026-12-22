const { PI, cos, sin, sqrt, acos, asin, min, max, abs } = Math;
const tex = String.raw;
const examples = {
  parabola: {
    range: [-3.5, 3.5],
    interval: [-1, 3],
    name: 'f',
    variable: 'x',
    formula: 'f(x)=6-x^2',
    f: (x) => 6 - x * x,
    d: (x) => -2 * x,
    H: (x) => 6 * x - x ** 3 / 3,
    unit: '',
    rate: '',
    roots: (k, slope) => (slope ? [-k / 2] : [-1, 1].map((s) => s * sqrt(max(0, 6 - k)))),
  },
  ball: {
    range: [0, 3],
    interval: [0, 3],
    name: 'h',
    variable: 't',
    formula: 'h(t)=-16t^2+41t+10',
    f: (t) => -16 * t * t + 41 * t + 10,
    d: (t) => 41 - 32 * t,
    H: (t) => (-16 * t ** 3) / 3 + 20.5 * t * t + 10 * t,
    unit: 'ft',
    rate: 'ft/s',
    roots: (k, slope) =>
      slope
        ? [(41 - k) / 32]
        : [-1, 1].map((s) => (41 + s * sqrt(max(0, 41 ** 2 + 64 * (10 - k)))) / 32),
  },
  waist: {
    range: [0, 12],
    interval: [10, 12],
    name: 'r',
    variable: 'x',
    formula: tex`r(x)=2\sin x-1`,
    f: (x) => 2 * sin(x) - 1,
    d: (x) => 2 * cos(x),
    H: (x) => -2 * cos(x) - x,
    unit: 'in/mo',
    rate: 'in/mo²',
    roots: (k, slope) => {
      const z = max(-1, min(1, (slope ? k : k + 1) / 2));
      const pair = slope ? [acos(z), -acos(z)] : [asin(z), PI - asin(z)];
      return [0, 1, 2].flatMap((j) => pair.map((x) => x + 2 * j * PI));
    },
  },
};
const common = [
  ['2a', 'ball', 'avg', '平均高度'],
  ['2b', 'ball', 'slope', '平均速度'],
  ['3a', 'waist', 'avg', '速率的平均值'],
  ['3b', 'waist', 'slope', '速率的平均变化率'],
];
const exercises = [
  ['定义', 'parabola', 'avg', '平均值与等积矩形'],
  ['1a', 'parabola', 'avg', '抛物线的平均高度'],
  ['1b', 'parabola', 'point', '在哪里达到平均值？'],
];
function build(edition, topic, list) {
  return list.map(([route, [label, id, mode, title]]) => {
    const q = examples[id];
    const [left, right] = id === 'waist' && mode === 'slope' ? [0, 5] : q.interval;
    return {
      ...q,
      id,
      label,
      title,
      mode,
      left,
      right,
      edition,
      topic,
      route,
      group: route.split('/')[0],
      hash: '#' + edition + '/' + topic + '/' + route,
    };
  });
}
const pairs = (n) => common.map((e, i) => [n + Math.floor(i / 2) + '/' + (i % 2 ? 'b' : 'a'), e]);
export const chapters = {
  long: build('long', '9.3', [
    ['1', ['回顾', 'parabola', 'slope', '割线与平行切线']],
    ['2', exercises[0]],
    ['3', exercises[1]],
    ['4', exercises[2]],
    ['5', ['定理', 'parabola', 'proof', '积分中值定理']],
    ...pairs(6),
  ]),
  standard: build('standard', '8.1', [
    ['1', ['回顾', 'parabola', 'ivt', '介值与平均变化率']],
    ['2', exercises[0]],
    ['3/a', exercises[1]],
    ['3/b', exercises[2]],
    ...pairs(4),
  ]),
};
export function resolve(hash) {
  const rows = hash.startsWith('#standard/') ? chapters.standard : chapters.long;
  return rows.find((q) => q.hash === hash || q.hash === hash + '/a') || rows[0];
}
export function compute(q, a, b, mode, kFraction = 0.5) {
  const sum = q.H(b) - q.H(a),
    diff = q.f(b) - q.f(a),
    width = b - a,
    avg = sum / width,
    rate = diff / width;
  const ivt = mode === 'ivt',
    slope = mode === 'slope',
    target = slope ? rate : ivt ? q.f(a) + kFraction * diff : avg;
  const roots = q
    .roots(target, slope)
    .sort((l, r) => l - r)
    .filter((v, i, arr) => !i || abs(arr[i - 1] - v) > 1e-8);
  const hits = roots.filter((t) =>
    ivt ? t >= a - 1e-8 && t <= b + 1e-8 : t > a + 1e-9 && t < b - 1e-9
  );
  const accum = (x) => q.H(x) - q.H(a);
  return { sum, diff, width, avg, rate, target, hits, roots, accum };
}
export const solutions = {
  回顾: [tex`m=\frac{f(b)-f(a)}{b-a}`, tex`\exists\,c\in(a,b):\ f'(c)=m`],
  定义: [tex`f_{\rm avg}=\frac1{b-a}\int_a^b f(x)\,dx`, tex`(b-a)f_{\rm avg}=\int_a^b f(x)\,dx`],
  '1a': [
    tex`\int_{-1}^3(6-x^2)\,dx=\Big[6x-\frac{x^3}3\Big]_{-1}^3`,
    tex`=9+\frac{17}3=\frac{44}3`,
    tex`f_{\rm avg}=\frac{44/3}4=\frac{11}3`,
  ],
  '1b': [
    tex`6-c^2=\frac{11}{3}\quad\Rightarrow\quad c^2=\frac73`,
    tex`-\sqrt{\tfrac73}<-1`,
    tex`c=\sqrt{\tfrac73}\approx1.528`,
  ],
  定理: [
    tex`A(x)=\int_a^x f(t)\,dt,\quad A'(x)=f(x)`,
    tex`A'(c)=\frac{A(b)-A(a)}{b-a}`,
    tex`f(c)=\frac1{b-a}\int_a^b f(t)\,dt`,
  ],
  '2a': [
    tex`h_{\rm avg}=\frac13\int_0^3 h(t)\,dt`,
    tex`=\frac13\left[-\frac{16}3t^3+\frac{41}2t^2+10t\right]_0^3`,
    tex`=\frac{47}2\ \mathrm{ft}`,
  ],
  '2b': [tex`v_{\rm avg}=\frac{h(3)-h(0)}{3-0}`, tex`=\frac{-11-10}3=-7\ \mathrm{ft/s}`],
  '3a': [
    tex`r_{\rm avg}=\frac12\int_{10}^{12}(2\sin x-1)\,dx`,
    tex`=\cos(10)-\cos(12)-1`,
    tex`\approx-2.683\ \mathrm{in/mo}`,
  ],
  '3b': [tex`\frac{r(5)-r(0)}5=\frac{2\sin(5)}5`, tex`\approx-0.384\ \mathrm{in/mo}^2`],
};
