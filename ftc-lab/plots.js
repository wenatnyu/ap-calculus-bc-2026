import { contributions } from './models.js';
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
function makeGraph(id, domain, fn, keys, grid, yLimits) {
  const svg = byId(id),
    top = id === 'integrand';
  const { width: w, height: h } = svg.getBoundingClientRect();
  if (w < 50 || h < 40) return null;
  const mobile = w < 500;
  const [a, b] = domain,
    knots = samples(fn, a, b, 420, keys);
  const ys = knots.map((k) => k[1]);
  let [small, large] = yLimits || [min(...ys, 0), max(...ys, 0)];
  if (large - small < 1e-6) {
    small = -1;
    large = 1;
  }
  const left = mobile ? 32 : 43,
    right = w - (mobile ? 23 : 32),
    high = 11,
    bottom = h - 23;
  const inset = min(19, (bottom - high) * 0.13);
  const X = (t) => left + ((t - a) * (right - left)) / (b - a);
  const Y = (v) => bottom - inset - ((v - small) * (bottom - high - 2 * inset)) / (large - small);
  const y0 = Y(0),
    x0 = X(0);
  function path(data) {
    return 'M' + data.map(([u, v]) => coords(X(u), Y(v))).join('L');
  }
  const curve = path(knots);
  let bg = '',
    numbers = '';
  const xx = ticks(a, b, (right - left) / (mobile ? 46 : 62));
  const yy = ticks(small, large, max(2, (bottom - high) / 40));
  for (const x of xx) {
    if (!x) continue;
    const px = X(x);
    if (grid) bg += line(px, high - 3, px, bottom, 'grid');
    numbers += line(px, y0 - 3, px, y0 + 3, 'axis') + label(px, y0 + 17, fmt(x));
  }
  for (const y of yy) {
    if (!y) continue;
    const py = Y(y);
    if (grid) bg += line(left - 4, py, right + 4, py, 'grid');
    numbers += line(x0 - 3, py, x0 + 3, py, 'axis') + label(x0 - 7, py + 4, fmt(y), '', 'end');
  }
  numbers +=
    label(x0 - 7, y0 + 16, '0', '', 'end') +
    label(right + (mobile ? 15 : 21), y0 + 5, top ? 't' : 'x', 'variable');
  const axes =
    line(left - 4, y0, right + 9, y0, 'axis') +
    line(x0, high - 5, x0, bottom + 2, 'axis') +
    `<path d="M${coords(right + 4, y0 - 3)}l5 3-5 3M${coords(x0 - 3, high)}l3-5 3 5" class="axis"/>`;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.innerHTML = `<defs><clipPath id="clip-${id}"><rect x="${left - 2}" width="${right - left + 4}" height="${bottom + 3}"/></clipPath></defs>${bg}<g class="regions"></g>${axes}<path d="${curve}" class="curve"/><g class="rays" clip-path="url(#clip-${id})"></g><g class="markers"></g>${numbers}`;
  const fill = svg.querySelector('.regions'),
    rays = svg.querySelector('.rays'),
    marks = svg.querySelector('.markers');
  function shade(l, r, cls) {
    if (abs(l - r) < 1e-12) return '';
    const data = samples(fn, min(l, r), max(l, r), max(2, ceil((abs(l - r) * 160) / (b - a))), keys);
    return `<path d="${path(data)}L${coords(X(max(l, r)), y0)}L${coords(X(min(l, r)), y0)}Z" class="${cls}"/>`;
  }
  function marker(t, style) {
    const px = X(t),
      py = Y(fn(t));
    return (
      line(px, high, px, bottom, style + ' guide') +
      line(px, y0, px, py, style + ' height') +
      dot(px, py, style, mobile ? 4.3 : 5.3)
    );
  }
  function ray(x, slope, cls) {
    const y = fn(x);
    return line(X(a), Y(y + slope * (a - x)), X(b), Y(y + slope * (b - x)), cls);
  }
  function input(clientX) {
    const rect = svg.getBoundingClientRect();
    return a + ((((clientX - rect.left) * w) / rect.width - left) * (b - a)) / (right - left);
  }
  function update(areas, lines, points) {
    fill.innerHTML = areas;
    rays.innerHTML = lines;
    marks.innerHTML = points;
  }
  return { a, b, X, Y, y0, w, fn, marker, ray, shade, input, update };
}
let upper, lower;
export function drawAxes(m, grid) {
  const knots = [...(m.joints || []), ...m.roots];
  const trigSpan = m.variant ? [-(1.75 ** 3), 1.75 ** 3] : m.tRange;
  upper = makeGraph('integrand', trigSpan, m.f, knots, grid);
  const overlay = m.id === 'constant';
  const span = overlay
    ? [-2, 3.25]
    : m.variant
      ? [-2, 2]
      : m.adjustable && m.graph
        ? [-5.5, 5.5]
        : undefined;
  lower = makeGraph('accumulation', m.range, m.F, m.marks, grid, span);
}
export function chartInput(el, clientX) {
  const plane = el.id === 'integrand' ? upper : lower;
  return plane?.input(clientX);
}
export function draw(m, x, mode, inc) {
  if (!upper || !lower) return;
  const l = m.lo(x),
    u = m.hi(x),
    { h, nx, rate } = inc;
  const parts = contributions(m, x);
  const change = mode === 'limit' && h !== 0;
  const left = m.invertLow;
  let area = '',
    notes = '',
    guides = '';
  for (const part of parts) {
    const pos = part.value > 0;
    area += upper.shade(part.a, part.b, pos ? 'gain' : 'loss');
    const middle = (part.a + part.b) / 2;
    const dy = upper.Y(m.f(middle)) - upper.y0;
    if (upper.X(part.b) - upper.X(part.a) > 40 && abs(dy) > 31)
      notes += label(upper.X(middle), upper.y0 + dy * 0.51 + 6, pos ? '+' : '−', pos ? 'plus' : 'minus');
  }
  if (change) {
    area += upper.shade(u, m.hi(nx), 'increment');
    guides += upper.marker(m.hi(nx), 'second');
    if (left) {
      area += upper.shade(l, m.lo(nx), 'retreat');
      guides += upper.marker(m.lo(nx), 'second');
    }
  }
  if (mode === 'ends') {
    for (const [t, v, side] of [
      [l, m.dlo(x), 'lower'],
      [u, m.dhi(x), 'upper'],
    ]) {
      if (abs(v) < 1e-8) continue;
      const a = upper.X(t),
        y = upper.Y(m.f(t));
      const length = Math.sign(v) * min(46, 15 + abs(v) * 7);
      const b = max(8, min(upper.w - 8, a + length));
      if (abs(a - b) > 9)
        notes +=
          line(a, y, b, y, side + ' velocity') +
          `<path d="M${coords(b - 6 * Math.sign(v), y - 4)}L${coords(b, y)}L${coords(b - 6 * Math.sign(v), y + 4)}" class="${side} velocity"/>`;
    }
  }
  if (abs(u - l) > 1e-9) notes += upper.marker(l, left ? 'lower' : 'fixed');
  notes += upper.marker(u, 'upper');
  upper.update(area, guides, notes);
  let slopes = '',
    markers = '';
  if (m.id === 'constant') {
    const points = samples(m.H, lower.a, lower.b, 180, m.joints);
    slopes += `<path class="primitive" d="M${points.map(([t, v]) => coords(lower.X(t), lower.Y(v))).join('L')}"/>`;
    markers += dot(lower.X(x), lower.Y(m.H(x)), 'second');
  }
  const X = lower.X,
    Y = lower.Y;
  if (change) {
    slopes += lower.ray(x, rate, 'secant');
    const y = m.F(x),
      y1 = m.F(nx);
    slopes += line(X(x), Y(y), X(nx), Y(y), 'change') + line(X(nx), Y(y), X(nx), Y(y1), 'change');
    markers += dot(X(nx), Y(y1), 'second');
  }
  if (m.id === 'table') {
    for (const t of m.table) if (abs(t - x) > 1e-6) markers += dot(X(t), Y(m.F(t)), 'anchor', 3.6);
  }
  slopes += lower.ray(x, m.dF(x), 'tangent');
  markers += lower.marker(x, 'upper');
  lower.update('', slopes, markers);
}
