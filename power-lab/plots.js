import { sum } from './models.js';
const { abs, max, min, ceil, floor, log10, round } = Math;
const clamp = (x, a, b) => min(b, max(a, x));
export function fmt(x, digits = 5) {
  if (!Number.isFinite(x)) return '无定义';
  const v = abs(x);
  if (v === 0) return '0';
  if (v >= 1e5 || v < 10 ** -digits)
    return Number(x.toPrecision(4)).toExponential().replace('e+', 'e').replaceAll('-', '−');
  return String(+x.toFixed(digits)).replace('-', '−');
}
const text = (x, y, v, c = '', anchor = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${c}">${v}</text>`;
const path = (d, cls) => `<path d="${d}" class="${cls}"/>`;
const line = (a, b, c, d, cls) => path('M' + a + ' ' + b + 'L' + c + ' ' + d, cls);
const dot = (x, y, c, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" class="${c}"/>`;
function ticks(l, h, n, integer = false) {
  const goal = (h - l) / max(1, n),
    base = 10 ** floor(log10(goal));
  const step = [1, 2, 2.5, 5, 10].map((u) => base * u).find((s) => s >= goal);
  const d = integer ? ceil(step) : step;
  const list = [];
  for (let i = ceil(l / d - 1e-7); i <= floor(h / d + 1e-7); i++) list.push(i * d);
  return list;
}
const coords = new WeakMap();
function rail(X, m, x, y) {
  const {
    r,
    c,
    domain: [l, h],
  } = m;
  let s = line(X(l), y, X(h), y, 'rail');
  const finite = r > 0 && Number.isFinite(r),
    edges = finite ? [c - r, c + r] : [];
  if (r > 0) s += line(X(max(c - r, l)), y, X(min(c + r, h)), y, 'inside');
  if (r === Infinity) {
    for (const a of [-1, 1]) {
      const z = X(a < 0 ? l : h);
      s += path(`M${z - a * 10} ${y - 6}L${z} ${y}L${z - a * 10} ${y + 6}`, 'tip');
    }
  }
  if (finite)
    for (const e of edges) s += dot(X(e), y, (e < c ? m.left : m.right) ? 'solid' : 'hollow', 6);
  s += dot(X(c), y, 'solid', r === 0 ? 7 : 4.5);
  for (const v of [...edges, c]) {
    const label = v === c ? 'c = ' + fmt(c) : fmt(v);
    s += text(X(v), y + 23, label, 'label');
  }
  s += text(X(h) + 12, y + 5, 'x', 'variable');
  const p = X(x);
  s += line(p, y - 17, p, y - 9, 'pin') + path(`M${p - 5} ${y - 12}l5 6 5 -6z`, 'marker');
  return s;
}
function axis(A) {
  const { X, Y, l, h, lo, hi, x0, x1, y0, y1, small, grid, discrete } = A;
  let bg = '',
    labels = '';
  const yo = Y(0),
    xo = X(discrete ? l : 0);
  for (const y of ticks(lo, hi, (y1 - y0) / (small ? 40 : 55))) {
    const v = Y(y);
    if (grid) bg += line(x0, v, x1, v, 'grid');
    if (abs(v - yo) < 14) continue;
    if (!small || v > y0 + 5)
      labels += line(xo - 3, v, xo + 3, v, 'axis') + text(xo - 9, v + 4, fmt(y, 4), '', 'end');
  }
  for (const x of ticks(l, h, (x1 - x0) / (small ? 42 : 68), discrete)) {
    const u = X(x);
    if (grid) bg += line(u, y0, u, y1, 'grid');
    if (abs(xo - u) < 18) continue;
    labels += line(u, yo - 3, u, yo + 3, 'axis') + text(u, y1 + 17, fmt(x, 3));
  }
  bg += line(x0, yo, x1, yo, 'axis') + line(xo, y0, xo, y1, 'axis');
  labels +=
    text(xo, y1 + 17, fmt(discrete ? l : 0)) +
    text(x1 + 13, yo + 5, discrete ? 'n' : 'x', 'variable');
  return bg + labels;
}
function series(A, state, values) {
  const { X, Y, y0, y1, x0, x1, w } = A;
  const { m, mode } = state;
  let s = '';
  if (mode === 'ratio') {
    s += line(x0, Y(1), x1, Y(1), 'threshold');
    if (!values.length) return s + text(w / 2, (y0 + y1) / 2, '中心处直接代入，无需作比', 'note');
  }
  const radius = values.length > 17 ? 3.5 : 4.5;
  values.forEach((value, i) => {
    const u = X(m.start + i),
      v = Y(value),
      last = i === values.length - 1;
    const cls = last
      ? 'marked'
      : mode === 'terms' && value < 0
        ? 'negative'
        : mode === 'terms' && value === 0
          ? 'zero'
          : 'positive';
    if (mode === 'terms') s += line(u, Y(0), u, v, 'stem ' + cls);
    if (i && mode !== 'terms') s += line(X(m.start + i - 1), Y(values[i - 1]), u, v, 'connect');
    s += dot(u, v, cls, last ? 6 : radius);
  });
  return s;
}
function functions(A, state) {
  const { X, Y, y0, y1, x0, x1, l, h, lo, hi, w } = A;
  const { m, x, mode, count } = state;
  const N = max(320, round(w * 0.6));
  function trace(f, cls, pole = false) {
    let d = '',
      prev = null;
    for (let j = 0; j <= N; j++) {
      const t = l + ((h - l) * j) / N,
        value = f(t);
      if (!Number.isFinite(value)) {
        prev = null;
        continue;
      }
      const broken = pole && prev !== null && prev < m.pole && t >= m.pole;
      d +=
        (prev === null || broken ? 'M' : 'L') +
        X(t).toFixed(2) +
        ' ' +
        clamp(Y(value), -10000, 10000).toFixed(2);
      prev = t;
    }
    return path(d, cls);
  }
  const pref = (x) => sum(m, x, count);
  let s = '';
  if (m.pole !== undefined) {
    for (const t of [-1, 1]) s += line(X(t), y0, X(t), y1, 'edge');
  }
  s += line(X(x), y0, X(x), y1, 'selected');
  if (m.c !== x) s += line(X(m.c), y0, X(m.c), y1, 'origin');
  const f = m.f(x),
    sn = pref(x);
  function show(y, cls) {
    if (!Number.isFinite(y)) return '';
    if (y < lo || y > hi) {
      const at = y < lo ? y1 : y0,
        dy = y < lo ? -7 : 7;
      return path(`M${X(x) - 5} ${at + dy}l5 ${-dy} 5 ${dy}`, 'cap ' + cls);
    }
    return dot(X(x), Y(y), cls, cls === 'marked' ? 5 : 7);
  }
  s += `<clipPath id="limits"><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}"/></clipPath><g clip-path="url(#limits)">`;
  if (mode === 'error') {
    s += trace((t) => m.f(t) - pref(t), 'residual', true) + '</g>' + show(f - sn, 'marked');
  } else {
    s += trace(m.f, 'curve', true) + trace(pref, 'approx') + '</g>';
    if (Number.isFinite(f)) s += line(X(x), clamp(Y(f), y0, y1), X(x), clamp(Y(sn), y0, y1), 'gap');
    s += show(f, 'positive') + show(sn, 'marked');
  }
  return s;
}
export function draw(el, state) {
  const { m, x, count, mode, grid } = state;
  const w = el.clientWidth,
    hgt = el.clientHeight;
  if (w < 90 || hgt < 75) return;
  const small = w < 460 || hgt < 255;
  const discrete = mode !== 'curve' && mode !== 'error',
    values = [];
  let [l, h] = m.domain,
    [lo, hi] = m.y || [0, 1];
  if (discrete) {
    l = m.start;
    h = m.start + max(7, count - 1, typeof state.drag === 'number' ? state.drag - 1 : 0);
    for (let i = 0; i < count; i++) {
      const n = m.start + i;
      if (mode === 'ratio' && x === m.c) break;
      values.push(
        mode === 'ratio' ? m.ratio(x, n) : mode === 'sum' ? sum(m, x, i + 1) : m.term(x, n),
      );
    }
    const u = min(0, ...values),
      v = max(mode === 'ratio' ? 1 : 0, ...values);
    const spread = v - u || 1;
    lo = u - spread * 0.08;
    hi = v + spread * (v === u ? 0.85 : 0.12);
  } else if (mode === 'error') {
    // Rescale after adding each term, keeping the scale fixed while x moves.
    const extent = max(
      ...Array.from({ length: 31 }, (_, i) => {
        const u = l + ((h - l) * i) / 30;
        return abs(m.f(u) - sum(m, u, count));
      }),
    );
    const bound = m.pole !== undefined ? 2 : min((hi - lo) / 2, max(1e-10, extent * 1.1));
    lo = -bound;
    hi = bound;
  }
  const large = max(abs(lo), abs(hi)) > 1e4 || max(abs(lo), abs(hi)) < 0.01;
  const x0 = discrete ? (large ? 77 : 55) : 30,
    x1 = w - 27;
  const y0 = 16,
    y1 = max(y0 + 16, hgt - (hgt < 180 ? 58 : 78)),
    bar = hgt - 28;
  const X = (v) => x0 + ((x1 - x0) * (v - l)) / (h - l),
    Y = (v) => y1 - ((y1 - y0) * (v - lo)) / (hi - lo);
  const A = { X, Y, l, h, lo, hi, x0, x1, y0, y1, w, small, grid, discrete };
  const R = (v) => x0 + ((x1 - x0) * (v - m.domain[0])) / (m.domain[1] - m.domain[0]);
  let s = axis(A) + (discrete ? series(A, state, values) : functions(A, state));
  s += rail(R, m, x, bar);
  coords.set(el, { bar, x0, x1, l, h, discrete });
  el.innerHTML = s;
}
export function pointer(el, e, { m, drag }) {
  const info = coords.get(el);
  if (!info) return null;
  const r = el.getBoundingClientRect(),
    u = e.clientX - r.left,
    v = e.clientY - r.top;
  const frac = clamp((u - info.x0) / (info.x1 - info.x0), 0, 1);
  if (info.discrete && (drag ? drag !== 'x' : v < info.bar - 26))
    return { count: round(frac * (info.h - info.l)) + 1 };
  const [a, b] = m.domain,
    x = a + (b - a) * frac;
  const snap = [m.c, m.c - m.r, m.c + m.r].find(
    (t) => abs(t - x) < (5 * (b - a)) / (info.x1 - info.x0),
  );
  return { x: snap ?? round(x * 100) / 100 };
}
