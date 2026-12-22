// Zoom and all stacked plots share an x transform. Derivatives use their own
// vertical scales, so a height is always read against its own labelled axis.
const { abs, max, min, log10, floor, ceil, round, PI } = Math,
  finite = Number.isFinite;
export const near = (x, y) => abs(x - y) < 1e-10;
export const clamp = (x, a, b) => max(a, min(b, x));
export const fmt = (x, n = 4) => {
  if (!finite(x)) return '—';
  if (x && abs(x) < 1e-10) return '0';
  if (abs(x) > 1e5 || (x && abs(x) < 10 ** -n))
    return x
      .toExponential(2)
      .replace(/\.?0+e/, 'e')
      .replace('e+', 'e')
      .replaceAll('-', '−');
  return String(+x.toFixed(n)).replace('-', '−');
};
const named = [
  [PI / 2, 'π/2'],
  [PI, 'π'],
  [2 * PI, '2π'],
  [3 * PI, '3π'],
  [-PI, '−π'],
  [PI / 3, 'π/3'],
  [(5 * PI) / 3, '5π/3'],
  [(5 * PI) / 4, '5π/4'],
  [(7 * PI) / 4, '7π/4'],
  [-1 / 3, '−⅓'],
  [-2 / 3, '−⅔'],
  [-1 / Math.sqrt(3), '−1/√3'],
  [1 / Math.sqrt(3), '1/√3'],
];
export const label = (x) => named.find(([v]) => near(v, x))?.[1] ?? fmt(x);
export function domain(s) {
  const { m, c, z, mode } = s;
  if (mode === 'local') return [c + (m.a - c) / z, c + (m.b - c) / z];
  return [m.a, m.b];
}
export function vector(s) {
  const { m, shift } = s;
  return [shift ? (x) => m.f(x) + shift : m.f, m.d, m.e];
}
export function values(s) {
  const { m, x, c, mode, h } = s;
  const [f, d, e] = vector(s);
  const y = f(x),
    slope = d?.(x),
    bend = e?.(x);
  const [a, b] = m.interval ?? [m.a, m.b];
  const k = (f(b) - f(a)) / (b - a);
  const withSec = ['sec', 'table', 'local'].includes(mode);
  const left = x - h >= m.a - 1e-13 ? (y - f(x - h)) / h : NaN;
  const right = x + h <= m.b + 1e-13 ? (f(x + h) - y) / h : NaN;
  const tangent = withSec ? d?.(c) : slope;
  const sec = mode === 'mvt' ? k : x !== c ? (y - f(c)) / (x - c) : NaN;
  return { f, d, e, x, y, c, slope, bend, tangent, sec, left, right, k, a, b, withSec };
}
function ticks(a, b, count) {
  const rough = (b - a) / max(1, count),
    p = 10 ** floor(log10(rough));
  const h = p * [1, 2, 2.5, 5, 10].find((v) => v * p >= rough - 1e-15);
  const list = [];
  for (let i = ceil(a / h - 1e-9); i <= floor(b / h + 1e-9) && list.length < 40; i++)
    list.push(i * h);
  return list;
}
const round2 = (x) => round(x * 100) / 100;
const path = (points, cls) => `<path class="${cls}" d="${points}"/>`;
const segment = (x, y, r, t, cls) =>
  path(`M${round2(x)} ${round2(y)}L${round2(r)} ${round2(t)}`, cls);
const point = (x, y, r, cls) =>
  finite(x) && finite(y)
    ? `<circle cx="${round2(x)}" cy="${round2(y)}" r="${r}" class="${cls}"/>`
    : '';
const text = (x, y, str, align = 'middle', cls = '') =>
  `<text x="${x}" y="${y}" text-anchor="${align}" class="${cls}">${str}</text>`;
