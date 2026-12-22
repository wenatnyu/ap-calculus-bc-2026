import { chapters, resolve, turn, values } from './models.js';
import { fmt, drawPlot, drawPart, pointer } from './plots.js';
const $ = (id) => document.getElementById(id),
  all = (s) => [...document.querySelectorAll(s)];
const { abs, min, max, round } = Math,
  clamp = (v, l = 0, r = 1) => max(l, min(r, v));
const tex = String.raw;
const math = (s) => katex.renderToString(s, { throwOnError: true });
const eq = (s) => '<div class="eq">' + math('\\displaystyle ' + s) + '</div>';
const press = (btn, on) => btn.setAttribute('aria-pressed', String(on));
function icon(el, id) {
  if (el.dataset.icon === id && el.firstElementChild) return;
  el.dataset.icon = id;
  el.setAttribute('aria-label', el.title);
  el.innerHTML = '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
}
all('button[data-icon]').forEach((el) => icon(el, el.dataset.icon));
function fit() {
  for (const el of all('.eq,.legend .name')) {
    el.style.fontSize = '';
    if (el.clientWidth && el.scrollWidth > el.clientWidth + 1)
      el.style.fontSize = (97 * el.clientWidth) / el.scrollWidth + '%';
  }
}
let q,
  t,
  mode,
  compare,
  grid = true,
  linked = true,
  step = 0.16,
  stamp,
  frame,
  playing = false;
