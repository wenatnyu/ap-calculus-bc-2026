const { min, max, round, abs, ceil, floor, log10 } = Math;
const clamp = (v, a, b) => min(max(v, a), b);
const scales = new WeakMap();
const sup = (k) =>
  String(k)
    .split('')
    .map((v) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[v] ?? '⁻')
    .join('');
export function fmt(x, digits = 6) {
  if (!Number.isFinite(x)) return '无定义';
  if (!x) return '0';
  if (abs(x) < 0.0001 || abs(x) >= 1e6) {
    const [m, e] = x.toExponential(max(1, digits - 2)).split('e');
    return String(+m).replace('-', '−') + '×10' + sup(+e);
  }
  return String(+x.toPrecision(digits)).replace('-', '−');
}
const sample = (a, b, size = 201) =>
  Array.from({ length: size }, (_, i) => a + ((b - a) * i) / (size - 1));
function ticks(a, b, n) {
  const l = (b - a) / max(1, n),
    basis = 10 ** floor(log10(l));
  const step = basis * [1, 2, 2.5, 5, 10].find((v) => v * basis >= l);
  const result = [];
  const start = ceil(a / step - 1e-8),
    stop = floor(b / step + 1e-8);
  for (let j = 0; j <= stop - start && j <= n + 2; j++) result.push(step * (start + j));
  return result;
}
const blue = '#186497',
  teal = '#007966',
  orange = '#c15417',
  violet = '#715699',
  ink = '#203940';
const ok = Number.isFinite;
const xy = (x, y) => x.toFixed(2) + ' ' + y.toFixed(2);
const path = (d, color, width = 2, dash = '') =>
  d
    ? `<path d="${d}" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash || 'none'}"/>`
    : '';
const text = (x, y, s, color = ink, anchor = 'middle') =>
  `<text x="${x}" y="${y}" style="fill:${color}" text-anchor="${anchor}">${s}</text>`;
