const { min, max, round, abs, ceil, floor, log10 } = Math;
const clamp = (v, a, b) => min(max(v, a), b);
const scales = new WeakMap();
const sup = (k) =>
  String(k)
    .split('')
    .map((v) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[v] ?? '⁻')
    .join('');
export function fmt(x, digits = 5) {
  if (abs(x) < 1e-12) return '0';
  if (abs(x) < 0.0001 || abs(x) >= 1e6) {
    const [m, e] = x.toExponential(max(1, digits - 2)).split('e');
    return String(+m).replace('-', '−') + '×10' + sup(+e);
  }
  return String(+x.toPrecision(digits)).replace('-', '−');
}
const sample = (a, b, size = 201) =>
  Array.from({ length: size }, (_, i) => a + ((b - a) * i) / (size - 1));
function ticks(a, b, n) {
  const l = (b - a) / max(1, n),
    basis = 10 ** floor(log10(l));
  const step = basis * [1, 2, 2.5, 5, 10].find((v) => v * basis >= l);
  const result = [];
  const start = ceil(a / step - 1e-8),
    stop = floor(b / step + 1e-8);
  for (let j = 0; j <= stop - start && j <= n + 2; j++) result.push(step * (start + j));
  return result;
}
const xy = ([x, y]) => x.toFixed(2) + ' ' + y.toFixed(2);
const path = (pts, cls, end = '') =>
  '<path class="' + cls + '" d="M' + pts.map(xy).join('L') + end + '"/>';
const line = (a, b, cls) => path([a, b], cls);
const dot = (u, v, cls, r = 5.4) => `<circle class="${cls}" cx="${u}" cy="${v}" r="${r}"/>`;
const text = (u, v, s, cls = '', align = 'middle') =>
  `<text x="${u}" y="${v}" class="${cls}" text-anchor="${align}">${s}</text>`;

// Point coordinates are in mathematical units throughout. For a horizontal
// slice the independent variable is vertical, including pointer input.
export function chart(el, grid, a, b, values, { flip = false, axis = 'x', xticks, ylim } = {}) {
  const w = el.clientWidth,
    h = el.clientHeight,
    compact = w < 500;
  const minY = min(0, ...values),
    maxY = max(0, ...values),
    pad = (maxY - minY || 1) * 0.095;
  const [lo, hi] = ylim || [minY - pad, maxY + pad];
  const left = compact ? 40 : 52,
    right = max(left + 1, w - (compact ? 23 : 33)),
    top = 13,
    bottom = max(top + 1, h - 25);
  const X = (x) => left + ((right - left) * (x - (flip ? lo : a))) / (flip ? hi - lo : b - a);
  const Y = (y) => bottom - ((bottom - top) * (y - (flip ? a : lo))) / (flip ? b - a : hi - lo);
  const P = (x, y) => (flip ? [X(y), Y(x)] : [X(x), Y(y)]);
  const id = el.id + 'Clip';
  let bg = `<defs><clipPath id="${id}"><rect x="${left - 1}" y="${top - 1}" width="${right - left + 2}" height="${bottom - top + 2}"/></clipPath></defs>`;
  const xs = xticks || ticks(flip ? lo : a, flip ? hi : b, (right - left) / (compact ? 54 : 80));
  const ys = ticks(flip ? a : lo, flip ? b : hi, (bottom - top) / (compact ? 26 : 32));
  for (const x of xs) {
    if (grid) bg += line([X(x), top], [X(x), bottom], 'grid');
    bg += text(X(x), bottom + 17, fmt(x, 4));
  }
  for (const y of ys) {
    if (grid) bg += line([left, Y(y)], [right, Y(y)], 'grid');
    bg += text(left - 7, Y(y) + 4, fmt(y, 4), '', 'end');
  }
  const axisX = clamp(X(0), left, right),
    axisY = clamp(Y(0), top, bottom);
  bg += line([left, axisY], [right, axisY], 'axis') + line([axisX, top], [axisX, bottom], 'axis');
  bg += text(right + 13, bottom + 5, flip ? 'x' : axis, 'variable');
  if (flip) bg += text(axisX, top - 2, 'y', 'variable');
  const segment = (x1, y1, x2, y2, cls) => line(P(x1, y1), P(x2, y2), cls);
  const draw = (x1, x2, f, cls = 'curve', size = 241) =>
    path(
      sample(x1, x2, size).map((x) => P(x, f(x))),
      cls,
    );
  const fill = (x1, x2, f, cls = 'gain', size = 151) =>
    path([P(x1, 0), ...sample(x1, x2, size).map((x) => P(x, f(x))), P(x2, 0)], cls, 'Z');
  const point = (x, y, cls = 'pick', radius = 5) => dot(...P(x, y), cls, radius);
  const tag = (x, y, label, cls = 'tag') => {
    const [u, v] = P(x, y);
    return text(clamp(u, left + 8, right - 8), v < top + 22 ? v + 21 : v - 10, label, cls);
  };
  const guide = (x, cls = 'probe') => segment(x, lo, x, hi, cls);
  const clip = (s) => `<g clip-path="url(#${id})">${s}</g>`;
  const finish = (s) => {
    el.innerHTML = bg + s;
  };
  scales.set(el, (e) => {
    const rect = el.getBoundingClientRect();
    const t = flip
      ? (bottom - e.clientY + rect.top) / (bottom - top)
      : (e.clientX - rect.left - left) / (right - left);
    return a + clamp(t, 0, 1) * (b - a);
  });
  return { P, draw, fill, point, tag, guide, segment, finish, clip, lo, hi, compact };
}
export const pick = (el, e) => scales.get(el)?.(e);

