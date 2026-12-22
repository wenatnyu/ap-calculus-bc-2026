import * as T from './vendor/three.module.min.js';
import { lessons, resolveLesson } from './models.js?v=area-disc-1';
const $ = (id) => document.getElementById(id),
  all = (s) => [...document.querySelectorAll(s)];
const { PI, cos, sin, sqrt, abs, min, max, round, hypot } = Math,
  tau = 2 * PI;
const between = (v, a = 0, b = 1) => max(a, min(v, b)),
  fmt = (n, d = 3) => Number(n.toFixed(d)).toString();
const steps = (N, fn) => Array.from({ length: N + 1 }, (_, i) => fn(i / N, i));
let chapter;
let unit,
  idx,
  q,
  washer,
  vert,
  axis,
  sign,
  a,
  b,
  variable,
  lower,
  upper,
  shape,
  mode,
  frac = 0.5,
  amount = 12;
let view,
  spin = false,
  grid = true,
  move = false,
  run = false,
  dir = 1,
  az,
  el,
  zoom = 1;
const at = (t) => a + (b - a) * t,
  val = () => at(frac),
  span = (v) => max(0, upper(v) - lower(v));
const outer = (v) => max(0, sign * ((sign > 0 ? upper : lower)(v) - axis));
const inner = (v) => max(0, sign * ((sign > 0 ? lower : upper)(v) - axis));
const area = (v) =>
  washer ? PI * (outer(v) ** 2 - inner(v) ** 2) : q.coefficient * span(v) ** (q.power ?? 2);
const icon = (e, name) => {
  if (e.dataset.icon === name && e.firstElementChild) return;
  e.dataset.icon = name;
  e.innerHTML = '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';
  e.setAttribute('aria-label', e.title);
};
all('button[data-icon]').forEach((e) => icon(e, e.dataset.icon));
const press = (e, on) => e.setAttribute('aria-pressed', String(on));
const tex = (s, display = false) =>
  katex.renderToString((display ? '\\displaystyle ' : '') + s, {
    throwOnError: true,
    output: 'htmlAndMathml',
  });
const math = (id, ...lines) =>
  ($(id).innerHTML = lines.map((s) => '<div>' + tex(s, true) + '</div>').join(''));
function fitMath() {
  for (const e of all('#derive div>div,#solution>div')) {
    e.style.fontSize = '';
    const w = e.clientWidth;
    if (w && e.scrollWidth > w) e.style.fontSize = (99.5 * w) / e.scrollWidth + '%';
  }
}
function thumbnail(example) {
  const shapes = {
    square: example.vert ? 'M5 3h18v18H5zM27 5v14' : 'M7 3h18v18H7z',
    rect: example.vert ? 'M5 5h22v14H5z' : 'M10 2h12v20H10z',
    eq: 'M4 22 16 1l12 21Z',
    semi: 'M4 18a12 12 0 0 1 24 0z',
    right: 'M6 2v20h20z',
    disc: 'M6 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M16 12h10',
    xAxis: 'M2 19h28M4 19Q5 4 27 4Q26 17 4 19Z',
    yOne: 'M2 3h28M4 20Q5 5 27 5Q26 18 4 20Z',
    yTwo: 'M2 2h28M4 22Q5 10 27 10Q26 20 4 22Z',
    yAxis: 'M6 1v22M6 21Q21 20 23 3Z',
    xMinusOne: 'M2 1v22M9 21Q24 20 26 3Z',
    translated: 'M2 4h28M5 21Q7 6 27 6Q27 19 5 21ZM12 9v9l-3-3m3 3 3-3',
  };
  const d = shapes[example.id] || shapes[example.shape];
  return `<svg viewBox="0 0 32 24" aria-hidden="true"><path fill="currentColor" fill-opacity=".09" d="${d}"/></svg>`;
}
function setNavigation() {
  const edition = chapter.edition;
  $('edition').value = edition;
  const tabs = Object.entries(lessons)
    .filter(([, s]) => s.edition === edition)
    .sort(([a], [b]) => Number(a.split('.')[1]) - Number(b.split('.')[1]));
  if (edition === 'long') tabs.unshift(['11.1', { name: '曲线间面积' }]);
  $('lessons').innerHTML = tabs
    .map(
      ([id, s]) =>
        `<button data-unit="${id}" aria-label="${id} ${s.name}" aria-pressed="${id === unit}">${id}<span>${s.name}</span></button>`
    )
    .join('');
  function switchTab(id) {
    if (id === '11.1') location.href = '../area-lab/#long/11.1/4';
    else openLesson(id);
  }
  all('[data-unit]').forEach((e) => (e.onclick = () => switchTab(e.dataset.unit)));
  const select = $('compactChapter');
  const compactNames = {
    8.7: '方形与矩形',
    8.8: '三角与半圆',
    8.9: '圆盘 · 轴',
    '8.10': '圆盘 · 移轴',
    8.11: '圆环 · 轴',
    8.12: '圆环 · 移轴',
  };
  select.innerHTML = tabs
    .map(([id, s]) => `<option value="${id}">${id} ${compactNames[id] || s.name}</option>`)
    .join('');
  select.value = unit;
  select.onchange = () => switchTab(select.value);
  $('questions').style.gridTemplateColumns = 'repeat(' + chapter.examples.length + ',minmax(0,1fr))';
  $('questions').innerHTML = chapter.examples
    .map(
      (row, i) =>
        `<button title="${row.title}" aria-label="${row.number} ${row.title}" aria-pressed="${idx === i}">${thumbnail(row)}${row.number}</button>`
    )
    .join('');
  [...$('questions').children].forEach(
    (e, i) => (e.onclick = () => openLesson(unit, chapter.examples[i].route))
  );
}
function fillLesson(caption, route) {
  const edition = chapter.edition === 'long' ? '长课版' : '标准版';
  const label = caption || '例 ' + q.number;
  $('num').textContent = unit + '　·　' + label;
  $('num').href =
    '../' +
    (chapter.edition === 'long' ? 'long-' : '') +
    'unit-' +
    unit.split('.')[0] +
    '-notes/' +
    unit +
    '.html#q-' +
    route.split('/')[0];
  $('title').textContent = q.title;
  $('en').textContent = q.en;
  document.title = edition + ' ' + unit + ' · ' + label + ' · ' + q.title + ' | 体积实验室';
  $('caseBtn').title =
    shape === 'disc' ? '用圆盘计算杯中水量' : washer ? '用圆环计算杯壁用料' : '用半圆截面估算开挖量';
  setNavigation();
  $('modes').innerHTML = (
    washer
      ? ['底面', shape === 'disc' ? '圆盘' : '圆环', '旋转体', '剖开']
      : ['单片', '叠片', '实体', '剖开']
  )
    .map((n) => '<button>' + n + '</button>')
    .join('');
  [...$('modes').children].forEach((e, i) => (e.onclick = () => setMode(i)));
  $('amountName').textContent = washer ? '旋转角度' : '切片数量';
  $('amount').min = washer ? 0 : 1;
  $('amount').max = washer ? 360 : 100;
  $('hint').textContent = q.hint;
  const power = q.power === 1 ? '' : '^2';
  let integrand;
  if (shape === 'disc') {
    math('length', 'R(' + variable + ')=' + q.R);
    math('area', 'A(' + variable + ')=\\pi R(' + variable + ')^2');
    integrand = '\\left(' + q.R + '\\right)^2';
  } else if (washer) {
    math('length', 'R=' + q.R + ',\\quad r=' + q.r);
    integrand = '\\left(R^2-r^2\\right)';
    math('area', 'A(' + variable + ')=\\pi ' + integrand);
  } else {
    const extra =
      shape === 'semi' ? ',\\quad r=\\tfrac{s}{2}' : shape === 'rect' ? ',\\quad h=' + q.hTex : '';
    math('length', 's=' + q.length + extra);
    const prefix = shape === 'semi' ? '\\tfrac12\\pi r^2=' : shape === 'rect' ? 'sh=' : '';
    math('area', 'A(' + variable + ')=' + prefix + q.factor + 's' + power);
    integrand = '\\left(' + q.length + '\\right)' + power;
  }
  const result = '=' + q.answer + (Number.isInteger(q.volume) ? '' : '\\approx ' + q.volume.toFixed(5));
  math(
    'solution',
    'V=' +
      (washer ? '\\pi' : q.factor) +
      '\\int_{' +
      a +
      '}^{' +
      b +
      '}' +
      integrand +
      '\\,d' +
      variable,
    ...(q.setupOnly ? [] : [result])
  );
  $('solution').hidden = true;
  $('reveal').setAttribute('aria-expanded', 'false');
  $('graph').style.cursor = vert ? 'ns-resize' : 'ew-resize';
}

