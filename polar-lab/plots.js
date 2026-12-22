import { polar, clamp, turn, radii } from './models.js';
const { PI, abs, max, min, cos, sin, atan2, round, ceil, floor, log10, hypot } = Math;
const pos = (x, y) => x.toFixed(2) + ' ' + y.toFixed(2);
const path = (d, cls) => (d ? '<path class="' + cls + '" d="' + d + '"/>' : '');
const line = (x, y, u, v, cls) => path('M' + pos(x, y) + 'L' + pos(u, v), cls);
const dot = (x, y, cls, r = 5) =>
  '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" class="' + cls + '"/>';
const label = (x, y, value, cls = '', anchor = 'middle') =>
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
export const fmt = (v, d = 3) => String(+v.toFixed(d)).replace('-', '−');
export function angle(t, degree = false, precision = 3) {
  if (degree) return fmt((t * 180) / PI, 1) + '°';
  if (abs(t) < 1e-9) return '0';
  for (const n of [1, 2, 3, 4, 6, 8, 12]) {
    const k = round((t * n) / PI);
    if (abs((k * PI) / n - t) < 1e-8)
      return (k < 0 ? '−' : '') + (abs(k) === 1 ? '' : abs(k)) + 'π' + (n === 1 ? '' : '/' + n);
  }
  return fmt(t, precision);
}
function ticks(a, b, count) {
  const rough = (b - a) / max(1, count),
    base = 10 ** floor(log10(rough)),
    step = base * [1, 2, 2.5, 5, 10].find((x) => base * x >= rough);
  const result = [];
  for (let j = ceil(a / step - 1e-8); j <= floor(b / step + 1e-8); j++) result.push(j * step);
  return result;
}
function sample(a, b, f, n = 240) {
  return Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
}
function trace(fn, interval, n = 480) {
  return sample(...interval, (t) => polar(fn(t), t), n);
}
export function geometry(q, zoom) {
  const primary = q.r ? trace(q.r, zoom || q.kind === 'line' ? q.range : q.trace || [0, turn]) : [];
  const secondary = q.r2 ? trace(q.r2, q.trace2 || [0, turn]) : [];
  const positions = [[0, 0], ...primary, ...secondary];
  if (q.kind === 'point') positions.push([-4, -4], [4, 4]);
  const xs = positions.map((p) => p[0]),
    ys = positions.map((p) => p[1]);
  // Reserve the origin and breathing room even when an entire curve is on one side.
  let a = min(...xs),
    b = max(...xs),
    c = min(...ys),
    d = max(...ys);
  const pad = max(b - a, d - c) * 0.09;
  return { primary, secondary, bounds: [a - pad, b + pad, c - pad, d + pad] };
}
function toPath(points, X, Y) {
  return points.length ? 'M' + points.map(([x, y]) => pos(X(x), Y(y))).join('L') : '';
}
const coords = new WeakMap();
export function pointer(el, e, s) {
  const {
    q,
    t,
    radius,
    range: [a, b],
  } = s;
  const { left, top } = el.getBoundingClientRect();
  if (!coords.has(el)) return { t, radius };
  const { u, v, scale, profile } = coords.get(el);
  const px = e.clientX - left,
    py = e.clientY - top;
  if (profile) return { t: clamp(a + (px - u) / scale, a, b) };
  const x = (px - u) / scale,
    y = (v - py) / scale;
  let raw = atan2(y, x);
  const signed = q.kind === 'point' ? radius : q.r(t);
  if (hypot(x, y) < 0.055 && q.kind === 'point') return { t, radius: 0 };
  if (q.kind === 'point' || q.negative) {
    if (signed < 0 || q.negative) raw += PI;
  } else if (q.kind === 'slope' || q.repeat) {
    // Near a point on the actual curve use the closest angle, even on inner loops.
    const d = (dist) => {
      const r = q.r(dist);
      return hypot(r * cos(dist) - x, r * sin(dist) - y);
    };
    const candidates = [];
    for (const delta of [-PI, 0, PI, turn, 3 * PI]) {
      const v = raw + delta;
      if (v >= a - 1e-9 && v <= b + 1e-9) candidates.push(v);
    }
    candidates.sort((m, n) => d(m) - d(n) + 1e-4 * (abs(m - t) - abs(n - t)));
    if (candidates.length && d(candidates[0]) * scale < 24)
      return { t: clamp(candidates[0], a, b) };
  }
  let closest = raw + turn * round(((a + b) / 2 - raw) / turn);
  if (abs(b - a - turn) < 1e-8 && abs(closest - b) < 1e-8 && t < (a + b) / 2) closest = a;
  return {
    t: clamp(closest, a, b),
    radius: clamp(((radius < 0 ? -1 : 1) * round(20 * hypot(x, y))) / 20, -4, 4),
  };
}

