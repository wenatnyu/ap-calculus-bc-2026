import { resolve, chapters, compute, solutions } from './models.js';
import { draw, pointer, fmt } from './plots.js';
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
  a,
  b,
  c,
  fraction,
  mode,
  stats,
  playing = false,
  grid = true,
  direction = 1,
  stamp = 0,
  frame = 0;
const rows = () => chapters[q.edition];
const goto = (hash) => {
  history.replaceState(null, '', hash);
  init();
};
function navigation() {
  const long = q.edition === 'long';
  $('num').textContent = q.topic + '　·　' + q.label;
  $('num').href = $('back').href =
    '../' + (long ? 'long-unit-9-notes/' : 'unit-8-notes/') + q.topic + '.html#q-' + q.group;
  $('title').textContent = q.title;
  document.title = q.topic + ' · ' + q.title + ' | 平均值实验室';
  for (const id of ['long', 'standard']) {
    press($(id), id === q.edition);
    $(id).onclick = () => {
      if (id === q.edition) return;
      const target = chapters[id].find((s) => s.label === q.label) || chapters[id][1];
      goto(target.hash);
    };
  }
  const buttons = (list) =>
    '<div class="subrow">' +
    list
      .map(
        (s) =>
          `<button data-hash="${s.hash}" aria-pressed="${q.hash === s.hash}" aria-label="${s.label} ${s.title}" title="${s.title}">${s.label}</button>`
      )
      .join('') +
    '</div>';
  $('questions').innerHTML = buttons(rows().slice(0, -4)) + buttons(rows().slice(-4));
  all('[data-hash]').forEach((el) => (el.onclick = () => goto(el.dataset.hash)));
  $('expression').innerHTML =
    (['回顾', '定义', '定理'].includes(q.label) ? '示例　' : '') + math(q.formula);
  $('primitive').innerHTML = math(tex`A(${q.variable})=\int_a^{${q.variable}}${q.name}(u)\,du`);
  $('solution').innerHTML =
    (q.label === '回顾' && !long
      ? eq(tex`k\text{ between }f(a),f(b)\Rightarrow \exists c\in[a,b]:f(c)=k`)
      : '') + solutions[q.label].map(eq).join('');
  for (const el of [$('from'), $('to')]) {
    el.min = q.range[0];
    el.max = q.range[1];
  }
}
function init() {
  stop();
  q = resolve(location.hash);
  a = q.left;
  b = q.right;
  $('solution').hidden = true;
  $('reveal').setAttribute('aria-expanded', 'false');
  $('questions').closest('aside').scrollTop = 0;
  navigation();
  setMode(q.mode);
}
function setMode(next) {
  stop();
  mode = next;
  direction = 1;
  const proof = mode === 'proof',
    slope = mode === 'slope',
    avg = mode === 'avg',
    ivt = mode === 'ivt',
    n = q.name;
  $('proof').hidden = !proof;
  $('charts').classList.toggle('split', proof);
  all('[data-mode]').forEach((e) =>
    press(
      e,
      e.dataset.mode === mode ||
        (e.dataset.mode === 'avg' && mode === 'point') ||
        (e.dataset.mode === 'slope' && ivt)
    )
  );
  $('parameter').textContent = avg ? '等积变形' : ivt ? '目标值 k' : '动点 c';
  $('caption').textContent = {
    avg: '有向面积 ÷ 区间长度',
    point: '曲线与平均线的交点',
    proof: '对累积函数用中值定理',
    slope: '割线斜率与切线斜率',
    ivt: '连续函数的介值定理',
  }[mode];
  const rule = tex`${n}_{\rm avg}=\frac{1}{b-a}\int_a^b ${n}(u)\,du`;
  $('principle').innerHTML = {
    avg: eq(rule),
    point: eq(rule) + eq(tex`${n}(c)=${n}_{\rm avg},\qquad a<c<b`),
    proof: eq(tex`A'(c)=\frac{A(b)-A(a)}{b-a}`) + eq(tex`${n}(c)=\frac{1}{b-a}\int_a^b ${n}(u)\,du`),
    slope: eq(tex`${n}'(c)=\frac{${n}(b)-${n}(a)}{b-a}`),
    ivt: eq(tex`${n}(c)=k,\qquad a\leq c\leq b`),
  }[mode];
  const legend = (entries) =>
    entries
      .map(
        ([tone, s, paint]) => `<span class="${paint ? 'paint' : ''}" style="--tone:${tone}">${s}</span>`
      )
      .join('');
  const level = ['#086961', '平均高度'],
    positive = ['#35a18b', '超出', true],
    negative = ['#dd6c5d', '不足', true],
    tangent = ['#c15417', '切线'];
  $('legend').innerHTML = legend(
    avg
      ? [['#35a18b', '正贡献', true], ['#dd6c5d', '负贡献', true], level]
      : slope
        ? [['#5343a0', '割线'], tangent]
        : ivt
          ? [
              ['#086961', '目标高度'],
              ['#c15417', '对应点'],
            ]
          : proof
            ? [['#086961', '平均值与割线斜率'], tangent]
            : [positive, negative, level]
  );
  const action = (name, id) => `<button id="${id}">${name}</button>`;
  $('marks').innerHTML = avg
    ? action('原曲线', 'original') + action('矩形', 'rectangle') + action('中值点', 'find')
    : ivt
      ? action('介值定理', 'iv') + action('割线', 'secant')
      : slope
        ? action('平行点', 'find') + action('介值定理', 'iv')
        : action('中值点', 'find') + (proof ? action('看平均值', 'area') : action('等积变形', 'area'));
  if ($('original')) $('original').onclick = () => seek(0);
  if ($('rectangle')) $('rectangle').onclick = () => seek(1);
  if ($('area')) $('area').onclick = () => setMode('avg');
  if ($('iv')) {
    $('iv').onclick = () => setMode('ivt');
    press($('iv'), ivt);
  }
  if ($('secant')) $('secant').onclick = () => setMode('slope');
  if ($('find')) $('find').onclick = locate;
  fraction = avg ? 0 : ivt ? 0.5 : 0.33;
  recalc();
  if (mode === 'point' || proof || slope) atHit(0);
  redraw();
  fit();
}
function atHit(i) {
  if (!stats.hits.length) return;
  c = clamp(stats.hits[i], a, b);
  fraction = (c - a) / (b - a);
}
function locate() {
  stop();
  if (mode === 'avg' || mode === 'ivt') {
    setMode('point');
    return;
  }
  const i = stats.hits.findIndex((t) => abs(t - c) < 1e-6);
  atHit((i + 1) % stats.hits.length);
  redraw();
}
function recalc() {
  stats = compute(q, a, b, mode, fraction);
  c = mode === 'ivt' ? clamp(stats.hits[0] ?? a, a, b) : a + fraction * (b - a);
}
function seek(t) {
  stop();
  fraction = clamp(t);
  recalc();
  redraw();
}
function change(edge, v) {
  stop();
  const n = round(v * 20) / 20;
  if (edge === 'a') a = clamp(n, q.range[0], b - 0.2);
  else b = clamp(n, a + 0.2, q.range[1]);
  a = +a.toFixed(2);
  b = +b.toFixed(2);
  recalc();
  if (mode === 'point' || mode === 'proof' || mode === 'slope') atHit(0);
  redraw();
}
function range(el, v) {
  el.value = v;
  el.style.setProperty('--pct', (100 * (v - el.min)) / (el.max - el.min) + '%');
}
function redraw() {
  if (!q) return;
  const { avg, rate, hits, sum, width, diff, target } = stats;
  const state = { q, a, b, c, mode, grid, mix: fraction };
  draw($('plot'), state, stats);
  if (mode === 'proof') draw($('accumulation'), state, stats, true);
  range($('from'), a);
  range($('to'), b);
  $('left').textContent = fmt(a);
  $('right').textContent = fmt(b);
  range($('where'), round(10000 * fraction));
  const ivt = mode === 'ivt',
    area = mode === 'avg',
    slope = mode === 'slope',
    proof = mode === 'proof';
  const at = hits.some((t) => abs(c - t) < 1e-6);
  const loc = hits.map((v) => fmt(v)).join('，');
  const metric = slope ? q.d(c) : q.f(c);
  const unit = slope ? q.rate : q.unit;
  const names = { avg: '平均值', point: '平均值', slope: '平均变化率', proof: '平均值', ivt: '目标值' };
  $('bounds').textContent = '[' + fmt(a) + ', ' + fmt(b) + ']';
  $('pos').textContent = area ? round(fraction * 100) + '%' : fmt(ivt ? target : c, 4);
  $('where').setAttribute('aria-valuetext', $('pos').textContent);
  $('total').textContent = 'A′(c) ≈ ' + fmt(q.f(c));
  $('slope').textContent = names[mode] + ' ≈ ' + fmt(target) + (unit ? ' ' + unit : '');
  if ($('original')) {
    press($('original'), fraction === 0);
    press($('rectangle'), fraction === 1);
  }
  if ($('find')) {
    press($('find'), !area && at);
    $('find').textContent = area
      ? '中值点'
      : at && hits.length > 1
        ? '下一个 c'
        : slope
          ? '平行点'
          : '中值点';
  }
  const row = (name, v) => `<div class="entry"><span>${name}</span><strong>${v}</strong></div>`;
  const result = row(names[mode], fmt(target, 4) + ' ' + unit);
  $('numbers').innerHTML = area
    ? row('有向面积', fmt(sum, 4)) + row('区间长度', fmt(width)) + result
    : ivt
      ? row('两端函数值', fmt(q.f(a)) + '，' + fmt(q.f(b))) + row('交点横坐标', loc) + result
      : slope
        ? row('端点差', fmt(diff)) +
          row('割线斜率', fmt(rate, 4)) +
          row('切线斜率', fmt(metric, 4) + ' ' + unit)
        : row(proof ? '割线斜率' : '平均高度', fmt(avg, 4)) +
          row('中值点 c', loc) +
          row(proof ? '切线斜率' : q.name + '(c)', fmt(metric, 4) + ' ' + unit);
  const original = abs(a - q.left) < 1e-6 && abs(b - q.right) < 1e-6;
  let hint = '';
  if (area) {
    hint = '拖动变形滑块，观察高处降低、低处升高。每一步的有向面积都相同。';
    if (q.id === 'waist')
      hint = '当前函数表示腰围的变化率。横轴下的部分计为负值，负的平均值表示总体减小。角度使用弧度。';
    if (q.id === 'ball') hint = '平均高度的单位是英尺。切换到平均变化率，看同一段时间内的平均速度。';
  } else if (ivt)
    hint = '让目标高度在两个端点的函数值之间移动。函数在闭区间上连续，所以至少有一个点达到这个高度。';
  else if (slope) hint = '曲线在闭区间上连续，开区间内可导。拖动橙点，找到切线与割线平行的位置。';
  else if (proof)
    hint =
      '上图的函数连续，累积函数 A 的导数就等于上图的函数值。下图的两线平行时，切线斜率等于区间平均值。';
  else if (original && q.id === 'parabola')
    hint = '灰色叉号在区间外。两个代数根中，只有正根位于给定区间。试着把左端拖到 −3。';
  else hint = '平均线以上的面积刚好补足下方的缺口。连续性保证至少有一个内部点达到平均值。';
  if (!original) hint += ' 按 0 恢复原题。';
  if ($('hint').textContent !== hint) $('hint').textContent = hint;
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
  direction = fraction >= 1 ? -1 : 1;
  icon($('moveBtn'), 'pause');
  frame = requestAnimationFrame(tick);
}
function tick(t) {
  if (!playing) return;
  if ($('helpBox').open) stamp = t;
  if (t - stamp >= 30) {
    fraction = clamp(fraction + (direction * min(80, t - stamp)) / (mode === 'avg' ? 3700 : 7200));
    stamp = t;
    recalc();
    redraw();
    if (fraction === 1 || fraction === 0) {
      if (mode === 'avg') {
        stop();
        return;
      }
      direction *= -1;
    }
  }
  frame = requestAnimationFrame(tick);
}
$('moveBtn').onclick = play;
$('where').oninput = (e) => seek(+e.target.value / 10000);
$('from').oninput = (e) => change('a', +e.target.value);
$('to').oninput = (e) => change('b', +e.target.value);
all('[data-mode]').forEach((btn) => (btn.onclick = () => setMode(btn.dataset.mode)));
for (const svg of all('.drawing svg')) {
  let edge;
  function move(e) {
    const value = pointer(svg, e, false).value;
    if (edge) {
      change(edge, value);
      return;
    }
    if (mode === 'avg') setMode('point');
    if (mode === 'ivt') {
      const diff = q.f(b) - q.f(a);
      if (abs(diff) > 1e-10) seek((q.f(clamp(value, a, b)) - q.f(a)) / diff);
    } else {
      const t = stats.hits.find((t) => abs(t - value) < 0.012 * (b - a)) ?? value;
      seek((t - a) / (b - a));
    }
  }
  svg.onpointerdown = (e) => {
    edge = pointer(svg, e, true).edge;
    svg.setPointerCapture(e.pointerId);
    if (!edge) move(e);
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
      document.fullscreenElement || document.webkitFullscreenElement ? 'shrink' : 'expand'
    )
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
    c: locate,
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
new ResizeObserver(redraw).observe($('plot'));
init();
document.fonts.ready.then(fit);
