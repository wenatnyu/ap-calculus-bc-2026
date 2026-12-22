import { chart, fmt } from './plots.js';
const { log, exp, sqrt, abs, max, min } = Math,
  T = String.raw;
// k denotes the exponent of a base-ten cutoff, except for the exponential
// integrals where the slider directly measures distance to the origin.
export function cap(m) {
  return m.type === 'power' ? 3 : m.type.startsWith('exp') ? 6 : 4;
}
export function defaultK(m) {
  return m.type === 'power' ? 0.6 : m.type.startsWith('exp') ? 2 : 1;
}
export function fromPointer(m, t, lower) {
  if (lower) return t;
  if (m.type === 'power') return Math.log10(max(1, t));
  if (m.type.startsWith('exp')) return abs(t);
  return -Math.log10(max(0.0001, m.type === 'right' ? 1 - t : abs(t)));
}
export function improper(m, k, param, plot, acc, grid) {
  const type = m.type,
    p = m.vary ? param : m.p,
    pole = type === 'pole',
    power = type === 'power',
    ex = type.startsWith('exp'),
    left = type === 'expL',
    right = type === 'right',
    root = type === 'root';
  const limit = cap(m),
    eps = 10 ** -k,
    epsL = 10 ** -param,
    u = power ? 10 ** k : ex ? k : eps;
  let expression,
    principle,
    description,
    answer,
    partial,
    Imax,
    L,
    axis,
    summary,
    values,
    range,
    yRange,
    f,
    segments;
  const area = (a, b, sign = 1) => ({ a, b, sign });
  if (power) {
    expression = p === 1 ? T`1/x` : T`x^{-${p}}`;
    f = (x) => x ** -p;
    partial = (r) => (p === 1 ? r * log(10) : Math.expm1((1 - p) * r * log(10)) / (1 - p));
    L = p > 1 ? 1 / (p - 1) : Infinity;
    principle =
      p === 1
        ? T`I(b)=\int_1^b \frac{dx}{x}=\ln b`
        : T`I(b)=\int_1^b x^{-${p}}\,dx=\frac{b^{${+(1 - p).toFixed(2)}}-1}{${+(1 - p).toFixed(2)}}`;
    range = [1, 12];
    yRange = [-0.075, 1.13];
    segments = [area(1, u)];
    axis = 'k';
    description =
      '下图用 b = 10ᵏ。' +
      (p > 1
        ? '每扩大十倍，新增面积都在缩小。虚线标记有限极限。'
        : p === 1
          ? '上限每扩大十倍都会增加 ln 10，曲线趋向零也无法保证积分收敛。'
          : '尾部面积持续增长，积分发散。');
    summary = 'b = ' + fmt(u);
  } else if (ex) {
    expression = 'e^x';
    partial = (r) => (left ? 1 - exp(-r) : exp(r) - 1);
    f = exp;
    L = left ? 1 : Infinity;
    principle = left ? T`\int_{-r}^{0}e^x\,dx=1-e^{-r}` : T`\int_0^r e^x\,dx=e^r-1`;
    range = left ? [-6, 0] : [0, max(1.6, k + 0.3)];
    yRange = left ? [-0.08, 1.12] : [-0.07 * exp(range[1]), 1.1 * exp(range[1])];
    segments = [left ? area(-k, 0) : area(0, k)];
    description =
      '分别令截断距离 r 趋向无穷。左半轴的面积趋向 1，右半轴的面积无界，因此整个积分发散。';
    summary = (left ? 'a = ' : 'b = ') + fmt(left ? -k : k);
    axis = 'r';
  } else if (pole) {
    expression = '1/x';
    f = (x) => 1 / x;
    partial = (r) => r * log(10);
    principle = T`\int_{-1}^{-\delta}\frac{dx}{x}=\ln\delta,\quad \int_\varepsilon^1\frac{dx}{x}=-\ln\varepsilon`;
    L = Infinity;
    range = [-1, 1];
    yRange = [-9, 9];
    segments = [area(-1, -epsL, -1), area(eps, 1)];
    description =
      '左右两边可独立调节。对称截断时两项相消，但左侧趋于 −∞，右侧趋于 +∞，反常积分发散。';
    summary = 'δ = ' + fmt(epsL, 3) + '　ε = ' + fmt(eps, 3);
    axis = 'k';
  } else {
    expression = root
      ? T`\frac{x+2}{\sqrt{x^2+4x}}`
      : right
        ? T`\frac{1}{\sqrt{1-x}}`
        : T`\frac{1}{\sqrt x}`;
    f = root
      ? (x) => (x + 2) / sqrt(x * x + 4 * x)
      : right
        ? (x) => 1 / sqrt(1 - x)
        : (x) => 1 / sqrt(x);
    L = root ? sqrt(12) : 2;
    partial = (r) => (root ? L - sqrt(10 ** (-2 * r) + 4 * 10 ** -r) : 2 * (1 - 10 ** (-r / 2)));
    principle = root
      ? T`I(\varepsilon)=\sqrt{12}-\sqrt{\varepsilon^2+4\varepsilon}`
      : right
        ? T`\int_0^{1-\varepsilon}\frac{dx}{\sqrt{1-x}}=2-2\sqrt\varepsilon`
        : T`\int_\varepsilon^1\frac{dx}{\sqrt{x}}=2-2\sqrt\varepsilon`;
    range = [0, root ? 2 : 1];
    yRange = [-0.4, 7];
    segments = [right ? area(0, 1 - eps) : area(eps, range[1])];
    summary = 'ε = ' + fmt(eps);
    description =
      '下图用 ε = 10⁻ᵏ。' +
      (root
        ? '端点处函数无界，但被截掉的小块面积趋向零。'
        : right
          ? '从左侧逼近上限 1。'
          : '从右侧逼近下限 0。') +
      '观察截断积分如何趋近虚线。';
    axis = 'k';
  }
  const clipped = power && u > range[1];
  const c = chart(plot, grid, ...range, [], { ylim: yRange });
  let layer = '';
  for (const { a, b, sign } of segments) {
    const l = max(a, range[0]),
      r = min(b, range[1]);
    layer += c.fill(l, r, f, sign < 0 ? 'loss' : 'gain', 501);
    const x = sign < 0 || left || right ? b : a;
    const moving = left ? a : power || ex ? b : x;
    if (!clipped)
      layer += c.guide(moving) + c.point(moving, max(c.lo, min(c.hi, f(moving))), 'pick');
  }
  const gap = 0.0001;
  if (pole) layer += c.draw(-1, -gap, f) + c.draw(gap, 1, f) + c.guide(0, 'asymptote');
  else if (power || ex) layer += c.draw(...range, f);
  else
    layer +=
      c.draw(right ? 0 : gap, right ? 1 - gap : range[1], f) + c.guide(right ? 1 : 0, 'asymptote');
  c.finish(c.clip(layer) + (clipped ? c.tag(range[1] * 0.92, 0.87, 'b →') : ''));
  Imax = max(partial(limit), isFinite(L) ? L : 0);
  const g = chart(acc, grid, 0, limit, pole ? [-Imax, Imax] : [0, Imax], { axis });
  let lower = g.draw(0, limit, partial) + g.guide(k) + g.point(k, partial(k));
  if (pole)
    lower +=
      g.draw(0, limit, (r) => -partial(r), 'minusCurve') +
      g.guide(param, 'asymptote') +
      g.point(param, -partial(param), 'negativeDot');
  else if (isFinite(L)) lower += g.segment(0, L, limit, L, 'limitLine');
  g.finish(lower);
  answer = isFinite(L) ? '收敛至 ' + fmt(L) : '发散';
  values = pole
    ? [
        ['左侧截断值', fmt(-partial(param))],
        ['右侧截断值', fmt(partial(k))],
        ['有限和', fmt(partial(k) - partial(param))],
        ['结论', answer],
      ]
    : [
        [power ? '上限 b' : ex ? '截断距离 r' : '距奇点 ε', fmt(u)],
        ['截断积分', fmt(partial(k))],
        ...(isFinite(L) ? [['未计入面积', fmt(L - partial(k))]] : []),
        ['结论', answer],
      ];
  return {
    expression: 'f(x)=' + expression,
    principle,
    summary: summary + (clipped ? ' · 局部' : ''),
    description,
    answer,
    values,
    lower: pole
      ? T`\delta=10^{-k_L},\quad\varepsilon=10^{-k_R}`
      : power
        ? 'I(10^k)'
        : ex
          ? 'I(r)'
          : 'I(10^{-k})',
    total: pole ? '左 −∞　右 +∞' : 'I = ' + fmt(partial(k)),
    position: fmt(k, 4),
    caption: pole ? '分别逼近 0' : isFinite(L) ? '截断值与有限极限' : '观察无界增长',
    legend: pole
      ? [
          ['#ac393a', '左侧积分'],
          ['#685499', '右侧积分'],
          ['#c15417', '截断点'],
        ]
      : [
          ['#278a7a', '已累积面积'],
          ['#685499', '截断积分'],
          ...(isFinite(L) ? [['#c15417', '极限']] : []),
        ],
  };
}
