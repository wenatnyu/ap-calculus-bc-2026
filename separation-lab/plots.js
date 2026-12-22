import { solve } from './models.js';
const { min, max, abs, ceil, floor, round, hypot } = Math;
export const fmt = (v, n = 3) => String(+v.toFixed(n)).replace('-', '−');
const pt = (x, y) => x.toFixed(2) + ' ' + y.toFixed(2);
const seg = (x, y, u, v) => 'M' + pt(x, y) + 'L' + pt(u, v);
const path = (d, cls) => (d ? '<path class="' + cls + '" d="' + d + '"/>' : '');
const line = (x, y, u, v, cls) => path(seg(x, y, u, v), cls);
const dot = (x, y, cls, r = 5) =>
  '<circle cx="' + x + '" cy="' + y + '" class="' + cls + '" r="' + r + '"/>';
const text = (x, y, value, cls = '', anchor = 'middle') =>
  '<text class="' +
  cls +
  '" x="' +
  x +
  '" y="' +
  y +
  '" text-anchor="' +
  anchor +
  '">' +
  value +
  '</text>';

// Find the visible connected part before moving a point along the actual solution.
export function limits(q, s, a) {
  const [l, r, low, high] = q.view;
  const inside = (x) => x > s.left && x < s.right && s.f(x) > low + 0.025 && s.f(x) < high - 0.025;
  return [max(l, s.left), min(r, s.right)].map((edge) => {
    let x = a;
    for (let i = 1; i <= 320; i++) {
      let next = i === 320 ? edge : a + ((edge - a) * i) / 320;
      if (!inside(next)) {
        for (let j = 0; j < 25; j++) {
          const mid = (x + next) / 2;
          if (inside(mid)) x = mid;
          else next = mid;
        }
        return a + (x - a) * 0.998;
      }
      x = next;
    }
    return edge;
  });
}
const coords = new WeakMap();
export function pointer(svg, e) {
  const { left, top } = svg.getBoundingClientRect(),
    { L, T, l, high, sx, sy } = coords.get(svg);
  return [l + (e.clientX - left - L) / sx, high - (e.clientY - top - T) / sy];
}
export function draw(svg, st) {
  const { q, a, b, x, mode, tangent, others, grid, s } = st;
  const { width: w, height: h } = svg.getBoundingClientRect();
  if (w < 70 || h < 70) return;
  const small = w < 500,
    compact = h < 210;
  const L = small ? 19 : 29,
    R = w - L,
    T = compact ? 7 : 14,
    B = h - (compact ? 15 : 27);
  let [l, r, low, high] = q.view;
  let sx = (R - L) / (r - l),
    sy = (B - T) / (high - low);
  if (q.id === 'circle') {
    sy = sx = min(sx, sy);
    r = (R - L) / sx / 2;
    l = -r;
    high = (B - T) / sy / 2;
    low = -high;
  }
  const X = (v) => L + sx * (v - l),
    Y = (v) => T + sy * (high - v),
    X0 = X(0),
    Y0 = Y(0);
  coords.set(svg, { L, T, l, high, sx, sy });
  const clip =
    '<defs><clipPath id="window"><rect x="' +
    L +
    '" y="' +
    T +
    '" width="' +
    (R - L) +
    '" height="' +
    (B - T) +
    '"/></clipPath></defs>';
  let gridPath = '',
    ticks = '',
    labels = '',
    directions = '',
    overlays = '',
    curves = '',
    marks = '';
  for (let i = ceil(l); i <= r; i++) {
    const u = X(i);
    gridPath += seg(u, T, u, B);
    if (!i || (sx < 32 && i % 2)) continue;
    ticks += seg(u, Y0 - 3, u, Y0 + 3);
    labels += text(u, Y0 + 18, fmt(i));
  }
  for (let j = ceil(low); j <= high; j++) {
    const v = Y(j);
    gridPath += seg(L, v, R, v);
    if (!j || (sy < 28 && j % 2)) continue;
    ticks += seg(X0 - 3, v, X0 + 3, v);
    labels += text(X0 - 7, v + 4, fmt(j), '', 'end');
  }
  labels += text(R + 10, Y0 + 5, 'x', 'variable') + text(X0 + 13, T + 6, 'y', 'variable');
  const field = mode === 'field',
    family = mode === 'family';
  const pitch = small ? 24 : 36;
  const dx = 1 / max(1, round(sx / pitch)),
    dy = 1 / max(1, round(sy / pitch));
  const length = 0.31 * min(sx * dx, sy * dy);
  for (let i = ceil(l / dx); i <= floor(r / dx); i++) {
    for (let j = ceil(low / dy); j <= floor(high / dy); j++) {
      const m = q.slope(i * dx, j * dy);
      if (!Number.isFinite(m)) continue;
      const u = X(i * dx),
        v = Y(j * dy),
        tx = (length * sx) / hypot(sx, sy * m),
        ty = (tx * sy * m) / sx;
      directions += seg(u - tx, v + ty, u + tx, v - ty);
    }
  }
  // Each path is split at undefined values, poles and interval boundaries.
  function curve(sol, variant, cls) {
    let d = '',
      pen = false;
    const n = ceil((R - L) * 1.35);
    const first = variant === 'active' ? max(l, sol.left) : l,
      last = variant === 'active' ? min(r, sol.right) : r;
    for (let i = 0; i <= n; i++) {
      // More points near the ends resolve the near-vertical tangent at a square root.
      const t = variant === 'active' ? (1 - Math.cos((Math.PI * i) / n)) / 2 : i / n;
      const u = first + (last - first) * t;
      if (variant === 'sibling' && u >= sol.left && u <= sol.right) {
        pen = false;
        continue;
      }
      const y = sol.f(u) * (variant === 'opposite' ? -1 : 1);
      if (!Number.isFinite(y) || y < low - 3 || y > high + 3) {
        pen = false;
        continue;
      }
      d += (pen ? 'L' : 'M') + pt(X(u), Y(y));
      pen = true;
    }
    return path(d, cls);
  }
  if (family) {
    for (const k of [-3, -2, -1, -0.5, 0.5, 1, 2, 3]) {
      if (k === b || k === q.equilibrium) continue;
      const member = solve(q, a, k);
      if (member) curves += curve(member, 'all', 'member');
    }
  }
  if (!field && q.equilibrium !== undefined && !s.equilibrium) {
    curves += line(L, Y(q.equilibrium), R, Y(q.equilibrium), 'equilibrium');
  }
  if (q.root) {
    curves += line(L, Y0, R, Y0, 'forbidden');
    if (field) labels += text(R - 3, Y0 - 10, 'y = 0 无定义', 'danger', 'end');
  }
  if (!field) {
    if (others) {
      curves += curve(s, 'sibling', 'other');
      if (q.root) curves += curve(s, 'opposite', 'other');
    }
    curves += curve(s, 'active', 'curve');
    for (const edge of [s.left, s.right]) {
      if (!(edge >= l && edge <= r)) continue;
      const px = X(edge);
      curves += line(px, T, px, B, q.root ? 'boundary' : 'pole');
      if (q.root) marks += dot(px, Y0, 'open', 4);
    }
    const from = max(l, s.left),
      to = min(r, s.right),
      v = B + (compact ? 6 : 12);
    overlays += line(X(from), v, X(to), v, 'domain');
    if (s.left >= l) overlays += dot(X(from), v, 'open', 3.6);
    else overlays += path('M' + pt(L + 6, v - 4) + 'l-6 4 6 4', 'domain');
    if (s.right <= r) overlays += dot(X(to), v, 'open', 3.6);
    else overlays += path('M' + pt(R - 6, v - 4) + 'l6 4-6 4', 'domain');
  }
  const y = s.f(x),
    m = q.slope(x, y);
  const u = X(x),
    v = Y(y),
    A = X(a),
    D = Y(b);
  if (tangent) {
    const span = min(118, (R - L) * 0.2);
    const tx = (span * sx) / hypot(sx, sy * m),
      ty = (tx * sy * m) / sx;
    curves += line(u - tx, v + ty, u + tx, v - ty, 'tangent');
  }
  const separate = hypot(u - A, v - D) > 17;
  marks += dot(A, D, 'initial', small ? 6 : 7);
  if (separate) marks += dot(u, v, 'probe', 6.3);
  const side = A > (L + R) / 2 ? -1 : 1;
  const label = '(' + fmt(a, 2) + ', ' + fmt(b, 2) + ')';
  labels += text(
    A + side * 13,
    D < T + 27 ? D + 23 : D - 12,
    label,
    'point-label',
    side > 0 ? 'start' : 'end',
  );
  const axes = seg(L, Y0, R, Y0) + seg(X0, T, X0, B) + ticks;
  svg.innerHTML =
    clip +
    (grid ? path(gridPath, 'grid') : '') +
    path(axes, 'axis') +
    '<g clip-path="url(#window)">' +
    path(directions, field ? 'field strong' : family ? 'field light' : 'field') +
    curves +
    '</g>' +
    overlays +
    marks +
    labels;
}
