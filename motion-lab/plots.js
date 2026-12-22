import { pieces } from './models.js';
const { max, min, abs, ceil, log10, floor } = Math;
export const fmt = (n, d = 3) => String(+n.toFixed(d)).replace('-', '−');
const byId = (id) => document.getElementById(id);
const coords = (x, y) => x.toFixed(2) + ' ' + y.toFixed(2);
const line = (a, b, c, d, style) => `<path d="M${coords(a, b)}L${coords(c, d)}" class="${style}"/>`;
const dot = (x, y, style, size = 5) => `<circle cx="${x}" cy="${y}" r="${size}" class="${style}"/>`;
const label = (x, y, s, style = '', anchor = 'middle') =>
  `<text x="${x}" y="${y}" class="${style}" text-anchor="${anchor}">${s}</text>`;
function samples(fn, a, b, n, special = []) {
  const values = Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
  return values
    .concat(special.filter((t) => t > a && t < b))
    .sort((x, y) => x - y)
    .map((t) => [t, fn(t)]);
}
function ticks(a, b, count) {
  const unit = (b - a) / count,
    base = 10 ** floor(log10(unit));
  const step = base * [1, 2, 2.5, 5, 10].find((k) => k * base >= unit);
  const list = [];
  for (let i = ceil(a / step - 1e-7); i <= floor(b / step + 1e-7); i++) list.push(i * step);
  return list;
}
function makeGraph(id, domain, fn, keys, grid, yLimits) {
  const svg = byId(id);
  const { width: w, height: h } = svg.getBoundingClientRect();
  if (w < 50 || h < 40) return null;
  const mobile = w < 500;
  const [a, b] = domain,
    knots = samples(fn, a, b, 420, keys);
  const ys = knots.map((k) => k[1]);
  let [small, large] = yLimits || [min(...ys, 0), max(...ys, 0)];
  if (large - small < 1e-6) {
    small = -1;
    large = 1;
  }
  const left = mobile ? 39 : 50,
    right = w - (mobile ? 23 : 32),
    high = 11,
    bottom = h - 23;
  const inset = min(19, (bottom - high) * 0.13);
  const X = (t) => left + ((t - a) * (right - left)) / (b - a);
  const Y = (v) => bottom - inset - ((v - small) * (bottom - high - 2 * inset)) / (large - small);
  const y0 = small > 0 || large < 0 ? bottom : Y(0),
    x0 = X(max(a, min(b, 0)));
  function path(data) {
    return 'M' + data.map(([u, v]) => coords(X(u), Y(v))).join('L');
  }
  const curve = path(knots);
  let bg = '',
    numbers = '';
  const xx = ticks(a, b, (right - left) / (mobile ? 46 : 62));
  const yy = ticks(small, large, max(2, (bottom - high) / 40));
  for (const x of xx) {
    if (!x && small <= 0 && large >= 0) continue;
    const px = X(x);
    if (grid) bg += line(px, high - 3, px, bottom, 'grid');
    numbers += line(px, y0 - 3, px, y0 + 3, 'axis') + label(px, y0 + 17, fmt(x));
  }
  for (const y of yy) {
    if (!y && a <= 0) continue;
    const py = Y(y);
    if (grid) bg += line(left - 4, py, right + 4, py, 'grid');
    numbers += line(x0 - 3, py, x0 + 3, py, 'axis') + label(x0 - 7, py + 4, fmt(y), '', 'end');
  }
  numbers +=
    (a <= 0 && small <= 0 && large >= 0 ? label(x0 - 7, y0 + 16, '0', '', 'end') : '') +
    label(right + (mobile ? 15 : 21), y0 + 5, 't', 'variable');
  const axes =
    line(left - 4, y0, right + 9, y0, 'axis') +
    line(x0, high - 5, x0, bottom + 2, 'axis') +
    `<path d="M${coords(right + 4, y0 - 3)}l5 3-5 3M${coords(x0 - 3, high)}l3-5 3 5" class="axis"/>`;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.innerHTML = `<defs><clipPath id="clip-${id}"><rect x="${left - 2}" width="${right - left + 4}" height="${bottom + 3}"/></clipPath></defs>${bg}<g class="regions"></g>${axes}<path d="${curve}" class="curve"/><g class="rays" clip-path="url(#clip-${id})"></g><g class="markers"></g>${numbers}`;
  const fill = svg.querySelector('.regions'),
    rays = svg.querySelector('.rays'),
    marks = svg.querySelector('.markers');
  function shade(l, r, cls) {
    if (abs(l - r) < 1e-12) return '';
    const data = samples(fn, min(l, r), max(l, r), max(2, ceil((abs(l - r) * 160) / (b - a))), keys);
    return `<path d="${path(data)}L${coords(X(max(l, r)), y0)}L${coords(X(min(l, r)), y0)}Z" class="${cls}"/>`;
  }
  function marker(t, style) {
    const px = X(t),
      py = Y(fn(t));
    return (
      line(px, high, px, bottom, style + ' guide') +
      line(px, y0, px, py, style + ' height') +
      dot(px, py, style, mobile ? 4.3 : 5.3)
    );
  }
  function ray(x, slope, cls) {
    const y = fn(x);
    return line(X(a), Y(y + slope * (a - x)), X(b), Y(y + slope * (b - x)), cls);
  }
  function input(clientX) {
    const rect = svg.getBoundingClientRect();
    return a + ((((clientX - rect.left) * w) / rect.width - left) * (b - a)) / (right - left);
  }
  function update(areas, lines, points) {
    fill.innerHTML = areas;
    rays.innerHTML = lines;
    marks.innerHTML = points;
  }
  return { a, b, X, Y, y0, w, fn, marker, ray, shade, input, update, path };
}

