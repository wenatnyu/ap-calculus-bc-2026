import { times, rates, amounts, waterParts, fmt } from './models.js';

const node = (id) => document.getElementById(id);
const { max, min, abs } = Math;
const label = (x, y, s, cls = '', anchor = 'middle') =>
  `<text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}">${s}</text>`;
const line = (x1, y1, x2, y2, cls = 'axis') =>
  `<line class="${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
const dot = (x, y, cls = 'upper', r = 5) => `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}"/>`;
function makeAxis(m, id, grid) {
  const svg = node(id),
    top = id === 'integrand';
  const { width: w, height: h } = svg.getBoundingClientRect();
  if (w < 80 || h < 60) return;
  const ticks = top ? m.y1 : m.y2,
    lo = ticks[0],
    hi = ticks.at(-1),
    small = w < 500;
  const left = max(...[...m.y1, ...m.y2].map((n) => fmt(n).length)) * (small ? 7 : 9) + 18,
    right = w - (small ? 20 : 34);
  const high = top ? 15 : 22,
    low = h - 24;
  const X = (t) => left + ((right - left) * t) / m.maxT,
    Y = (y) => high + ((hi - y) * (low - high)) / (hi - lo);
  const base = Y(max(lo, 0));
  let bg = '',
    axes = '';
  for (const y of ticks) {
    const py = Y(y);
    if (grid && py !== base) bg += line(left, py, right, py, 'grid');
    axes += label(left - 9, py + 4, fmt(y), '', 'end') + line(left - 3, py, left, py);
  }
  for (const t of m.ticks) {
    const px = X(t);
    if (grid && t !== 0) bg += line(px, high, px, low, 'grid');
    axes += label(px, low + 17, t) + line(px, low, px, low + 3);
  }
  axes +=
    line(left, base, right + 4, base) +
    line(left, high - 7, left, low + 4) +
    label(right + (small ? 14 : 19), low + 17, 't', 'variable');
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.dataset.left = left;
  svg.dataset.right = right;
  svg.innerHTML = `${bg}<g class="fill"></g>${axes}<g class="under"></g><g class="overlay"></g>`;
  const under = svg.querySelector('.under'),
    fill = svg.querySelector('.fill'),
    overlay = svg.querySelector('.overlay');
  const path = (d, c) => `<path class="${c}" d="${d}"/>`;
  const plot = (a, b, fn) => {
    // Include every table knot, even if the sample grid misses it.
    const xs = Array.from({ length: 201 }, (_, i) => a + ((b - a) * i) / 200);
    xs.push(...m.ticks.filter((v) => v > a && v < b));
    return (
      'M' +
      xs
        .sort((a, b) => a - b)
        .map((t) => X(t).toFixed(2) + ' ' + Y(fn(t)).toFixed(2))
        .join('L')
    );
  };
  const shade = (a, b, fn) =>
    b > a
      ? path(plot(a, b, fn) + `L${X(b)} ${base}H${X(a)}Z`, fn((a + b) / 2) >= 0 ? 'gain' : 'loss')
      : '';
  const band = (a, b, l, r, cls) => path(`M${X(a)} ${base}V${Y(l)}L${X(b)} ${Y(r)}V${base}Z`, cls);
  const vertical = (t) => line(X(t), high - 5, X(t), low + 2, 'cursor');
  const marker = (t, y) => vertical(t) + dot(X(t), Y(y));
  const level = (y, text) =>
    line(left, Y(y), right, Y(y), 'threshold') +
    label(left + 7, Y(y) - (y === 5000 ? -15 : 5), text, 'goal', 'start');
  return { X, Y, plot, path, shade, marker, vertical, level, band, under, fill, overlay, small };
}
function continuous(m, axis, top, id) {
  const { X, Y, plot, path, shade, marker, under, fill, overlay, level } = axis;
  const f = top ? m.rate : (t) => m.delta(t) + (m.withBase ? m.initial : 0);
  const curve = path(plot(0, m.maxT, f), top ? 'curve' : 'future');
  let ref = '';
  if (!top && id === 'shop') ref = level(200, '目标 200');
  if (!top && id === 'pump' && m.withBase) ref = level(5000, '初始 5,000');
  under.innerHTML = curve + ref;
  return (t) => {
    const y = f(t);
    if (top) {
      fill.innerHTML = id === 'rate' ? shade(0, min(t, 4), f) + shade(4, t, f) : shade(0, t, f);
      let signed = '';
      if (id === 'rate') {
        const end = min(t, 4);
        if (X(end) - X(0) > 53) signed += label(X(end * 0.4), Y(1), '+' + fmt(m.delta(end), 1), 'plus');
        if (X(t) - X(4) > 55 && t > 5.4)
          signed += label(
            X(4 + (t - 4) * 0.59),
            Y(-(t - 4) * 0.28) + 5,
            fmt(m.delta(t) - 8, 1),
            'minus'
          );
      }
      overlay.innerHTML = signed + marker(t, y);
    } else {
      const x = X(t),
        yPx = Y(y);
      overlay.innerHTML = path(plot(0, t, f), 'curve') + marker(t, y);
      // Draw a local tangent when the instantaneous rate is known.
      if (m.rate) {
        const dx = 0.075 * m.maxT,
          s = id === 'shore' ? -abs(m.rate(t)) : m.rate(t);
        const a = max(0, t - dx),
          b = min(m.maxT, t + dx);
        const ya = Y(y + s * (a - t)),
          yb = Y(y + s * (b - t));
        if (min(ya, yb) > 4 && max(ya, yb) < Y(m.y2[0]) + 5)
          overlay.innerHTML += line(X(a), ya, X(b), yb, 'direction') + dot(x, yPx);
      }
    }
  };
}
function pumping(axis, mode) {
  const { X, Y, band, overlay, under, fill, vertical, small } = axis;
  const full = waterParts(8, mode);
  under.innerHTML = full.map((p) => band(p.a, p.end, p.start, p.stop, 'outline')).join('');
  const points = times.map((t, i) => dot(X(t), Y(rates[i]), 'sample')).join('');
  return (t) => {
    const bars = waterParts(t, mode);
    fill.innerHTML = bars
      .map((p, i) => band(p.a, p.a + p.width, p.start, p.at, i % 2 ? 'pale' : 'gain'))
      .join('');
    let values = '';
    for (const p of bars) {
      if (p.width > 0 && X(p.a + p.width) - X(p.a) > (small ? 39 : 54)) {
        values += label(
          (X(p.a) + X(p.a + p.width)) / 2,
          Y(min(p.start, p.at) * 0.46),
          fmt(p.amount, 0),
          'volume'
        );
      }
    }
    overlay.innerHTML =
      values + points + vertical(t) + (times.includes(t) ? dot(X(t), Y(rates[times.indexOf(t)])) : '');
  };
}
function stock(axis, top, mode) {
  const { X, Y, vertical, level, under, overlay, small } = axis;
  let bg = top ? level(amounts[0], '') : '';
  if (top) {
    bg += times
      .map((t, i) => line(X(t), Y(0), X(t), Y(amounts[i]), 'stem') + dot(X(t), Y(amounts[i]), 'sample'))
      .join('');
  } else {
    for (let i = 1; i < times.length; i++) {
      const base = mode ? 0 : i - 1,
        value = amounts[i] - amounts[base],
        x = X(times[i]);
      bg += line(x, Y(0), x, Y(value), 'stem') + dot(x, Y(value), 'anchor');
    }
  }
  under.innerHTML = bg;
  return (t) => {
    const k = times.indexOf(t);
    if (top) {
      const y = amounts[k];
      let parts = '';
      if (mode && k > 0) {
        parts += line(X(t), Y(amounts[0]), X(t), Y(y), 'delta');
        parts += dot(X(0), Y(amounts[0]), 'anchor');
      }
      overlay.innerHTML = vertical(t) + parts + dot(X(t), Y(y));
    } else {
      let parts = '';
      for (let i = 1; i <= k; i++) {
        const value = amounts[i] - amounts[mode ? 0 : i - 1],
          pt = X(times[i]);
        parts += line(pt, Y(0), pt, Y(value), 'bar') + dot(pt, Y(value), i === k ? 'upper' : 'anchor');
        if (!small || i === k)
          parts += label(
            pt,
            Y(value) - 9,
            '+' + fmt(value),
            'positive',
            i === times.length - 1 ? 'end' : 'middle'
          );
      }
      overlay.innerHTML = vertical(t) + parts;
    }
  };
}
export function drawPlots(row, m, mode, grid) {
  const charts = ['integrand', 'accumulation'].map((id, i) => {
    const top = i === 0,
      axis = makeAxis(m, id, grid);
    if (!axis) return () => {};
    if (row.id === 'stock') return stock(axis, top, mode);
    if (row.id === 'pump' && top) return pumping(axis, mode);
    return continuous(m, axis, top, row.id);
  });
  return (t) => charts.forEach((draw) => draw(t));
}