export function draw(el, s, stats) {
  const {
    q,
    t,
    radius,
    mode,
    grid,
    geo,
    range: [a, b],
  } = s;
  const { width: w, height: h } = el.getBoundingClientRect();
  if (w < 70 || h < 45) return;
  const compact = h < 220,
    narrow = w < 490;
  let [xmin, xmax, ymin, ymax] = geo.bounds;
  // Coarse midpoint sectors can extend beyond the exact curve (e.g. a single semicircle).
  // Include their angular extremes before fixing the common scale for both axes.
  if (mode === 'sectors') {
    const pad = 0.035 * max(xmax - xmin, ymax - ymin);
    for (const { l, r, outer } of stats.sections) {
      const angles = [l, r];
      for (let i = ceil((2 * l) / PI); (i * PI) / 2 < r; i++) angles.push((i * PI) / 2);
      for (const t0 of angles) {
        const [x, y] = polar(outer, t0);
        xmin = min(xmin, x - pad);
        xmax = max(xmax, x + pad);
        ymin = min(ymin, y - pad);
        ymax = max(ymax, y + pad);
      }
    }
  }
  const L = narrow ? 19 : 32,
    R = w - L,
    T = compact ? 6 : 15,
    B = h - (compact ? 7 : 14);
  const scale = min((R - L) / (xmax - xmin), (B - T) / (ymax - ymin));
  const X = (x) => (R + L) / 2 + (x - (xmin + xmax) / 2) * scale,
    Y = (y) => (B + T) / 2 - (y - (ymin + ymax) / 2) * scale;
  const u = X(0),
    v = Y(0);
  coords.set(el, { u, v, scale });
  const x0 = (L - u) / scale,
    x1 = (R - u) / scale,
    y0 = (v - B) / scale,
    y1 = (v - T) / scale;
  const actual = mode === 'area' || mode === 'sectors' || mode === 'profile';
  const dist = q.kind === 'point' ? radius : actual ? stats.outer : q.r(t);
  const at = (r, theta) => [X(r * cos(theta)), Y(r * sin(theta))];
  const [px, py] = at(dist, t);
  const pointPath = (data) => toPath(data, X, Y);
  let bg = '',
    axes = '',
    paint = '',
    curves = '',
    front = '',
    words = '';
  const tx = ticks(x0, x1, (R - L) / (narrow ? 46 : 58));
  const ty = ticks(y0, y1, (B - T) / (narrow ? 37 : 44));
  const far = hypot(max(-x0, x1), max(-y0, y1));
  if (grid === 1) {
    const radii = ticks(0, far, (far * scale) / (narrow ? 36 : 44));
    for (const v0 of radii) if (v0) bg += dot(u, v, 'ring', v0 * scale);
    for (let i = 0; i < 12; i++)
      if (i % 3 !== 0) bg += line(u, v, ...at(far, (i * PI) / 6), 'grid');
  }
  for (const i of tx) {
    if (!i || X(i) > R - 10) continue;
    const x = X(i);
    if (grid === 2) bg += line(x, T, x, B, 'grid');
    axes += line(x, v - 3, x, v + 3, 'axis');
    words += label(x, v + 17 < h - 1 ? v + 17 : v - 7, fmt(i));
  }
  for (const j of ty) {
    if (!j || Y(j) < T + 9) continue;
    const y = Y(j);
    if (grid === 2) bg += line(L, y, R, y, 'grid');
    axes += line(u - 3, y, u + 3, y, 'axis');
    words += label(u - 6, y + 4, fmt(j), '', 'end');
  }
  words += label(R + 10, v + 4, 'x', 'variable') + label(u + 10, T + 4, 'y', 'variable');
  axes +=
    line(L, v, R, v, 'axis') +
    line(u, T, u, B, 'axis') +
    path('M' + pos(R - 6, v - 3) + 'l6 3-6 3M' + pos(u - 3, T + 6) + 'l3-6 3 6', 'axis');
  const arrow = (x, y, dx, dy, cls) => {
    const mag = hypot(dx, dy);
    if (mag < 1) return '';
    const i = dx / mag,
      j = dy / mag;
    return path(
      'M' +
        pos(x - 7 * i + 4 * j, y - 7 * j - 4 * i) +
        'L' +
        pos(x, y) +
        'L' +
        pos(x - 7 * i - 4 * j, y - 7 * j + 4 * i),
      cls,
    );
  };
  if (actual) {
    // A negative polar radius flips both bounding rays by π. Keep the sign in the geometry.
    if (mode === 'sectors') {
      for (const { l, r, outer, inner, index } of stats.sections) {
        const n = max(2, ceil((r - l) * 32));
        const points = trace(() => outer, [l, r], n).concat(
          inner ? trace(() => inner, [r, l], n) : [[0, 0]],
        );
        paint += path(pointPath(points) + 'Z', 'wedge fill' + index);
      }
    } else {
      for (const { l, r, index } of stats.fragments) {
        const n = max(18, ceil((r - l) * 88));
        const points = trace(index === 1 ? q.r : q.r2, [l, r], n).concat(
          q.between ? trace(q.r2, [r, l], n) : [[0, 0]],
        );
        paint += path(pointPath(points) + 'Z', 'fill' + index);
      }
    }
    for (const z of [a, b, ...q.cuts]) {
      const { outer } = radii(q, z);
      const extent =
        abs(outer) > 0.00001 ? outer : ((q.negative ? -1 : 1) * 0.18 * min(w, h)) / scale;
      if (abs(outer) < 1e-6 && q.r2) continue;
      paint += line(u, v, ...at(extent, z), 'edge');
    }
    for (const z of q.crossings || q.cuts) {
      const [x, y] = at(q.r(z), z);
      front += dot(x, y, 'cross', 4.6);
    }
  }
  if (q.kind !== 'point') {
    curves += path(
      pointPath(geo.primary),
      actual ? 'curve' : mode === 'trace' ? 'curve faint' : 'curve base',
    );
    if (q.r2) curves += path(pointPath(geo.secondary), 'curve purple');
    if (!actual) curves += path(pointPath(trace(q.r, [a, t])), 'curve traced');
  }
  if (mode === 'project') {
    curves += line(u, py, px, py, 'project') + line(px, v, px, py, 'project');
    front += dot(px, v, 'lower', 4) + dot(u, py, 'lower', 4);
  }
  if (q.kind === 'point') {
    const arc = min(abs(t), turn - 0.02);
    const r = (min(w, h) * 0.087) / scale;
    if (arc > 0.01) {
      const p = trace(() => r, [0, arc], 100);
      front += path(pointPath(p), 'angle');
      const [ex, ey] = at(r, t);
      front += arrow(ex, ey, -sin(t), -cos(t), 'angle');
      const [lx, ly] = at(r * 1.36, t / 2);
      words += label(lx, ly + 4, 'θ', 'math tag theta');
    }
    if (mode === 'trace') curves += dot(u, v, 'orbit', abs(dist) * scale);
  }
  const ray = max(28, min(w, h) * 0.31, abs(dist) * scale + 23);
  const [rx, ry] = at(ray / scale, t);
  curves += line(u, v, rx, ry, 'ray') + arrow(rx, ry, rx - u, ry - v, 'rayHead');
  if (q.r2) {
    const [p1, p2] = at(q.r(t), t),
      [p3, p4] = at(q.r2(t), t);
    curves += line(u, v, p1, p2, 'check') + line(u, v, p3, p4, 'check');
    front += dot(p1, p2, 'second', 5) + dot(p3, p4, 'other', 5);
  }
  if (mode === 'tangent') {
    if (q.cusp) {
      for (const t0 of q.horizontal) front += dot(...at(q.r(t0), t0), 'cross', 4);
      for (const t0 of q.vertical) front += dot(...at(q.r(t0), t0), 'cross', 4);
    }
    const { dx, dy, cusp } = stats;
    const norm = hypot(dx, dy),
      length = min(160, 0.32 * min(w, h));
    const vx = cusp ? 0 : (length * dx) / norm,
      vy = cusp ? length : (-length * dy) / norm;
    front += line(px - vx, py - vy, px + vx, py + vy, 'tangent');
    if (!cusp) front += arrow(px + vx, py + vy, vx, vy, 'tangent');
  }
  const [ix, iy] = at(stats.inner || 0, t);
  front += line(ix, iy, px, py, 'arm') + dot(u, v, 'origin', 3.4);
  if (hypot(px - ix, py - iy) > 22) front += arrow(px, py, px - ix, py - iy, 'arm');
  front += dot(px, py, 'moving', 6.6);
  if (q.kind === 'point' && !compact) {
    const k = px > w - 92 ? -1 : 1;
    words += label(
      px + 12 * k,
      py < 31 ? py + 21 : py - 11,
      'P',
      'math tag',
      k > 0 ? 'start' : 'end',
    );
  }
  const bounds =
    '<defs><clipPath id="panel"><rect x="' +
    (L - 4) +
    '" y="' +
    (T - 4) +
    '" width="' +
    (R - L + 8) +
    '" height="' +
    (B - T + 8) +
    '"/></clipPath></defs>';
  el.innerHTML =
    bounds + '<g clip-path="url(#panel)">' + bg + paint + axes + curves + front + '</g>' + words;
}