let upper, lower, ghost, guide;
export function drawAxes(m, view, mode, grid) {
  const { a, b } = m,
    domain = [a, b];
  const speeds = samples(m.v, a, b, 320, m.roots).map((row) => row[1]);
  const span = mode === 'travel' ? [min(0, ...speeds), max(...speeds.map(abs))] : null;
  upper = makeGraph('integrand', domain, view.f, view.cuts, grid, span);
  const values = view.cuts.map(view.F);
  let focus = null;
  const adjust = mode === 'position' && ['later', 'initial'].includes(m.id);
  if (adjust) {
    const base = m.cuts.map(m.position);
    const margin = (max(...base) - min(...base)) * 0.5;
    focus = [min(...base) - margin, max(...base) + margin];
  } else if (mode === 'position' && (min(...values) > 0 || max(...values) < 0)) {
    // A tight window keeps a small change visible on top of a large initial value.
    focus = [min(...values), max(...values)];
  }
  lower = makeGraph('accumulation', domain, view.F, view.cuts, grid, focus);
  if (!upper || !lower) return;
  const signed = speeds.some((v) => v < 0);
  ghost =
    mode === 'travel' && signed
      ? pieces(m.cuts, b, m.V)
          .filter((s) => s.value < 0)
          .map((s) => `<path d="${upper.path(samples(m.v, s.a, s.b, 110))}" class="ghost"/>`)
          .join('')
      : '';
  guide = mode === 'acc' ? dot(lower.X(2), lower.Y(18), 'anchor', 4) : '';
  if (adjust && view.base !== m.x0)
    guide += `<path d="${lower.path(samples(m.position, a, b, 180, m.cuts))}" class="ghost"/>`;
  prepareTrack(m, view);
}
export function chartInput(el, clientX) {
  return (el.id === 'integrand' ? upper : lower)?.input(clientX);
}
export function draw(m, view, t, mode) {
  if (!upper || !lower) return;
  const ts = [
    min(view.from, t),
    ...view.cuts.filter((v) => v > min(view.from, t) && v < max(view.from, t)),
    max(view.from, t),
  ];
  const delta = pieces(ts, ts.at(-1), view.F);
  let areas = '',
    notes = '';
  for (const { a, b, value } of delta) {
    const positive = value * (t - view.from) > 0;
    areas += upper.shade(a, b, positive ? 'gain' : 'loss');
    const mid = (a + b) / 2;
    const dy = upper.Y(view.f(mid)) - upper.y0;
    if (upper.X(b) - upper.X(a) > 37 && abs(dy) > 29)
      notes += label(
        upper.X(mid),
        upper.y0 + dy * 0.51 + 6,
        positive ? '+' : '−',
        positive ? 'plus' : 'minus'
      );
  }
  if (abs(t - view.from) > 1e-8) notes += upper.marker(view.from, 'fixed');
  upper.update(areas, ghost, notes + upper.marker(t, 'upper'));
  const tangent = lower.ray(t, view.f(t), 'tangent');
  const trail = samples(view.F, m.a, t, 230, view.cuts);
  const past = `<path d="${lower.path(trail)}" class="past"/>`;
  lower.update('', past + tangent, guide + lower.marker(t, 'upper'));
  move(m, view, t);
}
let map;
const home = (x, tag) =>
  `<g transform="translate(${x},0)"><g transform="translate(-16,35) scale(.58)"><path d="M-10 24V12L0 4 10 12V24Z" fill="#e1eeea" stroke="#416e6d" stroke-width="1.4"/><path d="M-13 14L0 3 13 14M-3 24V16H3V24" fill="none" stroke="#416e6d" stroke-width="2" stroke-linejoin="round"/></g><path d="M0 27v8" stroke="#416e6d" stroke-width="1.8"/>${label(-5, 48, tag, 'hub', 'start')}</g>`;
