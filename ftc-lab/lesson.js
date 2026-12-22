import { fmt } from './plots.js';
import { contributions } from './models.js';
const tex = String.raw;
const $ = (id) => document.getElementById(id);
export const math = (expr, display = false) =>
  katex.renderToString((display ? '\\displaystyle ' : '') + expr, { throwOnError: true });
export const eq = (expr) => '<div class="eq">' + math(expr, true) + '</div>';
const symbol = (n) => (n < 0 ? '(' + fmt(n) + ')' : fmt(n));
const fullRule = tex`F'(x)=f(v(x))v'(x)-f(u(x))u'(x)`;
const chain = tex`F'(x)=f(g(x))\,g'(x)`;
const simple = tex`F'(x)=f(x)`;
export function solutions(m) {
  switch (m.id) {
    case 'table':
      return m.edition === 'long'
        ? [
            tex`F(0)=0,\quad F(1)=1`,
            tex`F(2)=1+\tfrac14-\tfrac14=1`,
            tex`F(3)=1-\tfrac34=\tfrac14`,
            tex`F(4)=\tfrac14-\tfrac14=0`,
          ]
        : [
            tex`F(0)=0,\quad F(1)=\tfrac52`,
            tex`F(2)=\tfrac52+\tfrac32=4`,
            tex`F(3)=5,\quad F(4)=\tfrac{11}2`,
            tex`F(5)=\tfrac{11}2-\tfrac12=5`,
          ];
    case 'min':
      return [
        tex`F'(x)>0\quad(0<x<\tfrac32)`,
        tex`F'(x)<0\quad(\tfrac32<x<4)`,
        tex`\min_{[0,4]}F=F(0)=F(4)=0`,
      ];
    case 'max':
      return [tex`f(\tfrac32)=0,\quad +\to-`, tex`\max_{[0,4]}F=F(\tfrac32)=1+\tfrac14=\tfrac54`];
    case 'constant':
      return [tex`H'(t)=f(t)`, tex`F(x)=\big[H(t)\big]_0^x=H(x)-H(0)`];
    case 'intro':
      return [tex`F(x)=\int_a^x f(t)\,dt`, tex`F(a)=0`];
    case 'slope':
      return m.edition === 'long'
        ? [tex`F(x)=H(x)-H(0)`, tex`F'(x)=H'(x)-0=f(x)`]
        : [
            tex`\frac{F(x+h)-F(x)}h=\frac1h\int_x^{x+h}\! f(t)\,dt`,
            tex`\lim_{h\to0}\frac{F(x+h)-F(x)}h=f(x)`,
            simple,
          ];
    case 'chain':
      return [tex`A(u)=\int_a^u f(t)\,dt,\quad A'(u)=f(u)`, 'F(x)=A(g(x))', chain];
    case 'both':
      return [tex`F(x)=\int_{u(x)}^{v(x)}f(t)\,dt`, tex`F(x)=A(v(x))-A(u(x)),\quad A'=f`, fullRule];
    case 'poly':
      return [tex`F(x)=\big[t^3+2t^2\big]_2^x=x^3+2x^2-16`, tex`F'(x)=3x^2+4x`];
    case 'cube':
      return [
        tex`u=x^3,\quad u'=3x^2`,
        tex`F(x)=\big[-\cos t\big]_{\pi/2}^{x^3}=-\cos(x^3)`,
        tex`F'(x)=3x^2\sin(x^3)`,
      ];
    case 'general':
      return [tex`u=4x,\quad u'=4`, tex`F'(x)=h(4x)\cdot4=4h(4x)`];
    case 'odd':
      return [tex`F(x)=\big[\tfrac52t^2\big]_{-x}^x=0`, tex`F'(x)=5x-5(-x)(-1)=0`];
    case 'double':
      return [tex`U=3\big((3x)^2-3x\big)`, tex`L=2\big((2x)^2-2x\big)`, tex`F'(x)=U-L=19x^2-5x`];
  }
}
export function explain(m, mode) {
  let rule, caption;
  if (mode === 'area') {
    caption = '有向面积';
    rule =
      m.id === 'constant' ? 'F(x)=H(x)-H(0)' : tex`F(x)=\int_{${m.lower}}^{${m.upper}}${m.expr}\,dt`;
  } else if (mode === 'limit') {
    caption = '从平均变化率到瞬时变化率';
    rule = tex`\frac{F(x+h)-F(x)}{h}\xrightarrow{h\to0}F'(x)`;
  } else {
    caption = m.invertLow ? '上限贡献 − 下限贡献' : '端点高度 × 上限变化率';
    rule = m.invertLow
      ? fullRule
      : m.id === 'general'
        ? tex`F'(x)=h(4x)\cdot4`
        : m.upper === 'x'
          ? simple
          : chain;
  }
  $('caption').textContent = caption;
  let detail = '';
  if (mode === 'ends' && m.invertLow)
    detail = eq(tex`u=${m.lower},\ u'=${m.lowSpeed},\quad v=${m.upper},\ v'=${m.speed}`);
  else if (mode === 'ends' && m.upper !== 'x') detail = eq(tex`g(x)=${m.upper},\quad g'(x)=${m.speed}`);
  $('principle').innerHTML = eq(rule) + detail;
  $('solution').innerHTML = solutions(m).map(eq).join('');
}
function guidance(m, mode, x) {
  if (mode === 'limit') {
    if (m.graph && (x === 0 || x === m.range[1]))
      return '这里是原图端点，只能从区间内侧靠近，图上显示单侧斜率。';
    if (m.id === 'odd') return '两端新增的有向面积始终抵消，割线和切线从一开始就重合。';
    return m.upper === 'x' && !m.invertLow
      ? '缩小增量 h。上图窄条的平均高度趋近当前高度，下图的蓝色虚线割线也逐渐贴近橙色切线。'
      : '缩小增量 h，观察端点扫过的窄条。下图割线的斜率由累积量的变化除以 h 得到。';
  }
  if (m.graph && (x === 0 || x === m.range[1]) && mode === 'ends')
    return '这里是图像的端点。只能从给定区间内侧靠近，所以显示的是单侧导数。';
  if (mode === 'area' && m.lo(x) > m.hi(x))
    return '积分从右往左走。横轴上方的部分给出负贡献，横轴下方的部分给出正贡献。';
  if (m.variant) {
    if (m.variant === 'both')
      return '这里用正弦函数举例。上限是 3x，下限是 2x。上下限的高度各乘自己的速度，再把下限项减掉。';
    if (m.variant === 'reverse')
      return 'x 增加时，上限 −x 向左移动，速度是 −1。即使上图端点在横轴上方，累积量也会减少。';
    return '把 x 调到 1，再切换上限 x 与 x³。两次都积到 1，端点高度相同，但上限速度分别是 1 和 3。';
  }
  switch (m.id) {
    case 'table':
      return m.edition === 'long'
        ? '点击表中的 x 跳到该点，再点下方空格核对。特别看从 2 到 3 的梯形，它在横轴下方。'
        : '点击表中的 x，再点空格核对。比较 x = 3 和 x = 5，观察两个三角形的贡献。';
    case 'intro':
      return '移动固定下限 a，观察下图整条曲线如何平移。每次选定 a 后，对 x 求导时它都是常数。';
    case 'min':
      return '从左向右播放，先观察被积函数的正负，再比较两个端点的累积量。';
    case 'max':
      return '上图从正值穿过横轴变成负值时，下图切线由向上倾斜转为向下倾斜。';
    case 'constant':
      return '蓝色虚线表示原函数 H。改变常数 C 时，H(x) 和 H(0) 同时平移，相减后的紫色曲线保持不动。';
    case 'slope':
      return '在同一个 x 处，上图的函数值等于下图橙色切线的斜率。试着把橙点拖到横轴交点。';
    case 'poly':
      return '下限 2 固定。把上限移到 2，此时累积量为零，切线却仍有斜率。';
    case 'cube':
      return 'x 增加一点，上限 x³ 的变化量约为这一步的 3x² 倍。取 x = 1，比较上图高度和下图斜率。';
    case 'general':
      return '原题没有指定 h 的表达式。切换示例，观察上限的速度始终为 4。';
    case 'odd':
      return '正负两块大小相同，方向相反。无论 x 怎样变动，两端的贡献相减都为零。';
    case 'double':
      return '拖动 x，两端以不同速度移动。上限项乘 3，下限项乘 2。积分只累计两端之间的有向面积。';
  }
}
export function live(m, x, mode, inc) {
  const l = m.lo(x),
    u = m.hi(x);
  const single = m.graph && (x === 0 || x === m.range[1]);
  const sign = single ? (x === 0 ? '₊' : '₋') : '';
  const F = m.F(x),
    d = m.dF(x);
  const endpoint = m.invertLow ? 'u' : m.adjustable ? 'a' : '';
  const low = endpoint ? endpoint + ' = ' + fmt(l) : m.id === 'cube' ? '下限 π/2' : '下限 ' + fmt(l);
  const hi = m.invertLow ? 'v' : m.upper === 'x^3' ? 'x³' : m.upper.replace('-', '−');
  $('bounds').innerHTML =
    '<span class="lo">' + low + '</span><span class="hi">' + hi + ' = ' + fmt(u) + '</span>';
  $('total').textContent = 'F(x) ≈ ' + fmt(F);
  const focus = document.body.classList.contains('focus') && innerWidth > 900;
  const detail =
    mode === 'ends' && focus
      ? ' ≈ ' +
        symbol(m.f(u)) +
        ' × ' +
        symbol(m.dhi(x)) +
        (m.invertLow ? ' − ' + symbol(m.f(l)) + ' × ' + symbol(m.dlo(x)) : '')
      : '';
  const compare = mode === 'limit' && focus && inc.h ? 'ΔF / h ≈ ' + fmt(inc.rate, 4) + '　　' : '';
  $('slope').textContent = compare + 'F′' + sign + '(x)' + detail + ' ≈ ' + fmt(d);
  const cell = (label, val, cls = '') =>
    `<div class="entry"><span>${label}</span><strong class="${cls}">${val}</strong></div>`;
  let data = '';
  if (mode === 'limit') {
    const { h, delta, rate } = inc;
    data =
      cell('累积量变化', 'ΔF ≈ ' + fmt(delta, 5)) +
      cell(h ? '割线斜率' : '差商极限', (h ? 'ΔF / h ≈ ' : '≈ ') + fmt(rate, 5), 'line') +
      cell(single ? '单侧斜率' : '切线斜率', fmt(d, 5), 'hi');
  } else if (mode === 'ends') {
    const term = (t, v) => symbol(m.f(t)) + ' × ' + symbol(v) + ' ≈ ' + fmt(m.f(t) * v);
    data =
      cell('上限项', term(u, m.dhi(x)), 'hi') +
      cell('下限项', m.invertLow ? term(l, m.dlo(x)) : '0', 'lo') +
      cell(single ? '单侧斜率' : '两项之差', fmt(d, 4));
  } else if (m.id === 'constant') {
    data =
      cell('原函数值', 'H(x) ≈ ' + fmt(m.H(x)), 'line') +
      cell('起点值', 'H(0) = ' + fmt(m.H(0)), 'lo') +
      cell('差值', 'F(x) ≈ ' + fmt(F));
  } else {
    const parts = contributions(m, x);
    const sum = (pos) =>
      parts.filter((s) => (pos ? s.value > 0 : s.value < 0)).reduce((s, t) => s + t.value, 0);
    data =
      cell('正贡献', fmt(sum(true), 4), 'gain') +
      cell('负贡献', fmt(sum(false), 4), 'loss') +
      cell('净累积量', 'F(x) ≈ ' + fmt(F, 4));
  }
  $('numbers').innerHTML = data;
  const message = guidance(m, mode, x);
  if ($('hint').textContent !== message) $('hint').textContent = message;
}
