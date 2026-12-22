import { chapters, resolve, lengthAt } from './regions.js';
import { colors, thumbnail, drawPlot, drawSlice, pointerValue } from './plot.js';

const $ = (id) => document.getElementById(id),
  all = (s) => [...document.querySelectorAll(s)];
const { min, max, round, abs } = Math;
const fmt = (t, n = 3) => Number(t.toFixed(n)).toString().replace('-', '−');
const clamp = (v, l = 0, r = 1) => max(l, min(r, v));
const press = (button, on) => button.setAttribute('aria-pressed', String(on));
function icon(button, id) {
  if (button.dataset.icon === id && button.firstElementChild) return;
  button.dataset.icon = id;
  button.innerHTML = '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
  button.setAttribute('aria-label', button.title);
}
all('button[data-icon]').forEach((button) => icon(button, button.dataset.icon));
const tex = String.raw;
const math = (s, display = false) =>
  katex.renderToString((display ? '\\displaystyle ' : '') + s, { throwOnError: true });
const equation = (s, extra = '') => '<div class="eq ' + extra + '">' + math(s, true) + '</div>';
function fit() {
  for (const node of all('.eq')) {
    node.style.fontSize = '';
    if (node.clientWidth && node.scrollWidth > node.clientWidth)
      node.style.fontSize = (node.clientWidth / node.scrollWidth) * 98 + '%';
  }
}
function setEquation(el, s) {
  if (el.dataset.eq !== s) {
    el.dataset.eq = s;
    el.innerHTML = math(s);
  }
}
let item,
  q,
  chapter,
  topic,
  index,
  dir,
  pieces,
  a,
  b,
  progress,
  count,
  mode,
  animation = '',
  direction = 1,
  grid = true;
let lastTime = 0,
  points = [],
  boxes = [],
  estimate = 0,
  lastFocus;
const value = () => a + progress * (b - a);
const pieceAt = (t) => pieces.find((p) => t < p.b) || pieces.at(-1);
const startOf = (p) => p.from ?? p.a,
  endOf = (p) => p.to ?? p.b;
const interval = (p) => '[' + startOf(p) + ',\\,' + endOf(p) + ']';
const isCubicY = () => item.id === 'crossing' && dir === 'y';