export function sumsPlot(el, grid, m, mode, cells, i) {
  const { lo, hi, f, t, y } = m;
  const trapezoid = mode === 'T';
  const c = chart(el, grid, lo, hi, t ? y : sample(lo, hi).map((x) => f(x)), {
    axis: t ? 't' : 'x',
    xticks: t,
  });
  const { P, point, tag, draw, finish } = c;
  let bars = '',
    shade = '',
    nodes = '',
    labels = '';
  for (const [j, { l, r, yl, yr, p, v }] of cells.entries()) {
    const active = i === j;
    const muted = t && j > i;
    const cls = muted ? 'muted' : active ? 'active' : 'regular';
    bars += path([P(l, 0), P(l, yl), P(r, yr), P(r, 0)], 'cell ' + cls, 'Z');
    if (!t) {
      const gap = sample(l, r, max(4, ceil(240 / cells.length))).map((x) => P(x, f(x)));
      shade += path([...gap, P(r, yr), P(l, yl)], 'errorBand', 'Z');
      const radius = cells.length < 18 ? 3.9 : 2;
      if (!trapezoid || j === 0) nodes += point(p, v, 'pivot', radius);
      if (trapezoid) nodes += point(r, yr, 'pivot', radius);
    }
    if (active) {
      labels += point(p, v, 'pick', 5.4);
      if (trapezoid) labels += point(r, yr, 'pick', 5.4);
      if (!t && !c.compact) labels += tag(p, v, 'i = ' + (j + 1));
    }
  }
  if (t) {
    t.forEach((x, j) => {
      nodes += point(x, y[j], 'dataPoint', 4.8);
      labels += tag(x, y[j], fmt(y[j]), 'dataLabel');
    });
  } else nodes = draw(lo, hi, f) + nodes;
  finish(bars + shade + nodes + labels);
}