const { PI, hypot } = Math;
const rows = () => chapters[q.topic];
const goLength = () => q.interval[1] - q.interval[0];
const fraction = () => clamp((t - q.interval[0]) / goLength());
const goto = (hash) => {
  history.replaceState(null, '', hash);
  init();
};
function label(v) {
  for (const [x, name] of [
    [PI / 4, 'π/4'],
    [PI / 2, 'π/2'],
    [PI, 'π'],
    [(3 * PI) / 2, '3π/2'],
    [2 * PI, '2π'],
    [turn, '∛(½)'],
  ]) {
    if (abs(v - x) < 1e-10) return name;
  }
  return fmt(v, 4);
}
const tableTimes = [-1, -0.5, 0, 0.5, 1, 1.5, 2];
function table(answer = false) {
  const cells = ['t', 'x', 'y']
    .map(
      (name, k) =>
        '<i>' +
        name +
        '</i>' +
        tableTimes
          .map((v, i) => {
            const value = fmt(k === 0 ? v : q.point(v)[k - 1]);
            if (k === 0 && !answer)
              return (
                '<button data-time="' + v + '" title="t = ' + value + '">' + value + '</button>'
              );
            return '<span data-part="' + (k - 1) + '" data-col="' + i + '">' + value + '</span>';
          })
          .join(''),
    )
    .join('');
  return answer ? '<div id="tableAnswer">' + cells + '</div>' : cells;
}
function navigation() {
  $('num').textContent = q.topic + '　·　' + q.label;
  $('num').href = $('back').href = '../unit-9-notes/' + q.topic + '.html#q-' + q.group;
  $('title').textContent = q.title;
  document.title = q.topic + ' · ' + q.title + ' | 参数方程实验室';
  for (const button of all('[data-topic]')) {
    const list = chapters[button.dataset.topic];
    press(button, button.dataset.topic === q.topic);
    button.onclick = () => {
      if (q.topic === button.dataset.topic) return;
      const target = list.find((s) => !s.sample && (s.id === q.id || (q.orbit && s.orbit)));
      goto((target || list[0]).hash);
    };
  }
  $('questions').innerHTML =
    '<div class="subrow">' +
    rows()
      .map(
        (s) =>
          '<button aria-pressed="' +
          (s === q) +
          '" title="' +
          s.title +
          '" aria-label="' +
          s.label +
          ' ' +
          s.title +
          '" data-hash="' +
          s.hash +
          '">' +
          s.label +
          '</button>',
      )
      .join('') +
    '</div>';
  for (const el of all('[data-hash]')) el.onclick = () => goto(el.dataset.hash);
  $('expression').innerHTML = (q.sample ? '示例　' : '') + math(q.expr);
  $('domain').innerHTML =
    (q.id === 'parabola' ? '' : '<span class="window">演示区间 </span>') + math(q.domain);
  $('solution').innerHTML = (q.table ? table(true) : '') + q.answer.map(eq).join('');
  $('marks').innerHTML = q.marks
    .map(
      (x) =>
        '<button data-time="' +
        x +
        '" title="t = ' +
        (x === turn ? '∛(1/2)' : label(x)) +
        '">' +
        label(x) +
        '</button>',
    )
    .join('');
  $('sampleTable').innerHTML = q.table ? table() : '';
  for (const btn of all('[data-time]')) btn.onclick = () => seek(+btn.dataset.time);
}
function init() {
  stop();
  q = resolve(location.hash);
  t = q.start;
  step = 0.16;
  grid = linked = true;
  press($('gridBtn'), true);
  $('reveal').setAttribute('aria-expanded', 'false');
  $('solution').hidden = true;
  $('questions').closest('aside').scrollTop = 0;
  navigation();
  setMode(q.mode);
}
function setMode(next) {
  stop();
  mode = next;
  compare = mode === 'curve' || (mode === 'slope' && !!q.secant);
  configure();
}
function configure() {
  const path = mode === 'path',
    slope = mode === 'slope',
    curve = mode === 'curve';
  for (const el of all('[data-mode]')) press(el, el.dataset.mode === mode);
  press($('compare'), compare);
  $('compare').textContent = path ? '消参' : slope ? '加割线' : '切线';
  press($('linked'), linked);
  $('linked').textContent = curve ? '斜率图' : '分量图';
  $('pair').hidden = !linked;
  $('graphs').classList.toggle('solo', !linked);
  $('stepRow').hidden = !(compare && slope);
  $('sampleTable').hidden = !path || !q.table;
  $('firstName').innerHTML = math('x(t)');
  $('secondName').innerHTML = math(curve ? 'm(t)' : 'y(t)');
  $('caption').textContent = path
    ? compare
      ? '直角坐标方程'
      : '坐标与运动方向'
    : slope
      ? compare
        ? '割线与切线'
        : '切线斜率'
      : '斜率相对 x 的变化率';
  const formula = path
    ? eq(compare ? q.cart : tex`t\longmapsto (x(t),y(t))`)
    : slope && compare
      ? eq(
          tex`m_{\mathrm{sec}}=\frac{\Delta y}{\Delta x}\xrightarrow[\Delta t\to0]{}\frac{y'(t)}{x'(t)},\quad x'(t)\ne0`,
        )
      : slope
        ? eq(tex`m=\frac{dy}{dx}=\frac{y'(t)}{x'(t)},\quad x'(t)\ne0`)
        : eq(tex`\frac{d^2y}{dx^2}=\frac{m'(t)}{x'(t)},\quad m=\frac{dy}{dx},\quad x'(t)\ne0`);
  $('principle').innerHTML = formula;
  const key = (name, color, cls = '') =>
    '<span class="' + cls + '" style="--tone:var(--' + color + ')">' + name + '</span>';
  $('legend').innerHTML = path
    ? key('已描轨迹', 'blue') + key('尚未描出', 'mute', 'dashed') + key('动点', 'orange', 'dot')
    : slope
      ? key('参数曲线', 'blue') +
        key('切线', 'orange') +
        (compare ? key('割线', 'violet', 'dashed') : '')
      : key('凹向上', 'teal') + key('凹向下', 'violet') + (compare ? key('切线', 'orange') : '');
  fit();
  redraw();
}
function range(el, v) {
  el.value = round(v * el.max);
  el.style.setProperty('--pct', v * 100 + '%');
}
function adjacent(v) {
  if (mode !== 'slope' || !compare || step === 0) return null;
  const [, r] = q.interval,
    h = step * goLength();
  const dt = t + h <= r ? h : -h,
    other = t + dt;
  const [x, y] = q.point(other);
  return { t: other, x, y, h: dt, m: abs(x - v.x) < 1e-12 ? null : (y - v.y) / (x - v.x) };
}
function explain(v, chord) {
  if (mode === 'path') {
    if (compare) {
      if (q.id === 'parabola')
        return '抛物线可以向两侧延伸。蓝线只包含参数已经走过的部分，完整演示区间对应 −2 ≤ x ≤ 4。';
      if (q.orbit)
        return '从原点到动点的虚线随参数旋转。消去参数后，方程保留了轨迹形状，运动方向需要从原参数式读取。';
      if (q.id === 'exp')
        return '原题中 t ≥ −1。先取自然对数得到 2t，再代入余弦函数。图中仅显示一段，两轴刻度不同。';
      return '顺着箭头观察轨迹。直角坐标关系保留了点集，参数式还给出到达各点的先后顺序。';
    }
    return q.mode === mode
      ? q.hint
      : '拖动分量图或主图，观察同一参数下的两个坐标。箭头沿参数递增的方向。';
  }
  if (v.vertical)
    return '此时横向变化率为零，纵向变化率不为零。切线竖直，不能用普通斜率表示，对 x 的二阶导数也无定义。';
  if (v.end)
    return '在端点 t = 0，√t 没有有限的右导数。消去参数后可从 x > 0 一侧求导，曲线的右侧切线水平。';
  if (mode === 'slope' && compare && chord?.m === null)
    return '两点的横坐标相同，此时割线竖直。减小参数间隔，比较割线与切线的方向。';
  if (mode === 'slope' && compare)
    return chord
      ? '紫色虚线连接两个参数值对应的点。减小间隔，看割线靠近橙色切线。接近右端时，第二个点向左取。'
      : '间隔为零时两个点重合，割线不再确定。橙色切线给出极限方向。';
  if (mode === 'curve') {
    if (q.id === 'polynomial' && abs(t - turn) < 1e-10)
      return '此处二阶导数为零。左右两侧凹向不同，可以判定这是拐点。';
    if (q.orbit && v.dx > 0)
      return '沿下半圈前进，横坐标和斜率同时增大。因此二阶导数为正，曲线凹向上。';
    if (q.mode !== 'curve')
      return '比较横坐标和斜率随 t 的变化率。两者同号时凹向上，异号时凹向下。';
  }
  return q.mode === mode
    ? q.hint
    : '横向与纵向变化率共同确定切线方向。将纵向变化率除以横向变化率，得到曲线的斜率。';
}
function metrics(v, chord) {
  const row = (name, value, kind = '') =>
    '<div class="entry"><span>' +
    name +
    '</span><strong class="' +
    kind +
    '">' +
    value +
    '</strong></div>';
  const point = '(' + fmt(v.x) + ', ' + fmt(v.y) + ')';
  const m = v.vertical ? '竖直切线' : fmt(v.m, 4);
  const d = v.vertical
    ? '无定义'
    : v.end
      ? '右侧为 0'
      : v.second > 0
        ? '凹向上'
        : v.second < 0
          ? '凹向下'
          : '二阶导数为 0';
  let data = row('当前点', point, 'line');
  if (mode === 'path') {
    if (compare && q.id === 'circle') data += row('半径', fmt(hypot(v.x, v.y)));
    else data += row('横向运动', v.vertical ? '瞬时静止' : v.end || v.dx > 0 ? '向右' : '向左');
    data += row('纵向运动', v.dy === 0 ? '瞬时静止' : v.dy > 0 ? '向上' : '向下');
    $('slope').textContent = 'P ' + point;
  } else {
    data += row('横向变化率 x′(t)', fmt(v.dx, 4));
    if (mode === 'curve') {
      data +=
        row('切线斜率 m', m) +
        row('斜率变化率 m′(t)', fmt(v.rate, 4)) +
        row('二阶导数', fmt(v.second, 4));
      $('slope').textContent = d;
    } else {
      data += row('纵向变化率 y′(t)', fmt(v.dy, 4));
      if (compare)
        data += row(
          '割线斜率',
          chord ? (chord.m === null ? '竖直割线' : fmt(chord.m, 4)) : '两点重合',
        );
      data += row(v.end ? '右侧斜率' : '切线斜率', m);
      $('slope').textContent = v.vertical ? '竖直切线' : (v.end ? '右侧 m = ' : 'm ≈ ') + m;
    }
  }
  $('numbers').innerHTML = data;
  const hint = explain(v, chord);
  if ($('hint').textContent !== hint) $('hint').textContent = hint;
}
function redraw() {
  if (!q) return;
  const v = values(q, t),
    chord = adjacent(v);
  const state = { q, t, mode, compare, grid, chord };
  drawPlot($('plot'), state, v);
  if (linked) {
    drawPart($('first'), state, true);
    drawPart($('second'), state, false);
    const isPath = mode === 'path',
      isCurve = mode === 'curve';
    const display = (name, z) => name + (z === null ? ' 无定义' : ' ≈ ' + fmt(z));
    $('firstVal').textContent = isPath ? fmt(v.x) : display('x′', v.dx);
    $('secondVal').textContent = isPath
      ? fmt(v.y)
      : isCurve
        ? display('m′', v.rate)
        : display('y′', v.dy);
  }
  $('pos').textContent = label(t);
  range($('where'), fraction());
  $('where').setAttribute('aria-valuetext', label(t));
  if (!$('stepRow').hidden) {
    range($('step'), step / 0.42);
    $('stepValue').textContent = fmt(chord?.h || 0, 4);
    $('step').setAttribute('aria-valuetext', $('stepValue').textContent);
  }
  for (const el of all('[data-time]')) press(el, abs(+el.dataset.time - t) < 1e-9);
  if (q.table) {
    for (const el of all('#sampleTable [data-col]')) {
      const i = +el.dataset.col,
        at = tableTimes[i];
      const revealed = at <= t + 1e-8;
      el.textContent = revealed ? fmt(q.point(at)[+el.dataset.part]) : '·';
      el.classList.toggle('dim', !revealed);
      el.classList.toggle('active', abs(at - t) < 1e-8);
    }
  }
  metrics(v, chord);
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
  playing = true;
  stamp = performance.now();
  if (fraction() >= 0.99999) t = q.interval[0];
  icon($('moveBtn'), 'pause');
  frame = requestAnimationFrame(tick);
}
function tick(now) {
  if (!playing) return;
  if ($('helpBox').open) stamp = now;
  if (now - stamp > 28) {
    t = min(q.interval[1], t + (min(100, now - stamp) * goLength()) / 11000);
    stamp = now;
    redraw();
    if (t >= q.interval[1]) {
      stop();
      return;
    }
  }
  frame = requestAnimationFrame(tick);
}
function seek(s, snap = 0) {
  stop();
  const [l, r] = q.interval;
  let next = clamp(s, l, r);
  if (snap) {
    const near = [...q.marks, ...(q.table ? tableTimes : []), l, r].find(
      (x) => abs(x - next) < snap * goLength(),
    );
    if (near !== undefined) next = near;
  }
  t = next;
  redraw();
}
$('moveBtn').onclick = play;
$('where').oninput = (e) => seek(q.interval[0] + (goLength() * e.target.value) / 10000, 0.001);
$('step').oninput = (e) => {
  stop();
  step = (0.42 * e.target.value) / 1000;
  redraw();
};
$('compare').onclick = () => {
  compare = !compare;
  configure();
};
$('linked').onclick = () => {
  linked = !linked;
  configure();
};
for (const btn of all('[data-mode]')) btn.onclick = () => setMode(btn.dataset.mode);
for (const svg of all('.drawing svg')) {
  const move = (e) => seek(pointer(svg, e, q, t, svg.id === 'plot'), 0.008);
  svg.onpointerdown = (e) => {
    svg.setPointerCapture(e.pointerId);
    move(e);
  };
  svg.onpointermove = (e) => {
    if (svg.hasPointerCapture(e.pointerId)) move(e);
  };
}
$('reveal').onclick = () => {
  const show = $('solution').hidden;
  $('solution').hidden = !show;
  $('reveal').setAttribute('aria-expanded', String(show));
  fit();
  if (show) requestAnimationFrame(() => $('solution').scrollIntoView({ block: 'nearest' }));
};
$('gridBtn').onclick = () => {
  grid = !grid;
  press($('gridBtn'), grid);
  redraw();
};
$('reset').onclick = init;
$('helpBtn').onclick = () => $('helpBox').showModal();
$('close').onclick = () => $('helpBox').close();
$('focusBtn').onclick = () => {
  const on = document.body.classList.toggle('focus');
  press($('focusBtn'), on);
  if (on) scrollTo(0, 0);
  requestAnimationFrame(redraw);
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
    goto(list[(list.findIndex((s) => s.hash === q.hash) + delta + list.length) % list.length].hash);
  };
  const action = {
    ' ': () => play(),
    g: () => $('gridBtn').click(),
    h: () => $('focusBtn').click(),
    f: () => $('fullBtn').click(),
    0: init,
    arrowleft: () => move(-1),
    arrowright: () => move(1),
  }[k];
  if (action) {
    e.preventDefault();
    if (!e.repeat) action();
  }
});
window.addEventListener('hashchange', init);
new ResizeObserver(() => {
  fit();
  redraw();
}).observe($('plot'));
init();
document.fonts.ready.then(fit);
