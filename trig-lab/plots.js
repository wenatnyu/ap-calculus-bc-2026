const { max, min, abs, round, ceil, log10, floor } = Math;
export const fmt = (n, d = 3) => String(+n.toFixed(d)).replace('-', '−');
const byId = (id) => document.getElementById(id);
const coords = (x, y) => x.toFixed(2) + ' ' + y.toFixed(2);
const line = (a, b, c, d, style) => `<path d="M${coords(a, b)}L${coords(c, d)}" class="${style}"/>`;
const dot = (x, y, style, size = 5) => `<circle cx="${x}" cy="${y}" r="${size}" class="${style}"/>`;
const label = (x, y, s, style = '', anchor = 'middle') =>
  `<text x="${x}" y="${y}" class="${style}" text-anchor="${anchor}">${s}</text>`;
function samples(fn, a, b, n, special = []) {
  const values = Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
  return values
    .concat(special.filter((t) => t > a && t < b))
    .sort((x, y) => x - y)
    .map((t) => [t, fn(t)]);
}
function ticks(a, b, count) {
  const unit = (b - a) / count,
    base = 10 ** floor(log10(unit));
  const step = base * [1, 2, 2.5, 5, 10].find((k) => k * base >= unit);
  const list = [];
  for (let i = ceil(a / step - 1e-7); i <= floor(b / step + 1e-7); i++) list.push(i * step);
  return list;
}

