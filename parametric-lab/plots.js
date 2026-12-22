import { values } from './models.js';
const { min, max, round, abs, ceil, floor, PI, hypot } = Math;
const clamp = (x, l, r) => max(l, min(r, x));
export function fmt(v, n = 3) {
  if (!Number.isFinite(v)) return '未定义';
  if (abs(v) >= 1e5 || (abs(v) > 1e-11 && abs(v) < 0.5 * 10 ** -n)) {
    const [a, e] = v.toExponential(2).split('e');
    return (+a + 'e' + Number(e)).replaceAll('-', '−');
  }
  return String(+v.toFixed(n)).replace('-', '−');
}
const pt = (x, y) => x.toFixed(2) + ' ' + y.toFixed(2);
const path = (d, cls) => (d ? '<path class="' + cls + '" d="' + d + '"/>' : '');
const line = (x, y, u, v, cls) => path('M' + pt(x, y) + 'L' + pt(u, v), cls);
const dot = (x, y, cls, r = 5) =>
  '<circle cx="' + x + '" cy="' + y + '" class="' + cls + '" r="' + r + '"/>';
const text = (x, y, v, cls = '', anchor = 'middle') =>
  '<text x="' +
  x +
  '" y="' +
  y +
  '" class="' +
  cls +
  '" text-anchor="' +
  anchor +
  '">' +
  v +
  '</text>';