function sliders() {
  $('where').value = round(frac * 1000);
  $('amount').value = amount;
  $('where').style.setProperty('--pct', frac * 100 + '%');
  $('amount').style.setProperty(
    '--pct',
    (100 * (amount - (washer ? 0 : 1))) / (washer ? 360 : 99) + '%'
  );
  $('pos').textContent = variable + ' = ' + fmt(val(), 3);
  $('read').textContent = washer ? amount + '°' : 'n = ' + amount;
  $('where').setAttribute('aria-valuetext', $('pos').textContent);
  $('amount').setAttribute('aria-valuetext', $('read').textContent);
}
function updateMath() {
  let v = val();
  math(
    'numbers',
    (washer
      ? 'R=' + outer(v).toFixed(3) + (shape === 'disc' ? '' : ',\\;r=' + inner(v).toFixed(3))
      : 's=' + span(v).toFixed(3) + (shape === 'rect' ? ',\\;h=' + q.height(span(v)).toFixed(2) : '')) +
      '\\quad A=' +
      area(v).toFixed(4)
  );
  let sum = '';
  if (!washer && mode === 1) {
    let approx = 0;
    for (let i = 0; i < amount; i++) approx += (area(at((i + 0.5) / amount)) * (b - a)) / amount;
    sum = tex('V_{' + amount + '}\\approx ' + approx.toFixed(5));
  } else if (washer && mode === 2)
    sum = tex('\\theta=' + (amount === 360 ? '2\\pi' : amount + '^\\circ'));
  else sum = tex(a + '\\le ' + variable + '\\le ' + b);
  if ($('sum').innerHTML !== sum) $('sum').innerHTML = sum;
  fitMath();
}
let gx, gy;
function graph() {
  const [x0, x1, y0, y1] = q.range,
    sx = q.region === 'lens' ? 206 : !vert && axis < 0 ? 224 : 244;
  gx = (x) => 170 - sx / 2 + (sx * (x - x0)) / (x1 - x0);
  gy = (y) => 192 - (181 * (y - y0)) / (y1 - y0);
  const map = (v, w) => (vert ? [gx(w), gy(v)] : [gx(v), gy(w)]),
    set = (f) => steps(160, (t) => map(at(t * t), f(at(t * t))));
  const hi = set(upper),
    lo = set(lower),
    blue = '#116a98',
    green = '#0c795f',
    muted = '#727e83',
    red = '#a13e46';
  const highColor = sign < 0 ? green : blue,
    lowColor = sign < 0 ? blue : green;
  let s =
    '<defs><marker id="arrow" orient="auto" markerWidth="6" markerHeight="6" refX="4" refY="3"><path fill="#727e83" d="M0 0 6 3 0 6Z"/></marker></defs>';
  function path(pts, color, w = 1, fill = 'none', extra = '') {
    s += `<path d="M${pts.join(' L')}" fill="${fill}" stroke="${color}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  }
  function label(x, y, str, color = muted, anchor = 'middle', size = 15) {
    s += `<text x="${x}" y="${y}" fill="${color}" text-anchor="${anchor}" style="font-size:${size}px">${str}</text>`;
  }
  path([...hi, ...lo.slice().reverse(), hi[0]], '#9dc7be', 1, '#d9ede8');
  path(
    [
      [gx(x0), gy(0)],
      [gx(x1), gy(0)],
    ],
    muted,
    1.2,
    'none',
    'marker-end="url(#arrow)"'
  );
  path(
    [
      [gx(0), gy(y0)],
      [gx(0), gy(y1)],
    ],
    muted,
    1.2,
    'none',
    'marker-end="url(#arrow)"'
  );
  label(gx(0) - 12, gy(y1) + 6, q.translated ? 'Y' : 'y');
  label(gx(x1) + 12, gy(0) + 4, 'x');
  label(gx(0) - 9, gy(0) + 15, '0', muted, 'end', 13);
  path(hi, highColor, 2.35);
  if (shape !== 'disc') path(lo, lowColor, 2.35);
  if (washer) {
    path(
      vert
        ? [
            [gx(axis), gy(y0)],
            [gx(axis), gy(y1)],
          ]
        : [
            [gx(x0), gy(axis)],
            [gx(x1), gy(axis)],
          ],
      red,
      1.85,
      'none',
      'stroke-dasharray="6 5"'
    );
    if (axis !== 0) {
      const value = String(axis).replace('-', '−');
      if (vert) label(gx(axis) - 8, gy((y0 + 3 * y1) / 4), 'x = ' + value, red, 'end');
      else label(gx(x0) - 4, gy(axis) + 5, 'y = ' + value, red, 'end');
    }
  }
  if (q.region === 'disc') {
    for (const v of [a, b]) {
      if (outer(v) > 0) path([map(v, axis), map(v, upper(v))], highColor, 1.8);
      if (!v) continue;
      const tick = String(v).replace('-', '−');
      if (vert) label(gx(0) - 9, gy(v) + 4, tick, muted, 'end', 13);
      else label(gx(v), gy(0) + 16, tick, muted, 'middle', 13);
    }
    label(gx(q.label[0]), gy(q.label[1]), q.curve, highColor);
  } else if (q.region === 'side') {
    label(gx(0.22), gy(3.85), 'y = 2x + 1', green);
    label(gx(1.48) + 5, gy(2.6), 'y = x² + 1', blue, 'start');
    label(gx(0) - 8, gy(1) + 3, '1', muted, 'end', 13);
    label(gx(2) + 6, gy(5) - 4, '(2, 5)', muted, 'start', 14);
  } else if (q.region === 'cubic') {
    path(
      [
        [gx(2), gy(0)],
        [gx(2), gy(8)],
      ],
      vert ? blue : green,
      2
    );
    path(
      [
        [gx(0), gy(0)],
        [gx(2), gy(0)],
      ],
      vert ? blue : green,
      2
    );
    label(gx(0.77), gy(3.6), 'y = x³', vert ? green : blue);
    label(gx(2) + 10, gy(5.7), 'x = 2', vert ? blue : green, 'start');
    label(gx(2), gy(0) + 17, '2');
    label(gx(2) + 4, gy(8) - 5, '(2, 8)', muted, 'start', 14);
  } else if (q.region === 'parabolas') {
    label(gx(0.74), gy(1.35), 'y = 2x − x²', blue, 'start');
    label(gx(1.08), gy(-3.93), 'y = x² − 4', green, 'start');
    label(gx(-1) - 5, gy(-3) + 4, '(−1, −3)', muted, 'end', 14);
    label(gx(2) + 5, gy(0) - 6, '(2, 0)', muted, 'start', 14);
  } else {
    const off = q.translated ? -1 : 0;
    // The same lens is described by x(y) on the horizontal slicing exercise.
    label(
      gx(0.21),
      gy((axis === 2 ? 1.02 : 0.83) + off),
      (off ? 'Y = √x' : 'y = √x') + (off ? ' − 1' : ''),
      vert ? lowColor : highColor
    );
    if (shape !== 'disc')
      label(
        gx(1.01),
        gy(0.33 + off),
        (off ? 'Y = x²' : 'y = x²') + (off ? ' − 1' : ''),
        vert ? highColor : lowColor,
        'start'
      );
    else
      path(
        [
          [gx(1), gy(0)],
          [gx(1), gy(1)],
        ],
        blue,
        2
      );
    label(gx(1), gy(0) + 16, '1', muted, 'middle', 13);
    if (axis !== 1) label(gx(0) - 10, gy(1 + 2 * off) + 4, off ? '−1' : '1', muted, 'end', 13);
  }

  s += '<g id="probe"></g>';
  $('graph').innerHTML = s;
  graphProbe();
}
function graphProbe() {
  const v = val(),
    map = (w) => (vert ? [gx(w), gy(v)] : [gx(v), gy(w)]),
    p = map(lower(v)),
    r = map(upper(v)),
    c = map(washer ? axis : 0);
  $('probe').innerHTML =
    `<path d="M${c}L${p}" stroke="#d67a3c" stroke-dasharray="4 3" stroke-width="1.5"/><path d="M${p}L${r}" stroke="#fffefa" stroke-width="6"/><path d="M${p}L${r}" stroke="#ce5614" stroke-width="3.5"/>` +
    [p, r]
      .map(
        ([x, y]) =>
          `<circle cx="${x}" cy="${y}" r="4.4" fill="#ce5614" stroke="white" stroke-width="1.5"/>`
      )
      .join('');
}

// Geometry in mathematical coordinates, with z up.
const V = (x, y, z = 0) => new T.Vector3(x, y, z),
  pt = (v, w, z = 0) => (vert ? V(w, v, z) : V(v, w, z));
const axisPt = (v) => pt(v, axis),
  circ = (v, r, t) => pt(v, axis + sign * r * cos(t), -r * sin(t));
function section(v, smooth = 48) {
  const l = lower(v),
    h = upper(v),
    s = span(v),
    u = (l + h) / 2;
  if (shape === 'semi')
    return steps(smooth, (t) => pt(v, u + (s / 2) * cos(PI * t), (s / 2) * sin(PI * t)));
  const base = [pt(v, l), pt(v, h)];
  if (shape === 'eq') base.push(pt(v, u, (s * sqrt(3)) / 2));
  else if (shape === 'right') base.push(pt(v, l, s));
  else {
    const height = q.height ? q.height(s) : s;
    base.push(pt(v, h, height), pt(v, l, height));
  }
  return base;
}
const pane = $('viewpane'),
  overlay = $('overlay'),
  ground = document.createElement('canvas');
pane.prepend(ground);
const ctx = overlay.getContext('2d'),
  floor = ground.getContext('2d');
let gl, renderer;
try {
  gl = $('model').getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (gl)
    renderer = new T.WebGLRenderer({ canvas: $('model'), context: gl, alpha: true, antialias: true });
} catch (err) {
  console.warn('Canvas 3D', err);
}
const world = new T.Scene(),
  cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 500);
cam.up.set(0, 0, 1);
const body = new T.Group(),
  hemi = new T.HemisphereLight(0xfffdfb, 0xe4e9ff, 1.26),
  sun = new T.DirectionalLight(0xfff7ed, 2.15),
  rim = new T.DirectionalLight(0xe1f8ff, 0.72);
world.add(hemi, sun, rim, body);
sun.position.set(-3, -2, 5);
rim.position.set(3, 4, 1);
let width,
  height,
  dpr,
  scale,
  look,
  screenU,
  screenV,
  midx,
  midy,
  points = [],
  guide,
  faces = [],
  modelSig = '';
const project = (p) => [
  width / 2 + (p.dot(screenU) - midx) * scale,
  height / 2 - (p.dot(screenV) - midy) * scale,
];
function resize() {
  let w = pane.clientWidth,
    h = pane.clientHeight;
  if (w < 1 || h < 1) return;
  width = w;
  height = h;
  dpr = min(2.25, Math.max(window.devicePixelRatio, 1.45));
  for (const [canvas, c] of [
    [overlay, ctx],
    [ground, floor],
  ]) {
    canvas.width = round(w * dpr);
    canvas.height = round(h * dpr);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.lineCap = c.lineJoin = 'round';
  }
  if (renderer) {
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
  }
  fitMath();
  dirty = true;
}
function bounds() {
  points = [];
  for (let v of steps(48, (t) => at(t * t))) {
    if (washer) {
      points.push(axisPt(v), ...steps(32, (t) => circ(v, outer(v), tau * t)));
    } else points.push(...section(v, 12));
  }
  guide = [
    ...steps(160, (t) => pt(at(t * t), lower(at(t * t)))),
    ...steps(160, (t) => pt(at(1 - t), upper(at(1 - t)))),
  ];
}
function camera() {
  look = V(sin(az) * cos(el), -cos(az) * cos(el), sin(el));
  screenU = V(cos(az), sin(az), 0);
  screenV = V(-sin(az) * sin(el), cos(az) * sin(el), cos(el));
  let l = 1e3,
    r = -1e3,
    d = 1e3,
    u = -1e3;
  // Zoom to the drawing in base mode. Keep a fixed scale for the sweep and moving disc.
  const framing = shape === 'disc' && mode === 0 ? guide : points;
  for (const p of framing) {
    const x = p.dot(screenU),
      y = p.dot(screenV);
    l = min(l, x);
    r = max(r, x);
    d = min(d, y);
    u = max(u, y);
  }
  const top = min(height * 0.27, width < 670 ? 94 : 90),
    bt = min(height * 0.17, 52);
  scale =
    zoom * min((width * 0.82) / max(r - l, 0.05), ((height - top - bt) * 0.966) / max(u - d, 0.05));
  midx = (l + r) / 2;
  midy = (u + d) / 2 + (top - bt) / 2 / scale;
  const target = screenU.clone().multiplyScalar(midx).addScaledVector(screenV, midy);
  cam.position.copy(target).addScaledVector(look, 80);
  cam.lookAt(target);
  cam.left = -width / (2 * scale);
  cam.right = -cam.left;
  cam.top = height / (2 * scale);
  cam.bottom = -cam.top;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
}
function line(c, pts, color, w = 1, fill = null, dash = [], closed = false) {
  c.beginPath();
  for (let i = 0; i < pts.length; i++) {
    let p = project(pts[i]);
    if (i === 0) c.moveTo(...p);
    else c.lineTo(...p);
  }
  if (closed) c.closePath();
  if (fill) {
    c.fillStyle = fill;
    c.fill('evenodd');
  }
  if (w && color) {
    c.setLineDash(dash);
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke();
    c.setLineDash([]);
  }
}
function dot(c, p, color, r = 4) {
  c.beginPath();
  c.arc(...project(p), r, 0, tau);
  c.fillStyle = color;
  c.fill();
  c.lineWidth = 1.5;
  c.strokeStyle = '#fffdf8';
  c.stroke();
}
function label(c, p, s, color = '#465666', dx = 0, dy = 0) {
  let [x, y] = project(p);
  c.font = 'italic ' + between(width * 0.023, 16, 26) + 'px KaTeX_Math,Georgia,serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineWidth = 4;
  c.strokeStyle = '#fbfaf6';
  c.strokeText(s, x + dx, y + dy);
  c.fillStyle = color;
  c.fillText(s, x + dx, y + dy);
}
const warm = '#c55013',
  teal = '#157966',
  blue = '#236e9f';
function drawFloor() {
  const c = floor;
  c.clearRect(0, 0, width, height);
  let [x0, x1, y0, y1] = q.range;
  if (grid && view !== 'end') {
    const step = q.step;
    for (let i = Math.ceil(x0 / step); i <= x1 / step; i++)
      if (i) line(c, [V(i * step, y0), V(i * step, y1)], '#cbd6d394', 0.93);
    for (let i = Math.ceil(y0 / step); i <= y1 / step; i++)
      if (i) line(c, [V(x0, i * step), V(x1, i * step)], '#cbd6d394', 0.93);
    let xa = x1;
    while (project(V(xa, 0))[1] > height - 58 && xa > 0.4) xa -= 0.03;
    if (y0 <= 0) {
      line(c, [V(x0, 0), V(xa, 0)], '#869d9f', 1.4);
      label(c, V(xa, 0), 'x', '#496673', 10, -13);
    }
    line(c, [V(0, y0), V(0, y1)], '#869d9f', 1.4);
    label(c, V(0, y1), q.translated ? 'Y' : 'y', '#496673', -4, -12);
    if (q.region === 'disc') {
      // Offset axes can put the grid beneath the heading and view controls.
      const limit = min(height * 0.4, width < 670 ? 112 : max(145, height * 0.22));
      const fade = c.createLinearGradient(0, 0, 0, limit);
      fade.addColorStop(0.78, 'transparent');
      fade.addColorStop(1, '#000');
      c.save();
      c.globalCompositeOperation = 'destination-in';
      c.fillStyle = fade;
      c.fillRect(0, 0, width, height);
      c.restore();
    }
  }
  if (view !== 'end' && (!washer || mode !== 2 || amount < 360)) {
    line(c, guide, '#348475a3', 1, '#90cbb65c', [], true);
    if (shape === 'disc') {
      for (const v of [a, b]) {
        if (outer(v) > 0) line(c, [axisPt(v), pt(v, upper(v))], blue, 1.8);
      }
    } else line(c, guide.slice(0, 161), sign < 0 ? blue : teal, 2.3);
    line(c, guide.slice(161), sign < 0 ? teal : blue, 2.3);
  }
  if (washer && view !== 'end') {
    line(c, [axisPt(a - (b - a) * 0.17), axisPt(b + (b - a) * 0.17)], '#b04349', 2, null, [7, 5]);
  }
}
function clearMesh() {
  for (let obj of [...body.children]) {
    obj.geometry.dispose();
    obj.material.dispose();
    body.remove(obj);
  }
  faces = [];
}
// A strip mesh between successive slices, for both the inner and outer walls.
function strip(rows, color, smooth = true, loop = false) {
  const positions = [],
    ids = [],
    n = rows[0].length;
  for (const row of rows) for (const p of row) positions.push(p.x, p.y, p.z);
  for (let i = 1; i < rows.length; i++)
    for (let j = 0; j < (loop ? n : n - 1); j++) {
      let k = (i - 1) * n + j,
        l = (i - 1) * n + ((j + 1) % n);
      ids.push(k, k + n, l, l, k + n, l + n);
      if (!renderer) {
        let vs = [rows[i - 1][j], rows[i][j], rows[i][(j + 1) % n], rows[i - 1][(j + 1) % n]];
        let normal = vs[1].clone().sub(vs[0]).cross(vs[3].clone().sub(vs[0])).normalize();
        const c = new T.Color(color).multiplyScalar(0.52 + 0.6 * abs(normal.dot(V(-0.4, -0.35, 0.84))));
        faces.push({
          vs,
          color: '#' + c.getHexString(),
          center: vs.reduce((acc, v) => acc.add(v), V(0, 0)).multiplyScalar(0.25),
        });
      }
    }
  if (renderer) {
    let geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    geometry.setIndex(ids);
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    const material = new T.MeshPhongMaterial({
      color,
      side: T.DoubleSide,
      flatShading: !smooth,
      shininess: 25,
      specular: 0x282438,
    });
    body.add(new T.Mesh(geometry, material));
  }
}
function solidMesh() {
  const cut = mode === 3;
  let p0 = 0,
    p1 = 1;
  if (cut) {
    if ((vert ? look.y : look.x) >= 0) p1 = frac;
    else p0 = frac;
  }
  let angle = mode === 2 && washer ? amount : 360;
  const needed = mode >= 2 && angle > 0;
  const key = [unit, idx, needed, needed ? p0 : 0, needed ? p1 : 0, needed ? angle : 0].join(':');
  if (key !== modelSig) {
    clearMesh();
    modelSig = key;
    if (needed && p1 > p0) {
      const vals = steps(renderer ? 92 : 42, (t) => at(p0 + (p1 - p0) * t * t));
      if (washer) {
        let theta = (angle * PI) / 180,
          N = max(2, Math.ceil((angle / 360) * (renderer ? 112 : 42)));
        const swept = (func) => vals.map((v) => steps(N, (j) => circ(v, func(v), theta * j)));
        strip(swept(outer), '#4e98d1');
        if (shape === 'disc') {
          // Cap each original nonzero endpoint. The moving cut has a distinct orange face.
          for (const t of [p0, p1]) {
            const v = at(t);
            if ((t === 0 || t === 1) && outer(v) > 0)
              strip(
                steps(N, (j) => [axisPt(v), circ(v, outer(v), theta * j)]),
                '#6cadd6'
              );
          }
        } else strip(swept(inner), '#4dab97');
        if (angle < 360)
          for (let t of [0, theta])
            strip(
              vals.map((v) => [circ(v, inner(v), t), circ(v, outer(v), t)]),
              '#f4be75'
            );
      } else {
        const rows = vals.map((v) => section(v, renderer ? 52 : 23));
        if (shape === 'semi') {
          strip(rows, '#9680d8');
          strip(
            rows.map((row) => [row[0], row.at(-1)]),
            '#7560b6'
          );
        } else {
          const cs = ['#6a5aa9', '#aa98e4', '#9482cc', '#9080cf'];
          for (let j = 0; j < rows[0].length; j++)
            strip(
              rows.map((row) => [row[j], row[(j + 1) % row.length]]),
              cs[j]
            );
        }
        if (shape === 'square' || shape === 'rect') {
          // The cubic-base examples have a nonzero area at one endpoint.
          for (const [t, f] of [
            [p0, rows[0]],
            [p1, rows.at(-1)],
          ]) {
            if ((t === 0 || t === 1) && span(at(t)) > 0)
              strip(
                [
                  [f[0], f[1]],
                  [f[3], f[2]],
                ],
                '#8b77cb'
              );
          }
        }
      }
    }
  }
  if (renderer) {
    $('model').style.visibility = needed ? 'visible' : 'hidden';
    if (needed) renderer.render(world, cam);
  } else {
    for (let f of faces) f.depth = f.center.dot(look);
    faces.sort((a, b) => a.depth - b.depth);
    for (let f of faces) line(ctx, f.vs, f.color, 1.05, f.color, [], true);
  }
}
function showSection(v, selected, alpha = 0.34) {
  const c = ctx,
    coords = section(v);
  if (selected) {
    line(c, coords, '#fff9ef', 5.1, 'rgba(252,165,72,.83)', [], true);
    line(c, coords, warm, 2.75, null, [], true);
    if (shape === 'semi') {
      let middle = pt(v, (lower(v) + upper(v)) / 2),
        peak = pt(v, (lower(v) + upper(v)) / 2, span(v) / 2);
      line(c, [middle, peak], '#b94a12', 1.8, null, [4, 4]);
      dot(c, middle, warm, 3);
      if (view === 'end' && span(v) * scale > 68)
        label(c, pt(v, (lower(v) + upper(v)) / 2, span(v) / 4), 'r', warm, 13, 0);
    }
    if (shape === 'rect' && view === 'end' && q.height(span(v)) * scale > 50) {
      label(c, pt(v, upper(v), q.height(span(v)) / 2), 'h', warm, vert ? -15 : 15, 0);
    }
    let l = pt(v, lower(v)),
      h = pt(v, upper(v));
    line(c, [l, h], warm, 3);
    dot(c, l, warm);
    dot(c, h, warm);
    if (view === 'end' && span(v) * scale > 68)
      label(c, pt(v, (lower(v) + upper(v)) / 2), 's', warm, 0, 16);
  } else
    line(
      c,
      coords,
      'rgba(84,56,154,' + min(0.92, alpha * 2.65) + ')',
      amount > 45 ? 1 : 1.75,
      'rgba(144,108,224,' + alpha + ')',
      [],
      true
    );
}
function washerOverlay(v) {
  const c = ctx,
    center = axisPt(v),
    r = inner(v),
    R = outer(v),
    low = pt(v, lower(v)),
    high = pt(v, upper(v));
  if (mode === 0 || (mode === 2 && amount === 0)) {
    line(c, [center, circ(v, r, 0)], warm, 1.7, null, [5, 3]);
    line(c, [low, high], warm, 4);
    dot(c, low, warm);
    dot(c, high, warm);
    dot(c, center, '#a43c3e', 3);
    return;
  }
  if (mode === 2) {
    const theta = (amount * PI) / 180;
    if (amount < 360) {
      if (look.dot(pt(0, -sign * sin(theta), -cos(theta))) < 0) return;
      line(
        c,
        steps(100, (t) => circ(at(t * t), outer(at(t * t)), theta)),
        blue,
        1.8
      );
      if (shape !== 'disc')
        line(
          c,
          steps(100, (t) => circ(at(t * t), inner(at(t * t)), theta)),
          teal,
          1.8
        );
      line(c, [circ(v, r, theta), circ(v, R, theta)], warm, 3.3);
    }
    return;
  }
  const out = steps(120, (t) => circ(v, R, t * tau)),
    inside = r ? steps(120, (t) => circ(v, r, t * tau)) : [];
  line(c, [...out, ...inside.slice().reverse()], null, 0, 'rgba(255,182,101,.92)', [], true);
  line(c, out, blue, 2.8);
  if (r) line(c, inside, teal, 2.8);
  const outerAngle = -PI * 0.24,
    innerAngle = -PI * 0.78;
  const e1 = circ(v, R, outerAngle),
    e2 = circ(v, r, innerAngle);
  line(c, [center, e1], blue, 2.5);
  if (r) line(c, [center, e2], teal, 2.5);
  dot(c, center, '#994242', 3.7);
  dot(c, e1, blue, 3.5);
  if (r) dot(c, e2, teal, 3.5);
  if (R * scale > 50) label(c, e1, 'R', blue, 0, -15);
  if (r * scale > 26) label(c, e2, 'r', teal, 0, -14);
}
function render() {
  if (!width || !q) return;
  camera();
  drawFloor();
  ctx.clearRect(0, 0, width, height);
  solidMesh();
  const v = val();
  if (washer) washerOverlay(v);
  else {
    if (mode === 1) {
      const opacity = max(0.07, min(0.39, 1.64 / sqrt(amount)));
      const forward = (vert ? look.y : look.x) >= 0;
      for (let i = 0; i < amount; i++) {
        const t = (forward ? i + 0.5 : amount - i - 0.5) / amount;
        if (abs(frac - t) > 0.0001) showSection(at(t), false, opacity);
      }
    }
    if (mode !== 2) showSection(v, true);
  }
}

let dirty = true,
  last = 0,
  lastText = 0,
  startRun = 0,
  initAmount = 0,
  paused = false;
function sync() {
  [...$('modes').children].forEach((e, i) => press(e, i === mode));
  all('[data-view]').forEach((e) => press(e, e.dataset.view === view));
  press($('orbitBtn'), spin);
  press($('gridBtn'), grid);
  icon($('moveBtn'), move ? 'pause' : 'play');
  icon($('runBtn'), run ? 'pause' : 'play');
  sliders();
  updateMath();
  graphProbe();
  dirty = true;
}
function cameraPreset(which = 'home') {
  spin = false;
  view = which;
  zoom = 1;
  if (view === 'top') {
    az = 0;
    el = PI / 2 - 0.00001;
  } else if (view === 'end') {
    az = vert ? 0 : PI / 2;
    el = 0;
  } else if (q.id === 'squareY') {
    az = 0.69;
    el = 0.58;
  } else if (q.id === 'parabolas') {
    az = 0.45;
    el = 0.47;
  } else if (q.id === 'rectX') {
    az = 2.27;
    el = 0.49;
  } else if (q.id === 'rectY') {
    az = -0.56;
    el = 0.43;
  } else if (q.id === 'discCone') {
    az = 2.08;
    el = 0.7;
  } else if (q.id === 'discHalfArch') {
    az = 2.55;
    el = 0.73;
  } else if (q.id === 'discExp') {
    az = 4.48;
    el = 1.18;
  } else if (q.id === 'discParabola' || q.id === 'discShiftExp' || q.id === 'discFrustum') {
    az = 4.32;
    el = 1.05;
  } else {
    az = washer ? (vert ? 1.13 : sign < 0 ? 0.48 : 3.74) : vert ? -0.89 : 0.89;
    el = washer ? (vert ? 0.64 : sign < 0 ? 0.68 : 0.79) : 0.55;
  }
}
function applyView(which) {
  if (which === 'end') {
    paused = run = false;
    mode = washer ? 1 : 0;
    if (washer) amount = 360;
  }
  cameraPreset(which);
  sync();
}
function openLesson(topic, route) {
  const entry = lessons[topic];
  const url = '#' + entry.edition + '/' + topic + '/' + (route || entry.start);
  history.replaceState(null, '', url);
  fromHash();
}
function fromHash() {
  const { topic, index, route, caption, preset } = resolveLesson(location.hash);
  unit = topic;
  chapter = lessons[unit];
  idx = index;
  q = chapter.examples[idx];
  shape = q.shape;
  washer = shape === 'washer' || shape === 'disc';
  vert = !!q.vert;
  axis = q.axis ?? 0;
  sign = q.sign ?? 1;
  variable = vert ? 'y' : 'x';
  ({ a, b, lower, upper } = q);
  paused = move = run = false;
  dir = 1;
  mode = washer ? 2 : 1;
  amount = washer ? 250 : 12;
  frac = q.start ?? 0.5;
  if (preset === 'end') {
    mode = washer ? 1 : 0;
    if (washer) amount = 360;
  }
  if (preset === 'cut') {
    mode = 3;
    if (washer) amount = 360;
  }
  if (preset === 'top') mode = 0;
  cameraPreset(preset === 'end' || preset === 'top' ? preset : 'home');
  fillLesson(caption, route);
  bounds();
  graph();
  sync();
}
function stepExample(step) {
  const list = chapter.examples;
  openLesson(unit, list[(idx + step + list.length) % list.length].route);
}
$('edition').onchange = () => {
  const next = Object.entries(lessons).filter(([, lesson]) => lesson.edition === $('edition').value);
  for (const [topic, lesson] of next) {
    const match = lesson.examples.find((e) => e.id === q.id);
    if (match) {
      openLesson(topic, match.route);
      return;
    }
  }
  const long = $('edition').value === 'long';
  if (shape === 'disc') openLesson(long ? '11.2' : axis === 0 ? '8.9' : '8.10');
  else openLesson(long ? (washer ? '11.3' : '11.4') : washer ? '8.12' : '8.7');
};

function setMode(i) {
  mode = i;
  paused = run = false;
  if ((view === 'end' && i !== (washer ? 1 : 0)) || (view === 'top' && i > 0)) cameraPreset();
  if (washer) {
    amount = i === 0 ? 0 : 360;
  }
  if (i === 2) move = false;
  sync();
}
function setMove(f) {
  frac = between(f);
  if (mode === 2) {
    mode = 3;
    amount = washer ? 360 : amount;
    paused = run = false;
  }
  if (washer && mode === 0) amount = 0;
}
function buildStart() {
  if (run) {
    run = false;
    paused = true;
    sync();
    return;
  }
  if (view === 'end' || view === 'top') cameraPreset();
  if (!paused || mode !== (washer ? 2 : 1) || amount === (washer ? 360 : 100)) amount = washer ? 0 : 1;
  mode = washer ? 2 : 1;
  paused = false;
  run = true;
  startRun = performance.now();
  initAmount = amount;
  sync();
}
function toggleMove() {
  if (move) move = false;
  else {
    move = true;
    setMove(frac);
    dir = frac > 0.98 ? -1 : 1;
  }
  sync();
}
function toggleSpin() {
  spin = !spin;
  if (spin) {
    view = '';
    el = between(el, -1.28, 1.28);
  }
  sync();
}
function tick(now) {
  const dt = last ? min(0.065, (now - last) / 1000) : 0;
  last = now;
  if (!document.querySelector('dialog[open]')) {
    if (spin) {
      az += 0.32 * dt;
      dirty = true;
    }
    if (move) {
      frac += dir * dt * 0.19;
      if (frac <= 0 || frac >= 1) {
        dir *= -1;
        frac = between(frac);
      }
      graphProbe();
      sliders();
      dirty = true;
    }
    if (run) {
      let prev = amount;
      amount = min(
        washer ? 360 : 100,
        initAmount + Math.floor((now - startRun) * (washer ? 0.05 : 0.011))
      );
      if (amount !== prev) {
        sliders();
        dirty = true;
      }
      if (amount === (washer ? 360 : 100)) {
        run = false;
        sync();
      }
    }
    if (move || run) {
      if (now - lastText > 85) {
        lastText = now;
        updateMath();
      }
    }
    if (dirty) {
      render();
      dirty = false;
    }
  } else if (run) startRun += dt * 1000;
  requestAnimationFrame(tick);
}
$('amount').oninput = () => {
  paused = run = false;
  amount = +$('amount').value;
  mode = washer ? (amount === 0 ? 0 : 2) : 1;
  if (washer) move = false;
  if (view === 'end' || view === 'top') cameraPreset();
  sync();
};
$('where').oninput = () => {
  move = false;
  setMove(+$('where').value / 1000);
  sync();
};
$('moveBtn').onclick = toggleMove;
$('runBtn').onclick = buildStart;
$('orbitBtn').onclick = toggleSpin;
$('gridBtn').onclick = () => {
  grid = !grid;
  sync();
};
all('[data-view]').forEach((e) => (e.onclick = () => applyView(e.dataset.view)));

$('reset').onclick = () => applyView('home');
function magnify(factor) {
  zoom = between(zoom * factor, 0.45, 4);
  dirty = true;
}
$('out').onclick = () => magnify(1 / 1.18);
$('in').onclick = () => magnify(1.18);
$('reveal').onclick = () => {
  const showing = $('solution').hidden;
  $('solution').hidden = !showing;
  $('reveal').setAttribute('aria-expanded', String(showing));
  fitMath();
  if (showing)
    requestAnimationFrame(() => {
      $('solution').scrollIntoView({ block: 'nearest' });
    });
};
$('helpBtn').onclick = () => $('helpBox').showModal();
$('close').onclick = () => $('helpBox').close();
$('focusBtn').onclick = () => {
  const small = document.body.classList.toggle('focus');
  press($('focusBtn'), small);
  if (small) scrollTo(0, 0);
  requestAnimationFrame(resize);
};
function fullChange() {
  icon(
    $('fullBtn'),
    document.fullscreenElement || document.webkitFullscreenElement ? 'shrink' : 'expand'
  );
  requestAnimationFrame(resize);
}
$('fullBtn').onclick = async () => {
  try {
    const root = document.documentElement;
    if (document.fullscreenElement || document.webkitFullscreenElement)
      await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else if (root.requestFullscreen || root.webkitRequestFullscreen)
      await (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
    else $('focusBtn').click();
  } catch {
    $('focusBtn').click();
  }
};
document.addEventListener('fullscreenchange', fullChange);
document.addEventListener('webkitfullscreenchange', fullChange);
const pointers = new Map();
function dist() {
  const [p, r] = [...pointers.values()];
  return hypot(p[0] - r[0], p[1] - r[1]);
}
pane.onpointerdown = (e) => {
  pane.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, [e.clientX, e.clientY]);
  spin = false;
  press($('orbitBtn'), false);
};
pane.onpointermove = (e) => {
  if (!pointers.has(e.pointerId)) return;
  const [x, y] = pointers.get(e.pointerId),
    old = pointers.size === 2 ? dist() : 0;
  pointers.set(e.pointerId, [e.clientX, e.clientY]);
  if (old > 0) magnify(dist() / old);
  else if (pointers.size === 1) {
    az -= (e.clientX - x) * 0.009;
    el = between(el + (e.clientY - y) * 0.009, -PI / 2 + 0.0001, PI / 2 - 0.0001);
    if (view) {
      view = '';
      all('[data-view]').forEach((b) => press(b, false));
    }
    dirty = true;
  }
};
pane.onlostpointercapture =
  pane.onpointerup =
  pane.onpointercancel =
    (e) => pointers.delete(e.pointerId);
pane.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    magnify(Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.045 : 0.0017)));
  },
  { passive: false }
);
function dragGraph(e) {
  const svg = $('graph'),
    p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  move = false;
  setMove(vert ? (p.y - gy(a)) / (gy(b) - gy(a)) : (p.x - gx(a)) / (gx(b) - gx(a)));
  sync();
}
$('graph').onpointerdown = (e) => {
  $('graph').setPointerCapture(e.pointerId);
  dragGraph(e);
};
$('graph').onpointermove = (e) => {
  if ($('graph').hasPointerCapture(e.pointerId)) dragGraph(e);
};
window.addEventListener('keydown', (e) => {
  if (
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    e.target.tagName === 'SELECT' ||
    document.querySelector('dialog[open]')
  )
    return;
  const k = e.key.toLowerCase();
  if (k.startsWith('arrow') && e.target.tagName === 'INPUT') return;
  const fn = {
    ' ': buildStart,
    m: toggleMove,
    r: toggleSpin,
    0: () => applyView('home'),
    g: () => $('gridBtn').click(),
    h: () => $('focusBtn').click(),
    f: () => $('fullBtn').click(),
    arrowleft: () => stepExample(-1),
    arrowright: () => stepExample(1),
    '?': () => $('helpBtn').click(),
  }[k];
  if (fn) {
    e.preventDefault();
    if (!e.repeat) fn();
  }
});
window.addEventListener('hashchange', fromHash);
window.addEventListener('resize', resize);
new ResizeObserver(resize).observe(pane);
fromHash();
resize();
document.fonts.ready.then(() => {
  fitMath();
  dirty = true;
});
requestAnimationFrame(tick);

let ceramic = false,
  water = false;
const slider = $('parameter');
function contextExample(cup, liquid = false) {
  ceramic = cup;
  water = liquid;
  press($('water'), water);
  press($('cup'), cup);
  press($('tunnel'), !cup && !water);
  if (water) {
    $('caseTitle').textContent = '这个杯子能装多少水？';
    $('caseText').innerHTML =
      '杯高 10 cm，实心杯底厚 1 cm。从杯子外底向上量，在高度 ' +
      tex('y') +
      ' 处，内半径为 ' +
      tex('r(y)=2.6+0.1y') +
      ' cm。拖动水面，观察水量变化。';
    $('example').setAttribute('aria-label', '杯内水面高度及对应的圆盘截面');
    $('pName').textContent = '水面高度';
    slider.min = 1;
    slider.max = 10;
    slider.step = 0.1;
    slider.value = 7;
    $('think').innerHTML =
      '水从 ' + tex('y=1') + ' 开始累积。把水面拖到杯口，再切换到「杯壁」，看同一高度的截面有什么区别。';
    caseDraw();
    return;
  }
  $('caseTitle').textContent = cup ? '做一个杯子要用多少陶瓷？' : '一条隧道要挖走多少土石？';
  $('caseText').innerHTML = cup
    ? '单层杯高 10 cm，距底部 ' +
      tex('y') +
      ' cm 处，外半径 ' +
      tex('R=3+0.1y') +
      '。杯底厚 1 cm，往上每个圆环的内半径 ' +
      tex('r=R-0.4') +
      '。'
    : '设一条长 100 m 的直隧道，截面都是半圆。路面从 6 m 均匀加宽到 10 m。距入口 ' +
      tex('x') +
      ' 米处，直径 ' +
      tex('s=6+0.04x') +
      '。';
  $('example').setAttribute(
    'aria-label',
    cup ? '陶瓷杯纵剖面和对应的横截面' : '在不同位置观察半圆隧道的截面'
  );
  $('pName').textContent = cup ? '切片高度' : '距入口';
  slider.min = 0;
  slider.max = cup ? 10 : 100;
  slider.step = cup ? 0.1 : 1;
  slider.value = cup ? 5 : 50;
  $('think').innerHTML = cup
    ? '把切片拖到杯底，内半径会变为 0。想算杯子能盛多少水，只要沿内腔高度累加 ' + tex('\\pi r^2') + '。'
    : '想一想，直接用平均宽度 8 m 会怎样？它给出 ' +
      tex('800\\pi\\approx2513\\,\\mathrm{m^3}') +
      '，少算了约 52 立方米。面积随宽度的平方变化。';
  caseDraw();
}
function caseDraw() {
  const v = +slider.value;
  slider.style.setProperty('--pct', (100 * v) / +slider.max + '%');
  $('pOut').textContent = v + (ceramic || water ? ' cm' : ' m');
  let svg = '',
    info = '',
    equation = '';
  if (water) {
    const r = 2.6 + 0.1 * v,
      y = 143 - 12.5 * v,
      half = 12.5 * r;
    const volume = (PI * (v - 1) * (r * r + 2.7 * r + 2.7 * 2.7)) / 3;
    svg = `<path d="M46 18h5l11.25 112.5h67.5L141 18h5l-12.5 125h-75Z" fill="#86c6b9" stroke="#106f64" stroke-width="1.8"/>
     <path d="M${96 - half} ${y}H${96 + half}L129.75 130.5H62.25Z" fill="#a8d7ed"/>
     <path d="M96 12V150" stroke="#6d8d8f" stroke-dasharray="4 5"/>
     <path d="M${96 - half} ${y}H${96 + half}" stroke="#cd5716" stroke-width="4"/>
     <path d="M${96 + half + 5} ${y}H189L228 81h25" fill="none" stroke="#c35618" stroke-width="1.6" stroke-dasharray="4 4"/>
     <circle cx="335" cy="81" r="${r * 17}" fill="#a8d7ed" stroke="#196f94" stroke-width="2"/>
     <path d="M335 81h${r * 17}" stroke="#cd5716" stroke-width="2"/>
     <text x="361" y="71">r</text><circle cx="335" cy="81" r="2.8" fill="#172a36"/>`;
    info = `r=${fmt(r, 2)},\\quad A=\\pi r^2\\approx ${(PI * r * r).toFixed(2)}\\,\\mathrm{cm}^2`;
    equation = `V=\\pi\\int_{1}^{${v}}r(y)^2\\,dy\\approx ${volume.toFixed(1)}\\,\\mathrm{mL}`;
  } else if (ceramic) {
    let R = 3 + 0.1 * v,
      r = v < 1 ? 0 : R - 0.4,
      y = 143 - 12.5 * v;
    svg = `<path d="M46 18h5l11.25 112.5h67.5L141 18h5l-12.5 125h-75Z" fill="#86c6b9" stroke="#106f64" stroke-width="1.8"/>
   <path d="M96 12V150" stroke="#6d8d8f" stroke-dasharray="4 5"/>
   <path d="M${96 - R * 12.5} ${y}h${(R - r) * 12.5} M${96 + r * 12.5} ${y}h${(R - r) * 12.5}" stroke="#cd5716" stroke-width="5"/>
   <path d="M${96 + R * 12.5 + 7} ${y}H189L228 81h16" fill="none" stroke="#c35618" stroke-width="1.6" stroke-dasharray="4 4"/>
   <text x="96" y="70">内腔</text>
   <circle cx="335" cy="81" r="${R * 17}" fill="#f8be7a" stroke="#196f94" stroke-width="2"/>
   <circle cx="335" cy="81" r="${r * 17}" fill="#f1f5f1" stroke="#167558" stroke-width="2"/>
   <path d="M335 81h${R * 17}" stroke="#196f94" stroke-width="2"/><text x="364" y="99">R</text>
   ${r > 0 ? '<path d="M335 81v-' + r * 17 + '" stroke="#167558" stroke-width="2"/><text x="323" y="57">r</text>' : '<text x="335" y="69">实心杯底</text>'}
   <circle cx="335" cy="81" r="2.8" fill="#172a36"/>`;
    info = `R=${fmt(R, 2)},\\;r=${fmt(r, 2)},\\quad A\\approx ${(PI * (R ** 2 - r ** 2)).toFixed(2)}\\,\\mathrm{cm}^2`;
    const volume = PI * ((10 * (9 + 12 + 16)) / 3 - 3 * (2.7 ** 2 + 2.7 * 3.6 + 3.6 ** 2));
    equation = `V=\\pi\\int_0^{10}\\!\\!\\left(R^2-r^2\\right)dy\\approx ${volume.toFixed(1)}\\,\\mathrm{cm}^3`;
  } else {
    const s = 6 + 0.04 * v;
    for (let i = 0; i <= 100; i += 25) {
      const r = 5.25 * (6 + 0.04 * i),
        x = 51 + i * 2.24;
      svg += `<path d="M${x - r} 114a${r} ${r} 0 0 1 ${2 * r} 0Z" stroke="#614aa3" fill="#967de7" opacity=".38" stroke-width="1.6"/>`;
    }
    const r = s * 5.25,
      x = 51 + v * 2.24;
    svg += `<path d="M${x - r} 114a${r} ${r} 0 0 1 ${2 * r} 0Z" stroke="#c45215" stroke-width="2" fill="#ffc079" fill-opacity=".9"/>
  <path d="M${x} 114v-${r}" stroke="#c45215" stroke-dasharray="4 3"/>
  <text class="hot" x="${x}" y="${101 - r}">${fmt(s, 2)} m</text>
  <text x="51" y="139">入口</text><text x="275" y="139">出口</text>
  <path d="M${391 - 5.8 * s} 114a${5.8 * s} ${5.8 * s} 0 0 1 ${11.6 * s} 0Z" stroke="#c45215" fill="#ffc079" stroke-width="2"/>
  <path d="M391 114v-${5.8 * s}" stroke="#c45215" stroke-dasharray="4 3"/><text x="391" y="139">横截面</text>`;
    info = `s=${fmt(s, 2)}\\,\\mathrm{m},\\quad A=\\frac{\\pi s^2}{8}\\approx ${((PI * s * s) / 8).toFixed(2)}\\,\\mathrm{m}^2`;
    equation = 'V=\\frac\\pi8\\int_0^{100}\\!(6+0.04x)^2dx\\approx 2566\\,\\mathrm{m}^3';
  }
  $('example').innerHTML = svg;
  $('rule').innerHTML = tex(info, true);
  $('quantity').innerHTML = tex(equation, true);
}
slider.oninput = caseDraw;
$('caseBtn').onclick = () => {
  contextExample(washer && shape !== 'disc', shape === 'disc');
  $('caseBox').showModal();
};
$('caseClose').onclick = () => $('caseBox').close();
$('water').onclick = () => contextExample(false, true);
$('cup').onclick = () => contextExample(true);
$('tunnel').onclick = () => contextExample(false);
