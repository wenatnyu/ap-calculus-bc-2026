import { speed } from './models.js';
const { abs, max, min, ceil, floor, hypot, log10, round, PI } = Math;
export const fmt = (v, n = 3) => String(+v.toFixed(n)).replace('-', '−');
const pt = ([x, y]) => x.toFixed(2) + ' ' + y.toFixed(2);
const path = (pts, cls, end = '') =>
  '<path class="' + cls + '" d="M' + pts.map(pt).join('L') + end + '"/>';
const line = (u, v, cls) => path([u, v], cls);
const dot = ([x, y], cls, r = 5) =>
  '<circle cx="' + x + '" cy="' + y + '" class="' + cls + '" r="' + r + '"/>';
const text = ([x, y], value, cls = '', align = 'middle') =>
  '<text x="' +
  x +
  '" y="' +
  y +
  '" text-anchor="' +
  align +
  '" class="' +
  cls +
  '">' +
  value +
  '</text>';
const within = (x, l, r) => max(l, min(x, r));
const seq = (a, b, f, n = 220) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
function ticks(lo, hi, steps) {
  const u = (hi - lo) / max(1, steps),
    base = 10 ** floor(log10(u)),
    s = base * [1, 2, 2.5, 5, 10].find((x) => x * base >= u);
  const result = [];
  for (let i = ceil(lo / s - 1e-8); i <= floor(hi / s + 1e-8); i++) result.push(i * s);
  return result;
}
function frame(
  el,
  points,
  grid,
  aspect = true,
  v = 'x',
  labels = true,
  circleTicks = false,
  sharedX,
) {
  const w = el.clientWidth,
    h = el.clientHeight,
    small = w < 380 || h < 180;
  const xs = points.map((p) => p[0]),
    ys = points.map((p) => p[1]);
  let l = min(...xs),
    r = max(...xs),
    low = min(...ys),
    high = max(...ys);
  const px = labels ? (small ? 29 : 41) : 24,
    py = labels ? (small ? 22 : 30) : 24;
  const width = max(20, w - 2 * px),
    height = max(20, h - 2 * py);
  const sx = width / max(1e-8, r - l),
    sy = height / max(1e-8, high - low);
  const kx = aspect ? min(sx, sy) : sx,
    ky = aspect ? kx : sy;
  const X = sharedX || ((x) => w / 2 + (x - (r + l) / 2) * kx),
    Y = (y) => h / 2 - (y - (high + low) / 2) * ky;
  const map = ([x, y]) => [X(x), Y(y)];
  let bg = '',
    letters = '';
  if (labels) {
    const ox = X(0),
      oy = Y(0);
    const xr = aspect ? min(w - 17, X(r) + max(15, min(68, w / 7))) : min(w - 19, X(r) + 12);
    const xl = aspect ? max(12, X(l) - max(15, min(68, w / 7))) : max(12, X(l) - 10);
    const yt = max(10, Y(high) - 12),
      yb = min(h - 12, Y(low) + 12);
    const xo = within(ox, xl, xr),
      yo = within(oy, yt, yb);
    const xx = circleTicks
      ? seq(0, r, (u) => u, r > 2 * PI ? 4 : 2)
      : ticks(l, r, (X(r) - X(l)) / (small ? 42 : 64));
    for (const x of xx) {
      const u = X(x);
      if (grid) bg += line([u, yt], [u, yb], 'grid');
      if (abs(u - xo) < 17) continue;
      let label = circleTicks ? (round(x / PI) === 1 ? '' : round(x / PI)) + 'π' : fmt(x, 2);
      letters += line([u, yo - 3], [u, yo + 3], 'axis') + text([u, yo + 16], label);
    }
    for (const y of ticks(low, high, (Y(low) - Y(high)) / (small ? 32 : 47))) {
      const u = Y(y);
      if (grid) bg += line([xl, u], [xr, u], 'grid');
      if (abs(u - yo) < 13) continue;
      letters +=
        line([xo - 3, u], [xo + 3, u], 'axis') + text([xo - 6, u + 4], fmt(y, 2), '', 'end');
    }
    bg += line([xl, yo], [xr, yo], 'axis') + line([xo, yt], [xo, yb], 'axis');
    letters += text([xr + 10, yo + 4], v, 'variable') + text([xo - 6, yo + 15], '0', '', 'end');
    if (aspect) letters += text([xo + 10, yt + 6], 'y', 'variable');
  }
  return { w, h, kx, ky, X, Y, map, bg, letters };
}
function arrow([x, y], [dx, dy], len, cls) {
  const scale = len / hypot(dx, dy),
    a = dx * scale,
    b = dy * scale;
  if (!Number.isFinite(scale)) return '';
  const [u, v] = [x + a, y + b],
    p = 7 / len;
  return (
    line([x, y], [u, v], cls) +
    path(
      [
        [u - p * (a + 0.55 * b), v - p * (b - 0.55 * a)],
        [u, v],
        [u - p * (a - 0.55 * b), v - p * (b + 0.55 * a)],
      ],
      cls,
    )
  );
}
const coords = new WeakMap();
export function position(el, event, st) {
  const rect = el.getBoundingClientRect(),
    x = event.clientX - rect.left,
    y = event.clientY - rect.top;
  const info = coords.get(el);
  if (info?.axis) return within((x - info.left) / info.width, 0, 1);
  if (!info?.map) return null;
  // On a second lap, select the point on the current pass around the circle.
  let best = Infinity,
    t = 0;
  for (let i = 0; i <= 650; i++) {
    const [u, v] = info.map(st.q.point(st.q.a + ((st.end - st.q.a) * i) / 650));
    const dist = (u - x) ** 2 + (v - y) ** 2;
    if (dist < best) {
      best = dist;
      t = i / 650;
    }
  }
  if (st.end > st.q.b) {
    if (t > 0.5 && st.t <= st.q.b) t -= 0.5;
    else if (t < 0.5 && st.t > st.q.b) t += 0.5;
  }
  return t;
}
function plane(el, st) {
  const { q, mode, grid, p, t, i, showDirect, end, showTangent } = st;
  const points = seq(q.a, q.b, q.point, 360);
  const { X, Y, map, bg, letters, w, h } = frame(el, points.concat([[0, 0]]), grid);
  coords.set(el, { map });
  const vertices = p.vertices.map(map),
    start = vertices[0],
    here = map(q.point(t));
  const integral = mode === 'integral';
  let trace = path(points.map(map), integral ? 'under' : 'curve');
  if (integral) {
    if (t > q.b) trace += path(points.map(map), 'lap');
    trace += path(seq(t > q.b ? q.b : q.a, t, q.point).map(map), t > q.b ? 'lap2' : 'curve');
    if (showDirect) trace += line(start, here, 'direct');
    if (showTangent) {
      const [dx, dy] = q.derivative(t),
        size = min(56, w * 0.11, h * 0.14);
      const vx = dx / hypot(dx, dy),
        vy = -dy / hypot(dx, dy);
      const extent = (p, v, b) => (v === 0 ? Infinity : ((v > 0 ? b - 9 : 9) - p) / v);
      const back = size - min(size, extent(here[0], vx, w), extent(here[1], vy, h));
      trace += arrow([here[0] - vx * back, here[1] - vy * back], [dx, -dy], size, 'tangent');
    }
    trace += dot(start, 'start', 6) + dot(here, 'moving', 6);
  } else {
    trace += path(vertices, 'approx');
    const d = vertices.length;
    if (d <= 65) trace += vertices.map((v) => dot(v, 'vertex', d > 21 ? 2 : 3.8)).join('');
    const A = vertices[i],
      B = vertices[i + 1];
    if (mode === 'detail') {
      trace += path([A, [B[0], A[1]], B], 'legs');
      trace += line(A, B, 'selected') + dot(A, 'moving', 5.5) + dot(B, 'moving', 5.5);
    } else {
      if (showDirect) trace += line(start, vertices.at(-1), 'direct');
      trace += dot(start, 'start', 4.6) + dot(vertices.at(-1), 'start', 4.6);
    }
  }
  el.innerHTML = bg + letters + trace;
  return X;
}
function zoom(el, st) {
  const { p, q, i, showTangent } = st;
  const { left, right, c } = p.pieces[i];
  const pts = seq(left, right, q.point);
  const { map, w, h } = frame(el, pts, false, true, '', false);
  const A = map(pts[0]),
    B = map(pts.at(-1)),
    corner = [B[0], A[1]];
  coords.set(el, {});
  const [x1, y1] = A,
    [x2, y2] = B,
    sg = y2 > y1 ? -1 : 1;
  const dx = x2 - x1,
    dy = y2 - y1;
  let image =
    path(pts.map(map), 'curve') +
    path([A, corner, B], 'triangle', 'Z') +
    path([A, corner, B], 'legs') +
    line(A, B, 'selected');
  if (abs(dx) > 30 && abs(dy) > 30) {
    const u = 10 * Math.sign(dx),
      v = 10 * Math.sign(dy);
    image += path(
      [
        [x2 - u, y1],
        [x2 - u, y1 + v],
        [x2, y1 + v],
      ],
      'rightAngle',
    );
  }
  if (abs(dx) > 24) image += text([(x1 + x2) / 2, y1 + sg * 15 + 3], 'Δx', 'measure');
  if (abs(dy) > 24) image += text([x2 + (x2 >= x1 ? 14 : -14), (y1 + y2) / 2 + 4], 'Δy', 'measure');
  if (showTangent && c !== undefined) {
    const [x, y] = map(q.point(c)),
      m = q.derivative(c)[1];
    const extent = (min(w, h) * 0.37) / hypot(1, m);
    image +=
      line([x - extent, y + extent * m], [x + extent, y - extent * m], 'parallel') +
      dot([x, y], 'middle', 5.6);
    image += text([within(x, 17, w - 17), within(y + sg * -19 + 3, 14, h - 7)], 'cᵢ', 'ci');
  }
  el.innerHTML = image + dot(A, 'moving', 5) + dot(B, 'moving', 5);
}
function rate(el, st, sharedX) {
  const { q, t, end, grid } = st;
  const curve = (u) => [u, speed(q, u)];
  const pts = seq(q.a, end, curve);
  const { map, bg, letters, X, Y } = frame(
    el,
    pts.concat([[0, 0]]),
    grid,
    false,
    q.variable,
    true,
    q.id === 'circle',
    sharedX,
  );
  coords.set(el, { axis: true, left: X(q.a), width: X(end) - X(q.a) });
  const fill = [map([q.a, 0]), ...seq(q.a, t, curve).map(map), map([t, 0])];
  el.innerHTML =
    bg +
    path(fill, 'gain', 'Z') +
    letters +
    path(pts.map(map), 'density') +
    line(map([t, 0]), map(curve(t)), 'guideLine') +
    dot(map(curve(t)), 'moving', 5.6);
}
export function draw(el, second, st) {
  if (el.clientWidth < 50 || el.clientHeight < 45) return;
  const X = plane(el, st);
  if (st.mode === 'detail') zoom(second, st);
  if (st.mode === 'integral') {
    const align = st.q.id === 'sine' && !el.closest('#charts').classList.contains('side');
    rate(second, st, align ? X : null);
  }
}
