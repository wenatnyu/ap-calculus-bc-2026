const { round, min, max, abs, log10, floor, ceil } = Math;
const decimal = (x, n = 2) => String(+x.toFixed(n)).replace('-', '−');
const superscript = (x) =>
  String(x)
    .split('')
    .map((c) => (c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]))
    .join('');
export function fmt(x, n = 5) {
  if (!x) return '0';
  if (abs(x) >= 1e5 || abs(x) < 10 ** (-n + 1)) {
    const [coef, order] = x.toExponential(2).split('e');
    return decimal(+coef) + '×10' + superscript(+order);
  }
  return decimal(x, n);
}

const label = (x, y, s, cls = '', align = 'middle') =>
  `<text x="${x}" y="${y}" class="${cls}" text-anchor="${align}">${s}</text>`;
const path = (d, cls) => `<path d="${d}" class="${cls}"/>`;
const line = (x1, y1, x2, y2, c) => path(`M${x1} ${y1}L${x2} ${y2}`, c);
const circle = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" class="${c}"/>`;
const rect = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${c}"/>`;
function tickStep(span, count) {
  const step = span / max(1, count),
    base = 10 ** floor(log10(step));
  return base * [1, 2, 2.5, 5, 10].find((m) => m * base >= step);
}
const frames = new WeakMap();
export function pointer(el, e) {
  const f = frames.get(el);
  if (!f) return null;
  return round(f.k + (e.clientX - el.getBoundingClientRect().left - f.left) / f.dx);
}
export function draw(el, st) {
  const { m, mode, n, grid, side, anchor, stats } = st;
  const { k } = m;
  const W = el.clientWidth,
    H = el.clientHeight;
  if (W < 60 || H < 68) return;
  const bars = mode === 'bars',
    double = mode === 'both',
    small = W < 480;
  const wideTicks = stats.data.some(({ a, sum }) => abs(a) >= 1e4 || abs(sum) >= 1e4);
  const right = W - (small ? 21 : 32),
    left = wideTicks ? (small ? 75 : 100) : small ? 55 : 76;
  const spanEnd = max(n, st.frozenN ?? n);
  const end = bars ? spanEnd : min(m.max, max(spanEnd, k + (m.max === 5 ? 4 : 7)));
  const dx = (right - left) / (end - k),
    X = (j) => left + (j - k) * dx;
  frames.set(el, { k, left, dx });
  const now = stats.data.at(-1);
  const panel = (top, height, isSum) => {
    const c = isSum ? ' sum' : '',
      field = isSum ? 'sum' : 'a';
    const vals = stats.data.map((p) => p[field]);
    const limits = bars
      ? []
      : isSum
        ? [m.limit, m.goal].filter((x) => x != null)
        : [...(m.limits || []), m.termLimit].filter((x) => x != null);
    const ordinary = max(...vals.map(Math.abs), 0.01);
    // Distant asymptotes stay in the readout without compressing the whole drawing.
    const visibleLimits = limits.filter((x) => abs(x) < ordinary * 2.8 || m.limits);
    let low = min(...vals, ...visibleLimits, 0),
      high = max(...vals, ...visibleLimits, 0);
    if (m.compare && !isSum) for (const { j } of stats.data) high = max(high, m.compare(j));
    if (high === low) high = 1;
    const compact = height < 135;
    const bottom = top + height - (compact ? 20 : 26);
    const y0 = top + (compact ? 20 : 31);
    const span = high - low;
    const Y = (v) => bottom - ((bottom - y0) * (v - low)) / span;
    const gap = max(1, ceil(tickStep(end - k, (right - left) / (small ? 34 : 50))));
    const ygap = tickStep(span, (bottom - y0) / (small ? 29 : 40));
    let guides = '',
      labels = '',
      marks = '';
    const symbol = bars ? 'f(x)' : isSum ? 'Sₙ' : 'aₙ';
    const title = bars ? 'f(x)' : isSum ? 'Sₙ' : 'aₙ';
    const readout = bars ? 'N = ' + n : symbol + ' ≈ ' + fmt(now[field]);
    labels += label(left - 7, top + 15, title, 'large' + c, 'end');
    labels += label(right, top + 15, readout, 'readout', 'end');
    for (let j = k; j <= end; j++) {
      if (j !== k && (j % gap || j - k < gap * 0.7)) continue;
      const x = X(j);
      if (grid) guides += line(x, y0, x, bottom, 'grid');
      labels += label(x, bottom + 16, j);
      guides += line(x, Y(0) - 3, x, Y(0) + 3, 'axis');
    }
    for (let j = ceil(low / ygap - 1e-7); j <= floor(high / ygap + 1e-7); j++) {
      const y = Y(j * ygap);
      if (grid) guides += line(left, y, right, y, 'grid');
      if (y > top + (compact ? 27 : 28))
        labels += label(left - 8, y + 4, fmt(j * ygap, 3), '', 'end');
      guides += line(left - 3, y, left + 3, y, 'axis');
    }
    guides +=
      line(left - 6, Y(0), right + 7, Y(0), 'axis') + line(left, y0 - 5, left, bottom + 3, 'axis');
    labels += label(right + (small ? 13 : 19), Y(0) + 4, bars ? 'x' : 'n', 'variable');
    for (const v of visibleLimits)
      guides += line(left, Y(v), right, Y(v), v === m.goal ? 'target' : 'high');
    if (bars) {
      const points = Array.from({ length: 321 }, (_, i) => {
        const x = k + (i * (n - k)) / 320;
        return X(x) + ' ' + Y(m.fn(x));
      });
      guides += path(
        'M' + points.join('L') + 'L' + X(n) + ' ' + Y(0) + 'L' + left + ' ' + Y(0) + 'Z',
        'area',
      );
      for (let j = k; j < n; j++) {
        const a = Y(m.fn(j)),
          b = Y(m.fn(j + 1));
        if (side !== 'right')
          guides += rect(X(j), a, dx, max(0, (side === 'both' ? b : bottom) - a), 'left');
        if (side !== 'left') guides += rect(X(j), b, dx, max(0, bottom - b), 'right');
      }
      marks += path('M' + points.join('L'), 'curve');
      for (const { j, a } of stats.data)
        marks += circle(X(j), Y(a), min(5, max(2, dx / 5)), j === n ? 'dot current' : 'dot');
    } else {
      const cur = X(n),
        base = Y(0),
        y = Y(now[field]);
      guides += line(cur, y0 - 2, cur, bottom, 'position');
      if (m.topic === '10.5' && m.group === 2 && n % 2 === 0) {
        const x = X(n / 2);
        guides += rect(x, y0, cur - x, bottom - y0, 'window') + line(x, y0, x, bottom, 'high');
        if (isSum) {
          const before = Y(stats.data[n / 2 - 1].sum);
          guides += line(x, before, cur, before, 'high');
          marks += circle(x, before, 5, 'keyDot');
        }
      }
      if (!isSum && m.compare)
        marks += path(
          'M' + stats.data.map(({ j }) => X(j) + ' ' + Y(m.compare(j))).join('L'),
          'high',
        );
      const r = dx > 42 ? 5 : dx > 18 ? 4 : 3;
      // Round SVG stroke caps form dots for dense discrete samples.
      if (dx < 7) {
        marks += path(
          stats.data
            .map((v) => 'M' + X(v.j).toFixed(2) + ' ' + Y(v[field]).toFixed(2) + 'h0.01')
            .join(''),
          'pointLine' + c,
        );
      } else {
        for (const item of stats.data) {
          const x = X(item.j),
            v = Y(item[field]);
          if (dx >= 11) marks += line(x, base, x, v, 'stem' + c + (item.j === n ? ' current' : ''));
          marks += circle(x, v, r, 'dot' + c);
          if (dx > 70 && height > 210 && item.j !== n) {
            const yLabel = v > y0 + 28 ? v - 12 : v + 22;
            if (yLabel < bottom - 4 && abs(item[field]) < 1e4)
              labels += label(x, yLabel, fmt(item[field], 3));
          }
        }
      }
      if (!isSum && m.anchor && anchor <= n)
        marks += circle(X(anchor), Y(m.fn(anchor)), 8, 'keyDot');
      marks += circle(cur, y, 6.8, 'dot current');
    }
    return guides + marks + labels;
  };
  const panelH = double ? (H - 6) / 2 : H;
  el.innerHTML =
    panel(0, panelH, mode === 'sum') +
    (double ? line(0, panelH + 3, W, panelH + 3, 'grid') + panel(panelH + 6, panelH, true) : '');
}