const store = new WeakMap();
function fit(svg, domain, main, equal) {
  const { width: w, height: h } = svg.getBoundingClientRect();
  const size = w < 240 ? 'small' : w < 420 ? 'medium' : 'large';
  const mini = size === 'small' || h < 95;
  const L = main ? 22 : mini ? 19 : 26,
    R = w - (mini ? 12 : 19),
    T = main ? 16 : 7,
    B = h - (mini ? 16 : 20);
  if (R <= L || B <= T) return null;
  let [l, r, low, high] = domain,
    sx = (R - L) / (r - l),
    sy = (B - T) / (high - low);
  if (equal) {
    sx = sy = min(sx, sy);
    const cx = (l + r) / 2,
      cy = (low + high) / 2;
    r = cx + (R - L) / (2 * sx);
    l = cx - (R - L) / (2 * sx);
    high = cy + (B - T) / (2 * sy);
    low = cy - (B - T) / (2 * sy);
  }
  const X = (x) => L + (x - l) * sx,
    Y = (y) => T + (high - y) * sy;
  const id = 'clip-' + svg.id;
  const clip =
    '<defs><clipPath id="' +
    id +
    '"><rect x="' +
    L +
    '" y="' +
    T +
    '" width="' +
    (R - L) +
    '" height="' +
    (B - T) +
    '"/></clipPath></defs>';
  const wrap = (svg) => '<g clip-path="url(#' + id + ')">' + svg + '</g>';
  return { L, R, T, B, w, h, X, Y, l, r, low, high, sx, sy, mini, main, id, clip, wrap };
}
function axes(g, grid, stepX, stepY, orbit) {
  const { L, R, T, B, w, h, X, Y, l, r, low, high, main, mini, sx, sy } = g,
    V = X(0),
    O = Y(0);
  const step = (s, gap) => s * max(1, ceil(gap / s - 1e-9));
  const hx = step(stepX * sx, main ? 32 : mini ? 29 : 42) / sx;
  const hy = step(stepY * sy, main ? 27 : mini ? 18 : 22) / sy;
  let bg = '',
    label = '';
  for (let i = ceil(l / hx - 1e-9); i <= floor(r / hx + 1e-9); i++) {
    if (i === 0) continue;
    const x = i * hx,
      u = X(x);
    if (grid) bg += line(u, T, u, B, 'grid');
    if (!main && u > R - 13) continue;
    if (main && u < L + 6 && x < 0) continue;
    let value = fmt(x);
    if (orbit && !main)
      value =
        abs(x - PI) < 1e-8
          ? 'π'
          : abs(x - PI / 2) < 1e-8
            ? 'π/2'
            : abs(x - 1.5 * PI) < 1e-8
              ? '3π/2'
              : '';
    if (value) label += line(u, O - 3, u, O + 3, 'axis') + text(u, O + (mini ? 13 : 16), value);
  }
  for (let i = ceil(low / hy - 1e-9); i <= floor(high / hy + 1e-9); i++) {
    if (i === 0) continue;
    const y = i * hy,
      v = Y(y);
    if (grid) bg += line(L, v, R, v, 'grid');
    const val = fmt(y);
    if (V < val.length * 8 + 5 || v < T || v > B) continue;
    label += line(V - 3, v, V + 3, v, 'axis') + text(V - 6, v + 4, val, '', 'end');
  }
  if (main) label += text(V + 12, T + 5, 'y', 'variable');
  label += text(R + (mini ? 7 : 11), O + 4, main ? 'x' : 't', 'variable');
  const axes = line(L, O, R + 3, O, 'axis') + line(V, T - 2, V, B, 'axis');
  return bg + axes + label;
}
function graph(g, f, l, r, cls, n = 240) {
  const { X, Y, T, B } = g;
  let d = '',
    pen = false;
  for (let i = 0; i <= n; i++) {
    const t = l + ((r - l) * i) / n,
      [x, y] = f(t);
    if (!Number.isFinite(x) || !Number.isFinite(y) || Y(y) < T - 500 || Y(y) > B + 500) {
      pen = false;
      continue;
    }
    d += (pen ? 'L' : 'M') + pt(X(x), Y(y));
    pen = true;
  }
  return path(d, cls);
}
function tangent(g, u, v, dx, dy, length, cls = 'tangent') {
  const { sx, sy } = g;
  const n = hypot(dx * sx, dy * sy);
  if (!Number.isFinite(n) || !n) return '';
  const a = (dx * sx * length) / n,
    b = (-dy * sy * length) / n;
  return line(u - a, v - b, u + a, v + b, cls);
}
function arrow(g, q, t, fill) {
  const [x, y] = q.point(t),
    u = g.X(x),
    v = g.Y(y);
  let [dx, dy] = q.velocity(t);
  if (dx === null) {
    dx = 1;
    dy = 0;
  }
  const n = hypot(g.sx * dx, g.sy * dy);
  const a = (dx * g.sx) / n,
    b = (-dy * g.sy) / n;
  return (
    '<path d="M' +
    pt(u + 7 * a, v + 7 * b) +
    'L' +
    pt(u - 6 * a + 5 * b, v - 6 * b - 5 * a) +
    'L' +
    pt(u - 6 * a - 5 * b, v - 6 * b + 5 * a) +
    'Z" class="arrow" style="fill:' +
    fill +
    '"/>'
  );
}
function signclass(t, q) {
  return q.second(t) > 0 ? 'inc' : 'dec';
}
function colored(g, q) {
  const [l, r] = q.interval;
  const breaks = [l, ...(q.orbit ? [PI] : q.breaks || []), r];
  let shapes = '';
  for (let i = 1; i < breaks.length; i++) {
    const a = breaks[i - 1],
      b = breaks[i];
    shapes += graph(g, q.point, a, b, 'curve ' + signclass((a + b) / 2, q));
  }
  return shapes;
}
function prepare(svg, state, main, first) {
  const { q, mode, grid, compare } = state;
  const { width, height } = svg.getBoundingClientRect();
  const key = [q.hash, mode, grid, compare, width, height].join(':');
  if (store.get(svg)?.key === key) return store.get(svg);
  const [l, r] = q.interval;
  let domain = q.bounds,
    f,
    dy,
    derivative;
  if (!main) {
    const slope = !first && mode === 'curve';
    f = slope ? (t) => values(q, t).m : (t) => q.point(t)[first ? 0 : 1];
    derivative = slope ? (t) => values(q, t).rate : (t) => q.velocity(t)[first ? 0 : 1];
    const valuesInView = Array.from({ length: 221 }, (_, i) => f(l + ((r - l) * i) / 220)).filter(
      Number.isFinite,
    );
    let low = min(0, ...valuesInView),
      high = max(0, ...valuesInView);
    if (slope && (q.orbit || q.id === 'polynomial')) {
      low = -4;
      high = 4;
    }
    const pad = 0.09 * (high - low || 1);
    domain = [l, r, low - pad, high + pad];
    dy = high - low > 25 ? 10 : high - low > 8 ? 2 : high - low > 2 ? 1 : 0.5;
  }
  const g = fit(svg, domain, main, main && q.id !== 'exp');
  if (!g) return;
  let scene =
    g.clip +
    axes(g, grid, main ? q.step : q.orbit ? PI / 2 : 0.5, main ? q.yStep || q.step : dy, q.orbit);
  let base = '';
  if (main) {
    if (compare && mode === 'path' && q.id === 'parabola') {
      base += graph(g, (x) => [x, (x * x) / 4 - 1], g.l, g.r, 'extension');
    }
    base +=
      mode === 'curve'
        ? colored(g, q)
        : graph(g, q.point, l, r, mode === 'path' ? 'ghost' : 'curve', 350);
    if (mode === 'path' && q.table) {
      for (let i = -2; i <= 4; i++) {
        const [x, y] = q.point(i / 2);
        base += dot(g.X(x), g.Y(y), 'initial', 4);
      }
    }
  } else {
    const color = first ? 'inc' : 'dec';
    if (!first && mode === 'curve') {
      const poles = q.orbit ? [0, PI, 2 * PI] : q.id === 'polynomial' ? [0] : [];
      for (const pole of poles) base += line(g.X(pole), g.T, g.X(pole), g.B, 'pole');
    }
    base += graph(g, (t) => [t, f(t)], l, r, 'curve ' + color, 440);
  }
  const fixed = scene + g.wrap(base);
  // Avoid measuring text on every frame while the marker moves.
  const fontSize = window.innerWidth <= 355 ? 12 : clamp(window.innerWidth * 0.0122, 14, 22);
  const view = { ...g, key, f, derivative, fixed, fontSize };
  store.set(svg, view);
  return view;
}
export function drawPlot(svg, state, v) {
  const { q, t, mode, compare, chord } = state;
  const g = prepare(svg, state, true);
  if (!g) return;
  const { X, Y, L, R, T, B, w, h } = g;
  const u = X(v.x),
    z = Y(v.y),
    [l, r] = q.interval;
  let lines = '',
    front = '';
  if (mode === 'path') {
    lines += graph(g, q.point, l, t, 'curve');
    if (compare && q.orbit) lines += line(X(0), Y(0), u, z, 'clock');
    lines += line(X(0), z, u, z, 'projection dec') + line(u, Y(0), u, z, 'projection inc');
    lines += dot(u, Y(0), 'ord', 4) + dot(X(0), z, 'alt', 4);
    for (const a of q.orbit ? [0.125, 0.375, 0.625, 0.875] : [0.22, 0.77]) {
      const at = l + a * (r - l);
      const [x, y] = q.point(at);
      if (hypot(u - X(x), z - Y(y)) > 20)
        lines += arrow(g, q, at, at <= t ? 'var(--blue)' : '#88adbf');
    }
  } else {
    if (mode === 'slope' && compare && chord) {
      const { x, y } = chord;
      lines +=
        line(u, z, X(x), z, 'projection dec') +
        line(X(x), z, X(x), Y(y), 'projection inc') +
        tangent(g, u, z, x - v.x, y - v.y, max(w, h) * 2, 'chord');
      lines += dot(X(x), Y(y), 'alt', 5.5);
    }
    if (mode !== 'curve' || compare)
      lines += tangent(g, u, z, v.end ? 1 : v.dx, v.end ? 0 : v.dy, min(w * 0.45, h * 0.5));
  }
  front += dot(u, z, 'dot probe', 6.5);
  const name = '(' + fmt(v.x, 2) + ', ' + fmt(v.y, 2) + ')';
  const width = name.length * g.fontSize * 0.55,
    height = g.fontSize;
  // Prefer the empty quadrant away from the tangent line and the axis labels.
  const rise = (v.end ? 0 : v.dy) * g.sy,
    run = (v.end ? 1 : v.dx) * g.sx;
  let best = Infinity,
    label = '';
  for (const vertical of [-1, 1])
    for (const side of [-1, 1]) {
      const cx = u + side * (14 + width / 2),
        cy = z + vertical * (height * 0.6 + 11);
      const x1 = cx - width / 2,
        x2 = cx + width / 2;
      const clip =
        max(0, 5 - x1, x2 - w + 5) + max(0, height / 2 + 4 - cy, cy + height / 2 - h + 4);
      const axis =
        (x1 < X(0) + 7 && x2 > X(0) - 20 ? 1 : 0) + (abs(cy - Y(0) - 7) < height + 5 ? 1 : 0);
      const intersects = rise * side * run * vertical < 0 ? 1 : 0;
      const score = 5 * clip + 1.4 * axis + 2 * intersects + vertical * 0.1;
      if (score < best) {
        best = score;
        label = text(
          clamp(cx, width / 2 + 5, w - width / 2 - 5),
          cy + height * 0.33,
          name,
          'point-label',
        );
      }
    }
  front += label;
  svg.innerHTML = g.fixed + g.wrap(lines) + front;
}
export function drawPart(svg, state, first) {
  const g = prepare(svg, state, false, first);
  if (!g) return;
  const { t, mode, q, compare, chord } = state;
  const { X, Y, T, B, L, R } = g;
  const u = X(t),
    y = g.f(t),
    v = Y(y);
  let lines = line(u, T, u, B, 'guide');
  if (y !== null) {
    if (mode !== 'path') {
      const rate = g.derivative(t);
      lines += g.wrap(
        tangent(g, u, v, rate === null ? 0 : 1, rate === null ? 1 : rate, (R - L) * 0.23),
      );
      if (mode === 'slope' && compare && chord) {
        const next = g.f(chord.t);
        lines += line(u, v, X(chord.t), Y(next), 'chord') + dot(X(chord.t), Y(next), 'alt', 4);
      }
    }
    if (v >= T && v <= B) lines += dot(u, v, 'dot', 5.2);
    else {
      const b = v < T ? T : B,
        dir = v < T ? 1 : -1;
      lines +=
        '<path d="M' +
        pt(u - 5, b + dir * 8) +
        'L' +
        pt(u, b) +
        'L' +
        pt(u + 5, b + dir * 8) +
        '" class="tangent"/>';
    }
  }
  svg.innerHTML = g.fixed + lines;
}
export function pointer(svg, event, q, t, main) {
  const g = store.get(svg);
  if (!g) return t;
  const rect = svg.getBoundingClientRect(),
    px = event.clientX - rect.left,
    py = event.clientY - rect.top;
  const [l, r] = q.interval;
  if (!main) return clamp(g.l + (px - g.L) / g.sx, l, r);
  // Closest point in screen space, including the repeated endpoint of a closed trace.
  const dist = (s) => {
    const [x, y] = q.point(s);
    return (g.X(x) - px) ** 2 + (g.Y(y) - py) ** 2;
  };
  let next = l,
    d = dist(l);
  for (let i = 1; i <= 240; i++) {
    const at = l + ((r - l) * i) / 240,
      test = dist(at);
    if (test < d - 1e-8 || (abs(test - d) < 1e-8 && abs(at - t) < abs(next - t))) {
      next = at;
      d = test;
    }
  }
  let lo = max(l, next - (r - l) / 240),
    hi = min(r, next + (r - l) / 240);
  for (let i = 0; i < 15; i++) {
    const a = lo + (hi - lo) / 3,
      b = hi - (hi - lo) / 3;
    if (dist(a) < dist(b)) hi = b;
    else lo = a;
  }
  return (lo + hi) / 2;
}
