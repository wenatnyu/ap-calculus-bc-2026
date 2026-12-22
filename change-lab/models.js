const tex = String.raw;
const { sin, exp, min, max } = Math;
export const times = [0, 1, 3, 6, 8],
  rates = [3000, 2500, 2100, 1500, 1000],
  amounts = [5000, 9800, 15500, 18000, 22000];
const row = (path, label, id, title, caption, hint, answer) => ({
  path,
  group: path.split('/')[0],
  hash: '#standard/8.3/' + path,
  label,
  id,
  title,
  caption,
  hint,
  answer,
});
export const lessons = [
  row(
    '1',
    '导入',
    'rate',
    '变化率与净变化',
    '有向面积',
    '示例中，变化率在第 4 小时变号。切换到「终值」，再调整初始量。切回「净变化」比较两条曲线。',
    [tex`\int_a^b R(t)\,dt=Q(b)-Q(a)`, tex`Q(b)=Q(a)+\int_a^bR(t)\,dt`]
  ),
  row(
    '2',
    '1',
    'shore',
    '海岸线离公路多远？',
    '距离在缩短',
    '题目给的是缩短速率，距离的导数要加负号。切换上图的符号，比较阴影和下图的距离变化。',
    [
      tex`\int_0^4 e^{-\sin t}\,dt\approx3.063\ \mathrm{ft}`,
      tex`D(4)=200-\int_0^4 e^{-\sin t}\,dt`,
      tex`D(4)\approx196.937\ \mathrm{ft}`,
    ]
  ),
  row(
    '3',
    '2',
    'shop',
    '店内人数何时达到 200？',
    '目标人数与新增人数',
    '原题未给出 E(t) 的具体形式，只需列方程。切换示例客流，观察同样的总客流怎样改变达到目标的时间。',
    [tex`70+\int_0^x E(t)\,dt=200`, tex`\int_0^x E(t)\,dt=130,\quad 0\le x\le5`]
  ),
  row(
    '4/a',
    '3a',
    'pump',
    '流率的积分表示什么？',
    '面积的单位',
    '原表只给出五个时刻的流率。每段宽度是小时，高度是升每小时，乘积是这段时间泵入的水量估计值。',
    [tex`\int_0^8 R(t)\,dt`, '前 8 小时泵入的水量，单位为升。']
  ),
  row(
    '4/b',
    '3b',
    'pump',
    '左端点估计流入量',
    '四个不等宽区间',
    '点击表格列观察每段新增水量。表中流率逐次降低，所以左端点估计大于右端点估计。原题使用左端点。',
    [
      tex`L_4=3000(1)+2500(2)`,
      tex`\qquad+2100(3)+1500(2)`,
      tex`\int_0^8 R(t)\,dt\approx17{,}300\ \mathrm{L}`,
    ]
  ),
  row(
    '4/c',
    '3c',
    'pump',
    '估计水箱中的总水量',
    '初始水量也要计入',
    '第 3 题中的表格记录流率。用左端点估计新增水量，再加上原有的 5,000 升。',
    [tex`W(8)=5000+\int_0^8 R(t)\,dt`, tex`W(8)\approx5000+17{,}300`, tex`=22{,}300\ \mathrm{L}`]
  ),
  row(
    '5/a',
    '4a',
    'stock',
    '水量导数的积分',
    '分段计算净变化',
    '这张表中给出的是水量。拖动到已知时刻，观察各段水量的变化。把各段相加，中间的水量会抵消。',
    [tex`\int_0^8W'(t)\,dt=W(8)-W(0)`, '前 8 小时水箱中水量的净变化，单位为升。']
  ),
  row(
    '5/b',
    '4b',
    'stock',
    '用端点求水量变化',
    '直接相减得到精确值',
    '使用本题水量表的端点值，无需估计中间时刻的流率。试着切换到逐段相加，比较两种结果。',
    [tex`\int_0^8W'(t)\,dt=W(8)-W(0)`, tex`=22{,}000-5{,}000=17{,}000\ \mathrm{L}`]
  ),
];
export function resolve(hash) {
  return (
    lessons.find((q) => q.hash === hash) ||
    lessons.find((q) => hash === '#standard/8.3/' + q.group) ||
    lessons[0]
  );
}
export const modes = {
  rate: ['净变化', '终值'],
  shore: ['距离导数', '缩短速率'],
  shop: ['均匀', '渐增', '渐减'],
  pump: ['左端点', '右端点', '梯形'],
  stock: ['分段相加', '终值减初值'],
};
export function initial(row) {
  return {
    t: { rate: 6, shore: 4, shop: 3, pump: 8, stock: 8 }[row.id],
    mode: row.label === '4b' ? 1 : 0,
    k: row.id === 'shop' ? 32 : 10,
  };
}
export function shoreRate(t) {
  return exp(-sin(t));
}
// Composite Simpson integration on each elapsed interval, including the
// original endpoint 4. Smooth over all four hours.
export function shrink(t) {
  const n = 96,
    h = t / n;
  let s = shoreRate(0) + shoreRate(t);
  for (let i = 1; i < n; i++) s += shoreRate(h * i) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
}
export function waterParts(t, mode) {
  return times.slice(1).map((end, i) => {
    const a = times[i],
      duration = end - a,
      width = min(duration, max(0, t - a));
    const l = rates[i],
      r = rates[i + 1],
      start = mode === 1 ? r : l,
      stop = mode === 0 ? l : r,
      at = start + (stop - start) * (width / duration);
    return { a, end, duration, start, stop, width, at, amount: (width * (start + at)) / 2 };
  });
}
export function pumped(t, mode) {
  return waterParts(t, mode).reduce((s, part) => s + part.amount, 0);
}
export function model(row, { mode, k }) {
  const given = [0, 2, 4, 6, 8];
  switch (row.id) {
    case 'rate':
      return {
        title1: '示例　' + tex`R(t)=4-t`,
        title2: mode ? 'Q(t)' : '\\Delta Q(t)',
        ticks: given,
        y1: [-4, 0, 4],
        y2: mode ? [0, 10, 20, 30] : [0, 4, 8],
        maxT: 8,
        initial: k,
        rate: (t) => 4 - t,
        delta: (t) => 4 * t - (t * t) / 2,
        withBase: !!mode,
        principle: mode ? tex`Q(t)=Q(0)+\int_0^tR(s)\,ds` : tex`\Delta Q(t)=\int_0^tR(s)\,ds`,
        unit: '',
      };
    case 'shore':
      return {
        title1: mode ? tex`r(t)=e^{-\sin t}` : tex`D'(t)=-e^{-\sin t}`,
        title2: 'D(t)',
        ticks: [0, 1, 2, 3, 4],
        y1: mode ? [0, 1, 2, 3] : [-3, -2, -1, 0],
        y2: [196, 197, 198, 199, 200],
        maxT: 4,
        initial: 200,
        rate: (t) => (mode ? 1 : -1) * shoreRate(t),
        delta: (t) => -shrink(t),
        withBase: true,
        principle: mode ? tex`D(t)=200-\int_0^t r(s)\,ds` : tex`D(t)=200+\int_0^tD'(s)\,ds`,
        unit: 'ft',
      };
    case 'shop': {
      const avg = mode === 0 ? 1 : mode === 1 ? 0 : 2,
        linear = mode === 0 ? 0 : mode === 1 ? 0.4 : -0.4;
      return {
        title1:
          mode === 0
            ? '示例　E(t)=' + k
            : mode === 1
              ? '示例　E(t)=' + fmt(0.4 * k) + 't'
              : '示例　E(t)=' + fmt(0.4 * k) + '(5-t)',
        title2: 'N(t)',
        ticks: [0, 1, 2, 3, 4, 5],
        y1: k <= 30 ? [0, 20, 40, 60] : [0, 40, 80, 120],
        y2: k <= 36 ? [0, 100, 200, 250] : [0, 100, 200, 300, 400],
        maxT: 5,
        initial: 70,
        rate: (t) => k * (avg + t * linear),
        delta: (t) => k * (avg * t + (t * t * linear) / 2),
        withBase: true,
        principle: tex`N(x)=70+\int_0^x E(t)\,dt`,
        unit: '人',
      };
    }
    case 'pump': {
      const withBase = row.label === '3c';
      return {
        title1: 'R(t)',
        title2: withBase ? 'W(t)' : '\\Delta W(t)',
        ticks: times,
        y1: [0, 1000, 2000, 3000],
        y2: withBase ? [0, 5000, 10000, 15000, 20000, 25000] : [0, 5000, 10000, 15000, 20000],
        maxT: 8,
        initial: 5000,
        delta: (t) => pumped(t, mode),
        withBase,
        principle: withBase ? tex`W(t)=5000+\int_0^tR(s)\,ds` : tex`\Delta W(t)=\int_0^t R(s)\,ds`,
        unit: 'L',
      };
    }
    case 'stock':
      return {
        title1: 'W(t)',
        title2: mode ? '\\Delta W(t)' : 'W(t_i)-W(t_{i-1})',
        ticks: times,
        y1: [0, 5000, 10000, 15000, 20000, 25000],
        y2: mode ? [0, 5000, 10000, 15000, 20000] : [0, 2000, 4000, 6000],
        maxT: 8,
        initial: 5000,
        delta: (t) => amounts[times.indexOf(t)] - amounts[0],
        withBase: false,
        principle: tex`\int_0^t W'(s)\,ds=W(t)-W(0)`,
        unit: 'L',
      };
  }
}
const formats = [0, 1, 2, 3].map(
  (maximumFractionDigits) => new Intl.NumberFormat('en-US', { maximumFractionDigits })
);
export function fmt(value, n = 3) {
  const s = formats[n].format(value);
  return s === '-0' ? '0' : s.replace('-', '−');
}
