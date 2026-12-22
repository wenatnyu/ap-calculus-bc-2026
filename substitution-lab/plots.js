const { min, max, abs, ceil, floor, log10 } = Math;
export function fmt(x, n = 3) {
  if (!Number.isFinite(x)) return '—';
  if (abs(x) < 1e-12) return '0';
  return (abs(x) < 10 ** -n ? x.toPrecision(2) : String(+x.toFixed(n))).replaceAll('-', '−');
}
const pos = (x, y) => x.toFixed(2) + ' ' + y.toFixed(2);
const line = (x1, y1, x2, y2, style) =>
  `<path d="M${pos(x1, y1)}L${pos(x2, y2)}" class="${style}"/>`;
const text = (x, y, content, mode = '', anchor = 'middle') =>
  `<text x="${x}" y="${y}" class="${mode}" text-anchor="${anchor}">${content}</text>`;
function ticks(l, r, n) {
  const unit = (r - l) / n,
    base = 10 ** floor(log10(unit));
  const step = base * [1, 2, 2.5, 5, 10].find((v) => v * base >= unit);
  const out = [];
  for (let i = ceil(l / step - 1e-7); i <= floor(r / step + 1e-7); i++) out.push(i * step);
  return out;
}
function sample(l, r, fn, count = 240) {
  return Array.from({ length: count + 1 }, (_, i) => {
    const x = i === count ? r : l + ((r - l) * i) / count;
    return [x, fn(x)];
  });
}
const coords = new WeakMap();
export function pointer(el, e) {
  const area = coords.get(el);
  if (!area) return null;
  const rect = el.getBoundingClientRect(),
    x = e.clientX - rect.x,
    y = e.clientY - rect.y;
  const close = ([px, py]) => abs(x - px) < 18 && abs(y - py) < 20;
  return { value: area.inv(x), anchor: close(area.start) && !close(area.end) };
}
export function draw(el, state, bottom = false) {
  const { q, mode, a, b, grid } = state;
  const { width: w, height: h } = el.getBoundingClientRect();
  if (w < 60 || h < 45) return;
  const chain = mode === 'chain',
    micro = mode === 'micro',
    x = micro ? a : b;
  const fn = chain ? (bottom ? q.F : q.g) : bottom ? q.f : q.h;
  const slope = bottom ? q.f(q.g(x)) : q.dg(x);
  const map = bottom ? q.g : (z) => z;
  const [l, r] = bottom ? q.mapped : q.range;
  const values = sample(l, r, fn),
    ys = values.map((p) => p[1]);
  let lo = min(0, ...ys),
    hi = max(0, ...ys),
    left = l,
    right = r;
  // A common scale lets students compare signed area and differential widths
  // in pixels. The two coordinate origins may still be shifted horizontally.
  if (state.matched) {
    const [start, end] = bottom ? q.range : q.mapped;
    const paired = sample(start, end, bottom ? q.h : q.f).map((p) => p[1]);
    lo = min(lo, ...paired);
    hi = max(hi, ...paired);
    const extra = max(0, end - start - (r - l));
    left = l === 0 ? 0 : l - extra / 2;
    right = left + (r - l) + extra;
  }
  const small = w < 560;
  const L = small ? 38 : 56,
    R = w - (small ? 23 : 31),
    T = 6,
    B = h - (chain ? 18 : 29);
  const pad = min(22, max(6, (B - T) * 0.105));
  const X = (t) => L + ((R - L) * (t - left)) / (right - left),
    Y = (t) => B - pad - ((B - T - 2 * pad) * (t - lo)) / (hi - lo);
  const O = Y(0),
    V = left > 0 ? L : X(0);
  const A = map(a),
    D = map(b),
    p = map(x);
  coords.set(el, {
    inv: (v) => max(l, min(r, left + ((right - left) * (v - L)) / (R - L))),
    start: [X(A), Y(fn(A))],
    end: [X(D), Y(fn(D))],
  });
  let bg = '',
    info = '',
    marks = '',
    ink = '';
  const path = (v) => 'M' + v.map(([x, y]) => pos(X(x), Y(y))).join('L');
  const curve = (points, style) => `<path class="${style}" d="${path(points)}"/>`;
  const point = (x, style) =>
    line(X(x), O, X(x), Y(fn(x)), style + ' guide') +
    `<circle class="${style}" cx="${X(x)}" cy="${Y(fn(x))}" r="${style === 'upper' ? 6 : 5}"/>`;
  const variable = bottom && !q.direct ? 'u' : q.variable;
  const offset = 16;
  for (const t of ticks(left, right, (R - L) / (small ? 48 : 67))) {
    const u = X(t);
    if (grid) bg += line(u, T, u, B, 'grid');
    if (abs(u - V) > 15 || left > 0)
      info += line(u, O - 3, u, O + 3, 'axis') + text(u, O + offset, fmt(t));
  }
  for (const y of ticks(lo, hi, max(2, (B - T - 2 * pad) / 38))) {
    if (!y) continue;
    const v = Y(y);
    if (grid) bg += line(L, v, R, v, 'grid');
    info += line(V - 3, v, V + 3, v, 'axis') + text(V - 6, v + 4, fmt(y), '', 'end');
  }
  if (left <= 0) info += text(V - 6, O + offset, '0', '', 'end');
  const axes =
    line(L - 3, O, R + 6, O, 'axis') +
    line(V, T, V, B, left <= 0 ? 'axis' : 'grid') +
    `<path d="M${pos(R + 2, O - 3)}l5 3-5 3" class="axis"/>` +
    (left <= 0 ? `<path d="M${pos(V - 3, T + 5)}l3-5 3 5" class="axis"/>` : '') +
    text(R + (small ? 15 : 20), O + 5, variable, 'variable');
  if (chain) {
    const tangent = (t) => fn(p) + slope * (t - p);
    ink += line(L, Y(tangent(l)), R, Y(tangent(r)), 'tangent');
  } else {
    const fill = (g, cls) =>
      `<path d="${path(sample(A, D, g, 140))}L${pos(X(D), O)}L${pos(X(A), O)}Z" class="${cls}"/>`;
    const forward = D > A;
    const positive = forward ? 'gain' : 'loss',
      negative = forward ? 'loss' : 'gain';
    const clipped = (y, height, cls) => {
      const id = el.id + '-' + cls;
      return `<defs><clipPath id="${id}"><rect y="${y}" width="${w}" height="${height}"/></clipPath></defs><g clip-path="url(#${id})">${fill(fn, cls)}</g>`;
    };
    bg += clipped(0, O, positive) + clipped(O, h - O, negative);
    if (bottom && q.component) {
      bg += fill(q.component, 'split');
      ink += curve(sample(l, r, q.component), 'component');
    }
    marks += point(micro ? D : A, 'lower');
    const dx = X(D) - X(A),
      sign = forward ? 1 : -1,
      py = h - 6;
    const arrow = min(6, abs(dx) * 0.45);
    if (abs(dx) > 1)
      marks +=
        line(X(A), py, X(D), py, 'direction') +
        `<path d="M${pos(X(D) - sign * arrow, py - arrow * 0.62)}L${pos(X(D), py)}L${pos(X(D) - sign * arrow, py + arrow * 0.62)}" class="direction"/>`;
  }
  marks += point(p, 'upper');
  el.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const clip = 'clip-' + el.id;
  el.innerHTML = `<defs><clipPath id="${clip}"><rect x="${L - 2}" y="${T}" width="${R - L + 4}" height="${B - T}"/></clipPath></defs>${bg}${axes}${curve(values, 'curve')}<g clip-path="url(#${clip})">${ink}</g>${info}${marks}`;
}