const car = `<g id="vehicle"><path d="M-19 21L-16 15H-12L-6 8H6L12 15 19 17 20 24H-19Z" fill="#d25f1b" stroke="#9c4614" stroke-width="1.3" stroke-linejoin="round"/><path d="M-9 15L-5 10H-1V15ZM1 10H5L9 15H1Z" fill="#fff5e5"/><path d="M16 20h3" stroke="#fff9db" stroke-width="2"/><g fill="#314756" stroke="#f7f6ed" stroke-width="1.4"><circle cx="-11" cy="25" r="4.5"/><circle cx="12" cy="25" r="4.5"/></g></g>`;
function prepareTrack(m, view) {
  if (m.scalar) return;
  const svg = byId('road'),
    w = svg.getBoundingClientRect().width;
  if (!w) return;
  const pts = m.cuts.map(view.position);
  if (['later', 'initial'].includes(m.id)) {
    const spread = (max(...m.stops) - min(...m.stops)) * 0.5;
    pts.push(min(...m.stops) - spread, max(...m.stops) + spread);
  }
  const l = min(...pts),
    r = max(...pts);
  const pad = w < 485 ? 35 : 47;
  map = (x) => pad + ((x - l) * (w - 2 * pad)) / (r - l);
  svg.setAttribute('viewBox', '0 0 ' + w + ' 53');
  const X = map(view.position(m.a));
  let bg = `<path d="M12 31H${w - 12}" stroke="#c5ceca" stroke-width="4" stroke-linecap="round"/><path id="trail" stroke="#0b7369" stroke-width="4" stroke-linecap="round"/>`;
  if (m.car) {
    bg += home(X, '家') + home(map(view.position(m.b)), '目的地');
    bg += car;
  } else {
    bg += `<path d="M${X} 24V38" stroke="#23665c" stroke-width="2"/><circle id="vehicle" cy="31" r="6.5" fill="#c15417" stroke="#fffefa" stroke-width="2"/>`;
    bg += label(map(l), 49, fmt(l)) + label(map(r), 49, fmt(r));
    if (X - map(l) > 40 && map(r) - X > 40) bg += label(X, 49, fmt(view.position(m.a)));
    bg += `<text id="whereLabel" text-anchor="middle" y="17"></text>`;
  }
  svg.innerHTML = bg;
}
function move(m, view, t) {
  if (m.scalar || !map) return;
  const current = view.position(t),
    X = map(current),
    x0 = map(view.position(m.a));
  const dir = m.v(t) < -1e-8 ? -1 : 1;
  byId('vehicle').setAttribute('transform', 'translate(' + X + ' 0) scale(' + dir + ' 1)');
  byId('trail').setAttribute('d', 'M' + x0 + ' 31H' + X);
  if (!m.car) {
    const name = byId('whereLabel');
    name.setAttribute('x', X);
    name.textContent = fmt(current);
  }
  byId('track').setAttribute('aria-label', '位置 ' + fmt(current) + ' ' + m.unit);
}
