const tex = String.raw;
export const { PI: p } = Math;
const { sin, cos, tan, asin, acos, atan, sqrt, log, exp, abs } = Math;
const sec = (t) => 1 / cos(t),
  csc = (t) => 1 / sin(t),
  cot = (t) => cos(t) / sin(t);
const secInv = (x) => acos(1 / x),
  cscInv = (x) => asin(1 / x);
const wave = { range: [-p, p], angle: true, start: p / 4 };
const around = {
  ...wave,
  parts: [
    [-p, -p / 2 - 0.34],
    [-p / 2 + 0.34, p / 2 - 0.34],
    [p / 2 + 0.34, p],
  ],
  singular: [-p / 2, p / 2],
  domain: tex`\cos x\ne0`,
};
const sides = {
  ...wave,
  parts: [
    [-p + 0.34, -0.34],
    [0.34, p - 0.34],
  ],
  singular: [-p, 0, p],
  domain: tex`\sin x\ne0`,
};
const inside = {
  range: [-1.18, 1.18],
  parts: [[-0.97, 0.97]],
  singular: [-1, 1],
  domain: tex`|x|<1`,
  start: 0.5,
};
function outside(a) {
  return {
    range: [-3 * a, 3 * a],
    parts: [
      [-3 * a, -1.04 * a],
      [1.04 * a, 3 * a],
    ],
    singular: [-a, a],
    domain: a === 1 ? '|x|>1' : tex`|x|>\tfrac12`,
    start: 1.4 * a,
  };
}
const logs = {
  range: [-4, 4],
  parts: [
    [-4, -0.48],
    [0.48, 4],
  ],
  singular: [0],
  domain: tex`x\ne 0`,
  start: 1,
};
const R = { range: [-3, 3], start: 0.75 };
function curve(expr, primitive, f, F, opts) {
  return { expr, primitive, f, F, ...opts };
}
function flip(q) {
  const neg = (s) => (s.startsWith('-') ? s.slice(1) : '-' + s);
  return { ...q, primitive: neg(q.primitive), expr: neg(q.expr), f: (x) => -q.f(x), F: (x) => -q.F(x) };
}
const derivatives = [
  curve(tex`\cos x`, tex`\sin x`, cos, sin, wave),
  curve(tex`-\sin x`, tex`\cos x`, (x) => -sin(x), cos, wave),
  curve(tex`\sec^2x`, tex`\tan x`, (x) => sec(x) ** 2, tan, around),
  curve(tex`-\csc x\cot x`, tex`\csc x`, (x) => -csc(x) * cot(x), csc, sides),
  curve(tex`\sec x\tan x`, tex`\sec x`, (x) => sec(x) * tan(x), sec, around),
  curve(tex`-\csc^2x`, tex`\cot x`, (x) => -(csc(x) ** 2), cot, sides),
];
const integrals = derivatives.map((q, i) => (i === 1 || i === 5 ? flip(q) : q));
const ias = (x) => 1 / sqrt(1 - x * x),
  iasc = (x) => 1 / (abs(x) * sqrt(x * x - 1)),
  iat = (x) => 1 / (1 + x * x);
const inverse = [
  curve(tex`\frac{1}{\sqrt{1-x^2}}`, tex`\arcsin x`, ias, asin, inside),
  curve(tex`-\frac{1}{\sqrt{1-x^2}}`, tex`\arccos x`, (x) => -ias(x), acos, inside),
  curve(tex`\frac{1}{|x|\sqrt{x^2-1}}`, tex`\operatorname{arcsec}x`, iasc, secInv, outside(1)),
  curve(
    tex`-\frac{1}{|x|\sqrt{x^2-1}}`,
    tex`\operatorname{arccsc}x`,
    (x) => -iasc(x),
    cscInv,
    outside(1)
  ),
  curve(tex`\frac{1}{1+x^2}`, tex`\arctan x`, iat, atan, R),
  curve(
    tex`-\frac{1}{1+x^2}`,
    tex`\operatorname{arccot}x`,
    (x) => -iat(x),
    (x) => p / 2 - atan(x),
    R
  ),
];
const trigNames = ['sin', 'cos', 'tan', 'csc', 'sec', 'cot'];
const invNames = ['arcsin', 'arccos', 'arcsec', 'arccsc', 'arctan', 'arccot'];
const choices = (names, curves) => ({ names, curves });
const adjust = (a) =>
  curve(
    tex`\cos(ax)`,
    a === 0 ? 'x' : tex`\frac{\sin(ax)}{a}`,
    (x) => cos(a * x),
    (x) => (a === 0 ? x : sin(a * x) / a),
    {
      ...wave,
      a,
      form: tex`a=${a}`,
      steps: a === 0 ? [tex`\cos(0x)=1`] : [tex`\frac{d}{dx}\sin(ax)=a\cos(ax)`],
    }
  );