// Zeros and piece boundaries separate the individual contributions.
// The values come from exact primitives, not from screen pixels.
export function pieces(m, f, F, a, b) {
  const lo = min(a, b),
    hi = max(a, b);
  const cuts = [lo, ...(m.cuts || []).filter((x) => x > lo && x < hi), hi].sort((x, y) => x - y);
  const parts = [];
  for (let j = 1; j < cuts.length; j++) {
    const l = cuts[j - 1],
      r = cuts[j];
    if (l === r) continue;
    const roots = [l];
    let prev = l,
      sign = Math.sign(f(l));
    for (const x of sample(l, r, 97).slice(1)) {
      const next = Math.sign(f(x));
      if (next === 0 && sign !== 0 && x < r) roots.push(x);
      else if (next * sign < 0 && x !== m.jump) {
        let u = prev,
          v = x;
        for (let k = 0; k < 42; k++) {
          const mid = (u + v) / 2;
          if (sign * f(mid) > 0) u = mid;
          else v = mid;
        }
        roots.push((u + v) / 2);
      }
      prev = x;
      sign = next;
    }
    roots.push(r);
    for (let k = 1; k < roots.length; k++) {
      const left = roots[k - 1],
        right = roots[k];
      const value = (b < a ? -1 : 1) * (F(right) - F(left));
      parts.push({ left, right, value });
    }
  }
  return parts;
}
export function integrand(el, grid, m, f, parts, a, b, total, split) {
  const { lo, hi, cuts = [], horizontal: flip, variable: axis } = m;
  const values = sample(lo, hi).flatMap((x) => [f(x), ...(m.components || []).map((g) => g(x))]);
  if (total) values.push(...values.map(abs));
  const { finish, point, draw, guide, fill, segment, tag, compact } = chart(
    el,
    grid,
    lo,
    hi,
    values,
    { axis, flip },
  );
  let area = '',
    lines = '',
    marks = '';
  const leftValue = (x, end) => f(x === m.jump && end === m.jump ? x - 1e-9 : x);
  for (const { left, right, value } of parts) {
    const g = (x) => (total ? abs(leftValue(x, right)) : leftValue(x, right));
    area += fill(left, right, g, total || value >= 0 ? 'gain' : 'loss');
    if (total && f((left + right) / 2) < 0) lines += draw(left, right, g, 'folded');
  }
  for (const comp of m.components || []) lines += draw(lo, hi, comp, 'aux');
  const boundaries = [lo, ...cuts, hi];
  for (let i = 1; i < boundaries.length; i++) {
    const l = boundaries[i - 1],
      r = boundaries[i];
    lines += draw(l, r, (x) => leftValue(x, r));
  }
  if (m.jump !== undefined)
    marks += point(m.jump, f(m.jump - 1e-9), 'openEnd') + point(m.jump, f(m.jump), 'dataPoint');
  if (m.kind !== 'anti') {
    lines += segment(a, 0, a, f(a), 'boundary') + point(a, f(a), 'pivot', 4.4);
    if (split !== undefined)
      marks += guide(split, 'divider') + point(split, f(split), 'dividerPoint');
  }
  const y = total ? abs(f(b)) : f(b);
  marks += guide(b) + segment(b, 0, b, y, 'heightNow') + point(b, y);
  if (!compact && m.kind !== 'anti' && abs(b - a) > 0.1 * (hi - lo)) {
    if (!m.jump) marks += tag(a, f(a), 'a', 'dataLabel') + tag(b, y, 'b');
    if (!flip) {
      const d = Math.sign(b - a);
      const x = (a + b) / 2,
        dx = (hi - lo) * 0.009,
        dy = (max(0, ...values) - min(0, ...values)) * 0.012;
      marks +=
        segment(a, 0, b, 0, 'oriented') +
        segment(x - d * dx, dy, x, 0, 'oriented') +
        segment(x - d * dx, -dy, x, 0, 'oriented');
    }
  }
  finish(area + lines + marks);
}
export function primitive(el, grid, m, G, a, b, d, ghost) {
  const { lo, hi, anchor, chain } = m;
  const convert = (t) => (chain ? 2 * (t - 5) : t);
  const t = (x) => (chain ? x / 2 + 5 : x);
  const A = convert(lo),
    B = convert(hi),
    x = convert(b),
    v = G(b);
  const values = sample(lo, hi).flatMap((t) =>
    ghost ? [G(t), ghost(t) - 2, ghost(t) + 2] : [G(t)],
  );
  if (anchor) values.push(anchor[1]);
  const {
    draw,
    finish,
    clip,
    point,
    segment,
    guide,
    lo: l,
    hi: h,
  } = chart(el, grid, A, B, values, { axis: m.kind === 'behavior' ? 'x' : m.variable });
  let lines = '';
  if (ghost) {
    for (const shift of [-2, 0, 2]) lines += draw(A, B, (x) => ghost(t(x)) + shift, 'aux');
  }
  if (m.kind !== 'anti') lines += guide(convert(a), 'divider') + point(convert(a), G(a), 'pivot');
  const dt = min((B - A) * 0.13, (0.32 * (h - l)) / (abs(d) || 0.00001));
  lines +=
    draw(A, B, (x) => G(t(x))) +
    guide(x) +
    clip(segment(x - dt, v - d * dt, x + dt, v + d * dt, 'tangent')) +
    point(x, v);
  if (anchor) lines += point(...anchor, 'target', 7.9);
  finish(lines);
}