// Integrate on each smooth piece separately. The table is used for dragging
// and bisection only. It is independent of the displayed midpoint rectangles.
function makeTable() {
  const n = 4096,
    table = [];
  let total = 0;
  for (const p of pieces) {
    const dt = (p.b - p.a) / n,
      values = [total];
    for (let i = 0; i < n; i++) {
      total += dt * lengthAt(p, p.a + (i + 0.5) * dt);
      values.push(total);
    }
    table.push({ p, dt, values });
  }
  points = { table, total };
}
function fraction(t) {
  const { p, dt, values } = points.table.find((x) => t <= x.p.b) || points.table.at(-1);
  const z = clamp((t - p.a) / dt, 0, values.length - 1),
    j = min(values.length - 2, Math.floor(z));
  return (values[j] + (z - j) * (values[j + 1] - values[j])) / points.total;
}
function makeBoxes() {
  boxes = [];
  estimate = 0;
  const dt = (b - a) / count;
  for (let i = 0; i < count; i++) {
    const start = a + dt * i,
      mid = start + dt / 2;
    let rows = pieceAt(mid).segments(mid);
    if (item.id === 'three' && dir === 'y' && abs(mid - 1) < 1e-12) rows = [[-2, 2]];
    for (const [l, r] of rows) estimate += dt * (r - l);
    boxes.push({ start, end: start + dt, rows });
  }
}
function openLesson(t, g = 1) {
  const path = '#' + chapters[t].edition + '/' + t + '/' + g;
  history.replaceState(null, '', path);
  init();
}
function setNavigation() {
  $('edition').value = chapter.edition;
  const long = chapter.edition === 'long';
  const tabs = long
    ? [
        ['11.1', '曲线间面积'],
        ['11.2', '圆盘法'],
        ['11.3', '圆环法'],
        ['11.4', '垂直截面'],
      ]
    : Object.entries(chapters)
        .filter(([, c]) => c.edition === 'standard')
        .map(([t, c]) => [t, c.name]);
  $('lessons').innerHTML = tabs
    .map(
      ([t, n]) =>
        `<button data-unit="${t}" aria-label="${t} ${n}" aria-pressed="${topic === t}">${t}<span>${n}</span></button>`
    )
    .join('');
  all('[data-unit]').forEach(
    (button) =>
      (button.onclick = () => {
        const t = button.dataset.unit;
        if (chapters[t]) openLesson(t, t === '11.1' ? 4 : 1);
        else location.href = '../volume-lab/#long/' + t;
      })
  );
  $('toVolume').href = long ? '../volume-lab/#long/11.2/1' : '../volume-lab/#standard/8.7/1';
  $('questions').style.gridTemplateColumns = 'repeat(' + chapter.items.length + ',minmax(0,1fr))';
  const caption = (ex) =>
    ex.variant === 'absolute' ? '绝对值列式' : ex.variant === 'points' ? '三个交点' : ex.region.title;
  $('questions').innerHTML = chapter.items
    .map(
      (ex, i) =>
        `<button title="${caption(ex)}" aria-pressed="${index === i}" aria-label="${ex.num} ${caption(ex)}">${thumbnail(ex.region)}${ex.num}</button>`
    )
    .join('');
  [...$('questions').children].forEach((btn, i) => (btn.onclick = () => openLesson(topic, i + 1)));
  const label =
    item.variant === 'absolute' ? '例 1b · 绝对值' : /^\d/.test(item.num) ? '例 ' + item.num : item.num;
  $('num').textContent = topic + '　·　' + label;
  $('num').href =
    '../' +
    (long ? 'long-' : '') +
    'unit-' +
    topic.split('.')[0] +
    '-notes/' +
    topic +
    '.html#q-' +
    (index + 1);
  document.title =
    (long ? '长课版 ' : '标准版 ') + topic + ' · ' + label + ' · ' + q.title + ' | 面积实验室';
  $('title').textContent = q.title;
  $('en').textContent = q.en;
}
function showDefinitions() {
  let content = q.curves
    .map((c, i) => '<div class="key" style="color:' + colors[i] + '">' + equation(c.formula) + '</div>')
    .join('');
  if (q.walls)
    content +=
      '<div class="key bound" style="color:#556875">' + equation(q.walls.join(',\\quad ')) + '</div>';
  const note = isCubicY() ? q.yNote : q.note;
  if (note) content += '<div class="note">' + equation(note) + '</div>';
  $('definitions').innerHTML = content;
}
function refreshHint() {
  let hint = q.hint;
  if (item.variant === 'points')
    hint = '交点 A、B、C 的横坐标依次是 −2、0、2。把橙线拖过 B，看看哪条曲线在上方。';
  if (item.variant === 'absolute' && dir === 'x')
    hint = '取差的绝对值后，两块面积相加。直接积分 f − g 会使两块有向面积抵消。';
  if (isCubicY())
    hint =
      'm、M 是整块区域的最低和最高纵坐标。有些水平切片会穿过两块阴影，L(y) 只计算阴影内各段的长度。';
  if (item.id === 'three' && dir === 'y')
    hint = '在 y < 1 的部分，每个水平切片分成左右两段。两段都要计算，中间的空隙不计入面积。';
  $('hint').textContent = hint;
}
function fillSolution() {
  let content = '';
  const absolute = item.variant === 'absolute' && dir === 'x';
  if (absolute) {
    content = equation(tex`A=\int_{-2}^{2}\!|3x^3-12x|\,dx`);
  } else {
    content = pieces
      .map((p, i) =>
        equation(
          (i === 0 ? 'A=' : '+') +
            '\\int_{' +
            startOf(p) +
            '}^{' +
            endOf(p) +
            '}\\!\\left[' +
            p.expression +
            '\\right]\\,d' +
            dir,
          'step'
        )
      )
      .join('');
  }
  if (item.id === 'crossing' && dir === 'x' && !absolute) content += equation('=12+12', 'detail');
  const number = q.exact
    ? '=' + q.exact + (Number.isInteger(q.value) ? '' : '\\approx ' + q.value.toFixed(4))
    : '\\approx ' + q.value.toFixed(4);
  content += equation(number, 'result');
  if (item.id === 'bisect') {
    content += equation(
      '\\int_0^k\\!\\left(2\\sqrt{' + dir + '}-\\tfrac{' + dir + '^2}{4}\\right)d' + dir + '=\\tfrac83',
      'detail'
    );
    content += equation(tex`k=(8-4\sqrt{2})^{2/3}\approx 1.7641`, 'result');
  }
  $('solution').innerHTML = content;
}
function setupDirection(d) {
  stop();
  dir = d;
  pieces = q[dir];
  a = pieces[0].a;
  b = pieces.at(-1).b;
  press($('dx'), dir === 'x');
  press($('dy'), dir === 'y');
  $('rule').innerHTML =
    dir === 'x'
      ? '上边界 − 下边界 <small>Top − bottom</small>'
      : '右边界 − 左边界 <small>Right − left</small>';
  $('parts').innerHTML = pieces
    .map((p, i) => '<button title="移到第 ' + (i + 1) + ' 段">' + equation(interval(p)) + '</button>')
    .join('');
  [...$('parts').children].forEach(
    (button, i) =>
      (button.onclick = () => {
        stop();
        progress = ((pieces[i].a + pieces[i].b) / 2 - a) / (b - a);
        update();
      })
  );
  makeTable();
  makeBoxes();
  showDefinitions();
  fillSolution();
  refreshHint();
  lastFocus = undefined;
  replot();
}
function replot() {
  if (!q) return;
  drawPlot(q, dir, grid, item.variant === 'points');
  update();
  fit();
}
function init() {
  ({ topic, index, item } = resolve(location.hash));
  chapter = chapters[topic];
  q = item.region;
  count = 12;
  mode = item.id === 'bisect' ? 2 : 0;
  progress = item.dir === 'y' ? 0.46 : (q.start ?? 0.52);
  direction = 1;
  $('solution').hidden = true;
  $('reveal').setAttribute('aria-expanded', 'false');
  $('amount').value = count;
  $('questions').closest('aside').scrollTop = 0;
  setNavigation();
  setupDirection(item.dir);
}
function setRange(node, t) {
  node.style.setProperty('--pct', 100 * t + '%');
}
function update() {
  const v = value(),
    p = pieceAt(v),
    rows = p.segments(v);
  const onBoundary = item.id === 'three' && dir === 'y' && abs(v - 1) < 1e-12;
  const intervals = onBoundary ? [[-2, 2]] : rows;
  const focus = onBoundary ? 'boundary' : p;
  const length = intervals.reduce((total, [lo, hi]) => total + max(0, hi - lo), 0);
  const dydx = dir === 'x' ? 'y' : 'x';
  const active = pieces.indexOf(p);
  if (lastFocus !== focus) {
    [...$('parts').children].forEach((button, i) => press(button, active === i));
    all('#solution .step').forEach((el, i) => el.classList.toggle('current', active === i));
    const formula = item.variant === 'absolute' && dir === 'x' ? tex`|f(x)-g(x)|` : p.expression;
    if (onBoundary)
      $('hint').textContent = '在 y = 1 处，整条边界都在阴影内。单个高度的切片长度不影响定积分。';
    else if (lastFocus === 'boundary') refreshHint();
    $('measure').innerHTML = equation(
      onBoundary
        ? 'L(1)=4'
        : isCubicY()
          ? tex`L(y)=\sum_i(x_{R,i}-x_{L,i})`
          : 'L(' + dir + ')=' + formula
    );
    lastFocus = focus;
    fit();
  }
  const coords =
    intervals.length === 1
      ? dydx + '\\in[' + fmt(intervals[0][0]) + ',\\,' + fmt(intervals[0][1]) + ']'
      : intervals.map(([l, h]) => fmt(max(0, h - l))).join(' + ') || '0';
  setEquation($('values'), intervals.length > 1 ? 'L\\approx ' + coords : coords);
  $('live').textContent =
    (dir === 'x' ? '竖直' : '水平') +
    '切片　' +
    (intervals.length > 1 ? '总长' : '长度') +
    ' ≈ ' +
    fmt(length, 4);
  $('pos').textContent = dir + ' = ' + fmt(v);
  $('where').value = round(progress * 10000);
  $('where').setAttribute('aria-valuetext', $('pos').textContent);
  setRange($('where'), progress);
  setRange($('amount'), (count - 1) / 99);
  $('read').textContent = 'n = ' + count;
  [...$('modes').children].forEach((button, i) => press(button, mode === i));
  if (mode === 2) {
    const pc = round(fraction(v) * 1000) / 10;
    $('sum').textContent =
      innerWidth <= 360
        ? pc.toFixed(1) + '% | ' + (100 - pc).toFixed(1) + '%'
        : (dir === 'x' ? '左 ' : '下 ') +
          pc.toFixed(1) +
          '%　' +
          (dir === 'x' ? '右 ' : '上 ') +
          (100 - pc).toFixed(1) +
          '%';
    $('sum').dataset.eq = '';
  } else if (mode === 1) setEquation($('sum'), 'A_{' + count + '}\\approx ' + estimate.toFixed(4));
  else setEquation($('sum'), startOf(p) + '\\le ' + dir + '\\le ' + endOf(p));
  drawSlice({ value: v, segments: intervals, piece: p, mode, boxes });
}
function stop() {
  animation = '';
  icon($('moveBtn'), 'play');
  icon($('runBtn'), 'play');
}
function play(kind) {
  const same = animation === kind;
  stop();
  if (same) return;
  animation = kind;
  lastTime = performance.now();
  if (kind === 'n') {
    mode = 1;
    if (count >= 100) count = 1;
    makeBoxes();
    icon($('runBtn'), 'pause');
  } else {
    if (progress >= 1) direction = -1;
    if (progress <= 0) direction = 1;
    icon($('moveBtn'), 'pause');
  }
  update();
}
function tick(time) {
  if (animation) {
    const elapsed = time - lastTime;
    if ($('helpBox').open) lastTime = time;
    else if (animation === 'n' && elapsed >= 85) {
      count = min(count + 1, 100);
      lastTime = time;
      $('amount').value = count;
      makeBoxes();
      update();
      if (count === 100) stop();
    } else if (animation === 'slide' && elapsed >= 30) {
      progress = clamp(progress + (direction * min(80, elapsed)) / 6000);
      lastTime = time;
      if (progress === 1 || progress === 0) direction *= -1;
      update();
    }
  }
  requestAnimationFrame(tick);
}
$('where').oninput = (e) => {
  stop();
  progress = +e.target.value / 10000;
  update();
};
$('amount').oninput = (e) => {
  stop();
  count = +e.target.value;
  mode = 1;
  makeBoxes();
  update();
};
$('moveBtn').onclick = () => play('slide');
$('runBtn').onclick = () => play('n');
[...$('modes').children].forEach(
  (button, i) =>
    (button.onclick = () => {
      stop();
      mode = i;
      update();
    })
);
$('bisect').onclick = () => {
  stop();
  mode = 2;
  let l = 0,
    r = 1;
  for (let i = 0; i < 40; i++) {
    const mid = (l + r) / 2;
    if (fraction(a + (b - a) * mid) < 0.5) l = mid;
    else r = mid;
  }
  progress = (l + r) / 2;
  update();
};
function point(e) {
  stop();
  progress = clamp((pointerValue(e) - a) / (b - a));
  update();
}
$('plot').onpointerdown = (e) => {
  $('plot').setPointerCapture(e.pointerId);
  point(e);
};
$('plot').onpointermove = (e) => {
  if ($('plot').hasPointerCapture(e.pointerId)) point(e);
};
$('gridBtn').onclick = () => {
  grid = !grid;
  press($('gridBtn'), grid);
  replot();
};
$('reset').onclick = init;
$('dx').onclick = () => setupDirection('x');
$('dy').onclick = () => setupDirection('y');
$('edition').onchange = () => {
  const next = Object.entries(chapters).filter(([, ch]) => ch.edition === $('edition').value);
  for (const [t, c] of next) {
    const i = c.items.findIndex((e) => e.id === item.id && e.dir === dir);
    if (i >= 0) return openLesson(t, i + 1);
  }
  for (const [t, c] of next) {
    const i = c.items.findIndex((e) => e.id === item.id);
    if (i >= 0) return openLesson(t, i + 1);
  }
  openLesson(next[0][0]);
};
$('reveal').onclick = () => {
  const show = $('solution').hidden;
  $('solution').hidden = !show;
  $('reveal').setAttribute('aria-expanded', String(show));
  fit();
  if (show) requestAnimationFrame(() => $('solution').scrollIntoView({ block: 'nearest' }));
};
$('helpBtn').onclick = () => $('helpBox').showModal();
$('close').onclick = () => $('helpBox').close();
$('focusBtn').onclick = () => {
  const on = document.body.classList.toggle('focus');
  press($('focusBtn'), on);
  if (on) window.scrollTo(0, 0);
  requestAnimationFrame(replot);
};
$('fullBtn').onclick = async () => {
  const doc = document.documentElement;
  try {
    if (document.fullscreenElement || document.webkitFullscreenElement)
      await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else if (doc.requestFullscreen || doc.webkitRequestFullscreen)
      await (doc.requestFullscreen || doc.webkitRequestFullscreen).call(doc);
    else $('focusBtn').click();
  } catch {
    $('focusBtn').click();
  }
};
for (const event of ['fullscreenchange', 'webkitfullscreenchange'])
  document.addEventListener(event, () =>
    icon(
      $('fullBtn'),
      document.fullscreenElement || document.webkitFullscreenElement ? 'shrink' : 'expand'
    )
  );
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey || e.target.tagName === 'SELECT' || $('helpBox').open) return;
  const k = e.key.toLowerCase(),
    length = chapter.items.length;
  if (k.startsWith('arrow') && e.target.tagName === 'INPUT') return;
  const fn = {
    ' ': () => play('slide'),
    x: () => $('dx').click(),
    y: () => $('dy').click(),
    m: () => play('n'),
    g: () => $('gridBtn').click(),
    0: init,
    h: () => $('focusBtn').click(),
    f: () => $('fullBtn').click(),
    arrowleft: () => openLesson(topic, ((index + length - 1) % length) + 1),
    arrowright: () => openLesson(topic, ((index + 1) % length) + 1),
  }[k];
  if (fn) {
    e.preventDefault();
    if (!e.repeat) fn();
  }
});
window.addEventListener('hashchange', init);
new ResizeObserver(replot).observe($('canvas'));
init();
document.fonts.ready.then(fit);
requestAnimationFrame(tick);
