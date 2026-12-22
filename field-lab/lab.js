import { candidates, guesses, chapters, euler, resolve } from './models.js';
import { draw, pointer, fmt, clamp, indexOfPoint } from './plots.js';
const $ = (id) => document.getElementById(id),
  all = (s) => [...document.querySelectorAll(s)];
const T = String.raw;
const math = (s) => katex.renderToString(s, { throwOnError: true });
const eq = (s) => '<div class="eq">' + math(s) + '</div>';
const press = (btn, on) => btn.setAttribute('aria-pressed', String(on));
const row = (name, value, tone = '') =>
  '<div class="entry"><span>' +
  name +
  '</span><strong class="' +
  tone +
  '">' +
  value +
  '</strong></div>';
const button = (id, title, tooltip = title) =>
  '<button id="' + id + '" title="' + tooltip + '">' + title + '</button>';
const pointText = ([x, y]) => '(' + fmt(x) + ', ' + fmt(y) + ')';
const legend = (...entries) =>
  entries
    .filter(Boolean)
    .map(([tone, s]) => '<span style="--key:' + tone + '">' + s + '</span>')
    .join('');
function icon(el, id) {
  if (el.dataset.icon === id && el.firstElementChild) return;
  el.dataset.icon = id;
  el.setAttribute('aria-label', el.title);
  el.innerHTML = '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
}
all('button[data-icon]').forEach((el) => icon(el, el.dataset.icon));
function range(el, v) {
  el.value = v;
  el.style.setProperty('--pct', (100 * (v - el.min)) / (el.max - el.min) + '%');
}
function fit() {
  for (const el of all('.eq,.legend .name')) {
    el.style.fontSize = '';
    if (el.clientWidth && el.scrollWidth > el.clientWidth + 1)
      el.style.fontSize = (97 * el.clientWidth) / el.scrollWidth + '%';
  }
}
let q,
  state,
  playing = false,
  frame = 0,
  stamp = 0;