const line = (x, y, u, v, ...style) => path('M' + xy(x, y) + 'L' + xy(u, v), ...style);
const eq = (x, y) => abs(x - y) < 1e-12;
function padded(values) {
  const list = values.filter(ok);
  let a = min(...list),
    b = max(...list);
  const d = b > a ? (b - a) * 0.11 : 1;
  return [a - d, b + d];
}
function create(el, st, a, b, ys, axis = 'x') {
  const w = el.clientWidth,
    h = el.clientHeight,
    [lo, hi] = ys,
    small = w < 510;
  const left = small ? 57 : 83,
    right = max(left + 12, w - (small ? 23 : 40)),
    top = 16,
    bottom = max(42, h - 26);
  const X = (x) => left + ((x - a) / (b - a)) * (right - left),
    Y = (y) => bottom - ((y - lo) / (hi - lo)) * (bottom - top);
  const across = (y, ...args) => line(left, Y(y), right, Y(y), ...args);
  const up = (x, ...args) => line(X(x), top, X(x), bottom, ...args);
  const join = (x, y, u, v, ...args) => line(X(x), Y(y), X(u), Y(v), ...args);
  const band = (x, u) =>
    `<rect x="${X(x)}" y="${top}" width="${X(u) - X(x)}" height="${bottom - top}" fill="#087261" opacity=".065"/>`;
  const dot = (x, y, color = blue, hollow = false, r = 5.4) => {
    if (!ok(y) || x < a || x > b || y < lo || y > hi) return '';
    return `<circle cx="${X(x)}" cy="${Y(y)}" r="${r}" style="stroke:${hollow ? color : '#fffefa'};fill:${hollow ? '#fffefa' : color};stroke-width:${hollow ? 2.5 : 1.7}"/>`;
  };
  const probe = (x, y, color) => {
    if (!ok(y)) return '';
    const v = clamp(Y(y), top, bottom),
      u = X(x),
      end = clamp(Y(0), top, bottom);
    let mark = line(u, v, u, end, color, 1.6, '4 4') + line(left, v, u, v, color, 1.3, '4 5');
    if (y < lo || y > hi) {
      const d = y < lo ? -10 : 10;
      mark += path('M' + xy(u - 5, v + d) + 'L' + xy(u, v) + 'L' + xy(u + 5, v + d), color, 3);
    } else mark += dot(x, y, color, false, 6.5);
    return mark;
  };
  // Sample each branch independently. Never draw through an undefined point or pole.
  function curve(f, color = blue, cuts = [], dash = '', width = 2.9) {
    const bounds = [a, ...cuts.filter((x) => a < x && x < b).sort((s, t) => s - t), b];
    let d = '';
    for (let i = 1; i < bounds.length; i++) {
      const l = bounds[i - 1],
        r = bounds[i];
      if (l === r) continue;
      const n = max(8, ceil((X(r) - X(l)) * 1.3));
      let prev = false;
      for (let j = 0; j <= n; j++) {
        const t = j === 0 && i > 1 ? 1e-9 : j === n && i < bounds.length - 1 ? 1 - 1e-9 : j / n;
        const x = l + (r - l) * t,
          y = f(x);
        if (!ok(y)) {
          prev = false;
          continue;
        }
        d += (prev ? 'L' : 'M') + xy(X(x), clamp(Y(y), -5000, h + 5000));
        prev = true;
      }
    }
    return path(d, color, width, dash);
  }
  let bg = '',
    labels = '';
  const gridColor = '#dfe5e2',
    axisColor = '#8d9d9e';
  const display = (v, span) => fmt(v, span < 0.01 ? 9 : 6);
  const exponent = floor(log10(max(abs(lo), abs(hi))));
  const scale = exponent <= -3 || exponent >= 5 ? 10 ** exponent : 1;
  if (scale !== 1) labels += text(2, 13, '×10' + sup(exponent), ink, 'start');
  for (const x of ticks(a, b, (right - left) / (b - a < 0.01 ? 95 : small ? 57 : 85))) {
    if (st.grid) bg += up(x, gridColor, 1);
    labels += text(X(x), bottom + 18, display(x, b - a), '#52676c');
  }
  for (const v of ticks(lo / scale, hi / scale, (bottom - top) / (small ? 34 : 40))) {
    const y = v * scale;
    if (st.grid) bg += across(y, gridColor, 1);
    labels += text(left - 7, Y(y) + 4, fmt(v, small ? 6 : 8), '#52676c', 'end');
  }
  bg += up(a, axisColor, 1.1) + across(lo, axisColor, 1.1);
  if (a < 0 && b > 0) bg += up(0, axisColor, 1.1);
  if (lo < 0 && hi > 0) bg += across(0, axisColor, 1.1);
  labels += text(right + 13, bottom + 4, axis, ink);
  const draw = (shape) => {
    el.innerHTML = `<defs><clipPath id="frame"><rect x="${left - 7}" y="${top - 7}" width="${right - left + 14}" height="${bottom - top + 14}"/></clipPath></defs>${bg}<g clip-path="url(#frame)">${shape}</g>${labels}`;
  };
  scales.set(el, { a, b, lo, hi, left, right, top, bottom });
  return { X, Y, up, across, join, curve, probe, dot, band, draw, top, left, right, bottom };
}
export function pick(el, e, vertical) {
  const s = scales.get(el);
  if (!s) return null;
  const box = el.getBoundingClientRect();
  return vertical
    ? s.lo + clamp((s.bottom - e.clientY + box.top) / (s.bottom - s.top), 0, 1) * (s.hi - s.lo)
    : s.a + clamp((e.clientX - box.left - s.left) / (s.right - s.left), 0, 1) * (s.b - s.a);
}
function points(el, st) {
  const { q, d, side, zoom, k } = st,
    { c, r, va = [], bound = [], axis = 'x' } = q;
  const f = (x) => q.f(x, k),
    dots = [...(q.dots || []), ...(q.dynamic?.(k) || [])];
  let value = f(c);
  if (q.gap) dots.push([c, value, true]);
  if (!q.dynamic && dots.some(([x, y, hole]) => x === c && hole && eq(value, y))) value = null;
  const solid = dots.find(([x, , hole]) => x === c && !hole);
  if (solid) value = solid[1];
  if (q.val !== undefined) value = q.val;
  if (q.useParam) value = k;
  if (ok(value) && !q.unknown) dots.push([c, value]);
  const [a, b] = zoom ? [c - 1.7 * d, c + 1.7 * d] : q.xs || [c - r, c + r];
  const local = sample(a, b)
    .flatMap((x) => [f(x), ...bound.map((g) => g(x))])
    .filter(ok);
  // A pole can extend past the chart. Keep the nearby graph visible, then show overflow arrows.
  let ys = q.ys;
  if (!ys || (zoom && !va.includes(c))) {
    const visibleDots = dots.filter(([x]) => x >= a && x <= b).map(([, y]) => y);
    const best = padded([...local, ...visibleDots]);
    ys =
      zoom && best[1] - best[0] < 0.002 && best[0] * best[1] > 0
        ? [best[0] - 0.001, best[1] + 0.001]
        : best;
  }
  if (zoom && va.includes(c)) {
    const near = [f(c - d), f(c + d), f(c - 1.6 * d), f(c + 1.6 * d)].filter(ok);
    ys = padded([0, ...near]);
  }
  const p = create(el, st, a, b, ys, axis);
  const cuts = [...va, ...dots.map(([x]) => x), c];
  const legend = [],
    rows = [];
  let s = '';
  if (bound.length) {
    for (const g of bound) s += p.curve(g, violet, [], '7 5', 2.2);
    legend.push(['上下界', violet]);
  }
  for (const x of va) s += p.up(x, '#af3b4e', 2, '6 5');
  if (va.length) legend.push(['竖直渐近线', '#af3b4e']);
  if (!va.includes(c)) s += p.up(c, '#667e81', 1.5, '6 5');
  let curve = f;
  if (q.osc) {
    // Below screen resolution the oscillation is shown as an envelope, not an aliased curve.
    const cut = min(b, ((q.osc * (b - a) * 2) / (p.right - p.left)) ** (1 / (1 + q.osc)));
    curve = (x) => (abs(x) < cut ? NaN : f(x));
    const [l, u] = bound.length ? bound : [() => -1, () => 1];
    const xs = sample(-cut, cut, 120);
    const points = [
      ...xs.map((x) => xy(p.X(x), p.Y(u(x)))),
      ...xs.reverse().map((x) => xy(p.X(x), p.Y(l(x)))),
    ];
    s += ' <polygon points="' + points.join(' ') + '" fill="' + blue + '" opacity=".47"/>';
    cuts.push(-cut, cut);
  }
  s += p.curve(curve, blue, cuts);
  const active = side ? [side] : [-1, 1];
  const read = [];
  for (const dir of active) {
    const x = c + dir * d,
      y = f(x),
      color = dir < 0 ? teal : orange,
      label = dir < 0 ? '左侧' : '右侧';
    s += p.probe(x, y, color);
    legend.push([label + ' ' + fmt(y, 7), color]);
    rows.push([label + ' ' + axis, fmt(x, 10), color], [label + '函数值', fmt(y, 10), color]);
    read.push(y);
  }
  const ordered = dots.sort((a, b) => Number(!!b[2]) - Number(!!a[2]));
  for (const [x, y, hole] of ordered) {
    if (hole && dots.some(([u, v, h]) => !h && x === u && eq(v, y))) continue;
    s += p.dot(x, y, hole ? blue : ink, hole, hole ? 6.4 : 5.4);
  }
  if (bound.length) {
    const qu = c + active.at(-1) * d;
    rows.push([side === -1 ? '左侧界宽' : '右侧界宽', fmt(bound[1](qu) - bound[0](qu), 7), violet]);
  }
  if (q.dynamic) rows.push(['右极限', fmt(k - 8)]);
  rows.push([
    axis + ' = ' + fmt(c, 6) + ' 时',
    q.unknown ? '题设未给' : ok(value) ? fmt(value, 8) : '无定义',
    ink,
  ]);
  p.draw(s);
  return {
    rows,
    legend,
    summary:
      active.length === 2 ? '|Δy| ≈ ' + fmt(abs(read[1] - read[0]), 5) : 'y ≈ ' + fmt(read[0], 7),
  };
}
function far(el, st) {
  const { q, d, side } = st,
    { f, bound = [] } = q;
  const x = side * d,
    limit = q.limit[side > 0 ? 1 : 0];
  const start = q.wave ? max(2, d - 21) : 3,
    end = q.wave ? d + 12 : max(30, d * 1.2);
  const [a, b] = side === 1 ? [start, end] : [-end, -start];
  const ys = padded([
    ...sample(a, b, 400).flatMap((t) => [f(t), ...bound.map((g) => g(t))]),
    limit,
  ]);
  const p = create(el, st, a, b, ys);
  let s = '';
  const legend = [['动点', orange]],
    rows = [
      ['横坐标 x', fmt(x, 8)],
      ['函数值', fmt(f(x), 10), orange],
    ];
  for (const g of bound) s += p.curve(g, violet, [], '6 4', 2);
  if (bound.length) legend.push(['振幅边界', violet]);
  if (ok(limit)) {
    s += p.across(limit, teal, 2, '8 5');
    rows.push(['水平渐近线', 'y = ' + fmt(limit)], ['到渐近线的距离', fmt(abs(f(x) - limit), 8)]);
    legend.push(['水平渐近线', teal]);
  } else rows.push(['该端的水平渐近线', '无']);
  s += p.curve(f) + p.probe(x, f(x), orange);
  p.draw(s);
  return { rows, legend, summary: 'y ≈ ' + fmt(f(x), 7) };
}
function growth(el, st) {
  const { q, d } = st,
    { curves } = q;
  const palette = [teal, orange, blue, violet, '#a0345a', '#8d6528', '#536b31'];
  const b = max(10, d * 1.12);
  const p = create(el, st, 1, b, padded([-1, ...curves.map(([, f]) => f(b))]));
  let s = p.up(d, ink, 1.6, '4 4');
  const legend = [],
    rows = [];
  curves.forEach(([label, f], i) => {
    const color = palette[i],
      v = f(d),
      n = floor(v);
    s += p.curve(f, color, [], '', 2.6) + p.dot(d, v, color);
    legend.push([label, color]);
    rows.push([label, v > 6 ? fmt(10 ** (v - n), 5) + '×10' + sup(n) : fmt(10 ** v), color]);
  });
  p.draw(s);
  return { legend, rows, summary: 'x = ' + fmt(d) };
}
function ride(el, st) {
  const { q, d } = st,
    { a, b, f, c, tangent } = q;
  const u = q.date ? d : c + (q.d < 0 ? -1 : 1) * d;
  const fc = f(c),
    y = f(u),
    slope = (y - fc) / (u - c);
  const p = create(el, st, a, b, padded(sample(a, b).map(f)), 't');
  let s = p.curve(f);
  const legend = [],
    rows = [];
  if (q.date) legend.push(['年份', orange]);
  if (!q.date) {
    if (ok(tangent)) {
      s += p.curve((t) => fc + tangent * (t - c), teal, [], '6 5', 2.3);
      legend.push(['切线', teal]);
    }
    s += p.curve((t) => fc + slope * (t - c), orange, [], '', 2.2) + p.dot(c, fc, blue);
    legend.push(['割线', orange]);
    rows.push(
      ['时间区间', '[' + fmt(min(c, u)) + ', ' + fmt(max(c, u)) + ']'],
      ['时间差', fmt(d)],
      ['变化量', fmt((y - fc) * Math.sign(u - c), 8)],
    );
    if (ok(tangent)) rows.push(['切线斜率', fmt(tangent)]);
    rows.push(['割线斜率', fmt(slope, 8), orange]);
  } else rows.push(['距 1800 年', fmt(u) + ' 年'], ['对应年份', fmt(1800 + u, 7) + ' 年']);
  s += p.probe(u, y, orange);
  p.draw(s);
  return { rows, legend, summary: q.date ? fmt(1800 + u, 7) + ' 年' : 'm ≈ ' + fmt(slope) };
}
// The IVT only guarantees existence. Root markers are for the specific drawn curve.
function roots(f, a, b, y) {
  const out = [];
  const add = (x) => {
    if (!out.length || abs(out.at(-1) - x) > 1e-8) out.push(x);
  };
  let l = a;
  if (eq(f(l), y)) add(l);
  for (const r of sample(a, b, 451).slice(1)) {
    if ((f(l) - y) * (f(r) - y) < 0) {
      let u = l,
        v = r;
      for (let j = 0; j < 46; j++) {
        const m = (u + v) / 2;
        if ((f(u) - y) * (f(m) - y) <= 0) v = m;
        else u = m;
      }
      add((u + v) / 2);
    }
    if (eq(f(r), y)) add(r);
    l = r;
  }
  return out;
}
export function ivtBounds(q) {
  const xs = [q.a, q.b, ...(q.dots || []).map(([x]) => x)];
  const a = min(...xs),
    b = max(...xs);
  const [lo, hi] = padded([
    ...sample(a, b).map((x) => q.f(x)),
    ...(q.dots || []).map(([, y]) => y),
    q.k,
  ]);
  return [a, b, lo, hi];
}
function ivt(el, st) {
  const { q, d: k } = st,
    { a, b, f, dots = [] } = q;
  const [l, r, lo, hi] = ivtBounds(q);
  const p = create(el, st, l - 0.06 * (r - l), r + 0.06 * (r - l), [lo, hi]);
  const pts = [[a, f(a)], [b, f(b)], ...dots];
  const inRange = pts.filter(([x]) => x >= a && x <= b).sort(([s], [t]) => s - t);
  const brackets = [];
  for (let i = 1; i < inRange.length; i++) {
    const [u, v] = inRange[i - 1],
      [w, z] = inRange[i];
    if (u < w && (v - k) * (z - k) < 0) brackets.push('(' + fmt(u) + ', ' + fmt(w) + ')');
  }
  let s =
    p.band(a, b) +
    p.curve(
      (x) => (x < l || x > r ? NaN : f(x)),
      blue,
      pts.map(([x]) => x),
    ) +
    p.across(k, orange, 2.6, '8 5');
  const xs = roots(f, a, b, k);
  for (const x of xs) s += p.up(x, teal, 1.4, '4 4') + p.dot(x, k, teal, false, 6.5);
  for (const [x, y] of pts) s += p.dot(x, y, ink);
  s += text(
    p.left + 9,
    clamp(p.Y(k) - 9, p.top + 12, p.bottom - 8),
    'k = ' + fmt(k),
    orange,
    'start',
  );
  p.draw(s);
  const rows = [
    ...dots.filter(([x]) => x < a && !q.table).map(([x, y]) => ['f(' + fmt(x) + ')', fmt(y)]),
    ['f(' + fmt(a) + ')', fmt(f(a))],
    ['f(' + fmt(b) + ')', fmt(f(b))],
    ['目标高度 k', fmt(k, 8), orange],
    ['图中交点横坐标', xs.length ? xs.map((x) => fmt(x, 5)).join('，') : '无', teal],
    [
      '可保证有内点解',
      brackets.length
        ? brackets.join('，')
        : inRange.some(([x, y]) => a < x && x < b && eq(y, k))
          ? '已知点取到'
          : '未夹住',
    ],
  ];
  return {
    legend: [
      ['已知点', ink],
      ['目标高度', orange],
      ['交点', teal],
    ],
    rows,
    summary: 'k ≈ ' + fmt(k),
  };
}
export function draw(el, st) {
  return { point: points, ivt, growth, ride, far }[st.q.kind](el, st);
}
