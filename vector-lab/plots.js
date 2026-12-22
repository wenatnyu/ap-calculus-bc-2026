import { minus, scale, plus, norm } from './models.js';
const { min, max, abs, ceil, floor, log10 } = Math;
export const clamp = (x, a, b) => min(b, max(a, x));
export const fmt = (v, n = 3) => String(+v.toFixed(n)).replace('-', '−');
export const pair = (p, n = 3) => '⟨' + fmt(p[0], n) + ', ' + fmt(p[1], n) + '⟩';
const pt = (x, y) => x.toFixed(2) + ' ' + y.toFixed(2);
const path = (d, cls) => '<path class="' + cls + '" d="' + d + '"/>';
const line = (u, v, cls) => path('M' + pt(...u) + 'L' + pt(...v), cls);
const text = ([x, y], s, cls = '', anchor = 'middle') =>
  '<text class="' +
  cls +
  '" x="' +
  x +
  '" y="' +
  y +
  '" text-anchor="' +
  anchor +
  '">' +
  s +
  '</text>';
const dot = ([x, y], cls, r = 5) =>
  '<circle cx="' + x + '" cy="' + y + '" class="' + cls + '" r="' + r + '"/>';
const trace = (arr, cls) => path('M' + arr.map((p) => pt(...p)).join('L'), cls);
function arrow(u, v, cls) {
  const [dx, dy] = minus(v, u),
    d = norm([dx, dy]);
  if (d < 1) return '';
  const unit = [dx / d, dy / d],
    base = minus(v, scale(unit, min(d * 0.48, 10))),
    side = scale([-unit[1], unit[0]], min(d * 0.2, 4.6));
  return (
    line(u, v, cls + ' stem') +
    path(
      'M' + pt(...plus(base, side)) + 'L' + pt(...v) + 'L' + pt(...minus(base, side)),
      cls + ' tip',
    )
  );
}
const sample = (a, b, f, n = 220) =>
  Array.from({ length: n + 1 }, (_, i) => f(a + (i * (b - a)) / n));
