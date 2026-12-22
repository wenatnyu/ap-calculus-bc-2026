import { resolve, chapters, model, snapshot, minus, norm } from './models.js';
import { draw, timeline, locate, clamp, fmt, pair } from './plots.js';
const $ = (id) => document.getElementById(id);
const all = (selector) => [...document.querySelectorAll(selector)];
const math = (s) => katex.renderToString(s, { throwOnError: true });
const T = String.raw,
  eq = (s) => '<div class="eq">' + math(T`\displaystyle ${s}`) + '</div>';
const press = (el, active) => el.setAttribute('aria-pressed', String(active));
const { min, round, abs } = Math;
function icon(el, id) {
  if (el.dataset.icon === id && el.firstElementChild) return;
  el.setAttribute('aria-label', el.title);
  el.dataset.icon = id;
  el.innerHTML = `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
}
for (const e of all('[data-icon]')) icon(e, e.dataset.icon);
function fit() {
  for (const el of all('.eq,.legend .name')) {
    el.style.fontSize = '';
    if (el.clientWidth && el.scrollWidth > el.clientWidth + 1)
      el.style.fontSize = (97 * el.clientWidth) / el.scrollWidth + '%';
  }
}
let q,
  m,
  t,
  mode,
  A,
  B,
  c,
  variant,
  grid = true,
  playing = false,
  frame = 0,
  stamp = 0;
const rows = () => chapters[q.topic];
function go(hash) {
  history.replaceState(null, '', hash);
  init();
  if (innerWidth <= 900) scrollTo(0, 0);
}
function navigation() {
  $('title').textContent = q.title;
  document.title = q.topic + ' · ' + q.title + ' | 向量运动实验室';
  $('num').textContent = q.topic + '　·　' + q.label;
  $('num').href = $('back').href = '../unit-9-notes/' + q.topic + '.html#q-' + q.group;
  for (const btn of all('[data-topic]')) {
    const topic = btn.dataset.topic;
    press(btn, q.topic === topic);
    btn.onclick = () => {
      if (q.topic !== topic) go(chapters[topic][0].hash);
    };
  }
  const group = (list) =>
    '<div class="subrow">' +
    list
      .map(
        (row) =>
          `<button data-hash="${row.hash}" title="${row.title}" aria-label="${row.label} ${row.title}" aria-pressed="${row.hash === q.hash}">${row.label}</button>`,
      )
      .join('') +
    '</div>';
  const cut = q.topic === '9.4' ? 4 : 5;
  $('questions').innerHTML =
    group(rows().slice(0, cut)) + (rows().length > cut ? group(rows().slice(cut)) : '');
  for (const btn of all('[data-hash]')) btn.onclick = () => go(btn.dataset.hash);
  $('solution').innerHTML = q.solution.map(eq).join('');
  $('solution').hidden = true;
  $('reveal').setAttribute('aria-expanded', 'false');
  $('questions').closest('aside').scrollTop = 0;
  $('parameter').textContent = q.arrow ? '平移' : q.topic === '9.6' ? '时间 t' : '参数 t';
  $('constants').hidden = !q.initial;
  $('variants').hidden = !q.variants;
  $('settings').hidden = !q.variants && !q.initial;
  $('cx').innerHTML = q.assumed ? 'x₀' : 'C₁';
  $('cy').innerHTML = q.assumed ? 'y₀' : 'C₂';
  $('variants').replaceChildren();
  if (q.variants)
    for (const [i, item] of q.variants.entries()) {
      action('variants', item.name, () => {
        stop();
        variant = i;
        setup();
      });
    }
  $('marks').replaceChildren();
  const [a, b] = q.interval;
  if (q.arrow) {
    mark('原位置', 0);
    mark('移至原点', 1);
    action('marks', '反向', () => {
      stop();
      [A, B] = [B, A];
      redraw();
    });
  } else {
    const stops = q.marks || [
      ['起点', a],
      [a < 0 ? 't = 0' : '中点', a < 0 ? 0 : (a + b) / 2],
      ['终点', b],
    ];
    for (const [label, value] of stops) mark(label, value);
  }
}
function mark(label, value) {
  const button = action('marks', label, () => seek(value));
  button.dataset.value = value;
}
function action(id, title, fn) {
  const btn = document.createElement('button');
  btn.textContent = title;
  btn.onclick = fn;
  $(id).append(btn);
  return btn;
}
function init() {
  stop();
  q = resolve(location.hash);
  A = [1, 2];
  B = [5, 4];
  mode = q.mode;
  t = q.start;
  c = q.initial?.slice();
  variant = 0;
  grid = true;
  press($('gridBtn'), grid);
  navigation();
  setup();
}
function range(el, v) {
  el.value = v;
  el.style.setProperty('--pct', (100 * (v - el.min)) / (el.max - el.min) + '%');
}
const key = (color, label) => '<span style="--tone:var(--' + color + ')">' + label + '</span>';
const times = (k) => (k === 1 ? '' : ' ×' + fmt(k));
const names = {
  vectors: '向量',
  components: '分量',
  tangent: '切线',
  distance: '路程',
  change: '位移',
  slide: '平移',
  legs: '分解',
};
function setup() {
  m = model(q, variant, c);
  const options = { 9.4: 'tangent', 9.5: 'change', 9.6: 'distance' };
  const modes = m.arrow
    ? ['slide', 'legs']
    : m.scalar
      ? ['tangent']
      : ['vectors', 'components', options[q.topic]];
  if (!modes.includes(mode)) mode = m.mode;
  $('modes').replaceChildren();
  for (const key of modes) {
    const button = action('modes', names[key], () => {
      mode = key;
      updateView();
    });
    button.dataset.mode = key;
  }
  all('#variants button').forEach((btn, i) => press(btn, i === variant));
  $('expression').innerHTML = (m.sample ? '示例　' : '') + math(m.formula);
  $('principle').innerHTML = (m.operands ? eq(m.operands) : '') + eq(m.law);
  if (c) {
    range($('xOffset'), c[0]);
    range($('yOffset'), c[1]);
    $('xNum').textContent = fmt(c[0]);
    $('yNum').textContent = fmt(c[1]);
  }
  updateView();
}
function size() {
  const el = $('charts');
  el.classList.toggle('side', el.clientWidth >= 470 && el.clientWidth / el.clientHeight >= 1.25);
}
function caption() {
  if (m.arrow) return '向量的长度';
  if (m.scalar) return '点积求导';
  if (m.variants) return q.topic === '9.4' ? '示例向量' : '速率与点积';
  if (c) return m.assumed ? '示例起点' : '积分常数与原函数';
  if (mode === 'distance') return '路程与速率';
  if (mode === 'tangent') return '切线与斜率';
  if (q.topic === '9.5') return '速度与位移';
  return q.topic === '9.6' ? '位置与运动' : '位置与导向量';
}
function updateView() {
  for (const btn of all('[data-mode]')) press(btn, btn.dataset.mode === mode);
  const distance = mode === 'distance',
    coords = mode === 'components',
    change = mode === 'change';
  const compare = coords || distance || change;
  $('secondary').hidden = !compare;
  $('charts').classList.toggle('split', compare);
  $('components').innerHTML = distance
    ? key('teal', '速率 ‖v‖')
    : key('teal', '水平速度 x′') + key('violet', '竖直速度 y′');
  let hint = m.hint;
  if (c && norm(minus(c, q.initial)) > 0.00001) {
    hint = '浅色虚线为初始轨迹。位置发生了平移，给定时刻的速度保持不变。按 0 还原。';
  } else if (m.scalar) {
    hint = '点积得到标量 w。横坐标是参数 t，橙线的斜率为点积的导数。';
  } else if (q.variants && q.topic === '9.4') {
    hint = '切换运算法则并拖动参数。橙色箭头给出新向量函数的导向量。';
  } else if (distance && !m.variants && q.group !== 6) {
    hint = '虚线连接起点和动点，表示位移。速率图下的面积等于已走过的路程。';
  } else if (change) {
    hint = '分别累加水平和竖直速度图下的有向面积，所得两个数恰好是位移向量的分量。';
  } else if (q.topic === '9.4' && q.group === 3 && !coords) {
    hint = '速度箭头始终沿着轨迹的切线方向。选「分量」查看两个分量怎样随参数变化。';
  }
  $('hint').textContent = hint;
  $('caption').textContent = caption();
  let labels = key('blue', m.arrow ? '原向量' : m.scalar ? '点积' : '轨迹');
  if (m.arrow) labels += key('orange', '平移副本');
  else if (m.scalar) labels += key('orange', '切线');
  else {
    if (mode === 'vectors') labels += key('teal', '位置');
    if ((distance && !m.variants) || change) labels += key('violet', '位移');
    if (!distance || m.variants)
      labels += key(
        'orange',
        (m.chain ? '2r′(2t)' : q.topic === '9.4' ? '导向量' : '速度') + times(m.scales[0]),
      );
    if (m.chain) labels += key('violet', 'r′(2t)' + times(m.scales[0]));
    if (m.a && (mode === 'vectors' || (distance && m.variants)))
      labels += key('violet', '加速度' + times(m.scales[1]));
  }
  $('legend').innerHTML = labels;
  size();
  redraw();
  fit();
}
const row = (name, v) =>
  '<div class="entry"><span>' + name + '</span><strong>' + v + '</strong></div>';
const loc = (p) => '(' + p.map((z) => fmt(z)).join(', ') + ')';
function redraw() {
  if (!m) return;
  const [a, b] = m.interval;
  const s = m.arrow ? null : snapshot(m, t);
  const state = { q, m, t, s, A, B, c, mode, grid };
  draw($('plot'), state);
  if (!$('secondary').hidden) timeline($('timeline'), state);
  range($('where'), round((10000 * (t - a)) / (b - a)));
  for (const button of all('#marks [data-value]')) {
    const active = abs(t - Number(button.dataset.value)) < 1e-8;
    if (button.getAttribute('aria-pressed') !== String(active)) press(button, active);
  }
  $('pos').textContent = m.arrow ? round(t * 100) + '%' : fmt(t, 4);
  $('where').setAttribute('aria-valuetext', $('pos').textContent);
  let entries, summary;
  if (m.arrow) {
    const v = minus(B, A);
    $('bounds').textContent = pair(v);
    entries =
      row('起点 A', loc(A)) +
      row('终点 B', loc(B)) +
      row('分量', pair(v)) +
      row('模长', fmt(norm(v), 4));
    summary = '‖v‖ ≈ ' + fmt(norm(v));
  } else {
    const { p, v, a: acc, speed, product, travel, change } = s;
    const slope = abs(v[0]) < 1e-10 ? (abs(v[1]) < 1e-10 ? '需另判' : '竖直') : fmt(v[1] / v[0], 5);
    $('bounds').textContent = m.scalar ? 'w ≈ ' + fmt(p[1]) : 'P ' + loc(p);
    entries = row('位置', pair(p, 4)) + row(q.topic === '9.4' ? '导向量' : '速度', pair(v, 4));
    summary = '‖v‖ ≈ ' + fmt(speed, 4);
    if (m.scalar) {
      summary = 'w′ ≈ ' + fmt(v[1]);
      entries =
        row('点积', fmt(p[1])) +
        row('第一项 r′ · s', fmt(3 * t)) +
        row('第二项 r · s′', fmt(t)) +
        row('导数 w′', fmt(v[1]));
    } else if (q.topic === '9.4') {
      if (m.chain) entries += row('先求导 r′(2t)', pair(scaleHalf(v)));
      entries += row('切线斜率', slope) + row('导向量的模', fmt(speed, 4));
      if (mode === 'tangent') summary = slope === '竖直' ? '竖直切线' : '斜率 ' + slope;
    } else if (q.topic === '9.5') {
      if (c) entries += row('位置 r(0)', pair(m.r(0)));
      entries += row('位移 (' + fmt(a) + ' → t)', pair(change, 4));
      if (mode === 'change' || m.odd) summary = 'Δr ' + pair(change);
    } else if (mode === 'distance' && !m.variants) {
      entries +=
        row('位移', pair(change)) +
        row('位移的模', fmt(norm(change), 4)) +
        row('路程', fmt(travel, 6));
      summary = 'D ≈ ' + fmt(travel);
    } else {
      entries += row('加速度', pair(acc, 4)) + row('速率', fmt(speed, 6));
      if (m.assumed) {
        const state = (v[0] > 0 ? '右' : '左') + (abs(v[1]) < 1e-10 ? '' : v[1] > 0 ? '上' : '下');
        summary = '向' + state;
        entries += row('方向', summary);
      } else {
        entries += row('点积 v · a', fmt(product, 5));
        if (m.variants) {
          if (mode === 'distance') entries += row('路程', fmt(travel, 5));
          summary =
            abs(speed) < 1e-10
              ? '瞬时静止'
              : abs(product) < 1e-10
                ? '变化率为零'
                : product > 0
                  ? '速率增大'
                  : '速率减小';
          entries += row('速率变化率', abs(speed) < 1e-10 ? '需另判' : fmt(product / speed, 4));
        }
      }
    }
  }
  $('numbers').innerHTML = entries;
  $('slope').textContent = summary;
}
function scaleHalf(v) {
  return v.map((z) => z / 2);
}
function stop() {
  playing = false;
  cancelAnimationFrame(frame);
  icon($('moveBtn'), 'play');
}
function seek(value) {
  stop();
  t = clamp(value, ...m.interval);
  redraw();
}
function tick(now) {
  if (!playing) return;
  if ($('helpBox').open) stamp = now;
  if (now - stamp > 30) {
    const [a, b] = m.interval;
    t = min(b, t + ((b - a) * min(now - stamp, 100)) / (m.arrow ? 4000 : 11500));
    stamp = now;
    redraw();
    if (t >= b) {
      stop();
      return;
    }
  }
  frame = requestAnimationFrame(tick);
}
function play() {
  if (playing) return stop();
  const [a, b] = m.interval;
  if (t >= b) t = a;
  playing = true;
  stamp = performance.now();
  icon($('moveBtn'), 'pause');
  frame = requestAnimationFrame(tick);
}
$('moveBtn').onclick = play;
$('where').oninput = (e) => {
  const [a, b] = m.interval;
  seek(a + ((b - a) * e.target.value) / 10000);
};
for (const [i, id] of ['xOffset', 'yOffset'].entries()) {
  $(id).oninput = (e) => {
    stop();
    c[i] = +e.target.value;
    setup();
  };
}
for (const svg of all('.drawing svg')) {
  let grab;
  function shift(e) {
    const p = locate(svg, e, grab);
    if (p === undefined) return;
    if (!m.arrow) {
      seek(p);
      return;
    }
    stop();
    grab = p.key;
    if (grab === 'A') A = p.value;
    else B = p.value;
    redraw();
  }
  svg.onpointerdown = (e) => {
    svg.setPointerCapture(e.pointerId);
    grab = null;
    shift(e);
  };
  svg.onpointermove = (e) => {
    if (svg.hasPointerCapture(e.pointerId)) shift(e);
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
    go(list[(list.findIndex((s) => s.hash === q.hash) + delta + list.length) % list.length].hash);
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
  size();
  redraw();
  fit();
}).observe($('plot'));
init();
document.fonts.ready.then(fit);
