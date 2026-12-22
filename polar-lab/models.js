const { PI: p, sin, cos, atan, abs, min, max, hypot } = Math;
const T = String.raw;
export const turn = 2 * p;
const alpha = atan(2);
const coordinate = {
  kind: 'point',
  example: true,
  mode: 'project',
  radius: 3,
  at: p / 4,
  formula: T`P(r,\theta)`,
  principle: [T`x=r\cos\theta,\quad y=r\sin\theta`, T`(r,\theta)\equiv(-r,\theta+\pi)`],
};
const tangentRule = [
  T`x'=r'\cos\theta-r\sin\theta`,
  T`y'=r'\sin\theta+r\cos\theta`,
  T`\dfrac{dy}{dx}=\dfrac{y'}{x'},\quad x'\ne0`,
];
const lima = {
  kind: 'slope',
  mode: 'tangent',
  formula: T`r=1+2\sin\theta`,
  r: (t) => 1 + 2 * sin(t),
  d: (t) => 2 * cos(t),
  principle: tangentRule,
  at: 0,
};
const curve = [
  {
    ...coordinate,
    label: '引例',
    title: '有向半径与极角',
    mode: 'trace',
    at: p / 6,
    answer: [T`P=(r\cos\theta,r\sin\theta)`, '半径为负时，点位于极角射线的反向延长线上。'],
    hint: '拖动橙点或改变半径。点「负半径」只改变半径的符号，再试试「同一点」同时改变角度与符号。',
  },
  {
    ...coordinate,
    label: '换算',
    title: '极坐标与直角坐标',
    at: (2 * p) / 3,
    answer: [
      T`r^2=x^2+y^2`,
      T`\tan\theta=y/x,\qquad x\ne0`,
      '选择正半径时，用点的象限确定角度。极点的极角不唯一。',
    ],
    hint: '水平和竖直虚线给出两个投影。拖动点经过不同象限，用「同一点」观察同一位置的另一组极坐标。',
  },
  {
    route: '3/a',
    kind: 'line',
    label: '1',
    title: '极坐标中的竖直线',
    formula: T`r\cos\theta=-4`,
    r: (t) => -4 / cos(t),
    d: (t) => (-4 * sin(t)) / cos(t) ** 2,
    range: [(3 * p) / 4, (5 * p) / 4],
    at: (5 * p) / 6,
    principle: [T`x=r\cos\theta`, T`r=-4\sec\theta`],
    answer: [T`x=-4`],
    hint: '在可见的这段直线上拖动动点。极角和半径都在变，横坐标始终等于 −4。',
  },
  {
    route: '3/b',
    kind: 'line',
    label: '2',
    title: '配方后找圆心',
    formula: T`4r\cos\theta=r^2`,
    r: (t) => 4 * cos(t),
    d: (t) => -4 * sin(t),
    range: [-p / 2, p / 2],
    at: p / 4,
    principle: [T`4x=x^2+y^2`, T`r=4\cos\theta`],
    answer: [T`4x=x^2+y^2`, T`(x-2)^2+y^2=4`, T`C=(2,0),\quad R=2`],
    hint: '圆经过极点。从 −π/2 扫到 π/2 就能描完整圆。用投影检验圆上每一点。',
  },
  {
    route: '3/c',
    kind: 'line',
    label: '3',
    title: '清除分母得到直线',
    formula: T`r=\dfrac{4}{2\cos\theta-\sin\theta}`,
    r: (t) => 4 / (2 * cos(t) - sin(t)),
    d: (t) => (4 * (2 * sin(t) + cos(t))) / (2 * cos(t) - sin(t)) ** 2,
    range: [-p / 2, p / 4],
    at: -p / 4,
    principle: [T`2r\cos\theta-r\sin\theta=4`],
    answer: [T`2x-y=4`, T`y=2x-4`],
    hint: '图上只取直线的一段。观察两个坐标的变化，x 每增加 1，y 就增加 2。',
  },
  {
    ...lima,
    route: '4',
    example: true,
    label: '斜率',
    title: '极角也是参数',
    at: p / 4,
    answer: [
      ...tangentRule,
      T`\dfrac{dy}{dx}=\dfrac{r'\sin\theta+r\cos\theta}{r'\cos\theta-r\sin\theta}`,
    ],
    hint: '固定一个极角，比较半径变化率与曲线斜率。橙色切线的方向由横纵两个参数导数共同决定。',
  },
  {
    ...lima,
    route: '5',
    label: '4',
    title: '指定角度的切线',
    answer: [
      T`r(0)=1,\quad r'(0)=2`,
      T`x'(0)=2,\quad y'(0)=1`,
      T`\left.\dfrac{dy}{dx}\right|_0=\dfrac12`,
      T`y=\tfrac12(x-1)`,
    ],
    hint: '从极角为零处出发。注意半径在增大，但曲线斜率需要用纵向变化率除以横向变化率。',
  },
  {
    route: '6',
    kind: 'slope',
    mode: 'tangent',
    label: '5',
    title: '水平、竖直与尖点',
    formula: T`r=1-\sin\theta`,
    r: (t) => 1 - sin(t),
    d: (t) => -cos(t),
    at: p / 6,
    cusp: p / 2,
    horizontal: [p / 6, (5 * p) / 6, (3 * p) / 2],
    vertical: [(7 * p) / 6, (11 * p) / 6],
    principle: [T`x'=-(1-\sin\theta)(1+2\sin\theta)`, T`y'=\cos\theta(1-2\sin\theta)`],
    answer: [
      T`\mathrm H:\theta=\tfrac{\pi}{6},\,\tfrac{5\pi}{6},\,\tfrac{3\pi}{2}`,
      T`\mathrm V:\theta=\tfrac{7\pi}{6},\,\tfrac{11\pi}{6}`,
      T`\theta=\tfrac\pi2:\quad x'=y'=0`,
      T`\dfrac{x}{y}=\cot\theta\longrightarrow0`,
      '尖点另有竖直切线 x = 0。',
    ],
    hint: '重复点「水平」或「竖直」可轮换切点。尖点处两个参数导数都为零，要利用邻点与极点的割线判断。',
  },
];
const sector = {
  label: '扇形',
  title: '窄扇形的面积和',
  example: true,
  mode: 'sectors',
  parts: 5,
  formula: T`r=3+\cos4\theta`,
  r: (t) => 3 + cos(4 * t),
  range: [p / 12, (5 * p) / 12],
  trace: [p / 12, (5 * p) / 12],
  principle: [
    T`A_{\rm sector}=\tfrac12 r^2\theta`,
    T`\Delta\theta=\tfrac{\beta-\alpha}n`,
    T`S_n=\tfrac12\sum_{i=1}^n r(\theta_i)^2\Delta\theta`,
  ],
  answer: [
    T`\Delta A_i\approx\tfrac12r(\theta_i)^2\Delta\theta`,
    T`A\approx\sum_{i=1}^n\Delta A_i`,
  ],
  hint: '用每片中点处的半径画扇形。增加片数，比较扇形和与真实面积的差。',
};
const areaRule = [T`A=\tfrac12\int_\alpha^\beta r^2\,d\theta`];
const area = [
  sector,
  {
    ...sector,
    label: '定理',
    title: '从扇形和到定积分',
    parts: 16,
    principle: [...areaRule, T`A=\lim_{n\to\infty}S_n`],
    answer: [
      T`\lim_{n\to\infty}\tfrac12\sum_{i=1}^n r(\theta_i)^2\Delta\theta`,
      T`=\tfrac12\int_\alpha^\beta r^2\,d\theta`,
    ],
    hint: '图中半径连续且非负。将扇形细分，再切换到「扫面积」，观察误差是否在缩小。',
  },
  {
    label: '1',
    title: '绕圆一周的角区间',
    formula: T`r=5\sin\theta`,
    r: (t) => 5 * sin(t),
    range: [0, p],
    trace: [0, p],
    repeat: true,
    principle: [T`r(0)=r(\pi)=0`, T`A=\tfrac12\int_0^\pi25\sin^2\theta\,d\theta`],
    answer: [
      T`x^2+(y-\tfrac52)^2=\tfrac{25}4`,
      T`A=\tfrac12\int_0^\pi25\sin^2\theta\,d\theta`,
      T`=\dfrac{25\pi}{4}`,
    ],
    hint: '试试「两圈」。从 π 到 2π，负半径沿原圆再走一遍，面积积分会重复计数。',
  },
  {
    label: '2',
    title: '只扫过上方的一瓣',
    formula: T`r=1-\cos2\theta`,
    r: (t) => 1 - cos(2 * t),
    range: [0, p],
    principle: [
      T`r=0\ \Rightarrow\ \theta=k\pi`,
      T`A=\tfrac12\int_0^\pi(1-\cos2\theta)^2\,d\theta`,
    ],
    answer: [
      T`\cos^2 2\theta=\tfrac12(1+\cos4\theta)`,
      T`A=\tfrac12\int_0^\pi(1-\cos2\theta)^2d\theta`,
      T`=\dfrac{3\pi}4`,
    ],
    hint: '从极点出发，经过正上方再回到极点。下方的一瓣没有计入面积。',
  },
  {
    label: '3',
    title: '负半径描出的内环',
    formula: T`r=1+2\cos\theta`,
    r: (t) => 1 + 2 * cos(t),
    range: [(2 * p) / 3, (4 * p) / 3],
    negative: true,
    principle: [
      T`r=0\ \Rightarrow\ \cos\theta=-\tfrac12`,
      T`A=\tfrac12\int_{2\pi/3}^{4\pi/3}(1+2\cos\theta)^2\,d\theta`,
    ],
    answer: [
      T`\tfrac12\int_{2\pi/3}^{4\pi/3}(1+2\cos\theta)^2\,d\theta`,
      T`=\left[\tfrac32\theta+2\sin\theta+\tfrac12\sin2\theta\right]_{2\pi/3}^{4\pi/3}`,
      T`=\pi-\tfrac{3\sqrt3}2\approx0.544`,
    ],
    hint: '虚线指向极角方向。点「中点」时，极角是 π，半径为 −1，动点实际落在右侧的 (1, 0)。',
  },
  {
    label: '4',
    title: '玫瑰线的一片花瓣',
    formula: T`r=3\cos3\theta`,
    r: (t) => 3 * cos(3 * t),
    range: [p / 6, p / 2],
    trace: [0, p],
    negative: true,
    principle: [
      T`r=0\ \Rightarrow\ 3\theta=\tfrac\pi2+k\pi`,
      T`A=\tfrac12\int_{\pi/6}^{\pi/2}9\cos^2(3\theta)\,d\theta`,
    ],
    answer: [
      T`\cos^2 3\theta=\tfrac12(1+\cos6\theta)`,
      T`A=\tfrac12\int_{\pi/6}^{\pi/2}9\cos^2(3\theta)\,d\theta`,
      T`=\dfrac{3\pi}4`,
    ],
    hint: '相邻两个零点确定一片花瓣。角度指向右上方时，半径为负，实际扫过左下方。',
  },
];
const circles = {
  label: '1',
  title: '两个圆的公共区域',
  formula: T`r_1=4\cos\theta`,
  formula2: T`r_2=2\sin\theta`,
  r: (t) => 4 * cos(t),
  r2: (t) => 2 * sin(t),
  range: [0, p / 2],
  trace: [-p / 2, p / 2],
  trace2: [0, p],
  cuts: [alpha],
  principle: [T`\alpha=\arctan2`, T`r_{\min}=\min(4\cos\theta,2\sin\theta)`],
  answer: [
    T`4\cos\alpha=2\sin\alpha,\quad \tan\alpha=2`,
    T`A=\tfrac12\int_0^\alpha(2\sin\theta)^2\,d\theta`,
    T`\quad+\tfrac12\int_\alpha^{\pi/2}(4\cos\theta)^2\,d\theta`,
    T`=2\pi-3\arctan 2-2\approx0.962`,
  ],
  hint: '两圆都经过极点。拖过另一个交点，较短半径从第二条曲线换成第一条，两段阴影的颜色也随之改变。',
};
const difference = {
  label: '4',
  title: '圆内、心形线外',
  between: true,
  formula: 'r_1=1',
  formula2: T`r_2=1-\cos\theta`,
  r: () => 1,
  r2: (t) => 1 - cos(t),
  range: [-p / 2, p / 2],
  cuts: [0],
  crossings: [-p / 2, p / 2],
  principle: [
    T`r_{\rm out}=1,\quad r_{\rm in}=1-\cos\theta`,
    T`A=\tfrac12\int_{-\pi/2}^{\pi/2}(r_{\rm out}^2-r_{\rm in}^2)\,d\theta`,
  ],
  answer: [
    T`1=1-\cos\theta\Rightarrow\theta=\pm\tfrac\pi2`,
    T`A=\int_0^{\pi/2}[1-(1-\cos\theta)^2]d\theta`,
    T`=2-\dfrac\pi4\approx1.215`,
  ],
  hint: '沿同一条射线，先到心形线再到圆。用外半径的平方减去内半径的平方。上下两半的面积相等。',
};
const pair = [
  {
    ...circles,
    example: true,
    label: '回顾',
    title: '沿射线寻找公共边界',
    principle: [T`r=\min(r_1,r_2)`, ...areaRule],
    answer: [...areaRule, '两条曲线的交点和区域的对称性共同决定积分区间。'],
    mode: 'profile',
    hint: '用第 1 题的两圆作示例。右侧半径图中，取较低的一条曲线作为公共区域的边界。',
  },
  circles,
  {
    label: '2',
    title: '圆与心形线的公共区域',
    formula: 'r_1=2',
    formula2: T`r_2=2-2\sin\theta`,
    r: () => 2,
    r2: (t) => 2 - 2 * sin(t),
    range: [0, turn],
    cuts: [p],
    crossings: [0, p],
    principle: [T`r_{\min}=\min(2,2-2\sin\theta)`, T`A=\tfrac12\int_0^{2\pi}r_{\min}^2\,d\theta`],
    answer: [
      T`\theta=0,\pi\pmod{2\pi}`,
      T`A=\tfrac12\int_0^\pi(2-2\sin\theta)^2d\theta+2\pi`,
      T`=5\pi-8\approx7.708`,
    ],
    hint: '上半平面取心形线，下半平面取圆。拖到分界角，再比较两段的面积。',
  },
  {
    label: '3',
    title: '对称区域的分段积分',
    formula: T`r_1=-6\cos\theta`,
    formula2: T`r_2=2-2\cos\theta`,
    r: (t) => -6 * cos(t),
    r2: (t) => 2 - 2 * cos(t),
    range: [p / 2, (3 * p) / 2],
    trace: [p / 2, (3 * p) / 2],
    cuts: [(2 * p) / 3, (4 * p) / 3],
    principle: [
      T`c=\tfrac{2\pi}3,\quad r_{\min}=\min(r_1,r_2)`,
      T`A=2\cdot\tfrac12\int_{\pi/2}^\pi r_{\min}^2\,d\theta`,
    ],
    answer: [
      T`\cos\theta=-\tfrac12\ \Rightarrow\ \theta=\tfrac{2\pi}3,\tfrac{4\pi}3`,
      T`A=\int_{\pi/2}^{2\pi/3}36\cos^2\theta\,d\theta`,
      T`\quad+\int_{2\pi/3}^\pi(2-2\cos\theta)^2\,d\theta`,
      T`=5\pi\approx15.708`,
    ],
    hint: '除极点外还有两个交点。点「上半」只扫到 π，然后点「终点」，比较面积怎样加倍。',
  },
  {
    ...difference,
    label: '公式',
    example: true,
    title: '外扇形减内扇形',
    mode: 'sectors',
    principle: [T`\Delta A\approx\tfrac12(r_{\rm out}^2-r_{\rm in}^2)\Delta\theta`],
    answer: [
      T`A=\tfrac12\int_\alpha^\beta(r_{\rm out}^2-r_{\rm in}^2)\,d\theta`,
      '外半径与内半径应取同一角度。如果内外关系发生改变，就要分段。',
    ],
    hint: '用第 4 题的边界作示例。每片着色部分都由两个同角度、不同半径的扇形相减得到。',
  },
  difference,
];
function chapter(topic, list) {
  return list.map((q, i) => {
    const route = q.route || String(i + 1);
    return {
      kind: 'area',
      mode: 'area',
      cuts: [],
      range: [0, turn],
      ...q,
      topic,
      hash: '#standard/' + topic + '/' + route,
      group: route.split('/')[0],
    };
  });
}
export const chapters = {
  9.7: chapter('9.7', curve),
  9.8: chapter('9.8', area),
  9.9: chapter('9.9', pair),
};
export function resolve(hash) {
  return (
    Object.values(chapters)
      .flat()
      .find((q) => q.hash === hash || q.hash === hash + '/a') || chapters['9.7'][0]
  );
}
export const clamp = (x, l, r) => max(l, min(r, x));
export const polar = (r, t) => [r * cos(t), r * sin(t)];
export function tangent(q, t) {
  const r = q.r(t),
    dr = q.d(t);
  const dx = dr * cos(t) - r * sin(t),
    dy = dr * sin(t) + r * cos(t);
  const cusp = hypot(dx, dy) < 1e-10;
  return {
    r,
    dr,
    dx,
    dy,
    cusp,
    vertical: !cusp && abs(dx) < 1e-10,
    horizontal: !cusp && abs(dy) < 1e-10,
  };
}
export function radii(q, t) {
  const first = q.r(t),
    second = q.r2?.(t);
  if (!q.r2) return { outer: first, inner: 0, index: 1 };
  if (q.between) return { outer: first, inner: second, index: 1 };
  return { outer: min(first, second), inner: 0, index: first <= second ? 1 : 2 };
}
export function slices(q, end, n) {
  const a = q.range[0],
    step = (end - a) / n;
  return Array.from({ length: n }, (_, i) => {
    const l = a + i * step,
      r = l + step;
    const { outer, inner, index } = radii(q, (l + r) / 2);
    return { l, r, outer, inner, index, value: ((outer ** 2 - inner ** 2) * step) / 2 };
  });
}
export function pieces(q, end) {
  const [a] = q.range;
  // Separate repeated traversals so a second pass darkens the same geometric region.
  const split = q.repeat ? [p] : q.cuts;
  const cuts = [a, ...split.filter((t) => t < end), end];
  return cuts.slice(1).map((r, i) => {
    const l = cuts[i],
      index = radii(q, (l + r) / 2).index;
    // Simpson quadrature is applied separately wherever the active boundary changes.
    const n = 128,
      step = (r - l) / n;
    let sum = 0;
    for (let j = 0; j <= n; j++) {
      const { outer, inner } = radii(q, l + j * step);
      sum += (j === 0 || j === n ? 1 : j % 2 ? 4 : 2) * (outer * outer - inner * inner);
    }
    return { l, r, index, value: (sum * step) / 6 };
  });
}
