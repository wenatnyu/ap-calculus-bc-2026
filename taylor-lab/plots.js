import { poly, coef, estimate, remainder, slope, fact } from './models.js';
const { min, max, round, abs, ceil, floor, log10 } = Math;
const clamp = (v, a, b) => min(max(v, a), b);
const scales = new WeakMap();
const sup = (k) =>
  String(k)
    .split('')
    .map((v) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[v] ?? '⁻')
    .join('');
export function fmt(x, digits = 6) {
  if (!x) return '0';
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
const rect = (x, y, w, h, cls) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${cls}" rx="2"/>`;
function chart(
  el,
  st,
  a,
  b,
  values,
  { bars = false, orders = false, axis = 'x', zero = false } = {},
) {
  const w = el.clientWidth,
    h = el.clientHeight,
    small = w < 440;
  let lo = min(...values),
    hi = max(...values);
  if (zero) {
    lo = min(0, lo);
    hi = max(0, hi);
  }
  if (lo === hi) {
    lo -= 0.5;
    hi += 0.5;
  }
  const delta = hi - lo;
  lo -= delta * 0.06;
  hi += delta * 0.06;
  const factor = 10 ** floor(log10(max(abs(lo), abs(hi))));
  const scale = !orders && (factor <= 0.001 || factor >= 1000) ? factor : 1;
  const left = small ? 42 : 55,
    top = scale === 1 ? 12 : 24,
    bottom = max(top + 8, h - 24),
    width = max(24, w - left - (small ? 26 : 36));
  const X = (x) => left + (width * (x - a)) / (b - a),
    Y = (y) => bottom - ((y - lo) * (bottom - top)) / (hi - lo);
  const base = clamp(Y(0), top, bottom);
  const draw = (u, v, f, cls) =>
    path(
      sample(u, v).map((t) => [X(t), Y(f(t))]),
      cls,
    );
  const marker = (x, y, cls, r) => dot(X(x), Y(y), cls, r);
  const guide = (x, cls = 'probe') => line([X(x), top], [X(x), bottom], cls);
  const horizontal = (y, cls) => line([left, Y(y)], [X(b), Y(y)], cls);
  let bg = '';
  const ys = orders
    ? [-2, -1, 0, 1]
    : ticks(lo / scale, hi / scale, (bottom - top) / (small ? 28 : 36));
  if (scale !== 1) bg += text(6, 13, '×10' + sup(round(log10(scale))), '', 'start');
  for (const y of ys) {
    if (st.grid) bg += horizontal(y * scale, 'grid');
    bg += text(left - 6, Y(y * scale) + 4, orders ? fmt(10 ** y) : fmt(y, 4), '', 'end');
  }
  if (!bars) {
    for (const x of ticks(a, b, width / (b - a < 0.01 ? 98 : small ? 55 : 82))) {
      if (st.grid) bg += line([X(x), top], [X(x), bottom], 'grid');
      bg += text(X(x), bottom + 17, fmt(x, b - a < 0.01 ? 8 : 5));
    }
  }
  bg += line([left, top], [left, bottom], 'axis') + line([left, bottom], [X(b), bottom], 'axis');
  if (!orders && lo < 0 && hi > 0) bg += horizontal(0, 'axis');
  if (a < 0 && b > 0 && !bars) bg += guide(0, 'axis');
  bg += text(X(b) + 15, bottom + 4, axis, 'variable');
  scales.set(el, { a, b, left, width, bars });
  return { bg, X, Y, base, draw, guide, marker, horizontal, bottom, width, top };
}
export function pick(el, e) {
  const s = scales.get(el);
  if (!s) return null;
  const t = clamp((e.clientX - el.getBoundingClientRect().left - s.left) / s.width, 0, 1);
  return s.bars ? round(s.a + (s.b - s.a) * t) : s.a + (s.b - s.a) * t;
}
function main(el, st) {
  const { q, n, x, c, mode, tight } = st;
  const { a, b } = q,
    sec = q.kind === 'third',
    bound = mode === 'bound';
  const F = (t) => (bound ? abs(q.deriv(n + 1, t)) : q.deriv(0, t));
  const P = (t) => (sec ? F(c) + slope(x) * (t - c) : poly(q, c, n, t));
  const M = bound ? estimate(q, n, x, tight).M : 0;
  const vals = sample(a, b).flatMap((t) => [F(t), bound ? M : P(t)]);
  if (sec) vals.push(...[a, b].map((t) => F(c) + q.deriv(1, c) * (t - c)));
  const { X, Y, bg, guide, draw, marker, top, bottom } = chart(el, st, a, b, vals, {
    axis: bound ? 't' : 'x',
    zero: bound,
  });
  let shape = bg;
  if (bound || mode === 'residual')
    shape += rect(X(min(c, x)), top, abs(X(c) - X(x)), bottom - top, 'fill');
  if (sec) shape += draw(a, b, (t) => F(c) + q.deriv(1, c) * (t - c), 'limit');
  shape += guide(c, 'ticks') + draw(a, b, F, 'curve');
  shape += bound
    ? line([X(c), Y(M)], [X(x), Y(M)], 'model')
    : sec && c === x
      ? ''
      : draw(a, b, P, 'model');
  shape += guide(x);
  if (!bound && !sec) {
    shape += line([X(x), Y(F(x))], [X(x), Y(P(x))], 'gap') + marker(x, P(x), 'pivot', 6.5);
  }
  shape += marker(c, F(c), 'pivot', 5.5) + marker(x, F(x), 'pick');
  if (c !== a && c !== b && !bound) shape += text(X(c) + 9, top + 12, 'c', 'cap', 'start');
  if (bound && abs(X(c) - X(x)) > 20) shape += text((X(c) + X(x)) / 2, Y(M) - 6, 'M', 'cap');
  el.innerHTML = shape;
}
function columns(el, st) {
  const { q, n, mode, c } = st;
  const orders = mode === 'order';
  const data = Array.from({ length: q.cap + 1 }, (_, k) =>
    orders ? log10(estimate(q, k, q.b).B) : coef(q, c, k),
  );
  const { bg, X, Y, base, bottom, horizontal, width } = chart(
    el,
    st,
    -0.5,
    q.cap + 0.5,
    orders ? [...data, -2, 1] : data,
    { bars: true, orders, axis: orders ? 'n' : 'k', zero: true },
  );
  const col = min(52, (width / (q.cap + 1)) * 0.56),
    origin = orders ? bottom : base;
  let bars = '';
  data.forEach((v, k) => {
    bars += rect(
      X(k) - col / 2,
      min(origin, Y(v)),
      col,
      max(2, abs(Y(v) - origin)),
      n === k ? 'focusbar' : 'bar',
    );
    bars += text(X(k), bottom + 17, k, n === k ? 'chosen' : '');
  });
  if (orders) bars += horizontal(0, 'limit') + text(X(q.cap + 0.35), Y(0) - 6, '1', 'end', 'end');
  el.innerHTML = bg + bars;
}
function difference(el, st) {
  const { q, n, c, x, tight, mode } = st;
  const bound = mode === 'bound',
    sec = q.kind === 'third';
  let a = min(x, c),
    b = max(x, c);
  const collapsed = abs(x - c) < 1e-9;
  if (collapsed || sec) {
    a = q.a;
    b = q.b;
  }
  const R = (t) => (sec ? slope(t) / 24 : remainder(q, c, n, t));
  const M = bound ? estimate(q, n, x, tight).M : 0;
  const B = (t) => (M * abs(t - c) ** (n + 1)) / fact(n + 1);
  const vals =
    collapsed && !sec ? [0] : sample(a, b).flatMap((t) => (bound ? [B(t), abs(R(t))] : [R(t)]));
  const { bg, X, Y, draw, marker, horizontal, guide } = chart(el, st, a, b, vals, {
    zero: !sec,
    axis: sec ? 'x' : 't',
  });
  if (collapsed && !sec) {
    el.innerHTML = bg + guide(c) + marker(c, 0, 'violet');
    return;
  }
  let s = bg;
  if (bound) {
    const pts = sample(a, b).map((t) => [X(t), Y(B(t))]);
    s +=
      path([[X(a), Y(0)], ...pts, [X(b), Y(0)]], 'region', 'Z') +
      path(pts, 'limit') +
      marker(x, B(x), 'pick', 5);
  }
  if (sec) s += horizontal(slope(c) / 24, 'limit') + marker(c, slope(c) / 24, 'pivot');
  const value = (t) => (bound ? abs(R(t)) : R(t));
  el.innerHTML =
    s + draw(a, b, value, 'curve') + guide(x) + marker(x, value(x), bound ? 'violet' : 'pick');
}
export function draw(el, second, st) {
  if (el.clientWidth < 50 || el.clientHeight < 30) return;
  main(el, st);
  if (st.mode === 'curve') return;
  if (['coeff', 'order'].includes(st.mode)) columns(second, st);
  else difference(second, st);
}
