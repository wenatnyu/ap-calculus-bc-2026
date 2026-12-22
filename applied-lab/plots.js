const { abs, max, min, ceil, floor, hypot, log10, PI } = Math;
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
function frame(el, points, grid, aspect = true, v = 'x', labels = true) {
  const w = el.clientWidth,
    h = el.clientHeight,
    small = w < 380 || h < 180;
  const xs = points.map((p) => p[0]),
    ys = points.map((p) => p[1]);
  let l = min(...xs),
    r = max(...xs),
    low = min(...ys),
    high = max(...ys);
  const px = labels ? (small ? 36 : 44) : 24,
    py = labels ? (small ? 22 : 30) : 24;
  const width = max(20, w - 2 * px),
    height = max(20, h - 2 * py);
  const sx = width / max(1e-8, r - l),
    sy = height / max(1e-8, high - low);
  const kx = aspect ? min(sx, sy) : sx,
    ky = aspect ? kx : sy;
  const X = (x) => w / 2 + (x - (r + l) / 2) * kx,
    Y = (y) => h / 2 - (y - (high + low) / 2) * ky;
  const map = ([x, y]) => [X(x), Y(y)];
  let bg = '',
    letters = '';
  if (labels) {
    const ox = X(0),
      oy = Y(0);
    const xr = aspect ? min(w - 17, X(r) + max(15, min(68, w / 7))) : min(w - 19, X(r) + 12);
    const xl = aspect ? max(12, X(l) - max(15, min(68, w / 7))) : max(12, X(l) - 10);
    const yt = max(10, Y(high) - 9),
      yb = min(h - 12, Y(low) + 12);
    const xo = within(ox, max(32, xl), xr),
      yo = within(oy, yt, yb);
    const xx = ticks(l, r, (X(r) - X(l)) / (small ? 43 : 64));
    for (const x of xx) {
      const u = X(x);
      if (grid) bg += line([u, yt], [u, yb], 'grid');
      if (abs(u - xo) < 18 && l <= 0 && r >= 0) continue;
      const label = fmt(x, 3);
      letters += line([u, yo - 3], [u, yo + 3], 'axis') + text([u, min(h - 3, yo + 16)], label);
    }
    for (const y of ticks(low, high, (Y(low) - Y(high)) / (small ? 32 : 47))) {
      const u = Y(y);
      if (grid) bg += line([xl, u], [xr, u], 'grid');
      if (abs(u - yo) < 14 && low <= 0 && high >= 0) continue;
      letters +=
        line([xo - 3, u], [xo + 3, u], 'axis') + text([xo - 6, u + 4], fmt(y, 2), '', 'end');
    }
    bg += line([xl, yo], [xr, yo], 'axis') + line([xo, yt], [xo, yb], 'axis');
    letters +=
      text([xr + 10, yo + 4], v, 'variable') +
      (l <= 0 && r >= 0 && low <= 0 && high >= 0
        ? text([xo - 6, min(h - 3, yo + 15)], '0', '', 'end')
        : '');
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
const hits = new WeakMap();
export function pick(el, e) {
  const rect = el.getBoundingClientRect();
  return hits.get(el)?.(e.clientX - rect.left, e.clientY - rect.top);
}
function tangent(f, p, dir, cls = 'touch') {
  const [x, y] = f.map(p),
    [a, b] = dir,
    k = (1.3 * hypot(f.w, f.h)) / hypot(a * f.kx, b * f.ky);
  return line([x - a * k * f.kx, y + b * k * f.ky], [x + a * k * f.kx, y - b * k * f.ky], cls);
}
function near(points) {
  return (x, y) => {
    let best = Infinity,
      result;
    for (const [pt, t, i] of points) {
      const d = (x - pt[0]) ** 2 + (y - pt[1]) ** 2;
      if (d < best) {
        best = d;
        result = [t, i];
      }
    }
    return result;
  };
}
const cache = new WeakMap();
function samples(branch) {
  if (!cache.has(branch))
    cache.set(
      branch,
      seq(branch.a, branch.b, (t) => [branch.fn(t), t], 640),
    );
  return cache.get(branch);
}
export function implicitGraph(el, st, zoom) {
  const { m, branch, point: p, jet, grid } = st;
  const [x, y] = p;
  const list = m.branches.map((b, i) => (m.separate && branch !== i ? [] : samples(b)));
  const points = list.flat().map(([pt]) => pt);
  const f = frame(el, points, grid, !m.unequal);
  if (zoom) {
    const dx = 0.105 * (max(...points.map((p) => p[0])) - min(...points.map((p) => p[0])));
    const dy = 0.105 * (max(...points.map((p) => p[1])) - min(...points.map((p) => p[1])));
    Object.assign(
      f,
      frame(
        el,
        [
          [x - dx, y - dy],
          [x + dx, y + dy],
        ],
        grid,
        !m.unequal,
        'x',
        false,
      ),
    );
    if (grid) {
      for (let i = -4; i <= 4; i++) {
        const u = f.X(x) + (i * f.w) / 7,
          v = f.Y(y) + (i * f.h) / 7;
        f.bg += line([u, 0], [u, f.h], 'grid') + line([0, v], [f.w, v], 'grid');
      }
    }
  }
  const selectable = [];
  let g = f.bg;
  for (const [i, pts] of list.entries()) {
    if (!pts.length) continue;
    const pixels = pts.map(([p, t]) => {
      const v = f.map(p);
      selectable.push([v, t, i]);
      return v;
    });
    g += path(pixels, i === branch ? 'curve' : 'underCurve');
  }
  if (m.paired && !zoom) {
    const p1 = f.map([1, Math.sqrt(3)]),
      p2 = f.map([1, -Math.sqrt(3)]);
    g += line([p1[0], 8], [p2[0], f.h - 8], 'legs') + dot(p1, 'anchor', 5) + dot(p2, 'anchor', 5);
  }
  if (zoom && jet.dd != null && abs(jet.dd) > 1e-7) {
    const dx = min((0.52 * f.w) / f.kx, Math.sqrt((f.h * 3) / (abs(jet.dd) * f.ky)));
    g += path(
      seq(-dx, dx, (v) => f.map([x + v, y + v * jet.m + 0.5 * jet.dd * v * v])),
      'quadratic',
    );
  }
  g += tangent(f, p, jet.dir);
  if (jet.singular) g += tangent(f, p, [1, 0]);
  el.innerHTML = g + f.letters + dot(f.map(p), 'moving', 6);
  hits.set(el, near(selectable));
}
export function functionGraph(el, st) {
  const { m, mode, grid, t, key } = st;
  const Y = (t) => m.fn(t)[mode],
    v = Y(t);
  const samples = seq(m.a, m.b, (t) => [t, Y(t)], 300);
  let lo = min(...samples.map((p) => p[1])),
    hi = max(...samples.map((p) => p[1]));
  if (hi - lo < 1e-9) {
    lo -= 1;
    hi += 1;
  }
  if (key === 'speed' && mode === 'value') lo = 0;
  const dy = (hi - lo) * 0.06;
  const f = frame(
    el,
    [
      [m.a, lo - dy],
      [m.b, hi + dy],
    ],
    grid,
    false,
    m.axes[0],
  );
  let g = f.bg + path(samples.map(f.map), 'density');
  const { X, map, Y: py } = f;
  const baseline = py(within(0, lo - dy, hi + dy));
  for (const [, u] of m.marks) {
    if (grid) g += line([X(u), baseline], map([u, Y(u)]), 'markguide');
    g += dot(map([u, Y(u)]), 'anchor', 3.7);
  }
  if (mode === 'value' && key !== 'speed') {
    const slope = m.fn(t).rate / (key === 'traffic' ? 3600 : 1);
    const dx = min((m.b - m.a) * 0.115, (0.24 * (hi - lo)) / max(0.000001, abs(slope)));
    g += line(map([t - dx, v - slope * dx]), map([t + dx, v + slope * dx]), 'touch');
  }
  g += line([X(t), baseline], map([t, v]), 'guideLine');
  el.innerHTML = g + f.letters + dot(map([t, v]), 'moving', 6);
  hits.set(el, (x) => [within((x - X(m.a)) / f.kx + m.a, m.a, m.b), 0]);
}
// In the physical diagrams all lengths use the same scale, including the
// height of the rocket and the offset of the tracking camera.
export function picture(el, st) {
  const { key, m, grid, t, data: d, choice } = st;
  const { x, y, value: v } = d;
  const { sqrt, cos, sin } = Math;
  let g = '',
    f,
    drag;
  function init(x0, x1, y0, y1, axes = false, aspect = true) {
    f = frame(
      el,
      [
        [x0, y0],
        [x1, y1],
      ],
      grid,
      aspect,
      'x',
      axes,
    );
    g = f.bg;
    if (!axes && grid) {
      for (const a of ticks(x0, x1, f.w / 44)) g += line(f.map([a, y0]), f.map([a, y1]), 'faint');
      for (const b of ticks(y0, y1, f.h / 44)) g += line(f.map([x0, b]), f.map([x1, b]), 'faint');
    }
  }
  const draw = (pts, cls = 'rod', closed = false) => {
    g += path(pts.map(f.map), cls, closed ? 'Z' : '');
  };
  const seg = (a, b, cls) => draw([a, b], cls);
  const poly = (pts, cls = 'sheet') => draw(pts, cls, true);
  const rect = (x, y, w, h, cls) =>
    poly(
      [
        [x, y],
        [x + w, y],
        [x + w, y + h],
        [x, y + h],
      ],
      cls,
    );
  const tag = ([x, y], s, dx = 0, dy = -10, align = 'middle', cls = 'dim') => {
    const [u, w] = f.map([x, y]);
    g += text([within(u + dx, 8, f.w - 8), within(w + dy, 15, f.h - 3)], s, cls, align);
  };
  const pin = (p, c = 'moving', r = 6) => {
    g += dot(f.map(p), c, r);
  };
  const vec = (p, a, b, l = 22) => {
    g += arrow(f.map(p), [a, -b], l, 'touch');
  };
  const O = [0, 0];
  const horizontal = (a, b) => {
    drag = (u) => [within(m.a + ((m.b - m.a) * (u - f.X(a))) / (f.X(b) - f.X(a)), m.a, m.b), 0];
  };
  const height = (a, b, fn) => {
    drag = (_, u) => [within(fn(within((f.Y(0) - u) / f.ky, a, b)), m.a, m.b), 0];
  };
  if (key === 'triangle' || key === 'ladder' || key === 'traffic') {
    const rad = key === 'traffic',
      ladder = key === 'ladder';
    const end = rad ? 1.5 : ladder ? 5 : 8;
    init((-0.35 * end) / 5, end * 1.07, -end * 0.1, rad ? 1.32 : 5.7);
    const A = [x, 0],
      B = [0, y],
      h = hypot(x, y);
    if (rad) {
      seg(O, [end, 0], 'road');
      seg(O, [0, 1.3], 'road');
    }
    poly([O, A, B]);
    seg(A, B, 'rod');
    if (ladder) {
      for (let i = 1; i < 9; i++) {
        const u = i / 9,
          p = [x * u, y * (1 - u)];
        seg(
          [p[0] - (0.15 * y) / h, p[1] - (0.15 * x) / h],
          [p[0] + (0.15 * y) / h, p[1] + (0.15 * x) / h],
          'rod',
        );
      }
    }
    const a = key === 'triangle' ? 'a' : 'x',
      b = ladder ? 'h' : rad ? 'y' : 'b';
    tag([x / 2, 0], a + ' = ' + fmt(x, 2), 0, 22);
    tag([0, y / 2], b + ' = ' + fmt(y, 2), -8, 5, 'end');
    tag([x / 2, y / 2], (ladder ? '' : rad ? 'z = ' : 'c = ') + fmt(h, 2), 10, -10, 'start');
    pin(A);
    pin(B, 'start');
    if (rad) {
      vec(A, 1, 0);
      vec(B, 0, -1);
    }
    horizontal(m.fn(m.a).x, m.fn(m.b).x);
  } else if (key === 'shadow') {
    init(-0.6, 12, -0.7, 6.6);
    seg(O, [12, 0], 'road');
    seg(O, [0, 6], 'rod');
    seg([0, 6], [v, 0], 'legs');
    seg([x, 0], [v, 0], 'touch');
    seg([x, 0], [x, 1.6]);
    pin([x, 1.8], 'start', 5);
    pin([0, 6]);
    pin([v, 0]);
    tag([0, 4], '6 m', -7, 3, 'end');
    tag([x, 1.2], '2 m', -7, 2, 'end');
    tag([v / 2, 0], 'z = ' + fmt(v, 2), 0, 21);
    tag([x, 0], 'x', -6, -8);
    horizontal(1, 8);
  } else if (key === 'plane') {
    init(-9, 9, -1, 5);
    seg([-9, 0], [9, 0], 'road');
    seg([-9, 3], [9, 3], 'legs');
    poly([O, [x, 0], [x, 3]]);
    seg(O, [x, 3]);
    poly(
      [
        [x - 0.6, 3.46],
        [x + 0.6, 3],
        [x - 0.6, 2.79],
        [x - 0.32, 3.04],
      ],
      'solid',
    );
    pin(O);
    tag([0, 0], 'O', 0, 23);
    tag([x, 3], 'h = 3 km', 0, -17);
    if (abs(x) > 1.2) tag([x * 0.5, 0], 'x = ' + fmt(x, 1), 0, 20);
    horizontal(-8, 8);
  } else if (key === 'rectangle' || key === 'productMax') {
    const area = key === 'rectangle';
    if (area) {
      init(-0.4, 12, -0.5, 9);
      rect(0, 0, x, y);
      rect(x, 0, 0.54, y, 'band');
      rect(0, y, x, 0.36, 'edge');
      if (x > 3.5) tag([x / 2, y + 0.36], 'ℓ · w′', 0, -8);
      if (y > 2.8) tag([x + 0.54, y / 2], 'w · ℓ′', 7, 4, 'start');
      horizontal(2, 11);
    } else {
      const scale = max(19, x, y);
      init(-6, scale, -6, scale);
      draw(
        [
          [-6, 0],
          [scale, 0],
        ],
        'axis',
      );
      draw(
        [
          [0, -6],
          [0, scale],
        ],
        'axis',
      );
      rect(0, 0, x, y, v < 0 ? 'cut' : 'sheet');
      horizontal(-5, 35);
    }
    tag([x / 2, 0], (area ? 'ℓ' : 'x') + ' = ' + fmt(x, 2), 0, y < 0 ? -10 : 21);
    tag(
      [0, y / 2],
      (area ? 'w' : 'y') + ' = ' + fmt(y, 2),
      x < 0 ? 7 : -7,
      4,
      x < 0 ? 'start' : 'end',
    );
    pin([x, y]);
  } else if (key === 'rocket') {
    init(-800, 3200, -420, 8800);
    seg([-800, 0], [3200, 0], 'road');
    seg(O, [2000, y], 'rod');
    seg([2000, 0], [2000, y], 'legs');
    draw(
      seq(0, v, (u) => [700 * cos(u), 700 * sin(u)], 40),
      'touch',
    );
    tag([1000, 0], '2000 ft', 0, 21);
    tag([2000, y * 0.57], fmt(y, 0) + ' ft', 11, 4, 'start');
    if (v > 0.32) tag([0, 0], 'θ', 30, -5, 'middle', 'hot');
    const k = 1 / f.kx;
    poly(
      [
        [2000, y + 12 * k],
        [2000 - 6 * k, y - 7 * k],
        [2000 + 6 * k, y - 7 * k],
      ],
      'solid',
    );
    pin(O, 'start');
    height(0, 8450, (y) => sqrt(y / 50));
  } else if (key === 'cone') {
    init(-6, 6, -0.7, 11);
    const r = v / 2;
    const cap = (r, h, cls) =>
      poly(
        seq(0, 2 * PI, (t) => [r * cos(t), h + 0.18 * r * sin(t)], 100),
        cls,
      );
    cap(5, 10, 'rim');
    poly([O, [-r, v], ...seq(PI, 2 * PI, (t) => [r * cos(t), v + 0.18 * r * sin(t)], 64)], 'water');
    cap(r, v, 'surface');
    draw([[-5, 10], O, [5, 10]], 'rod');
    seg(O, [0, v], 'legs');
    seg([0, v], [r, v], 'touch');
    pin([r, v]);
    tag([0, v / 2], 'h = ' + fmt(v, 2), -8, 4, 'end');
    tag([r / 2, v], 'r = ' + fmt(r, 2), 0, -11);
    height(2, 10, (h) => (PI * h ** 3) / 108);
  } else if (key === 'plus' || key === 'minus') {
    init(-0.4, 2.16, -7.7, 7.7, true, false);
    for (const s of [1, -1])
      draw(
        seq(0, 1.83, (u) => [u, s * sqrt(3 * u ** 4 + 6 * u)]),
        s * v > 0 ? 'curve' : 'underCurve',
      );
    seg([x, -abs(v)], [x, abs(v)], 'legs');
    pin([x, -v], 'anchor');
    pin([x, v]);
    tag([x, v], '(' + fmt(x, 2) + ', ' + fmt(v, 2) + ')', -8, v > 0 ? -10 : 20, 'end');
    horizontal(0.2, 1.8);
  } else if (key === 'closest') {
    init(0, 9.3, -0.4, 3.7, true);
    const p = [x, y];
    draw(
      seq(0, sqrt(9), (r) => [r * r, r]),
      'curve',
    );
    seg([5, 0], p, 'touch');
    const k = 1.35 / hypot(2 * y, 1);
    seg([x - 2 * y * k, y - k], [x + 2 * y * k, y + k], 'legs');
    pin([5, 0], 'start');
    pin(p);
    tag(p, 'Q', 0, -13);
    tag([5, 0], 'P', 8, 18, 'start');
    if (abs(x - 4.5) < 1e-7) {
      const a = (2 * y * k) / 4,
        b = k / 4;
      draw(
        [
          [x + a, y + b],
          [x + a + b, y + b - a],
          [x + b, y - a],
        ],
        'rod',
      );
    }
    horizontal(0, 9);
  } else if (key === 'box') {
    const L = d.z,
      W = y,
      H = x;
    if (choice === 'net') {
      init(-1, 31, -1, 15);
      rect(0, 0, 30, 14, 'rim');
      for (const a of [0, 30 - x]) for (const b of [0, 14 - x]) rect(a, b, x, x, 'cut');
      rect(x, x, L, W);
      draw(
        [
          [x, 0],
          [x, 14],
        ],
        'legs',
      );
      draw(
        [
          [30 - x, 0],
          [30 - x, 14],
        ],
        'legs',
      );
      tag([15, 0], '30 in', 0, 20);
      tag([0, 7], '14 in', -6, 4, 'end');
      pin([x, x]);
      horizontal(0, 7);
    } else {
      init(-1, 37, -4, 14);
      const proj = (a, b, h) => [
        a + b * 0.55 + 18 - (L + W * 0.55) / 2,
        5.1 + b * 0.46 + h - (W * 0.46 + H) / 2,
      ];
      const face = (h) =>
        [
          [0, 0],
          [L, 0],
          [L, W],
          [0, W],
        ].map(([a, b]) => proj(a, b, h));
      const base = face(0),
        rim = face(H);
      poly(base, 'bottom');
      for (const i of [2, 3, 1, 0]) {
        const j = (i + 1) % 4;
        poly([base[i], rim[i], rim[j], base[j]], i > 1 ? 'backface' : 'frontface');
      }
      draw([...rim, rim[0]], 'rod');
      const a = proj(L / 2, 0, 0);
      tag(a, fmt(L, 2) + ' in', 0, 22);
      tag(proj(L, W / 2, H), fmt(W, 2) + ' in', 10, -8, 'start');
      tag(proj(0, 0, H / 2), 'x = ' + fmt(H, 2), -8, 3, 'end', 'hot');
      pin(rim[0]);
      drag = (u, w) => {
        const h = (f.Y(5.1 - 0.23 * 14) - w) / f.ky / 0.96;
        return [within(h, 0, 7), 0];
      };
    }
  } else if (key === 'cable') {
    const reflect = choice !== 'plain';
    init(-2, 32, reflect ? -14 : -2, 30);
    const A = [0, 12],
      B = [30, 28],
      P = [x, 0],
      R = [0, -12];
    seg([-2, 0], [32, 0], 'road');
    seg(O, A, 'post');
    seg([30, 0], B, 'post');
    if (reflect) {
      seg(O, R, 'under');
      seg(R, B, 'legs');
      seg(R, P, 'touch');
      pin(R, 'start', 4);
    }
    draw([A, P, B], 'rod');
    tag([0, 6], '12', -8, 5, 'end');
    tag([30, 14], '28', 9, 5, 'start');
    tag(P, 'x = ' + fmt(x, 2), x < 25 ? 7 : -7, 22, x < 25 ? 'start' : 'end', 'hot');
    pin(A, 'start', 4);
    pin(B, 'start', 4);
    pin(P);
    horizontal(0, 30);
  } else {
    init(92, 160, -6, 7);
    const point = (t) => t ** 3 - 15 * t * t + 72 * t - 9,
      p = point(t);
    seg([92, 0], [160, 0], 'road');
    for (const a of [99, 110, 120, 130, 140, 153]) {
      seg([a, -0.7], [a, 0.7], 'axis');
      tag([a, 0], a, 0, 22);
    }
    if (abs(d.rate) > 1e-6) vec([p, 0], d.rate, 0, 10 + abs(d.rate) * 0.86);
    tag([p, 0], 'x = ' + fmt(p, 2) + ' cm', 0, -19);
    pin([p, 0]);
    drag = near(
      seq(m.a, m.b, (u) => [f.map([point(u), 0]), u, 0]).sort(
        (a, b) => abs(a[1] - t) - abs(b[1] - t),
      ),
    );
  }
  el.innerHTML = g + f.letters;
  // Keep labels fully visible even when the moving point reaches a screen edge.
  const labels = [...el.querySelectorAll('.dim,.hot')].map((label) => [label, label.getBBox()]);
  for (const [label, bounds] of labels) {
    const offset = within(bounds.x, 4, f.w - bounds.width - 4) - bounds.x;
    if (offset) label.setAttribute('transform', 'translate(' + offset + ',0)');
  }
  hits.set(el, drag);
}