const b = 5 ** -0.25;
const compound = curve(
  tex`\frac{20x^3}{\sqrt{1-25x^8}}`,
  tex`\arcsin(5x^4)`,
  (x) => (20 * x ** 3) / sqrt(1 - 25 * x ** 8),
  (x) => asin(5 * x ** 4),
  {
    range: [-0.78, 0.78],
    parts: [[-0.65, 0.65]],
    start: 0.5,
    domain: tex`|x|<5^{-1/4}`,
    singular: [-b, b],
    steps: [tex`u=5x^4,\quad u'=20x^3`],
  }
);
const atan3 = curve(
  tex`\frac{3}{9x^2+1}`,
  tex`\arctan(3x)`,
  (x) => 3 / (1 + 9 * x * x),
  (x) => atan(3 * x),
  { range: [-2, 2], start: 0.33, steps: [tex`u=3x,\quad u'=3`] }
);
const scaled = curve(
  tex`\frac{-1}{|x|\sqrt{4x^2-1}}`,
  tex`\operatorname{arccsc}(2x)`,
  (x) => -2 * iasc(2 * x),
  (x) => cscInv(2 * x),
  { ...outside(0.5), steps: [tex`u=2x,\quad |u|=2|x|`, tex`f(x)=\frac{-2}{|2x|\sqrt{(2x)^2-1}}`] }
);
const question = (label, title, hint, source, settings = {}) => ({
  label,
  title,
  hint,
  source,
  ...settings,
});
const recap = '拖动橙点。蓝色曲线在这一点的高度，等于紫色曲线在同一位置的切线斜率。';
const sideHint = '试试横轴两侧。每个定义区间可独立选择积分常数，定积分的两端须选在同一段内。';
const long = [
  question('导数', '六个三角函数的导数', recap, choices(trigNames, derivatives), { recall: true }),
  question(
    '积分',
    '六个三角积分',
    '切换公式并移动橙点。原函数向上或向下平移时，斜率不变。',
    choices(trigNames, integrals)
  ),
  question(
    '换元',
    '内层是 ax',
    '改变 a，观察波形的周期和原函数的振幅。试试 a = 0，此时被积函数恒为 1。',
    adjust(2),
    { tune: true }
  ),
  question(
    '1',
    '两个负号的作用',
    '蓝色曲线在横轴下方时，原函数递减。在 0 的两边观察切线方向。',
    curve(
      tex`-5\sin x`,
      tex`5\cos x`,
      (x) => -5 * sin(x),
      (x) => 5 * cos(x),
      { ...wave, steps: [tex`\int -5\sin x\,dx=-5\int\sin x\,dx`] }
    )
  ),
  question(
    '2',
    '倒数与原式的定义域',
    '空心点表示原式没有定义。化简为余弦后，仍须保留原来的定义域。',
    curve(
      tex`\frac{2}{\sec x}`,
      tex`2\sin x`,
      (x) => 2 * cos(x),
      (x) => 2 * sin(x),
      {
        ...around,
        holes: true,
        parts: [
          [-p, -p / 2 - 0.003],
          [-p / 2 + 0.003, p / 2 - 0.003],
          [p / 2 + 0.003, p],
        ],
        steps: [tex`\frac{1}{\sec x}=\cos x`],
      }
    )
  ),
  question(
    '3',
    '用特殊角求定积分',
    '从下限开始拖动，观察面积先减后增。绿色部分与红色部分按符号相加。',
    curve(
      tex`-2\cos x`,
      tex`-2\sin x`,
      (x) => -2 * cos(x),
      (x) => -2 * sin(x),
      {
        ...wave,
        range: [0, p],
        start: p,
        integral: [p / 4, p, tex`\pi/4`, tex`\pi`],
        answer: tex`0-(-\sqrt2)=\sqrt2`,
      }
    )
  ),
  question(
    '4',
    '两个端点都无界',
    '拖小 ε，两侧同时逼近端点。阴影越来越大。图中裁去过高部分，数值仍按完整区间计算。',
    curve(
      tex`\sec^2(2x)`,
      tex`\tfrac12\tan(2x)`,
      (x) => sec(2 * x) ** 2,
      (x) => 0.5 * tan(2 * x),
      {
        range: [0, (3 * p) / 4 + 0.12],
        angle: true,
        parts: [[p / 4 + 0.1, (3 * p) / 4 - 0.1]],
        singular: [p / 4, (3 * p) / 4],
        start: p / 2,
        improper: true,
        integral: [p / 4, (3 * p) / 4, tex`\pi/4`, tex`3\pi/4`],
        domain: tex`\tfrac\pi4<x<\tfrac{3\pi}4`,
        answer: tex`\lim_{\varepsilon\to0^+}\cot(2\varepsilon)=+\infty`,
      }
    )
  ),
  question(
    '5',
    '把 4x 看作一个角',
    '区间中正割为正，正切非正。有向面积也非正。观察原函数两端的高度差。',
    curve(
      tex`\sec(4x)\tan(4x)`,
      tex`\tfrac14\sec(4x)`,
      (x) => sec(4 * x) * tan(4 * x),
      (x) => sec(4 * x) / 4,
      {
        range: [-p / 12, p / 24],
        start: 0,
        integral: [-p / 16, 0, tex`-\pi/16`, '0'],
        steps: [tex`(\sec(4x))'=4\sec(4x)\tan(4x)`],
        answer: tex`\tfrac14(1-\sqrt2)`,
      }
    )
  ),
  question(
    '反三角',
    '反三角函数的导数',
    '选择函数后，先观察定义域，再比较切线斜率的正负。',
    choices(invNames, inverse),
    { recall: true }
  ),
  question(
    '6',
    '负号与反余弦',
    '比较反余弦与负的反正弦，两者仅相差 π/2。',
    choices(['arccos', '−arcsin'], [inverse[1], flip(inverse[0])])
  ),
  question('7', '分母是平方和', '把 3x 作为内层。原函数在原点增长最快，此处斜率为 3。', atan3),
  question('8', '绝对值与两个分支', sideHint, scaled),
  question('9', '识别复合根式', '选择正负相反的两个 x，比较原函数的高度和切线斜率。', compound),
  question(
    '小结',
    '用链式法则检查原函数',
    '从第 7 至 9 题中选择一个例子，检查内层的导数怎样出现在分子中。',
    choices(['第 7 题', '第 8 题', '第 9 题'], [atan3, scaled, compound]),
    { summary: true }
  ),
];
const expRule = (a, name) =>
  curve(
    name + '^x',
    a === Math.E ? 'e^x' : tex`\frac{${name}^x}{\ln ${name}}`,
    (x) => a ** x,
    (x) => a ** x / log(a),
    { range: [-2, 1.5], start: 0.5, steps: [tex`(${name}^x)'=${name}^x\ln ${name}`] }
  );
