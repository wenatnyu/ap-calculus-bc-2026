const { floor, round, ceil, abs, min, max, log10 } = Math;
export function fmt(value, places = 5) {
  if (value == null) return '—';
  if (value === 0) return '0';
  const v = abs(value),
    sign = value < 0 ? '−' : '';
  if (v >= 1e5 || v < 10 ** (-places + 1)) {
    const [mantissa, exponent] = v.toExponential(min(places, 3)).split('e');
    const sup = String(+exponent)
      .split('')
      .map((ch) => (ch === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[+ch]))
      .join('');
    return sign + (+mantissa === 1 ? '' : +mantissa + '×') + '10' + sup;
  }
  return sign + +v.toFixed(places);
}
const series = (key, label, color = 'blue') => ({ key, label, color });
const line = (value, label) => ({ value, label });
const testName = {
  comparison: '两项之比',
  alternating: '项幅',
  ratio: '相邻比值',
  absolute: '绝对值和',
  errors: '误差界',
};
export function describe(q, mode, zoom = false) {
  const kind = q.kind;
  const test = testName[kind];
  const indexOffset = q.first === 0;
  const config = {
    test,
    caption: '有符号项',
    axes: indexOffset ? 'N' : 'n',
    stem: mode === 'term',
    lines: [],
    columns: [series('a', '通项')],
    symbol: indexOffset ? 'aₙ₋₁' : 'aₙ',
  };
  if (mode === 'term') {
    if (q.other) config.columns.push(series('b', '比较项', 'violet'));
    else if (kind === 'alternating' || kind === 'errors') {
      config.columns[0].label = q.positive ? '通项' : '奇数项';
      if (!q.positive) config.parity = true;
    }
    return config;
  }
  if (mode === 'sum' || (kind === 'absolute' && mode === 'test')) {
    config.axes = 'N';
    config.caption = '部分和';
    config.columns = [series('s', '部分和')];
    config.symbol = 'Sₙ';
    if (q.other) config.columns.push(series('other', '比较级数部分和', 'violet'));
    else if (mode === 'test') {
      config.columns.push(series('other', '绝对值部分和', 'violet'));
      config.caption = '符号抵消前后';
      config.symbol = 'Aₙ';
      config.main = 'other';
    } else if ((kind === 'alternating' && !q.positive) || kind === 'errors') {
      config.columns[0].label = '奇数项部分和';
      config.parity = true;
      config.shade = kind === 'errors';
    }
    if (q.total != null && mode === 'sum') config.lines = [line(q.total, 'S')];
    return config;
  }
  config.caption = test;
  if (kind === 'comparison') {
    config.columns = [series('test', '同下标之比')];
    config.symbol = 'aₙ/bₙ';
    config.lines = [line(q.limit ?? 1, q.limit != null ? 'L' : '1')];
  } else if (kind === 'ratio') {
    config.columns = [series('ratio', '相邻项之比')];
    config.symbol = 'rₙ';
    config.lines = [line(1, '1')];
  } else if (kind === 'alternating') {
    config.columns = [series('b', '项幅')];
    config.symbol = '|aₙ|';
    config.stem = true;
  } else if (kind === 'errors') {
    config.axes = 'N';
    config.columns = [series('bound', '下一项的项幅', 'violet'), series('error', '实际误差')];
    // At N near 1000 the two curves differ by a factor of two. Isolate the upper bound to see the strict threshold.
    if (q.epsilon === 0.001 && zoom) config.columns.pop();
    config.symbol = '误差界';
    if (q.epsilon) config.lines = [line(q.epsilon, 'ε')];
  }
  return config;
}
const tags = ([x, y], s, cls = '', anchor = 'middle') =>
  `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${s}</text>`;