function ticks(low, high, n) {
  const unit = (high - low) / n,
    mag = 10 ** floor(log10(unit)),
    step = mag * [1, 2, 2.5, 5, 10].find((x) => x * mag >= unit - 1e-10);
  const ticks = [];
  for (let i = ceil(low / step); i <= floor(high / step); i++) ticks.push(i * step);
  return ticks;
}
function plane(svg, [l, r, lo, hi], grid, horizontal = 'x', vertical = 'y', fixed = true) {
  const { width: w, height: h } = svg.getBoundingClientRect();
  const small = w < 480,
    short = h < 175;
  const L = small ? 30 : 39,
    R = w - (small ? 18 : 26),
    T = short ? 12 : 22,
    B = h - (short ? 21 : 26);
  if (fixed) {
    const ratio = min((R - L) / (r - l), (B - T) / (hi - lo)),
      dx = ((R - L) / ratio - r + l) / 2,
      dy = ((B - T) / ratio - hi + lo) / 2;
    l -= dx;
    r += dx;
    lo -= dy;
    hi += dy;
  }
  const X = (x) => L + ((x - l) / (r - l)) * (R - L),
    Y = (y) => B - ((y - lo) / (hi - lo)) * (B - T);
  const xy = ([x, y]) => [X(x), Y(y)],
    inv = ([u, v]) => [l + ((u - L) / (R - L)) * (r - l), lo + ((B - v) / (B - T)) * (hi - lo)];
  const zx = X(clamp(0, l, r)),
    zy = Y(clamp(0, lo, hi));
  let base = '',
    labels = '';
  for (const x of ticks(l, r, max(2, (R - L) / (small ? 43 : 56)))) {
    if (abs(X(x) - zx) < 11) continue;
    if (grid) base += line([X(x), B], [X(x), T], 'grid');
    labels += text([X(x), zy + 16], fmt(x));
    base += line([X(x), zy - 3], [X(x), zy + 3], 'axis');
  }
  for (const y of ticks(lo, hi, max(2, (B - T) / (short ? 35 : 43)))) {
    if (abs(Y(y) - zy) < 15) continue;
    if (grid) base += line([L, Y(y)], [R, Y(y)], 'grid');
    labels += text([zx - 7, Y(y) + 4], fmt(y), '', 'end');
    base += line([zx - 3, Y(y)], [zx + 3, Y(y)], 'axis');
  }
  base += line([L - 3, zy], [R + 4, zy], 'axis') + line([zx, B + 3], [zx, T - 4], 'axis');
  labels +=
    text([R + 12, zy + 5], horizontal, 'variable') + text([zx + 10, T - 1], vertical, 'variable');
  if (lo <= 0 && hi >= 0 && l <= 0 && r >= 0) labels += text([zx - 7, zy + 15], '0', '', 'end');
  return { X, Y, xy, inv, L, R, T, B, base, labels };
}
const pointers = new WeakMap();
export function locate(svg, e, grab) {
  const { left, top } = svg.getBoundingClientRect();
  return pointers.get(svg)?.([e.clientX - left, e.clientY - top], grab);
}
function moveArrow(svg, st) {
  const { t, mode, A, B, grid } = st;
  const { xy, inv, base, labels } = plane(svg, [-6, 6, -5, 5], grid);
  const v = minus(B, A),
    u = scale(A, 1 - t),
    w = plus(u, v),
    a = xy(A),
    b = xy(B);
  // Permit both endpoints to move, keeping the translated copy in view.
  pointers.set(svg, (p, grab) => {
    const key = grab || (norm(minus(p, a)) < norm(minus(p, b)) ? 'A' : 'B');
    const other = key === 'A' ? B : A;
    const value = inv(p).map((z, i) => {
      const [m, M] = i === 0 ? [-6, 6] : [-5, 5];
      const lower = key === 'A' ? other[i] - M + 0.25 : other[i] + m + 0.25;
      const upper = key === 'A' ? other[i] - m - 0.25 : other[i] + M - 0.25;
      return clamp(Math.round(z * 4) / 4, max(lower, m + 0.25), min(upper, M - 0.25));
    });
    return { key, value };
  });
  let plot = base + labels,
    legs = '';
  if (mode === 'legs') {
    const corner = xy([B[0], A[1]]);
    plot += line(a, corner, 'vx dash') + line(corner, b, 'vy dash');
    const compact = svg.clientWidth < 510;
    const outside = b[0] < a[0] ? -1 : 1;
    const space = compact ? 55 : 105;
    const side = b[0] < space ? 1 : b[0] > svg.clientWidth - space ? -1 : outside;
    const dx = (compact ? '' : 'Δx = ') + fmt(v[0]),
      dy = (compact ? '' : 'Δy = ') + fmt(v[1]);
    if (abs(b[0] - a[0]) > 46)
      legs += text([(a[0] + b[0]) / 2, a[1] + (b[1] <= a[1] ? 20 : -9)], dx, 'label-x');
    if (abs(b[1] - a[1]) > 42)
      legs += text(
        [b[0] + 9 * side, (b[1] + a[1]) / 2 + 4],
        dy,
        'label-y',
        side === -1 ? 'end' : 'start',
      );
  }
  if (t > 0) {
    plot += line(a, xy(u), 'ghost dash') + line(b, xy(w), 'ghost dash');
    plot += arrow(xy(u), xy(w), 'vel') + dot(xy(u), 'hot', 4);
  }
  plot += arrow(a, b, 'path') + dot(a, 'drag', 6) + dot(b, 'drag', 6);
  const label = (p, s) => text([p[0], p[1] < 28 ? p[1] + 21 : p[1] - 12], s, 'tag');
  svg.innerHTML =
    plot + legs + (norm(v) < 0.01 ? label(a, 'A = B') : label(a, 'A') + label(b, 'B'));
}
const projection = (p, end) => {
  const corner = [end[0], p[1]];
  return line(p, corner, 'vx dash') + line(corner, end, 'vy dash');
};
export function draw(svg, st) {
  if (svg.clientWidth < 50 || svg.clientHeight < 50) return;
  const { m, q, t, s, grid, mode } = st;
  if (q.arrow) {
    moveArrow(svg, st);
    return;
  }
  const [a, b] = m.interval;
  const route = sample(a, b, m.r, 300);
  const samples = sample(
    a,
    b,
    (u) => {
      const p = m.r(u);
      return [
        p,
        plus(p, scale(m.v(u), m.scales[0])),
        m.a ? plus(p, scale(m.a(u), m.scales[1])) : p,
      ];
    },
    90,
  ).flat();
  const showGhost = q.initial && norm(minus(q.initial, st.c)) > 0.000001;
  const ghost = showGhost ? sample(a, b, (u) => plus(q.r(u), q.initial)) : [];
  const points = [...samples, [0, 0], ...ghost];
  const extents = [0, 1].flatMap((i) => {
    const values = points.map((p) => p[i]),
      l = min(...values),
      r = max(...values),
      gap = max(r - l, 0.1) * 0.09;
    return [l - gap, r + gap];
  });
  const { base, labels, xy, L, R, T, B } = plane(
    svg,
    extents,
    grid,
    m.scalar ? 't' : 'x',
    m.scalar ? 'w' : 'y',
  );
  const pix = route.map(xy);
  pointers.set(svg, (p) => {
    let best = Infinity,
      nearest;
    pix.forEach((w, i) => {
      const u = a + (i * (b - a)) / (pix.length - 1),
        cost = norm(minus(p, w)) + 0.9 * abs((t - u) / (b - a));
      if (cost < best) {
        nearest = u;
        best = cost;
      }
    });
    return nearest;
  });
  const here = xy(s.p),
    start = xy(s.origin),
    end = xy(plus(s.p, scale(s.v, m.scales[0])));
  let g = '';
  if (showGhost) g += trace(ghost.map(xy), 'ghost dash');
  g += trace(pix, 'route');
  g += trace(sample(a, t, m.r).map(xy), 'path');
  if (m.target) g += dot(xy(m.target), 'target', 9);
  if ((mode === 'distance' && !m.variants) || mode === 'change') {
    g += line(start, here, 'displacement dash') + dot(start, 'origin', 5);
  } else if (mode === 'tangent' && s.speed > 1e-9) {
    const unit = scale(minus(end, here), 1 / norm(minus(end, here)));
    const H = min(124, (R - L) * 0.27);
    g += line(minus(here, scale(unit, H)), plus(here, scale(unit, H)), 'tangentLine dash');
  } else if (mode === 'components') {
    g += projection(here, end);
  } else if (mode === 'vectors') g += arrow(xy([0, 0]), here, 'radius');
  if (q.odd) g += dot(start, 'origin', 5);
  if (m.assumed) g += dot(xy(m.r(4)), 'target', 5);
  if (m.chain) {
    const side = minus(end, here),
      distance = norm(side);
    const delta = scale([side[1], -side[0]], 10 / distance);
    g += arrow(plus(here, delta), plus(plus(here, delta), scale(side, 0.5)), 'acc dash');
  }
  if (s.a && (mode === 'vectors' || (mode === 'distance' && m.variants))) {
    const aEnd = xy(plus(s.p, scale(s.a, m.scales[1])));
    const shift = m.straight && s.v[0] > 0 ? [0, -10] : [0, 0];
    g += arrow(plus(here, shift), plus(aEnd, shift), 'acc');
  }
  if (mode !== 'distance' || m.variants) g += arrow(here, end, 'vel');
  const key = 'window-' + svg.id;
  // Clip long tangents to the chart, not the surrounding labels and controls.
  svg.innerHTML =
    '<defs><clipPath id="' +
    key +
    '"><rect x="' +
    (L - 4) +
    '" y="' +
    (T - 5) +
    '" width="' +
    (R - L + 9) +
    '" height="' +
    (B - T + 9) +
    '"/></clipPath></defs>' +
    base +
    labels +
    '<g clip-path="url(#' +
    key +
    ')">' +
    g +
    dot(here, 'particle', 6) +
    '</g>';
}
export function timeline(svg, st) {
  if (svg.clientWidth < 50 || svg.clientHeight < 50) return;
  const { m, t, grid, mode } = st;
  const distance = mode === 'distance',
    integrate = mode === 'change' || m.odd;
  const [a, b] = m.interval;
  const h = (u) => (distance ? [norm(m.v(u))] : m.v(u));
  const values = sample(a, b, h).flat().concat(0),
    low = min(...values),
    high = max(...values);
  const pad = 0.08 * (high - low || 1);
  const { base, labels, xy, inv, X, Y, T, B } = plane(
    svg,
    [a, b, low - pad, high + pad],
    grid,
    't',
    '',
    false,
  );
  pointers.set(svg, (p) => inv(p)[0]);
  let plot = base,
    front = '';
  if (m.assumed) {
    plot += line([X(4), T], [X(4), B], 'marker dash');
    front += text([X(4), T + 10], 't = 4', 'label-x');
  }
  for (let i = 0; i < h(a).length; i++) {
    const f = (u) => xy([u, h(u)[i]]);
    // Parameterize the fifth root by u = t^(1/5) so the vertical tangent
    // at zero is drawn smoothly on both sides, even while scrubbing.
    const curve = (end) =>
      m.odd && i === 1
        ? sample(-1, Math.sign(end) * abs(end) ** 0.2, (u) => xy([u ** 5, u]))
        : sample(a, end, f);
    if (distance || integrate)
      plot += path(
        'M' +
          pt(X(a), Y(0)) +
          'L' +
          curve(t)
            .map((p) => pt(...p))
            .join('L') +
          'L' +
          pt(X(t), Y(0)) +
          'Z',
        'shade fill' + i,
      );
    front += trace(curve(b), i ? 'vy' : 'vx');
    front += dot(f(t), i ? 'vy-dot' : 'vx-dot', 5);
  }
  plot += line([X(t), T], [X(t), B], 'indicator');
  svg.innerHTML = plot + labels + front;
}