const rows = () => chapters[q.topic];
function go(hash) {
  history.replaceState(null, '', hash);
  init();
}
function navigation() {
  const long = q.edition === 'long';
  $('num').textContent = q.topic + ' · ' + q.label;
  $('num').href = $('back').href =
    '../' + (long ? 'long-unit-10-notes/' : 'unit-7-notes/') + q.topic + '.html#q-' + q.group;
  $('title').textContent = q.title;
  document.title = q.topic + ' · ' + q.title + ' | 斜率场实验室';
  for (const btn of all('[data-topic]')) {
    const topic = btn.dataset.topic;
    press(btn, topic === q.topic);
    btn.onclick = () => {
      if (topic === q.topic) return;
      const list = chapters[topic];
      const target = list.find((r) => q.id && q.id === r.id && !q.example) || list[0];
      go(target.hash);
    };
  }
  $('questions').innerHTML =
    '<div class="subrow">' +
    rows()
      .map(
        (r) =>
          '<button data-hash="' +
          r.hash +
          '" aria-pressed="' +
          (q.hash === r.hash) +
          '" title="' +
          r.title +
          '" aria-label="' +
          r.label +
          ' ' +
          r.title +
          '">' +
          r.label +
          '</button>',
      )
      .join('') +
    '</div>';
  all('[data-hash]').forEach((el) => (el.onclick = () => go(el.dataset.hash)));
  $('solution').innerHTML = q.answer
    .map((s) => (/[\u4e00-\u9fff]/.test(s) ? '<p>' + s + '</p>' : eq(s)))
    .join('');
  $('hint').textContent = q.hint;
  for (const el of all('[data-mode]')) {
    el.hidden = !!q.euler !== ['steps', 'exact', 'error'].includes(el.dataset.mode);
    el.onclick = () => {
      stop();
      state.mode = el.dataset.mode;
      if (!q.euler) state.progress = 1;
      refresh();
    };
  }
  $('plot').setAttribute(
    'aria-label',
    q.euler ? '欧拉近似折线，点击图形选择步数' : '点选斜率场，拖动初值点来改变解曲线',
  );
}
function init() {
  stop();
  q = resolve(location.hash);
  state = {
    q,
    mode: q.mode || 'exact',
    point: q.point,
    progress: q.step ?? 1,
    grid: true,
    equal: false,
    dense: !q.dots,
    isoline: q.id === 'quotient',
    choice: q.compare === 'decay' ? 0 : -1,
    calculation: q.euler ? euler(q, q.count) : null,
    count: q.count,
  };
  $('solution').hidden = true;
  $('reveal').setAttribute('aria-expanded', 'false');
  $('questions').closest('aside').scrollTop = 0;
  $('compare').hidden = !q.compare;
  $('table').hidden = !q.euler;
  $('yRow').hidden = !!q.euler;
  $('where').step = q.euler ? '1' : '0.001';
  $('where').max = q.euler ? q.count : 1;
  $('xLabel').textContent = q.euler ? '总步数 n' : '初值横坐标';
  $('from').min = q.euler ? 1 : q.bounds[0];
  $('from').max = q.euler ? 40 : q.bounds[1];
  $('from').step = q.euler ? 1 : 0.05;
  $('to').min = q.bounds[2];
  $('to').max = q.bounds[3];
  navigation();
  if (q.euler) setupEuler();
  else setupField();
  refresh();
}
function setupField() {
  let expression =
    q.compare === 'slopes'
      ? '原题斜率场'
      : (q.example ? '示例　' : '') +
        (q.compare === 'functions' ? '示意　' : '') +
        math(T`\dfrac{dy}{d${q.variable}}=${q.formula}`);
  $('expression').innerHTML = expression;
  $('marks').innerHTML =
    (q.pair
      ? button('pointA', 'A', '经过 ' + pointText(q.pair[0])) +
        button('pointB', 'B', '经过 ' + pointText(q.pair[1]))
      : '') +
    button('locus', q.id === 'quotient' ? '斜率 −1' : '水平线段') +
    button('dense', '加密', '加密方向场');
  $('dense').onclick = () => {
    state.dense = !state.dense;
    refresh();
  };
  $('locus').onclick = () => {
    state.isoline = !state.isoline;
    refresh();
  };
  if (q.pair) {
    $('pointA').onclick = () => selectPoint(q.pair[0]);
    $('pointB').onclick = () => selectPoint(q.pair[1]);
  }
  if (q.compare) {
    const names =
      q.compare === 'decay'
        ? ['仅方程', '叠加题图趋势']
        : ['清除', ...(q.compare === 'functions' ? 'ABCD' : 'ABCDE')];
    $('options').innerHTML = names.map((s, i) => button('opt' + i, s)).join('');
    names.forEach(
      (_, i) =>
        ($('opt' + i).onclick = () => {
          state.choice = i - 1;
          refresh();
        }),
    );
  }
}
function setupEuler() {
  $('expression').innerHTML = math(T`y'=${q.formula},\quad y(${q.point[0]})=${q.point[1]}`);
  $('parameter').textContent = '当前步';
  $('marks').innerHTML =
    button('prev', '上一步') + button('next', '下一步') + button('halve', '步长减半');
  $('prev').onclick = () => seek(state.progress - 1);
  $('next').onclick = () => seek(state.progress + 1);
  $('halve').onclick = () => changeCount(state.count * 2);
  $('table').innerHTML =
    '<table><thead><tr>' +
    ['x_n', 'y_n', "y_n'", 'y_{n+1}'].map((s) => '<th>' + math(s) + '</th>').join('') +
    '</tr></thead><tbody></tbody></table>';
}
function compare() {
  const {
    choice,
    point: [x, y],
  } = state;
  all('#options button').forEach((btn, i) => press(btn, i - 1 === choice));
  let detail = '';
  if (choice >= 0) {
    const letter = 'ABCDE'[choice];
    if (q.compare === 'functions') {
      const fn = guesses[choice];
      detail = eq(
        T`\mathrm{${letter}}\quad y=${fn.formula},\quad y(0)=${fn.value},\quad y'(0)=${fn.gradient}`,
      );
    } else if (q.compare === 'slopes') {
      const item = candidates[choice],
        s = item.slope(x, y);
      detail = eq(
        T`\mathrm{${letter}}\quad y'=${item.formula}\qquad m${Number.isFinite(s) ? '\\approx ' + s.toFixed(3) : '\\text{ undefined}'}`,
      );
    } else detail = eq(T`m_{\text{示意}}=-0.3t\approx ${(-0.3 * x).toFixed(2)}`);
  }
  $('trial').innerHTML = detail;
}
function relation(x, p = 3) {
  return Math.abs(x - +x.toFixed(p)) < 1e-9 ? ' = ' : ' ≈ ';
}
function fieldInfo() {
  const { point, mode, dense, isoline, choice } = state;
  const [x, y] = point,
    m = q.slope(x, y);
  const valid = Number.isFinite(m);
  range($('from'), x);
  range($('to'), y);
  $('left').textContent = fmt(x);
  $('right').textContent = fmt(y);
  $('parameter').textContent = mode === 'field' ? '绘制方向' : '追踪曲线';
  $('bounds').textContent = pointText(point);
  $('slope').textContent = valid ? 'm' + relation(m) + fmt(m) : '未定义';
  $('caption').textContent =
    mode === 'field'
      ? '点与斜率 · Slope'
      : mode === 'family'
        ? '解族 · Solution Family'
        : '特解 · Particular Solution';
  if (q.pair) {
    const k = indexOfPoint(q, point);
    press($('pointA'), k === 0);
    press($('pointB'), k === 1);
  }
  press($('dense'), dense);
  press($('locus'), isoline);
  $('legend').innerHTML = legend(
    mode === 'field' && ['#537380', q.compare === 'decay' ? '方程斜率' : '方向场'],
    mode === 'family' && ['var(--teal)', '解族'],
    mode !== 'field' && valid && ['var(--blue)', '特解'],
    valid && ['var(--orange)', '切线'],
    mode !== 'field' && q.pair && ['var(--violet)', '对照解'],
    choice >= 0 && ['var(--violet)', q.compare === 'decay' ? '题图趋势' : '选项 ' + 'ABCDE'[choice]],
    isoline && ['var(--teal)', q.id === 'quotient' ? '斜率 −1' : '零斜率'],
  );
  const sub = (v, name) => name + (v === 0 ? '' : v < 0 ? '+' + -v : '-' + v);
  const mRounded = +m.toFixed(3);
  const varX = q.variable;
  const tangent =
    m === 0
      ? 'y=' + y
      : sub(y, 'y') +
        (Math.abs(m - mRounded) < 1e-9 ? '=' : '\\approx ') +
        (mRounded === 1 ? '' : mRounded === -1 ? '-' : mRounded) +
        (x === 0 ? varX : '(' + sub(x, varX) + ')');
  $('principle').innerHTML = valid
    ? eq(T`y-y_0=m_0(${varX}-${varX}_0)`) + eq(tangent)
    : eq(q.id === 'choice' ? 'x\\ne -2' : 'y\\ne0');
  if (isoline) $('principle').innerHTML += eq(q.level);
  $('numbers').innerHTML =
    row('初始点', pointText(point), 'line') +
    (q.id === 'square' ? row('积分常数 C', fmt(y - x * x), 'gain') : '') +
    row('斜率 m', fmt(m, 4), 'loss');
  $('hint').textContent = valid
    ? q.hint
    : (q.id === 'choice' ? '示意场在 x = −2 处无定义。' : '分母 y 为零，方程无定义。') +
      ' 请将初值点移到虚线以外。';
  if (q.compare) compare();
}
function eulerInfo() {
  const {
    mode,
    progress: i,
    calculation: { steps, h },
    count,
  } = state;
  const p = steps[i],
    r = steps[Math.max(0, i - 1)];
  range($('from'), count);
  $('left').textContent = count;
  $('bounds').textContent = 'h' + relation(h, 4) + fmt(h, 4);
  $('slope').textContent = (i ? 'y ≈ ' : 'y = ') + fmt(p.y, 4);
  $('prev').disabled = i === 0;
  $('next').disabled = i === count;
  $('halve').disabled = count * 2 > +$('from').max;
  $('legend').innerHTML = legend(
    ['var(--orange)', '欧拉近似'],
    mode !== 'steps' && ['var(--blue)', '精确解'],
    mode === 'error' && ['var(--violet)', '绝对误差 ' + fmt(p.error, 5)],
    i < count && ['#d4a482', '下一步'],
  );
  $('title').textContent = count === q.count && i === q.step ? q.title : '欧拉法 · ' + count + ' 等分';
  $('caption').textContent = i ? '第 ' + i + ' 步 · Euler’s Method' : '起点 · Initial Value';
  $('principle').innerHTML =
    eq(T`y_{n+1}=y_n+h\,F(x_n,y_n)`) +
    (i
      ? eq(T`y_{${i}}\approx ${+r.y.toFixed(4)}+${+h.toFixed(4)}\cdot${+r.m.toFixed(4)}`)
      : eq(T`h=\dfrac{${q.end}-${q.point[0]}}{${count}}`));
  if (mode !== 'steps') $('principle').innerHTML += eq(q.formula === '1+y' ? 'y=e^x-1' : 'y=x^2+2');
  $('numbers').innerHTML =
    row('欧拉近似', '(' + fmt(p.x, 4) + ', ' + fmt(p.y, 4) + ')', 'loss') +
    (mode !== 'steps'
      ? row('精确解高度', fmt(p.exact, 6), 'line') + row('绝对误差', fmt(p.error, 6), 'gain')
      : row('当前斜率', fmt(p.m, 6)));
  const data = steps.slice(0, i + 1);
  const body = $('table').querySelector('tbody');
  body.innerHTML = data
    .map(
      ({ x, y, m }, k) =>
        '<tr class="' +
        (k === i ? 'current' : '') +
        '" data-step="' +
        k +
        '"><td>' +
        fmt(x, 4) +
        '</td><td>' +
        fmt(y, 4) +
        '</td><td>' +
        (k < count ? fmt(m, 4) : '—') +
        '</td><td>' +
        (k < i ? fmt(steps[k + 1].y, 4) : '—') +
        '</td></tr>',
    )
    .join('');
  body.onclick = (e) => {
    const tr = e.target.closest('[data-step]');
    if (tr) seek(+tr.dataset.step);
  };
  $('table').scrollTop = $('table').scrollHeight;
}
function update() {
  range($('where'), state.progress);
  $('pos').textContent = q.euler
    ? state.progress + ' / ' + state.count
    : Math.round(100 * state.progress) + '%';
  $('where').setAttribute('aria-valuetext', $('pos').textContent);
  draw($('plot'), state);
}
function refresh() {
  press($('gridBtn'), state.grid);
  press($('scaleBtn'), state.equal);
  $('plot').dataset.equal = String(state.equal);
  all('[data-mode]').forEach((e) => press(e, e.dataset.mode === state.mode));
  if (q.euler) eulerInfo();
  else fieldInfo();
  update();
  fit();
}
function changeCount(n) {
  stop();
  const count = clamp(n, 1, +$('from').max);
  state.progress = Math.round((state.progress * count) / state.count);
  state.count = count;
  state.calculation = euler(q, count);
  $('where').max = count;
  refresh();
}
function selectPoint(point) {
  stop();
  state.point = point;
  state.progress = 1;
  refresh();
}
function seek(value) {
  stop();
  state.progress = clamp(value, 0, q.euler ? state.count : 1);
  if (q.euler) refresh();
  else update();
}
function stop() {
  playing = false;
  cancelAnimationFrame(frame);
  icon($('moveBtn'), 'play');
}
function play() {
  if (playing) {
    stop();
    return;
  }
  if (state.progress >= (q.euler ? state.count : 1)) seek(0);
  playing = true;
  stamp = performance.now();
  icon($('moveBtn'), 'pause');
  frame = requestAnimationFrame(tick);
}
function tick(now) {
  if (!playing) return;
  const elapsed = now - stamp;
  if (elapsed >= (q.euler ? clamp(3700 / state.count, 200, 900) : 34)) {
    stamp = now;
    if (q.euler) {
      state.progress++;
      refresh();
    } else {
      state.progress = Math.min(1, state.progress + Math.min(90, elapsed) / 3900);
      update();
    }
    if (state.progress >= (q.euler ? state.count : 1)) {
      stop();
      return;
    }
  }
  frame = requestAnimationFrame(tick);
}
$('moveBtn').onclick = play;
$('where').oninput = (e) => seek(+e.target.value);
$('from').oninput = (e) =>
  q.euler ? changeCount(+e.target.value) : selectPoint([+e.target.value, state.point[1]]);