const p = Math.PI;
function plane(id, m, grid, pad) {
  const top = id === 'integrand',
    el = byId(id),
    { width: w, height: h } = el.getBoundingClientRect();
  if (w < 80 || h < 50) return null;
  const [lo, hi] = m.improper ? [p / 4 - 0.12, (3 * p) / 4 + 0.12] : m.range;
  const fn = top ? m.f : m.F;
  const vals = m.parts.flatMap(([l, r]) => samples(fn, l, r, 151).map((v) => v[1]));
  const minVal = min(0, ...vals) - (top ? 0 : pad),
    maxVal = max(0, ...vals) + (top ? 0 : pad);
  const left = w < 440 ? 34 : 44,
    right = w - 28,
    high = 8,
    base = h - 22,
    inner = min(16, (base - high) * 0.095);
  const X = (t) => left + ((t - lo) * (right - left)) / (hi - lo);
  const Y = (v) => base - inner - ((v - minVal) * (base - high - 2 * inner)) / (maxVal - minVal);
  const x0 = X(max(0, lo)),
    y0 = Y(0);
  const input = (clientX) =>
    lo + ((clientX - el.getBoundingClientRect().left - left) * (hi - lo)) / (right - left);
  let bg = '',
    labels = '';
  const pTicks = m.improper
    ? [
        [p / 4, 'π/4'],
        [p / 2, 'π/2'],
        [(3 * p) / 4, '3π/4'],
      ]
    : m.angle
      ? Array.from({ length: 5 }, (_, i) => {
          const t = lo + ((hi - lo) * i) / 4;
          const s = round((2 * t) / p);
          return [t, { '-2': '−π', '-1': '−π/2', 0: '0', 1: 'π/2', 2: 'π', 3: '3π/2', 4: '2π' }[s]];
        })
      : null;
  const xs = pTicks || ticks(lo, hi, (right - left) / (w < 500 ? 52 : 73)).map((t) => [t, fmt(t)]);
  for (const [t, s] of xs) {
    const px = X(t);
    if (grid && t) bg += line(px, high, px, base, 'grid');
    labels += line(px, y0 - 2, px, y0 + 2, 'axis') + label(px - (t ? 0 : 8), y0 + 17, s);
  }
  for (const t of ticks(minVal, maxVal, max(2, (base - high) / 35))) {
    if (t === 0) continue;
    const py = Y(t);
    if (grid) bg += line(left, py, right, py, 'grid');
    labels += label(x0 - 6, py + 4, fmt(t), '', 'end');
  }
  for (const t of m.singular || []) bg += line(X(t), high, X(t), base, 'boundary');
  bg +=
    line(left - 4, y0, right + 8, y0, 'axis') +
    line(x0, high, x0, base, 'axis') +
    `<path class="axis" d="M${coords(right + 3, y0 - 3)}l5 3-5 3M${coords(x0 - 3, high + 4)}l3-5 3 5"/>`;
  labels += label(right + 18, y0 + 4, 'x', 'variable');
  const safeY = (v) => max(-h, min(2 * h, Y(v)));
  const path = (pts, c) => 'M' + pts.map(([u, v]) => coords(X(u), safeY(v + c))).join('L');
  // Extend the curves up to each boundary without ever connecting separate branches.
  const series = m.parts.map(([a, b]) => {
    for (const wall of m.singular || []) {
      if (wall <= a && a - wall < 0.7) a = wall + 1e-6;
      if (wall >= b && wall - b < 0.7) b = wall - 1e-6;
    }
    return samples(fn, a, b, 320);
  });
  function curve(i, c, style = 'curve') {
    return `<path class="${style}" d="${path(series[i], c)}"/>`;
  }
  const clip = 'clip-' + id;
  el.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
  el.innerHTML = `<defs><clipPath id="${clip}"><rect x="${left - 5}" y="1" width="${right - left + 10}" height="${base + 5}"/></clipPath></defs>${bg}<g class="dyn" clip-path="url(#${clip})"></g>${labels}`;
  const group = el.querySelector('.dyn');
  function shade(l, r) {
    if (l === r) return '';
    const pts = samples(fn, min(l, r), max(l, r), 260);
    const polygons = [];
    let segment = [pts[0]];
    function push() {
      const sign = Math.sign(r - l) * segment[Math.floor(segment.length / 2)][1];
      polygons.push(
        `<path class="${sign < 0 ? 'loss' : 'gain'}" d="${path(segment, 0)}L${coords(X(segment.at(-1)[0]), y0)}L${coords(X(segment[0][0]), y0)}Z"/>`
      );
    }
    for (const point of pts.slice(1)) {
      const prev = segment.at(-1);
      if (point[1] > 0 !== prev[1] > 0) {
        const zero = [prev[0] + ((point[0] - prev[0]) * prev[1]) / (prev[1] - point[1]), 0];
        segment.push(zero);
        push();
        segment = [zero];
      }
      segment.push(point);
    }
    push();
    return polygons.join('');
  }
  function render(state) {
    const { mode, x, branch, constants, lower, upper, dx } = state;
    const c = top ? 0 : constants[branch];
    const y = fn(x) + c,
      px = X(x),
      py = Y(y);
    const area = mode === 'area';
    let g = area && top ? shade(lower, upper) : '';
    for (const [i, pts] of series.entries()) {
      const offset = top ? 0 : constants[i];
      if (!top && mode === 'family' && i === branch) g += curve(i, 0, 'primitive');
      g += curve(i, offset, i === branch ? 'curve' : 'curve inactive');
      if (m.holes)
        for (const wall of m.singular)
          if ([pts[0][0], pts.at(-1)[0]].some((t) => abs(t - wall) < 1e-4))
            g += dot(X(wall), Y(fn(wall) + offset), 'anchor', 4);
    }
    if (!top && m.initial) {
      const [u, v] = m.initial;
      g += dot(X(u), Y(v), 'target', 8);
    }
    if (area) {
      const yl = Y(fn(lower) + c),
        yr = Y(fn(upper) + c);
      g += line(X(lower), high, X(lower), base, 'fixed guide') + dot(X(lower), yl, 'fixed');
      if (!top)
        g +=
          line(X(lower), yl, X(upper), yl, 'lower guide') +
          line(X(upper), yl, X(upper), yr, 'lower height');
      g += line(X(upper), high, X(upper), base, 'upper guide') + dot(X(upper), yr, 'upper');
    }
    if (!area) {
      const ray = (s) => line(left, Y(y + (lo - x) * s), right, Y(y + (hi - x) * s), 'tangent');
      if (!top) {
        if (mode === 'slope' && dx !== 0) {
          const t = x + dx,
            v = fn(t) + c;
          const slope = (v - y) / dx;
          g +=
            line(left, Y(y + (lo - x) * slope), right, Y(y + (hi - x) * slope), 'secant') +
            line(px, py, X(t), py, 'change') +
            line(X(t), py, X(t), Y(v), 'change') +
            dot(X(t), Y(v), 'second');
        }
        g += ray(m.f(x));
      } else g += line(px, y0, px, py, 'upper height');
      g += line(px, high, px, base, 'upper guide') + dot(px, py, 'upper', 5.4);
    }
    group.innerHTML = g;
  }
  return { render, input };
}
let graphs = [];
export function drawAxes(m, grid, pad) {
  graphs = ['integrand', 'accumulation'].map((id) => plane(id, m, grid, pad));
}
export function draw(state) {
  graphs.forEach((g) => g?.render(state));
}
export function chartInput(el, x) {
  return graphs[el.id === 'integrand' ? 0 : 1]?.input(x);
}