const seg = (x, y, u, v, cls) => `<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" class="${cls}"/>`;
function stepFor(span, steps) {
  const target = span / max(1, steps),
    base = 10 ** floor(log10(target));
  return base * [1, 2, 2.5, 5, 10].find((n) => n * base >= target);
}
function bounds(state) {
  const { q, n, zoom } = state;
  const first = max(q.first, 1),
    dim = zoom ? 10 : 16;
  if (zoom) {
    const start = max(first, min(q.max - dim + 1, n - 6));
    return [start, min(q.max, start + dim - 1)];
  }
  const base = q.table || (q.kind === 'comparison' && q.mode === 'term') ? 8 : dim;
  const size = min(q.max, max(base, 2 ** ceil(Math.log2(n))));
  return [first, size];
}
const coords = new WeakMap();
export function pick(el) {
  const { l, r, a, b } = coords.get(el);
  const { left } = el.getBoundingClientRect();
  return (x) => round(a + (b - a) * min(1, max(0, (x - left - l) / (r - l))));
}
const plotColor = (name) => 'var(--' + name + ')';
export function draw(el, state, display) {
  const { q, n, grid, zoom, rows } = state;
  const w = el.clientWidth,
    h = el.clientHeight;
  if (w < 80 || h < 60) return;
  const mini = w < 460;
  const { columns, lines, shade, parity, stem, axes } = display;
  const [a, b] = bounds(state);
  const slice = rows.slice(a, b + 1);
  const extrema = slice.flatMap((pt) => columns.map((col) => pt[col.key]));
  const refs = lines.map((v) => v.value);
  if (!zoom || stem) extrema.push(0);
  if (shade) extrema.push(rows[n].s + rows[n].next);
  // Keep a close-up readable even when its reference line is far away.
  if (!zoom) extrema.push(...refs);
  let lo = min(...extrema),
    hi = max(...extrema);
  if (hi - lo < 1e-13 * max(abs(hi), abs(lo), 1e-18)) {
    const gap = abs(hi) * 0.1 || 1;
    lo -= gap;
    hi += gap;
  }
  if (zoom)
    for (const f of refs)
      if (f >= lo - (hi - lo) * 0.5 && f <= hi + (hi - lo) * 0.5) {
        lo = min(lo, f);
        hi = max(hi, f);
      }
  const range = hi - lo;
  const dy = stepFor(range, min(8, h / (mini ? 45 : 54)));
  const decimals = max(2, min(13, ceil(-log10(dy)) + 1));
  const ticks = [];
  for (let j = ceil(lo / dy - 1e-9); j <= floor(hi / dy + 1e-9); j++) ticks.push(j * dy);
  const ylabels = ticks.map((v) => fmt(v, decimals));
  const left = max(
    mini ? 35 : 50,
    ...ylabels.map((v) => v.length * (mini ? 9 : v.includes('×') ? 14 : 11) + 14),
  );
  const padx = min(22, ((w - left - 25) / (b - a + 2)) * 0.4);
  const l = left + padx,
    r = w - (mini ? 19 : 29) - padx,
    top = 22,
    bottom = h - 30;
  coords.set(el, { l, r, a, b });
  const x = (k) => l + ((k - a) * (r - l)) / max(1, b - a);
  const y = (v) => bottom - ((v - lo) / range) * (bottom - top);
  const pointLabel = display.axes;
  let bg = '',
    graph = '',
    focus = '',
    labels = '';
  if (shade) {
    const low = y(rows[n].s),
      high = y(rows[n].s + rows[n].next);
    bg += `<rect x="${left}" width="${r + padx - left}" y="${min(low, high)}" height="${max(1, abs(high - low))}" fill="var(--gain)" opacity=".13"/>`;
  }
  for (const [j, tick] of ticks.entries()) {
    const ty = y(tick);
    if (grid || tick === 0) bg += seg(left, ty, r + padx, ty, tick === 0 ? 'axis' : 'grid');
    labels += tags([left - 8, ty + 4], ylabels[j], '', 'end');
  }
  const dx = max(1, ceil(stepFor(b - a, (r - l) / (b > 999 ? 42 : mini ? 27 : 40))));
  const xTicks = new Set([a, n]);
  for (let j = ceil(a / dx) * dx; j <= b; j += dx) xTicks.add(j);
  for (const k of xTicks) {
    const tx = x(k);
    if (grid) bg += seg(tx, top - 5, tx, bottom, 'grid');
    const minGap = b >= 1000 ? 38 : mini ? 18 : 22;
    if (k !== n && (abs(tx - x(n)) < minGap || (k !== a && tx - l < minGap))) continue;
    labels += tags([tx, bottom + 19], k, k === n ? 'focusTick' : '');
  }
  bg += seg(left, top - 5, left, bottom, 'axis') + seg(left, bottom, r + padx, bottom, 'axis');
  labels += tags([w - 8, bottom + 3], pointLabel, 'variable');
  for (const { value, label } of lines) {
    const ty = y(value);
    if (ty < top - 5 || ty > bottom + 5) continue;
    bg += `<path d="M${left} ${ty}H${r + padx}" stroke="var(--teal)" stroke-width="1.7" stroke-dasharray="5 5"/>`;
    if (label !== '1') {
      const right = n < (a + b) / 2;
      labels += tags(
        [right ? r : l, ty > top + 24 ? ty - 10 : ty + 19],
        label + ' = ' + fmt(value, 5),
        'ref',
        right ? 'end' : 'start',
      );
    }
  }
  bg += `<path d="M${x(n)} ${top - 6}V${bottom}" stroke="var(--orange)" stroke-opacity=".75" stroke-width="1.5" stroke-dasharray="4 4"/>`;
  const pitch = (r - l) / max(1, b - a),
    radius = min(5.2, max(1.8, pitch * 0.22));
  const tracks = parity
    ? [
        { ...columns[0], odd: 1 },
        { ...columns[0], odd: 0, color: 'violet' },
      ]
    : columns;
  for (const { key, color, odd } of tracks) {
    const tint = plotColor(color);
    const pts = slice.filter((row) => odd == null || row.k % 2 === odd);
    const visible = pts.filter((row) => row.k <= n);
    const toPath = (list) =>
      list
        .map((item, i) => (i ? 'L' : 'M') + x(item.k).toFixed(2) + ' ' + y(item[key]).toFixed(2))
        .join('');
    if (!stem) {
      graph += `<path d="${toPath(pts)}" stroke="${tint}" stroke-width="1.8" opacity=".2"/><path d="${toPath(visible)}" stroke="${tint}" stroke-width="2.2"/>`;
    }
    for (const pt of pts) {
      const tx = x(pt.k),
        ty = y(pt[key]),
        main = pt.k === n;
      const fade = pt.k > n;
      if (stem && pitch > 2) {
        graph += `<path d="M${tx} ${y(0)}V${ty}" stroke="${tint}" stroke-width="${min(pitch / 4, 4.5)}" stroke-opacity="${fade ? 0.1 : 0.35}"/>`;
      }
      if (pitch >= 3 || main) {
        graph += `<circle cx="${tx}" cy="${ty}" r="${main ? 6 : radius}" style="color:${tint};stroke-width:${pitch < 10 ? 0 : 1.2}px" opacity="${fade ? 0.25 : 1}"/>`;
      } else if (stem)
        graph += `<rect x="${tx - 0.7}" y="${ty - 1}" width="1.4" height="2" fill="${tint}" opacity="${fade ? 0.2 : 0.8}"/>`;
      if (main) focus += `<circle class="marker" cx="${tx}" cy="${ty}" r="8"/>`;
    }
  }
  el.innerHTML = bg + graph + labels + focus;
}