$('to').oninput = (e) => selectPoint([state.point[0], +e.target.value]);
const plot = $('plot');
function movePointer(event) {
  const p = pointer(plot, q, event);
  if (q.euler) seek(Math.round((p - q.point[0]) / state.calculation.h));
  else selectPoint(p);
}
plot.onpointerdown = (e) => {
  plot.setPointerCapture(e.pointerId);
  movePointer(e);
};
plot.onpointermove = (e) => {
  if (plot.hasPointerCapture(e.pointerId)) movePointer(e);
};
$('reveal').onclick = () => {
  const show = $('solution').hidden;
  $('solution').hidden = !show;
  $('reveal').setAttribute('aria-expanded', String(show));
  fit();
  if (show) requestAnimationFrame(() => $('solution').scrollIntoView({ block: 'nearest' }));
};
$('gridBtn').onclick = () => {
  state.grid = !state.grid;
  refresh();
};
$('reset').onclick = init;
$('scaleBtn').onclick = () => {
  state.equal = !state.equal;
  refresh();
};
$('helpBtn').onclick = () => {
  stop();
  $('helpBox').showModal();
};
$('close').onclick = () => $('helpBox').close();
$('focusBtn').onclick = () => {
  const on = document.body.classList.toggle('focus');
  press($('focusBtn'), on);
  if (on) scrollTo(0, 0);
  requestAnimationFrame(() => {
    update();
    fit();
  });
};
$('fullBtn').onclick = async () => {
  const root = document.documentElement;
  try {
    if (document.fullscreenElement || document.webkitFullscreenElement)
      await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else if (root.requestFullscreen || root.webkitRequestFullscreen)
      await (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
    else $('focusBtn').click();
  } catch {
    $('focusBtn').click();
  }
};
for (const event of ['fullscreenchange', 'webkitfullscreenchange'])
  document.addEventListener(event, () =>
    icon(
      $('fullBtn'),
      document.fullscreenElement || document.webkitFullscreenElement ? 'shrink' : 'expand',
    ),
  );
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey || $('helpBox').open) return;
  const k = e.key.toLowerCase();
  if (k.startsWith('arrow') && e.target.tagName === 'INPUT') return;
  const move = (delta) => {
    const list = rows();
    go(list[(list.findIndex((s) => s.hash === q.hash) + delta + list.length) % list.length].hash);
  };
  const action = {
    ' ': () => play(),
    g: () => $('gridBtn').click(),
    u: () => $('scaleBtn').click(),
    h: () => $('focusBtn').click(),
    f: () => $('fullBtn').click(),
    0: init,
    arrowleft: () => move(-1),
    arrowright: () => move(1),
  }[k];
  if (typeof action === 'function') {
    e.preventDefault();
    if (!e.repeat) action();
  }
});
window.addEventListener('hashchange', init);
new ResizeObserver(() => {
  update();
  fit();
}).observe($('plot'));
init();
document.fonts.ready.then(fit);
