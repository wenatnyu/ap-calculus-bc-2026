// Each piece supplies the actual endpoints of a slice, in increasing order.
// A second pair represents a disconnected slice, not a negative contribution.
const { sqrt, log, exp, abs, min, max } = Math;
const root = (x) => sqrt(max(0, x));
const zero = () => 0;
const part = (a, b, expression, left, right, options = {}) => ({
  a,
  b,
  expression,
  segments: (t) => [[left(t), right(t)]],
  ...options,
});
const curve = (formula, fn, lo, hi) => ({ formula, fn, lo, hi });
const tex = String.raw;
const firstBound = (x) => 2 - x * x;
const sideBound = (y) => 3 - y * y;
const f = (x) => 3 * x ** 3 - x * x - 10 * x,
  g = (x) => -x * x + 2 * x;
function solve(fn, lo, hi, target = 0) {
  const inc = fn(lo) < fn(hi);
  for (let i = 0; i < 51; i++) {
    const mid = (lo + hi) / 2;
    if (fn(mid) < target === inc) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}
const criticalL = (1 - sqrt(91)) / 9,
  criticalR = (1 + sqrt(91)) / 9;
const bottom = f(criticalR),
  top = f(criticalL);
const axes = [
  [f, [-2, criticalL, criticalR, 2]],
  [g, [-2, 1, 2]],
];
// The cubic is invertible on each monotone arc. Find the actual intervals
// inside the two lobes instead of bridging the gap between them.
function cubicSegments(y) {
  const cuts = [-2, 2],
    result = [];
  for (const [fn, ends] of axes) {
    for (let j = 1; j < ends.length; j++) {
      const l = ends[j - 1],
        r = ends[j];
      if ((fn(l) - y) * (fn(r) - y) <= 0) cuts.push(solve(fn, l, r, y));
    }
  }
  cuts.sort((a, b) => a - b);
  for (let i = 1; i < cuts.length; i++) {
    let l = cuts[i - 1],
      r = cuts[i],
      mid = (l + r) / 2;
    if (r - l < 1e-9 || (f(mid) - y) * (g(mid) - y) > 0) continue;
    const prev = result.at(-1);
    if (prev && abs(prev[1] - l) < 1e-8) prev[1] = r;
    else result.push([l, r]);
  }
  return result;
}
const gap = (x) => log(x) - x / 2 + 2;
const alpha = solve(gap, 0.01, 2),
  beta = solve(gap, 2, 10);
const primitive = (x) => x * log(x) + x - (x * x) / 4;
const a = (1 + sqrt(3)) / 2,
  h = 1 - sqrt(3) / 2,
  r = sqrt(2);
const logValue = primitive(beta) - primitive(alpha);
const sq = (t) => t * t;
const piecewise = tex`\sqrt{2-y}`;
const r3 = tex`\sqrt{3-x}`;
const half = (x) => 2 * root(x);
const scaled = (x) => sq(x) / 4;
const tripleTop = (x) => 1 + 1.5 * x,
  tripleBottom = (x) => sq(x - 1);
const three = (x) => 2 - 0.5 * sq(x);
const outer = (y) => root(4 - 2 * y);

export const regions = {
  intro: {
    title: '从曲线下方到两曲线之间',
    en: 'Area between curves',
    hint: '公式示例。用上边界减下边界，得到竖直切片的高度。切换方向，观察同一片阴影。',
    curves: [curve('y=x+2', (x) => x + 2), curve('y=x', (x) => x)],
    walls: ['x=0', 'x=3'],
    x: [
      part(
        0,
        3,
        '(x+2)-x',
        (x) => x,
        (x) => x + 2
      ),
    ],
    y: [
      part(0, 2, 'y', zero, (y) => y),
      part(
        2,
        3,
        '2',
        (y) => y - 2,
        (y) => y
      ),
      part(
        3,
        5,
        '5-y',
        (y) => y - 2,
        () => 3
      ),
    ],
    exact: '6',
    value: 6,
  },
  bounded: {
    title: '给定左右边界',
    en: 'Vertical boundaries',
    hint: '切片穿过横轴时，仍然用上端坐标减下端坐标。水平切片经过三个不同的区间。',
    curves: [curve('y=x^2+2', (x) => x * x + 2), curve('y=-x', (x) => -x)],
    walls: ['x=0', 'x=1'],
    x: [
      part(
        0,
        1,
        '(x^2+2)-(-x)',
        (x) => -x,
        (x) => x * x + 2
      ),
    ],
    y: [
      part(
        -1,
        0,
        '1+y',
        (y) => -y,
        () => 1
      ),
      part(0, 2, '1', zero, () => 1),
      part(
        2,
        3,
        tex`1-\sqrt{y-2}`,
        (y) => root(y - 2),
        () => 1
      ),
    ],
    exact: tex`\frac{17}{6}`,
    value: 17 / 6,
  },
  intersections: {
    title: '由交点确定积分限',
    en: 'Intersections as limits',
    hint: '两个交点确定竖切的起点和终点。横切时，右边界在 y = 1 处从直线换成抛物线。',
    curves: [curve('y=2-x^2', firstBound), curve('y=x', (x) => x)],
    x: [part(-2, 1, '2-x^2-x', (x) => x, firstBound)],
    y: [
      part(
        -2,
        1,
        'y+' + piecewise,
        (y) => -root(2 - y),
        (y) => y
      ),
      part(
        1,
        2,
        '2' + piecewise,
        (y) => -root(2 - y),
        (y) => root(2 - y)
      ),
    ],
    dots: [
      [-2, -2],
      [1, 1],
    ],
    exact: tex`\frac{9}{2}`,
    value: 9 / 2,
  },
  quadrant: {
    title: '第一象限的分段边界',
    en: 'One region, two directions',
    hint: '第一象限内，下边界从横轴换成直线。改用水平切片，左端始终在根号曲线上，右端始终在直线上。',
    curves: [curve(tex`y=\sqrt{x}`, root, 0), curve('y=x-6', (x) => x - 6), curve('y=0', zero, 0, 6)],
    x: [part(0, 6, tex`\sqrt{x}`, zero, root), part(6, 9, tex`\sqrt{x}-(x-6)`, (x) => x - 6, root)],
    y: [part(0, 3, '(y+6)-y^2', sq, (y) => y + 6)],
    dots: [
      [0, 0],
      [6, 0],
      [9, 3],
    ],
    exact: tex`\frac{27}2`,
    value: 13.5,
    start: 0.79,
  },
  crossing: {
    title: '两条曲线交换位置',
    en: 'Two enclosed regions',
    hint: '两块区域分别在原点左、右两侧。曲线交换上下位置时，切片长度仍为非负数。',
    curves: [curve('f(x)=3x^3-x^2-10x', f), curve('g(x)=-x^2+2x', g)],
    x: [part(-2, 0, 'f(x)-g(x)', g, f), part(0, 2, 'g(x)-f(x)', f, g)],
    y: [{ a: bottom, b: top, from: 'm', to: 'M', segments: cubicSegments, expression: 'L(y)' }],
    yNote: tex`m\approx ${bottom.toFixed(4)},\quad M\approx ${top.toFixed(4)}`,
    dots: [
      [-2, -8],
      [0, 0],
      [2, 0],
    ],
    exact: '24',
    value: 24,
    start: 0.27,
  },
  sideways: {
    title: '侧向抛物线与直线',
    en: 'Horizontal slices',
    hint: '横切时，右边界始终是抛物线。竖切时，上边界在 x = 2 处改变。',
    curves: [curve('x=3-y^2', sideBound), curve('x=y+1', (y) => y + 1)],
    verticalGraph: true,
    x: [
      part(
        -1,
        2,
        'x-1+' + r3,
        (x) => -root(3 - x),
        (x) => x - 1
      ),
      part(
        2,
        3,
        '2' + r3,
        (x) => -root(3 - x),
        (x) => root(3 - x)
      ),
    ],
    y: [part(-2, 1, '(3-y^2)-(y+1)', (y) => y + 1, sideBound)],
    dots: [
      [-1, -2],
      [2, 1],
    ],
    exact: tex`\frac92`,
    value: 4.5,
  },
  log: {
    title: '保留交点的精度',
    en: 'Numerical intersections',
    hint: '积分时使用未舍入的两个交点。横切时，左端在指数形式的曲线上，右端在直线上。',
    curves: [curve(tex`y=\ln x`, log, 0.025), curve(tex`y=\tfrac{x}{2}-2`, (x) => x / 2 - 2)],
    x: [part(alpha, beta, tex`\ln x-\tfrac{x}{2}+2`, (x) => x / 2 - 2, log, { from: 'a', to: 'b' })],
    y: [
      part(log(alpha), log(beta), '2(y+2)-e^y', exp, (y) => 2 * (y + 2), {
        from: '\\ln a',
        to: '\\ln b',
      }),
    ],
    dots: [
      [alpha, log(alpha)],
      [beta, log(beta)],
    ],
    note: tex`a\approx0.145552,\quad b\approx8.210933`,
    value: logValue,
  },
  bisect: {
    title: '一条直线平分面积',
    en: 'Bisecting a region',
    hint: '拖动橙线，观察两边面积的占比。横坐标的中点能平分面积吗？点击「平分面积」检验。',
    curves: [curve(tex`y=2\sqrt{x}`, half, 0), curve(tex`y=\tfrac{x^2}{4}`, scaled)],
    x: [part(0, 4, tex`2\sqrt{x}-\tfrac{x^2}{4}`, scaled, half)],
    y: [part(0, 4, tex`2\sqrt{y}-\tfrac{y^2}{4}`, scaled, half)],
    dots: [
      [0, 0],
      [4, 4],
    ],
    exact: tex`\frac{16}3`,
    value: 16 / 3,
  },
  triple: {
    title: '同一区域，两种切法',
    en: 'Three boundary curves',
    hint: '竖切只需改换一次上边界。横切时先换右边界，再换左边界。点击分段区间观察每次变化。',
    curves: [
      curve('y=2-x^2', firstBound),
      curve('y=(x-1)^2', tripleBottom),
      curve(tex`y=\tfrac32 x+1`, tripleTop),
    ],
    x: [
      part(0, 0.5, tex`\tfrac32x+1-(x-1)^2`, tripleBottom, tripleTop, { to: '1/2' }),
      part(0.5, a, '2-x^2-(x-1)^2', tripleBottom, firstBound, { from: '1/2', to: 'a' }),
    ],
    y: [
      part(
        0,
        h,
        tex`2\sqrt{y}`,
        (y) => 1 - root(y),
        (y) => 1 + root(y),
        { to: 'h' }
      ),
      part(
        h,
        1,
        tex`\sqrt{2-y}-(1-\sqrt{y})`,
        (y) => 1 - root(y),
        (y) => root(2 - y),
        { from: 'h' }
      ),
      part(
        1,
        1.75,
        tex`\sqrt{2-y}-\tfrac23(y-1)`,
        (y) => (2 * (y - 1)) / 3,
        (y) => root(2 - y),
        { to: '7/4' }
      ),
    ],
    note: tex`a=\tfrac{1+\sqrt3}{2},\quad h=1-\tfrac{\sqrt3}{2}`,
    dots: [
      [0, 1],
      [0.5, 1.75],
      [a, h],
    ],
    exact: tex`\frac{19}{48}+\frac{\sqrt{3}}2`,
    value: 19 / 48 + sqrt(3) / 2,
  },
  three: {
    title: '三个区域的总面积',
    en: 'Three shaded regions',
    hint: '两端的直线在上方，中间的抛物线在上方。选择水平切片时，下方的两段宽度需要相加。',
    curves: [curve(tex`y=2-\tfrac12 x^2`, three), curve('y=1', () => 1)],
    walls: ['x=-2', 'x=2'],
    x: [
      part(-2, -r, tex`\tfrac{x^2}2-1`, three, () => 1, { to: '-\\sqrt2' }),
      part(-r, r, tex`1-\tfrac{x^2}2`, () => 1, three, { from: '-\\sqrt2', to: '\\sqrt2' }),
      part(r, 2, tex`\tfrac{x^2}2-1`, three, () => 1, { from: '\\sqrt2' }),
    ],
    y: [
      {
        a: 0,
        b: 1,
        expression: tex`4-2\sqrt{4-2y}`,
        segments: (y) => [
          [-2, -outer(y)],
          [outer(y), 2],
        ],
      },
      part(1, 2, tex`2\sqrt{4-2y}`, (y) => -outer(y), outer),
    ],
    dots: [
      [-r, 1],
      [r, 1],
    ],
    exact: tex`\frac{8\sqrt{2}-4}{3}`,
    value: (8 * r - 4) / 3,
    start: 0.38,
  },
};
const entry = (id, num, dir = 'x', variant) => ({ id, num, dir, variant, region: regions[id] });
export const chapters = {
  11.1: {
    edition: 'long',
    name: '曲线间面积',
    items: [
      entry('intro', '回顾'),
      entry('bounded', '1'),
      entry('intersections', '2'),
      entry('quadrant', '3'),
      entry('crossing', '4'),
      entry('sideways', '5', 'y'),
      entry('quadrant', '小结', 'y', 'summary'),
    ],
  },
  8.4: {
    edition: 'standard',
    name: '竖直切片',
    items: [
      entry('intro', '回顾'),
      entry('bounded', '1'),
      entry('intersections', '2'),
      entry('quadrant', '3'),
      entry('log', '4'),
      entry('bisect', '5'),
    ],
  },
  8.5: {
    edition: 'standard',
    name: '水平切片',
    items: [entry('quadrant', '1', 'y'), entry('sideways', '2', 'y'), entry('triple', '3', 'y')],
  },
  8.6: {
    edition: 'standard',
    name: '多次相交',
    items: [
      entry('crossing', '1a', 'x', 'points'),
      entry('crossing', '1b', 'x', 'pieces'),
      entry('crossing', '|Δ|', 'x', 'absolute'),
      entry('three', '2'),
    ],
  },
};
export function lengthAt(piece, t) {
  return piece.segments(t).reduce((s, [l, r]) => s + Math.max(0, r - l), 0);
}
export function resolve(hash) {
  const [edition, topic, g] = hash.replace(/^#/, '').split('/');
  const item =
    Object.hasOwn(chapters, topic) &&
    chapters[topic].edition === edition &&
    chapters[topic].items[Number(g) - 1];
  return item
    ? { topic, index: Number(g) - 1, item }
    : { topic: '11.1', index: 3, item: chapters['11.1'].items[3] };
}
