const { min, max, abs, ceil, floor, log10 } = Math;
export const fmt = (x, n = 3) => String(+x.toFixed(n)).replace('-', '−');
const pt = (x, y) => x.toFixed(2) + ' ' + y.toFixed(2);
const line = (x, y, u, v, cls) => `<path class="${cls}" d="M${pt(x, y)}L${pt(u, v)}"/>`;
const dot = (x, y, cls, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" class="${cls}"/>`;
const text = (x, y, val, cls = '', anchor = 'middle') =>
  `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${val}</text>`;
function graduations(l, r, n) {
  const unit = (r - l) / n,
    base = 10 ** floor(log10(unit)),
    step = base * [1, 2, 2.5, 5, 10].find((v) => base * v >= unit);
  let ticks = [];
  for (let i = ceil(l / step - 1e-8); i <= floor(r / step + 1e-8); i++) ticks.push(i * step);
  return ticks;
}
function sample(l, r, fn, n = 200) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const x = l + (i * (r - l)) / n;
    return [x, fn(x)];
  });
}
const coords = new WeakMap();
export function pointer(el, event, edges) {
  const { left, top } = el.getBoundingClientRect(),
    px = event.clientX - left,
    py = event.clientY - top;
  const { X, Y, inv, a, b, fn } = coords.get(el);
  const close = (t) => abs(px - X(t)) < 17 && abs(py - Y(fn(t))) < 22;
  return { value: inv(px), edge: edges ? (close(a) ? 'a' : close(b) ? 'b' : null) : null };
}
export function draw(el, state, stats, bottom = false) {
  const { q, a, b, c, mode, mix, grid } = state;
  const { avg, target, accum, hits, roots } = stats;
  const { width: w, height: h } = el.getBoundingClientRect();
  if (w < 50 || h < 40) return;
  const small = w < 540,
    L = small ? 37 : 50,
    R = w - (small ? 22 : 32),
    T = 8,
    B = h - 24;
  const fn = bottom ? accum : q.f,
    sec = bottom || mode === 'slope',
    ivt = mode === 'ivt';
  const isArea = mode === 'avg';
  const [minX, maxX] = q.range;
  const margin = (b - a) * 0.23;
  const l = q.id === 'parabola' ? minX : max(minX, a - margin * 0.6);
  const r = q.id === 'parabola' ? maxX : min(maxX, b + margin * 0.52);
  const data = sample(l, r, fn, 260),
    ys = data.map((row) => row[1]);
  let low = min(0, ...ys),
    high = max(0, ...ys);
  if (high - low < 0.001) {
    low -= 1;
    high += 1;
  }
  const pad = min(27, h * 0.115);
  const X = (t) => L + ((R - L) * (t - l)) / (r - l);
  const inv = (x) => l + ((x - L) * (r - l)) / (R - L);
  const Y = (y) => B - pad - ((B - T - 2 * pad) * (y - low)) / (high - low);
  coords.set(el, { X, Y, inv, a, b, fn });
  const O = Y(0),
    V = X(max(0, l));
  const path = (arr) => 'M' + arr.map(([x, y]) => pt(X(x), Y(y))).join('L');
  const graph = (arr, cls) => `<path class="${cls}" d="${path(arr)}"/>`;
  const ext = (at, y, slope, cls) => line(L, Y(y + slope * (l - at)), R, Y(y + slope * (r - at)), cls);
  let bg = '',
    numbers = '',
    shapes = '',
    labels = '',
    overlay = '';
  const curve = graph(data, bottom ? 'integral-curve' : 'curve');
  const bounds = [a, b];
  for (const x of graduations(l, r, (R - L) / (small ? 50 : 70))) {
    const px = X(x);
    if (grid) bg += line(px, T, px, B, 'grid');
    if (abs(px - V) > 14) numbers += line(px, O - 3, px, O + 3, 'axis') + text(px, O + 17, fmt(x));
  }
  for (const y of graduations(low, high, max(2, (B - T) / 42))) {
    if (!y) continue;
    const py = Y(y);
    if (grid) bg += line(L, py, R, py, 'grid');
    numbers += line(V - 3, py, V + 3, py, 'axis') + text(V - 6, py + 4, fmt(y), '', 'end');
  }
  if (l <= 0) numbers += text(V - 7, O + 16, '0', '', 'end');

  const axes =
    line(L - 4, O, R + 8, O, 'axis') +
    line(V, T, V, B, 'axis') +
    `<path d="M${pt(R + 3, O - 3)}l5 3-5 3M${pt(V - 3, T + 5)}l3-5 3 5" class="axis"/>` +
    text(R + (small ? 15 : 20), O + 5, q.variable, 'variable');
  function shaded(from, to, f, g, cls) {
    const values = sample(from, to, f, 120).concat(sample(from, to, g, 120).reverse());
    return `<path d="${path(values)}Z" class="${cls}"/>`;
  }
  if (sec) {
    const slope = bottom ? q.f(c) : q.d(c);
    const secant = bottom ? avg : stats.rate;
    shapes +=
      line(X(a), Y(fn(a)), X(b), Y(fn(a)), 'change') + line(X(b), Y(fn(a)), X(b), Y(fn(b)), 'change');
    shapes += ext(a, fn(a), secant, 'secant') + ext(c, fn(c), slope, 'tangent');
  } else {
    if (isArea) {
      const adjusted = (t) => fn(t) * (1 - mix) + mix * avg;
      const fill = shaded(a, b, adjusted, () => 0, 'positive');
      const n = el.id;
      bg += `<defs><clipPath id="pos-${n}"><rect width="${w}" height="${O}"/></clipPath><clipPath id="neg-${n}"><rect y="${O}" width="${w}" height="${h - O}"/></clipPath></defs>`;
      bg += `<g clip-path="url(#pos-${n})">${fill}</g><g clip-path="url(#neg-${n})">${fill.replace('positive', 'negative')}</g>`;
      if (mix > 0) shapes += graph(sample(a, b, adjusted), 'mix');
      shapes += `<rect x="${X(a)}" y="${min(Y(avg), O)}" width="${X(b) - X(a)}" height="${abs(Y(avg) - O)}" class="rectangle"/>`;
    } else if (!ivt) {
      const cuts = [a, ...hits, b];
      for (let j = 1; j < cuts.length; j++) {
        const lo = cuts[j - 1],
          hi = cuts[j];
        bg += shaded(lo, hi, fn, () => avg, fn((lo + hi) / 2) > avg ? 'positive' : 'negative');
      }
    }
    shapes += line(L, Y(target), R, Y(target), 'level');
  }
  for (const t of bounds) {
    const x = X(t),
      y = Y(fn(t));
    shapes += line(x, O, x, y, 'bound');
    overlay += dot(x, y, 'anchor', 5);
    const sy = y < (T + B) / 2 ? y - 11 : y + 20;
    labels += text(x, min(h - 6, max(15, sy)), t === a ? 'a' : 'b', 'letter');
  }
  if (!isArea) {
    if (mode === 'point') {
      for (const root of roots)
        if (root >= l && root <= r && (root < a || root > b)) {
          const x = X(root),
            y = Y(fn(root));
          overlay +=
            line(x - 4, y - 4, x + 4, y + 4, 'excluded') + line(x - 4, y + 4, x + 4, y - 4, 'excluded');
        }
    }
    for (const t of hits) overlay += dot(X(t), Y(fn(t)), 'hit', 4);
    shapes += line(X(c), O, X(c), Y(fn(c)), 'locator');
    overlay += dot(X(c), Y(fn(c)), 'upper', 6);
    if (min(abs(X(c) - X(a)), abs(X(c) - X(b))) > 17) {
      const yy = Y(fn(c));
      labels += text(X(c), yy < 27 ? yy + 22 : yy - 12, 'c', 'letter orange');
    }
  }
  el.setAttribute('viewBox', `0 0 ${w} ${h}`);
  el.innerHTML = `<defs><clipPath id="crop-${el.id}"><rect x="${L - 3}" y="${T}" width="${R - L + 6}" height="${B - T}"/></clipPath></defs>${bg}${axes}${curve}<g clip-path="url(#crop-${el.id})">${shapes}</g>${numbers}${overlay}${labels}`;
}
