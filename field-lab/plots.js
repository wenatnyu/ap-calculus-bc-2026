import { trace, guesses, candidates } from './models.js';
const { min, max, abs, round, hypot } = Math;
export const fmt = (n, p = 3) =>
  Number.isFinite(n) ? String(+n.toFixed(p)).replace('-', '−') : '未定义';
export const clamp = (x, l, r) => max(l, min(r, x));
const f = (n) => round(n * 100) / 100;
const same = ([x, y], [a, b]) => abs(x - a) < 1e-7 && abs(y - b) < 1e-7;
export const indexOfPoint = (q, p) => q.pair?.findIndex((b) => same(b, p)) ?? -1;
function coords(svg, q) {
  const w = svg.clientWidth,
    h = svg.clientHeight;
  const [a, b, c, d] = q.bounds,
    [hx, hy] = q.tick;
  // Give outermost field segments, as well as endpoint markers, room to breathe.
  const l = w < 480 ? 28 : 40,
    lower = h < 230 ? 23 : 31;
  const pad = h < 200 ? 14 : h < 290 ? 22 : 29;
  const unitX = (w - l - 2 * pad) / (b - a),
    unitY = (h - lower - 2 * pad) / (d - c);
  const equal = svg.dataset.equal === 'true';
  const sx = equal ? min(unitX, unitY) : unitX,
    sy = equal ? sx : unitY;
  const spareX = ((unitX - sx) * (b - a)) / 2,
    spareY = ((unitY - sy) * (d - c)) / 2;
  const left = l + spareX,
    bottom = lower + spareY;
  const X = (x) => left + pad + (x - a) * sx,
    Y = (y) => spareY + pad + (d - y) * sy;
  const xMin = a - pad / sx,
    xMax = b + pad / sx;
  return { w, h, a, b, c, d, hx, hy, sx, sy, left, bottom, X, Y, xMin, xMax, spareX, spareY };
}
export function pointer(svg, q, event) {
  const { left, top } = svg.getBoundingClientRect(),
    { X, Y, sx, sy, a, b, c, d } = coords(svg, q);
  const x = clamp(a + (event.clientX - left - X(a)) / sx, a, b),
    y = clamp(c + (Y(c) - event.clientY + top) / sy, c, d);
  const snap = (v) => (abs(v - round(v)) < 0.06 ? round(v) : round(v * 20) / 20);
  return q.euler ? x : [snap(x), snap(y)];
}
export function draw(svg, state) {
  const { q, point, mode, grid, progress, dense, isoline, choice, calculation } = state;
  const g = coords(svg, q);
  const { w, h, a, b, c, d, hx, hy, sx, sy, left, bottom, X, Y, xMin, xMax, spareX, spareY } = g;
  if (sx <= 0 || sy <= 0) return;
  const along = (p, r, h) =>
    Array.from({ length: round((r - p) / h) + 1 }, (_, i) => +(p + i * h).toFixed(8));
  const pointStr = ([x, y]) => f(X(x)) + ',' + f(Y(y));
  const line = (x1, y1, x2, y2, css) =>
    '<path class="' + css + '" d="M' + pointStr([x1, y1]) + 'L' + pointStr([x2, y2]) + '"/>';
  const path = (data, css) =>
    data.length < 2 ? '' : '<path class="' + css + '" d="M' + data.map(pointStr).join('L') + '"/>';
  const circle = (x, y, css, r = 5) =>
    '<circle class="' + css + '" cx="' + f(X(x)) + '" cy="' + f(Y(y)) + '" r="' + r + '"/>';
  const text = (x, y, s, css = '', anchor = 'middle') =>
    '<text x="' +
    f(x) +
    '" y="' +
    f(y) +
    '" class="' +
    css +
    '" text-anchor="' +
    anchor +
    '">' +
    s +
    '</text>';
  const bg = [],
    labels = [],
    paths = [];
  for (const x of along(a, b, hx)) {
    if (grid || x === 0)
      bg.push(line(x, c - (q.euler ? 0 : 0.2), x, d + (q.euler ? 0 : 0.2), x === 0 ? 'axis' : 'grid'));
    if (sx * hx > 24 || Number.isInteger(x)) labels.push(text(X(x), h - spareY - 6, fmt(x)));
  }
  for (const y of along(c, d, hy)) {
    if (grid || y === 0)
      bg.push(line(a - (q.euler ? 0 : 0.18), y, b + (q.euler ? 0 : 0.18), y, y === 0 ? 'axis' : 'grid'));
    if (sy * hy > 18 || Number.isInteger(y)) labels.push(text(left - 5, Y(y) + 4, fmt(y), '', 'end'));
  }
  if (h > 210)
    labels.push(
      text(w - spareX, h - spareY - 6, q.variable, 'variable', 'end'),
      text(left - 5, spareY + 12, 'y', 'variable', 'end'),
    );
  function field() {
    const parts = [[], [], [], []];
    const delta = q.euler ? [hx, hy] : dense ? [0.5, 0.5] : [1, 1];
    const length = clamp(min(sx * delta[0], sy * delta[1]) * (dense ? 0.335 : 0.3), 4, 38);
    // Scale each segment to equal screen length, even for unequal axes.
    const segment = (x, y, m, k) => {
      if (!Number.isFinite(m)) return;
      const scale = length / hypot(sx, m * sy);
      const dx = sx * scale,
        dy = -m * sy * scale;
      parts[k].push('M' + f(X(x) - dx) + ',' + f(Y(y) - dy) + 'l' + f(2 * dx) + ',' + f(2 * dy));
    };
    for (const x of along(a, b, delta[0]))
      for (const y of along(c, d, delta[1])) {
        if (mode === 'field' && progress < 1 && x > a + (b - a) * progress - 1e-8) continue;
        const m = q.slope(x, y);
        segment(x, y, m, m === 0 ? 2 : m > 0 ? 0 : 1);
        if (q.compare === 'slopes' && choice >= 0) segment(x, y, candidates[choice].slope(x, y), 3);
        if (q.compare === 'decay' && choice >= 0) segment(x, y, -0.3 * x, 3);
      }
    bg.push(
      '<g class="field ' +
        (q.euler ? 'muted' : mode === 'field' ? 'main' : '') +
        (dense ? '' : ' coarse') +
        '">',
    );
    parts.forEach((part, i) => bg.push('<path class="p' + i + '" d="' + part.join('') + '"/>'));
    bg.push('</g>');
  }
  field();
  function curve(start, css, ratio = 1) {
    for (const end of [xMin, xMax]) {
      const data = trace(q, start, start[0] + (end - start[0]) * ratio);
      paths.push(path(data, css));
      if (ratio > 0 && ratio < 1 && data.length > 1 && css !== 'family') {
        const [x, y] = data.at(-1);
        paths.push(circle(x, y, css === 'sibling' ? 'other' : 'second', 4));
      }
    }
  }
  if (q.euler) {
    const { steps, h: step } = calculation;
    const p = steps[progress];
    if (mode !== 'steps') {
      const data = Array.from({ length: 201 }, (_, i) => {
        const x = a + (i * (b - a)) / 200;
        return [x, q.exact(x)];
      });
      paths.push(path(data, 'curve'));
      for (const { x, y, exact } of steps.slice(1, progress + 1)) {
        if (mode === 'error' || x === p.x) paths.push(line(x, y, x, exact, 'error'));
      }
      paths.push(circle(p.x, p.exact, 'second'));
    }
    const pts = steps.slice(0, progress + 1);
    paths.push(
      path(
        pts.map((v) => [v.x, v.y]),
        'approx',
      ),
    );
    if (progress < steps.length - 1) {
      paths.push(line(p.x, p.y, p.x + step, p.y + step * p.m, 'next'));
    }
    for (const v of pts)
      paths.push(circle(v.x, v.y, 'upper', v === p ? 6 : steps.length > 18 ? 2.5 : 4));
  } else {
    const [x, y] = point,
      m = q.slope(x, y);
    const valid = Number.isFinite(m);
    if (isoline) {
      const locus = (x1, y1, x2, y2) => paths.push(line(x1, y1, x2, y2, 'level'));
      switch (q.id) {
        case 'square':
        case 'choice':
          locus(0, c, 0, d);
          break;
        case 'product':
          locus(0, c, 0, d);
          locus(a, 0, b, 0);
          break;
        case 'linear':
          locus(a, 2 * a, b, 2 * b);
          break;
        case 'sum':
          locus(a, -a, b, -b);
          break;
        case 'mixed':
          for (const s of [-1, 1]) {
            const points = Array.from({ length: 201 }, (_, i) => {
              const t = s * (0.2 + i * 0.02);
              return [t, 1 / t];
            });
            paths.push(path(points, 'level'));
          }
          break;
        case 'decay':
          locus(a, 0, b, 0);
          break;
        case 'quotient':
          locus(a, -a - 1, b, -b - 1);
          break;
      }
    }
    if (q.id === 'quotient') paths.push(line(a, 0, b, 0, 'forbidden'), circle(-1, 0, 'excluded', 6));
    if (q.id === 'choice') paths.push(line(-2, c, -2, d, 'forbidden'));
    if (q.compare === 'functions' && choice >= 0) {
      const fn = guesses[choice];
      const left = max(a, fn.left ?? -(fn.limit ?? Infinity)),
        right = min(b, fn.limit ?? Infinity);
      const data = [];
      for (let i = 1; i < 500; i++) {
        const xx = left + (i * (right - left)) / 500;
        data.push([xx, fn.f(xx)]);
      }
      paths.push(path(data, 'trial'), circle(0, fn.f(0), 'other', 6));
    }
    if (mode === 'family') {
      const offset = q.id === 'choice' ? -1 : 0;
      for (const y0 of along(c, d, 1)) {
        if ((offset === x && y0 === y) || !Number.isFinite(q.slope(offset, y0))) continue;
        curve([offset, y0], 'family', progress);
      }
    }
    if (q.pair && mode !== 'field') {
      q.pair.forEach(([u, v], i) => {
        if (!same([u, v], point)) {
          curve([u, v], 'sibling', progress);
          paths.push(circle(u, v, 'other'));
        }
        labels.push(text(X(u) + 11, Y(v) - 10, i ? 'B' : 'A', 'tag', 'start'));
      });
    }
    if (valid) {
      if (mode !== 'field') curve(point, 'curve', progress);
      const dx = clamp(h / 4, 45, 135) / hypot(sx, m * sy);
      paths.push(line(x - dx, y - dx * m, x + dx, y + dx * m, 'tangent'), circle(x, y, 'upper', 6.5));
    } else {
      paths.push(circle(x, y, 'excluded', 7));
    }
  }
  svg.innerHTML =
    '<defs><clipPath id="clip"><rect x="' +
    left +
    '" y="' +
    spareY +
    '" width="' +
    (w - left - spareX) +
    '" height="' +
    (h - bottom - spareY) +
    '"/></clipPath></defs><g clip-path="url(#clip)">' +
    bg.join('') +
    paths.join('') +
    '</g>' +
    labels.join('');
}