export function drawProfile(el, s, stats) {
  const {
    q,
    t,
    range: [a, b],
    degrees,
  } = s;
  const { width: w, height: h } = el.getBoundingClientRect();
  if (w < 80 || h < 40) return;
  const L = 31,
    R = w - 21,
    T = 16,
    B = h - 21;
  const samples = [sample(a, b, (t) => [t, q.r(t)])];
  if (q.r2) samples.push(sample(a, b, (t) => [t, q.r2(t)]));
  const values = samples.flat().map((p) => p[1]),
    low = min(0, ...values),
    high = max(0, ...values);
  const X = (x) => L + ((x - a) * (R - L)) / (b - a);
  const Y = (y) => B - 4 - ((y - low) * (B - T - 8)) / (high - low);
  coords.set(el, { profile: true, scale: (R - L) / (b - a), u: L });
  let bg = '',
    lines = '',
    front = '',
    words = '';
  for (const i of ticks(low, high, (B - T) / 40)) {
    const y = Y(i);
    bg += line(L, y, R, y, 'grid');
    if (y > T + 6) words += label(L - 5, y + 4, fmt(i), '', 'end');
  }
  const labels = [a, b, ...q.cuts];
  if (!q.cuts.length || (q.cuts.length === 2 && w > 300)) labels.push((a + b) / 2);
  const printed = [];
  for (const i of labels) {
    const x = X(i);
    bg += line(x, T, x, B, 'edge');
    const val = angle(i, degrees, 2);
    if (printed.every((u) => abs(x - u) > (val.length > 5 ? 47 : 36))) {
      words += label(min(x, w - 23), B + 16, val);
      printed.push(x);
    }
  }
  for (const { l, r, index } of stats.fragments) {
    const cells = sample(l, r, (v) => [v, radii(q, v).outer]).concat(
      sample(r, l, (v) => [v, radii(q, v).inner]),
    );
    bg += path(toPath(cells, X, Y) + 'Z', 'fill' + index);
  }
  lines += line(L, Y(0), R + 4, Y(0), 'axis') + line(L, T - 7, L, B, 'axis');
  words += label(L - 12, T, 'r', 'variable') + label(R + 11, Y(0) + 5, 'θ', 'variable');
  samples.forEach((data, i) => {
    lines += path(toPath(data, X, Y), i === 0 ? 'curve' : 'curve purple');
  });
  const x = X(t);
  front += line(x, T, x, B, 'cursor') + dot(x, Y(q.r(t)), 'second', 5);
  if (q.r2) front += dot(x, Y(q.r2(t)), 'other', 5);
  el.innerHTML = bg + lines + front + words;
}