const band = (x, y, w, h, cls) =>
  `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
function frame(svg, s, i) {
  const { m, grid } = s,
    [a, b] = domain(s),
    f = vector(s)[i];
  const w = svg.clientWidth,
    height = svg.clientHeight;
  const compact = w < 510,
    flat = height < 100;
  const l = compact ? 38 : 54,
    r = w - (compact ? 17 : 26),
    u = flat ? 5 : 9,
    v = height - (flat ? 16 : 23);
  const X = (x) => l + ((x - a) * (r - l)) / (b - a);
  const cuts = [
    ...(m.cuts || []),
    ...(i >= 1 ? m.derCuts || [] : []),
    ...(i === 2 ? m.secondCuts || [] : []),
  ];
  const holes = [m.holes, m.derHoles, m.secondHoles][i] || [];
  const solids = [m.solids, m.derSolids, []][i] || [];
  const samples = [];
  if (m.table) samples.push(...m.marks.map((x) => [x, f(x)]));
  else {
    // Include actual marked x values and evaluate close to both sides of a
    // break. Keep holes, corners and jump discontinuities visibly distinct.
    const count = max(380, round((r - l) * 1.2)),
      inc = (b - a) / count;
    const important = [...m.marks, ...cuts, ...(m.poles || []), ...holes.map((h) => h[0])].filter(
      (t) => a <= t && t <= b,
    );
    const xs = new Set(
      Array.from({ length: count + 1 }, (_, j) => (j === count ? b : a + j * inc)),
    );
    for (const p of important) {
      xs.add(p);
      for (const dx of [inc * 0.08, inc * 0.002, inc * 0.00001])
        for (const x of [p - dx, p + dx]) if (a < x && x < b) xs.add(x);
    }
    for (const x of [...xs].sort((p, q) => p - q)) samples.push([x, f(x)]);
  }
  const cap = m.caps?.[i] || Infinity;
  const ys = [...samples, ...holes, ...solids].map(([, y]) => clamp(y, -cap, cap)).filter(finite);
  let lo = min(...ys),
    hi = max(...ys);
  if (!finite(lo) || !finite(hi)) {
    lo = -1;
    hi = 1;
  }
  if (i > 0 || (lo > 0 && lo < 1.2 * (hi - lo))) lo = min(lo, 0);
  if (i > 0 || (hi < 0 && -hi < 1.2 * (hi - lo))) hi = max(hi, 0);
  const padding = (hi - lo || max(abs(lo), 1)) * (flat ? 0.16 : 0.12);
  lo -= padding;
  hi += padding;
  const yScale = -(v - u) / (hi - lo),
    Y = (y) => clamp(v + (y - lo) * yScale, -1.5e4, 1.5e4);
  const zeroY = clamp(Y(0), u, v),
    zeroX = clamp(X(0), l, r);
  const xs = ticks(a, b, (r - l) / (compact ? 53 : 70)),
    yt = ticks(lo, hi, (v - u) / (flat ? 23 : 38));
  let mesh = '',
    bg = '',
    fg = '';
  for (const t of xs) {
    if (grid) mesh += segment(X(t), u, X(t), v, 'grid');
    if (!m.table) mesh += text(X(t), v + (flat ? 14 : 17), fmt(t));
  }
  for (const t of yt) {
    if (grid) mesh += segment(l, Y(t), r, Y(t), 'grid');
    mesh += text(l - 6, Y(t) + 4, fmt(t), 'end');
  }
  if (s.mode === 'mvt' || s.mode === 'ivt') {
    const [from, to] = m.interval ?? [a, b];
    bg += band(X(from), u, X(to) - X(from), v - u, 'interval');
  }
  if (m.overlap) bg += band(X(-2 / 3), u, X(-1 / 3) - X(-2 / 3), v - u, 'overlap');
  mesh += segment(l, zeroY, r, zeroY, 'axis') + segment(zeroX, u, zeroX, v, 'axis');
  if (!compact)
    mesh += text(
      r + 10,
      zeroY === v ? zeroY - 4 : zeroY + 5,
      m.variable ?? 'x',
      'middle',
      'variable',
    );
  for (const p of m.poles || []) mesh += segment(X(p), u, X(p), v, 'pole');
  if (i > 0 && s.mode !== 'mvt') {
    // Sample contiguous positive and negative ranges. Include zero as a break
    // even where the derivative touches the axis without changing sign.
    let start = a,
      kind = 0;
    for (const [x, y] of samples) {
      const next = finite(y) && abs(y) > 1e-10 ? Math.sign(y) : 0;
      if (next === kind) continue;
      if (kind) bg += band(X(start), u, X(x) - X(start), v - u, kind > 0 ? 'positive' : 'negative');
      start = x;
      kind = next;
    }
    if (kind) bg += band(X(start), u, X(b) - X(start), v - u, kind > 0 ? 'positive' : 'negative');
  }
  const clip = `mask-${i}`;
  const wrap = (str) => `<g clip-path="url(#${clip})">${str}</g>`;
  if (m.table) {
    for (const [x, y] of samples) {
      mesh += segment(X(x), v, X(x), Y(y), 'tableStem');
      mesh += text(X(x), v + 17, fmt(x));
      fg += point(X(x), Y(y), 5, 'datum') + text(X(x), Y(y) - 13, fmt(y), 'middle', 'tableY');
    }
  } else {
    let begin = true,
      line = '';
    for (const [x, y] of samples) {
      if (!finite(y) || cuts.includes(x)) {
        begin = true;
        continue;
      }
      line += `${begin ? 'M' : 'L'}${round2(X(x))},${round2(Y(y))}`;
      begin = false;
    }
    fg += wrap(path(line, 'curve'));
  }
  for (const [x, y] of holes) fg += point(X(x), Y(y), 5, 'empty');
  for (const [x, y] of solids) fg += point(X(x), Y(y), 4.5, 'datum');
  if ((s.mode === 'dual' || s.mode === 'triple') && !m.table) {
    for (const x of m.marks) {
      const y = f(x);
      if (!finite(y) || solids.some((p) => p[0] === x) || Y(y) < u || Y(y) > v) continue;
      fg += point(X(x), Y(y), 3.6, 'datum');
    }
  }
  svg.setAttribute('viewBox', `0 0 ${w} ${height}`);
  svg.innerHTML = `<defs><clipPath id="${clip}"><rect x="${l - 2}" y="${u - 2}" width="${r - l + 4}" height="${v - u + 4}"/></clipPath></defs>${bg}${mesh}<g class="under"></g>${fg}<g class="over"></g>`;
  return {
    X,
    Y,
    wrap,
    a,
    b,
    l,
    r,
    u,
    v,
    f,
    lo,
    hi,
    under: svg.querySelector('.under'),
    over: svg.querySelector('.over'),
  };
}
const cache = new WeakMap();
export function draw(svg, s, i, vals) {
  const w = svg.clientWidth,
    height = svg.clientHeight;
  if (w < 90 || height < 40) return;
  const [a, b] = domain(s);
  const key = [a, b, w, height, s.mode, s.grid, s.shift].join('-');
  let coord = cache.get(svg);
  if (!coord || coord.key !== key || coord.model !== s.m) {
    coord = { key, model: s.m, ...frame(svg, s, i) };
    cache.set(svg, coord);
  }
  const { m, mode } = s;
  const { X, Y, wrap, u, v, l, r, f, under, over } = coord;
  const { x, y, c, tangent, sec, left, right, withSec } = vals;
  let lines = '',
    dots = '';
  const yNow = f(x);
  const pin = (px, py, cls = 'selected', size = 5.8) => {
    if (px < a || px > b || !finite(py)) return;
    const raw = Y(py);
    if (raw >= u - 2 && raw <= v + 2) dots += point(X(px), raw, size, cls);
    else dots += text(X(px), raw < u ? u + 9 : v, raw < u ? '▲' : '▼', 'middle', 'overflow');
  };
  const ruler = (cx, cy, k, cls) => {
    if (!finite(k) || !finite(cy)) return;
    // Clip a steep line around its true point instead of truncating both
    // endpoints independently. This preserves its slope near verticals.
    if (k === 0) {
      lines += segment(l, Y(cy), r, Y(cy), cls);
      return;
    }
    const L = max(a, cx + min((coord.lo - cy) / k, (coord.hi - cy) / k));
    const R = min(b, cx + max((coord.lo - cy) / k, (coord.hi - cy) / k));
    if (L <= R) lines += segment(X(L), Y(cy + (L - cx) * k), X(R), Y(cy + (R - cx) * k), cls);
  };
  lines += segment(X(x), u, X(x), v, 'probe');
  if (i === 0) {
    if (mode === 'mvt' || mode === 'ivt') {
      const { a: lo, b: hi, k } = vals;
      pin(lo, f(lo), 'fixedPt');
      pin(hi, f(hi), 'fixedPt');
      if (mode === 'mvt') ruler(lo, f(lo), k, 'sec');
      else lines += segment(l, Y(m.target), r, Y(m.target), 'sec');
    }
    if (mode === 'sides') {
      for (const [dir, k] of [
        [-1, left],
        [1, right],
      ]) {
        const p = x + dir * s.h;
        if (p < a || p > b) continue;
        ruler(x, y, k, dir < 0 ? 'sec' : 'secR');
        pin(p, f(p), dir < 0 ? 'fixedPt' : 'other');
      }
    }
    if (withSec) {
      if (mode !== 'local' && finite(sec)) {
        lines +=
          segment(X(c), Y(f(c)), X(x), Y(f(c)), 'rise') +
          segment(X(x), Y(f(c)), X(x), Y(y), 'rise');
        ruler(c, f(c), sec, 'sec');
      }
      if (mode === 'local')
        lines += segment(X(x), Y(f(c) + tangent * (x - c)), X(x), Y(y), 'error');
      pin(c, f(c), 'fixedPt');
    }
    const at = withSec ? c : x;
    if (!['ivt', 'table'].includes(mode)) {
      if (m.vertical?.includes(at)) lines += segment(X(at), u, X(at), v, 'tan');
      else ruler(at, f(at), tangent, 'tan');
    }
  } else if (mode === 'mvt') lines += segment(l, Y(vals.k), r, Y(vals.k), 'sec');
  else if (i === 1 && s.mode === 'triple') ruler(x, yNow, vals.bend, 'tan');
  if (finite(yNow)) {
    lines += segment(l, Y(yNow), X(x), Y(yNow), 'read');
    pin(x, yNow);
  }
  under.innerHTML = wrap(lines);
  over.innerHTML = dots;
}
export function pick(svg, x) {
  const p = cache.get(svg);
  if (!p) return null;
  const local = x - svg.getBoundingClientRect().left;
  return p.a + clamp((local - p.l) / (p.r - p.l), 0, 1) * (p.b - p.a);
}