const logQ = curve(
  tex`1-\frac5x`,
  tex`x-5\ln|x|`,
  (x) => 1 - 5 / x,
  (x) => x - 5 * log(abs(x)),
  logs
);
const standard = [
  question(
    '常数',
    '积分常数与原函数族',
    '改变 C 时，每条切线的斜率保持不变。选择 C = 1，就选定一条具体的原函数。',
    curve(
      '2x',
      'x^2',
      (x) => 2 * x,
      (x) => x * x,
      { ...R, c: 1 }
    ),
    { family: true }
  ),
  question(
    '指数',
    '指数函数的原函数',
    '选择底数。底数在 0 和 1 之间时，对数为负。用切线检查原函数仍然递增。',
    choices(
      ['e', '2', '1/2', '7'],
      [expRule(Math.E, 'e'), expRule(2, '2'), expRule(0.5, tex`(1/2)`), expRule(7, '7')]
    )
  ),
  question('1', '指数积分', '求导会多出常数 ln 7，积分时需要把它除掉。', expRule(7, '7')),
  question(
    '2',
    '初值确定常数',
    '改变 C 使原函数通过图中的目标点。虚线是未平移的原函数。',
    curve(
      tex`e^x-2x^2`,
      tex`e^x-\tfrac23x^3`,
      (x) => exp(x) - 2 * x * x,
      (x) => exp(x) - (2 * x ** 3) / 3,
      { range: [-1.4, 2.5], start: 0, initial: [0, 4, 3], condition: 'F(0)=4' }
    )
  ),
  question('3', '对数与两个区间', sideHint, { ...logQ, steps: [tex`\int \frac1x\,dx=\ln|x|+C`] }),
  question(
    '4',
    '从初值选定对数分支',
    '初值的横坐标为正。移动 C，让原函数通过目标点，再检查导数。',
    curve(
      tex`\frac2x+\frac6{x^2}`,
      tex`2\ln x-\frac6x`,
      (x) => 2 / x + 6 / (x * x),
      (x) => 2 * log(x) - 6 / x,
      {
        range: [0, 5],
        parts: [[0.65, 5]],
        singular: [0],
        domain: 'x>0',
        start: 1,
        initial: [1, -7, -1],
        condition: 'F(1)=-7',
      }
    )
  ),
  question(
    '三角',
    '六条三角积分公式',
    recap,
    choices(
      trigNames,
      integrals.map((q, i) => (i === 3 ? flip(q) : q))
    )
  ),
  question(
    '5',
    '正割平方的原函数',
    '比较上图高度与下图斜率。两条竖直渐近线之间的正切函数始终递增。',
    curve(
      tex`3\sec^2x`,
      tex`3\tan x`,
      (x) => 3 * sec(x) ** 2,
      (x) => 3 * tan(x),
      around
    )
  ),
  question(
    '6',
    '指定三角函数的初值',
    '选定 C 使曲线通过目标点。比较横坐标为 π/2 和 π 时的切线斜率。',
    curve(
      tex`1-\sin x`,
      tex`x+\cos x`,
      (x) => 1 - sin(x),
      (x) => x + cos(x),
      { ...wave, range: [0, 2 * p], start: p, initial: [p, p - 2, -1], condition: tex`F(\pi)=\pi-2` }
    )
  ),
  question(
    '反三角',
    '反三角函数的导数',
    '分母决定了导数的定义域。比较反正弦、反正割与反正切。',
    choices(['arcsin', 'arcsec', 'arctan'], [inverse[0], inverse[2], inverse[4]]),
    { recall: true }
  ),
  question('7', '识别反正弦', '观察原函数的斜率，在区间内部为正，靠近左右端点时越来越大。', inverse[0]),
  question('8', '识别反正割', sideHint, inverse[2]),
  question(
    '9',
    '把分子逐项除以 x',
    '先把分式拆成三项。切换左右分支，观察原函数在 0 附近的趋势。',
    curve(
      tex`\frac{3x^2+x-2}{x}`,
      tex`\tfrac32x^2+x-2\ln|x|`,
      (x) => 3 * x + 1 - 2 / x,
      (x) => 1.5 * x * x + x - 2 * log(abs(x)),
      {
        ...logs,
        range: [-2, 2],
        parts: [
          [-2, -0.2],
          [0.2, 2],
        ],
        steps: [tex`f(x)=3x+1-2/x`],
      }
    )
  ),
  question(
    '10',
    '展开后逐项积分',
    '先展开乘积，再对两项分别使用幂法则。在 0 处只能观察右侧斜率。',
    curve(
      tex`3x(\sqrt x+x^2)`,
      tex`\tfrac65x^{5/2}+\tfrac34x^4`,
      (x) => 3 * x * (sqrt(x) + x * x),
      (x) => 1.2 * x ** 2.5 + 0.75 * x ** 4,
      { range: [0, 2], start: 1, domain: tex`x\ge0`, steps: [tex`f(x)=3x^{3/2}+3x^3`] }
    )
  ),
];
function chapter(edition, topic, list, routes) {
  return list.map((row, i) => {
    const route = routes ? routes[i] : String(i + 1);
    return {
      ...row,
      hash: '#' + edition + '/' + topic + '/' + route,
      edition,
      topic,
      group: route.split('/')[0],
    };
  });
}
export const lessons = {
  long: chapter('long', '9.2', long),
  standard: chapter('standard', '6.8', standard, [
    '1',
    '2',
    '3/a',
    '3/b',
    '4/a',
    '4/b',
    '5',
    '6/a',
    '6/b',
    '7',
    '8/a',
    '8/b',
    '9/a',
    '9/b',
  ]),
};
export function resolve(hash) {
  const rows = hash.startsWith('#standard/') ? lessons.standard : lessons.long;
  return rows.find((r) => r.hash === hash || r.hash === hash + '/a') || rows[0];
}
export function model(row, index = 0, a = 2) {
  const q = row.tune ? adjust(a) : row.source.curves?.[index] || row.source;
  return { ...row, ...q, parts: q.parts || [q.range], names: row.source.names };
}
