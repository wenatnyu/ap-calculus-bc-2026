const { min, max, abs, round, log10, floor } = Math;
export const colors = ['#216998', '#087b66', '#7943a1'];
const warm = '#c45319';
const plot = document.getElementById('plot');
const coords = (u, v, sideways) => (sideways ? [v, u] : [u, v]);
const fmt = (t) => Number(t.toFixed(3)).toString().replace('-', '−');
const samples = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
const domain = (q, d) => [q[d][0].a, q[d].at(-1).b];
const pt = (n) => Number(n.toFixed(2));
const path = (d, props) => `<path d="${d}" ${props}/>`;
const text = (x, y, s, kind = '') => `<text x="${x}" y="${y}" class="${kind}">${s}</text>`;
const dot = (x, y, r, color) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="#fffefa" stroke-width="1.7"/>`;
const rect = (x0, y0, x1, y1, props) =>
  `<rect x="${min(x0, x1)}" y="${min(y0, y1)}" width="${abs(x1 - x0)}" height="${abs(y0 - y1)}" ${props}/>`;
function outline(q, X, Y, n) {
  // The x formulation traces the entire region, independent of slice direction.
  return q.x
    .map((p) => {
      const rows = samples(p.a, p.b, n, (v) => {
        const [lo, hi] = p.segments(v)[0];
        return [
          [X(v), Y(lo)],
          [X(v), Y(hi)],
        ];
      });
      return (
        'M' +
        rows
          .map((r) => r[0])
          .concat(rows.reverse().map((r) => r[1]))
          .join('L') +
        'Z'
      );
    })
    .join(' ');
}
export function thumbnail(q) {
  const [x0, x1] = domain(q, 'x'),
    [y0, y1] = domain(q, 'y');
  const d = outline(
    q,
    (t) => pt(2 + (32 * (t - x0)) / (x1 - x0)),
    (t) => pt(21 - (18 * (t - y0)) / (y1 - y0)),
    23
  );
  return `<svg aria-hidden="true" viewBox="0 0 36 24">${path(d, 'stroke="currentColor" fill="currentColor" fill-opacity=".14"')}</svg>`;
}
function tickMarks(lo, hi, count) {
  const raw = (hi - lo) / count,
    unit = 10 ** floor(log10(raw));
  const step = [1, 2, 2.5, 5, 10].find((f) => f * unit >= raw) * unit;
  let ticks = [];
  for (let i = Math.ceil(lo / step); i <= hi / step; i++) ticks.push(i * step);
  return ticks;
}
let projector;
export function drawPlot(q, d, grid, markPoints) {
  const w = plot.clientWidth,
    h = plot.clientHeight;
  if (!w || !h) return;
  const [xl, xr] = domain(q, 'x'),
    [yl, yr] = domain(q, 'y');
  const left = min(0, xl),
    right = max(0, xr),
    low = min(0, yl),
    high = max(0, yr);
  const hpad = max(37, w * 0.105),
    vpad = max(28, h * 0.117);
  const width = w - 2 * hpad,
    height = h - 2 * vpad;
  const X = (x) => pt(hpad + ((x - left) * width) / (right - left)),
    Y = (y) => pt(vpad + ((high - y) * height) / (high - low));
  const invX = (x) => left + ((x - hpad) * (right - left)) / width,
    invY = (y) => high - ((y - vpad) * (high - low)) / height;
  const hor = d === 'y';
  projector = { q, d, w, h, hor, X, Y, invX, invY };
  plot.setAttribute('viewBox', `0 0 ${w} ${h}`);
  plot.style.cursor = hor ? 'ns-resize' : 'ew-resize';
  const L = 11,
    R = w - 21,
    T = 14,
    B = h - 14;
  const origin = [X(0), Y(0)];
  const [ox, oy] = origin;
  let background = '',
    ticks = '',
    guides = '',
    borders = '',
    curves = '',
    marks = '';
  for (const x of tickMarks(invX(L + 13), invX(R - 16), min(10, w / 65))) {
    const px = X(x);
    if (grid && x) background += path(`M${px} ${T}V${B}`, 'class="grid"');
    if (x) ticks += text(px, oy + 20, fmt(x));
  }
  for (const y of tickMarks(invY(B - 5), invY(T + 4), min(8, h / 42))) {
    const py = Y(y);
    if (grid && y) background += path(`M${L} ${py}H${R}`, 'class="grid"');
    if (y) ticks += text(ox - 19, py + 5, fmt(y));
  }
  ticks +=
    text(ox - 13, oy + 19, '0') + text(R + 11, oy + 5, 'x', 'axis') + text(ox + 12, T + 4, 'y', 'axis');
  const axes = path(`M${L} ${oy}H${R}m-7 -3l7 3-7 3M${ox} ${B}V${T}m-3 7l3 -7 3 7`, 'class="guide"');
  const data = outline(q, X, Y, 245);
  for (const [i, c] of q.curves.entries()) {
    const lo = max(c.lo ?? -Infinity, q.verticalGraph ? invY(B) : invX(L));
    const hi = min(c.hi ?? Infinity, q.verticalGraph ? invY(T) : invX(R));
    const dots = samples(lo, hi, 480, (t) => {
      const [x, y] = coords(t, c.fn(t), q.verticalGraph);
      return [X(x), Y(y)];
    });
    curves += path('M' + dots.join('L'), `class="curve" stroke="${colors[i]}"`);
  }
  for (const p of q.x) {
    for (const t of [p.a, p.b]) {
      const [l, u] = p.segments(t)[0];
      if (u - l > 1e-6 && (t === xl || t === xr))
        borders += path(`M${X(t)} ${Y(l)}V${Y(u)}`, 'stroke="#4e6869" stroke-width="2"');
    }
  }
  for (const p of q[d].slice(1)) {
    guides += path(
      hor ? `M${X(xl)} ${Y(p.a)}H${X(xr)}` : `M${X(p.a)} ${Y(yl)}V${Y(yr)}`,
      'class="boundary"'
    );
  }
  for (const [i, [x, y]] of (q.dots || []).entries()) {
    marks += dot(X(x), Y(y), markPoints ? 5.5 : 4, '#344e60');
    if (markPoints)
      marks += text(X(x) + (i === 2 ? -13 : 12), Y(y) + (i === 0 ? -15 : -13), 'ABC'[i], 'axis');
  }
  plot.innerHTML = `<defs><clipPath id="frame"><rect x="${L}" y="${T}" width="${R - L}" height="${B - T}"/></clipPath><clipPath id="region"><path d="${data}"/></clipPath></defs>
 ${background}${axes}<path d="${data}" fill="#cee6df" fill-opacity=".62"/>
 <g id="fills" clip-path="url(#region)"></g><g id="boxes"></g>${guides}${borders}
 <g clip-path="url(#frame)">${curves}</g>${ticks}${marks}<g id="probe"></g>`;
}
export function pointerValue(e) {
  const { invX, invY, hor } = projector;
  const box = plot.getBoundingClientRect();
  return hor ? invY(e.clientY - box.top) : invX(e.clientX - box.left);
}
export function drawSlice({ value, segments, piece, mode, boxes }) {
  if (!projector) return;
  const { q, d, w, h, X, Y, hor } = projector;
  const [a, b] = domain(q, d);
  const band = (l, r, color, alpha) =>
    rect(
      hor ? 0 : X(l),
      hor ? Y(l) : 0,
      hor ? w : X(r),
      hor ? Y(r) : h,
      `fill="${color}" fill-opacity="${alpha}"`
    );
  let fill = '',
    cells = '',
    probe = '';
  if (mode === 2) fill = band(a, value, '#249e87', 0.52) + band(value, b, '#8773c3', 0.35);
  else if (mode === 0) {
    fill = q[d]
      .map((p, i) => band(p.a, p.b, ['#3f9e8b', '#8272c5', '#478eb6'][i], p === piece ? 0.4 : 0.21))
      .join('');
  } else {
    for (const { start, end, rows } of boxes) {
      for (const [l, r] of rows) {
        const [x0, y0] = coords(start, l, hor),
          [x1, y1] = coords(end, r, hor);
        cells += rect(
          X(x0),
          Y(y0),
          X(x1),
          Y(y1),
          'fill="#8270c3" fill-opacity=".3" stroke="#604e9e" stroke-width="1.15"'
        );
      }
    }
  }
  const k = hor ? Y(value) : X(value);
  const line = hor ? `M10 ${k}H${w - 20}` : `M${k} 9V${h - 9}`;
  probe += path(line, 'class="probe" stroke-width="1.5" stroke-dasharray="4 5" fill="none"');
  for (const [l, r] of segments) {
    const [x0, y0] = coords(value, l, hor),
      [x1, y1] = coords(value, r, hor);
    const d = `M${X(x0)} ${Y(y0)}L${X(x1)} ${Y(y1)}`;
    probe += path(d, 'stroke="white" stroke-width="8"') + path(d, 'class="probe" stroke-width="4.5"');
    probe += dot(X(x0), Y(y0), 5, warm) + dot(X(x1), Y(y1), 5, warm);
  }
  document.getElementById('fills').innerHTML = fill;
  const boxGroup = document.getElementById('boxes');
  if (boxGroup.dataset.n !== String(cells ? boxes.length : 0)) {
    boxGroup.innerHTML = cells;
    boxGroup.dataset.n = String(cells ? boxes.length : 0);
  }
  document.getElementById('probe').innerHTML = probe;
}
