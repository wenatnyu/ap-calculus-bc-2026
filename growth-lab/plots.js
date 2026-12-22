const { min, max, abs, ceil, floor, log10 } = Math;
export const clamp = (x, a, b) => max(a, min(x, b));
export function fmt(n, places = 3) {
  if (!Number.isFinite(n)) return '—';
  if (n !== 0 && abs(n) < 10 ** -places / 2) {
    const [m, e] = n.toExponential(1).split('e');
    return (
      m.replace(/\.0$/, '').replace('-', '−') +
      '·10' +
      e
        .split('')
        .map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹⁻'['0123456789-'.indexOf(c)])
        .join('')
    );
  }
  return String(+n.toFixed(places)).replace('-', '−');
}
const pt = (x, y) => x.toFixed(2) + ' ' + y.toFixed(2);
const line = (x, y, u, v, cls) => `<path class="${cls}" d="M${pt(x, y)}L${pt(u, v)}"/>`;
const dot = (x, y, cls, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" class="${cls}"/>`;
const text = (x, y, val, cls = '', anchor = 'middle') =>
  `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${val}</text>`;
function ticks(a, b, n) {
  const size = (b - a) / n,
    unit = 10 ** floor(log10(size)),
    step = unit * [1, 2, 2.5, 5, 10].find((x) => unit * x >= size);
  const result = [];
  for (let i = ceil(a / step - 1e-8); i <= floor(b / step + 1e-8); i++) result.push(i * step);
  return result;
}
const coords = new WeakMap();
export function position(el, clientX) {
  const { model: m, invert, quantity } = coords.get(el);
  const value = invert(clientX - el.getBoundingClientRect().x);
  if (!quantity) return clamp(value, 0, m.end);
  const lo = min(m.C, m.y(m.end)),
    hi = max(m.C, m.y(m.end));
  if (value <= lo) return m.C === lo ? 0 : m.end;
  if (value >= hi) return m.C === hi ? 0 : m.end;
  if (m.L && m.peak !== null && abs(value - m.L / 2) < m.L * 0.009) return m.peak;
  return clamp(m.solve(value), 0, m.end);
}

export function draw(el, state, bottom = false) {
  const { width: w, height: h } = el.getBoundingClientRect();
  if (w < 60 || h < 45) return;
  const { model: m, t, q, grid } = state;
  const { C, L, k, end, peak, y, dy, rate } = m;
  const quantity = bottom && state.quantity;
  const f = quantity ? rate : bottom ? dy : y;
  const small = w < 520;
  const tiny = !L && abs(k * C) < 0.01 && C !== 0 && k !== 0;
  const left = small ? (tiny ? 65 : 47) : tiny ? 100 : 73,
    right = w - (small ? 26 : 37),
    top = 7,
    base = h - 24;
  const pad = min(15, (base - top) * 0.1);
  const margin = min(0, C, y(end)),
    ceiling = max(0, C, y(end), L || 0) || max(q.C, 1);
  const a = quantity ? margin : 0,
    b = quantity ? (margin < 0 ? 0 : ceiling) : end;
  // Include extrema even when the peak occurs between two sampled times.
  const xPeak = quantity && L ? L / 2 : peak;
  const extra = xPeak === null ? 0 : f(xPeak);
  let low = min(0, f(a), f(b), extra),
    high = max(0, f(a), f(b), extra, !bottom ? L || 0 : 0);
  const weigh = !bottom && q.id === '5' && !L;
  if (weigh) high = max(high, 4);
  if (high - low < 1e-12) {
    const span = bottom && L ? (k * L) / 4 : 1;
    low = -span;
    high = span;
  }
  const X = (x) => left + ((right - left) * (x - a)) / (b - a);
  const Y = (z) => base - pad - ((base - top - 2 * pad) * (z - low)) / (high - low);
  coords.set(el, {
    model: m,
    quantity,
    invert: (px) => a + ((px - left) / (right - left)) * (b - a),
  });
  const x0 = X(0),
    y0 = Y(0),
    xMark = quantity ? y(t) : t,
    px = X(xMark),
    py = Y(f(xMark));
  const backdrop = [],
    labels = [],
    front = [];
  const curve = (lo, hi, n) =>
    'M' +
    Array.from({ length: n + 1 }, (_, i) => {
      const s = lo + ((hi - lo) * i) / n;
      return pt(X(s), Y(f(s)));
    }).join('L');
  for (const v of ticks(a, b, (right - left) / (small ? 48 : 70))) {
    const x = X(v);
    if (grid && v !== 0) backdrop.push(line(x, top, x, base, 'grid'));
    if (v !== 0) labels.push(line(x, y0 - 3, x, y0 + 3, 'axis'), text(x, y0 + 17, fmt(v, 4)));
  }
  for (const v of ticks(low, high, max(2, (base - top - 2 * pad) / 47))) {
    if (!v) continue;
    const sy = Y(v);
    if (grid) backdrop.push(line(left, sy, right, sy, 'grid'));
    labels.push(
      line(x0 - 3, sy, x0 + 3, sy, 'axis'),
      text(
        x0 - 7,
        sy + 4,
        fmt(v, abs(v) < 0.001 ? 2 : max(0, 3 - floor(log10(abs(v))))),
        '',
        'end',
      ),
    );
  }
  labels.push(
    text(x0 - 7, y0 + 16, '0', '', 'end'),
    text(right + (small ? 15 : 22), y0 + 5, quantity ? q.name : q.variable, 'variable'),
  );
  backdrop.push(
    line(left - 3, y0, right + 7, y0, 'axis'),
    line(x0, top, x0, base, 'axis'),
    `<path d="M${pt(right + 2, y0 - 3)}l5 3-5 3M${pt(x0 - 3, top + 5)}l3-5 3 5" class="axis"/>`,
  );
  if (bottom && !quantity) {
    const fill = y(t) >= C ? 'gain' : 'loss';
    backdrop.push(`<path d="${curve(0, t, 140)}L${pt(px, y0)}L${pt(x0, y0)}Z" class="${fill}"/>`);
  }
  if (L && !bottom) {
    for (const [level, name] of [
      [L, 'L'],
      [L / 2, 'L/2'],
    ]) {
      const sy = Y(level),
        near = px > right - 52;
      if (name === 'L/2' && abs(Y(L) - sy) < 19) continue;
      backdrop.push(line(left, sy, right, sy, 'capacity'));
      const titleY = sy < top + 14 ? sy + 15 : sy - 5;
      labels.push(text(near ? left + 9 : right - 6, titleY, name, 'lmark', near ? 'start' : 'end'));
    }
  }
  if (L && xPeak !== null) {
    const ax = X(xPeak),
      ay = Y(f(xPeak));
    backdrop.push(line(ax, ay, ax, y0, 'peak'));
    front.push(dot(ax, ay, 'peak-dot', 5));
  }
  if (quantity) {
    front.push(dot(x0, y0, 'peak-dot', 4));
    if (L) front.push(dot(X(L), y0, 'peak-dot', 4));
  }
  if (!bottom && !L && m.doubling !== null && m.doubling <= end && !weigh) {
    // Doubling and half-life occur at the same elapsed time for ±k.
    const hx = X(m.doubling),
      hy = Y(y(m.doubling));
    backdrop.push(line(hx, hy, hx, y0, 'peak'), line(x0, hy, hx, hy, 'peak'));
    front.push(dot(hx, hy, 'peak-dot', 4));
  }
  if (weigh) {
    for (const [month, weight] of [
      [0, 3],
      [3, 4],
    ]) {
      if (month) backdrop.push(line(X(month), Y(weight), X(month), y0, 'peak'));
      front.push(dot(X(month), Y(weight), 'data-point', 7));
    }
  }
  backdrop.push(`<path class="curve" d="${curve(a, b, 260)}"/>`);
  if (!bottom) {
    const d = end * 0.14,
      ext = (s) => Y(y(t) + (s - t) * dy(t));
    const x1 = max(0, t - d),
      x2 = min(end, t + d);
    front.push(line(X(x1), ext(x1), X(x2), ext(x2), 'tangent'));
  }
  front.push(line(px, py, px, y0, 'guide upper'), dot(px, py, 'upper', 6));
  el.setAttribute('viewBox', `0 0 ${w} ${h}`);
  el.innerHTML = `<defs><clipPath id="box-${el.id}"><rect x="${left - 7}" y="${top - 4}" width="${right - left + 14}" height="${base - top + 10}"/></clipPath></defs>${backdrop.join('')}${labels.join('')}<g clip-path="url(#box-${el.id})">${front.join('')}</g>`;
}
