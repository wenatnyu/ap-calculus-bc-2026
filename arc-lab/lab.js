import {
  chapters,
  resolve,
  cart,
  param,
  steps,
  partition,
  speed,
  length,
  chord,
} from './models.js';
import { draw, fmt, position } from './plots.js';
const $ = (id) => document.getElementById(id),
  all = (s) => [...document.querySelectorAll(s)];
const { hypot, abs, min, max, round, floor, PI } = Math;
const T = String.raw;
const math = (s) => katex.renderToString(s, { throwOnError: true });
const eq = (s) => '<div class="eq">' + math(T`\displaystyle ` + s) + '</div>';
const press = (el, on) => el.setAttribute('aria-pressed', String(on));
function icon(el, id) {
  if (el.dataset.icon === id && el.firstElementChild) return;
  el.dataset.icon = id;
  el.setAttribute('aria-label', el.title);
  el.innerHTML = '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
}
all('button[data-icon]').forEach((e) => icon(e, e.dataset.icon));
function fit() {
  for (const el of all('.eq,.legend .name')) {
    el.style.fontSize = '';
    if (el.clientWidth && el.scrollWidth > el.clientWidth + 1)
      el.style.fontSize = (97 * el.clientWidth) / el.scrollWidth + '%';
  }
}
let q,
  mode,
  n,
  p,
  t,
  i,
  end,
  step,
  showDirect,
  showTangent,
  grid = true,
  playing = false,
  frame,
  stamp,
  phase;
const rows = () => chapters[q.topic];
function goto(hash) {
  history.replaceState(null, '', hash);
  init();
}
const state = () => ({ q, mode, n, p, t, i, end, grid, showDirect, showTangent });
const minN = () => (q.id === 'circle' ? 3 : 1);
const angle = (y) => {
  const k = y / PI;
  if (abs(k - round(k)) < 1e-7)
    return round(k) === 0 ? '0' : (round(k) === 1 ? '' : String(round(k))) + 'π';
  if (abs(k * 2 - round(k * 2)) < 1e-7)
    return (round(k * 2) === 1 ? '' : String(round(k * 2))) + 'π/2';
  return fmt(y, 4);
};
const pretty = (y) => (['circle', 'sine'].includes(q.id) ? angle(y) : fmt(y, 4));
function init() {
  stop();
  q = resolve(location.hash);
  n = q.n;
  end = q.b;
  step = q.step;
  i = q.id === 'cubic' ? (step === 1 ? n - 1 : 2) : 0;
  t = q.a + (q.b - q.a) * (q.id === 'circle' ? 0.75 : q.id === 'line' ? 1 : 0.7);
  grid = true;
  press($('gridBtn'), true);
  for (const el of all('[data-topic]')) {
    press(el, el.dataset.topic === q.topic);
    el.onclick = () => {
      if (el.dataset.topic !== q.topic) goto(chapters[el.dataset.topic][0].hash);
    };
  }
  $('title').textContent = q.title;
  document.title = q.topic + ' · ' + q.title + ' | 弧长实验室';
  $('num').textContent = q.topic + '　·　' + q.label;
  $('num').href = $('back').href =
    '../unit-' + q.topic[0] + '-notes/' + q.topic + '.html#q-' + q.group;
  $('questions').innerHTML =
    '<div class="subrow">' +
    rows()
      .map(
        (v) =>
          `<button data-hash="${v.hash}" title="${v.title}" aria-label="${v.label} ${v.title}" aria-pressed="${v === q}">${v.label}</button>`,
      )
      .join('') +
    '</div>';
  for (const e of all('[data-hash]')) e.onclick = () => goto(e.dataset.hash);
  $('expression').innerHTML = (q.example ? '示例　' : '') + math(q.formula);
  $('solution').innerHTML = q.solution.map(eq).join('');
  $('solution').hidden = true;
  $('reveal').setAttribute('aria-expanded', 'false');
  $('questions').closest('aside').scrollTop = 0;
  $('count').min = minN();
  $('steps').innerHTML = step
    ? steps
        .map((row, j) =>
          (q.step === 1 ? j < 6 : j >= 6)
            ? `<button data-step="${j + 1}" title="证明第 ${j + 1} 步">${j + 1}</button>`
            : '',
        )
        .join('')
    : '';
  for (const btn of all('[data-step]'))
    btn.onclick = () => {
      step = +btn.dataset.step;
      setMode(stepMode(step));
    };
  p = partition(q, n);
  setMode(q.mode);
}
function labels(items) {
  $('legend').innerHTML = items
    .map(
      ([name, tone, cls]) =>
        `<span style="--tone:var(--${tone})" class="${cls || ''}">${name}</span>`,
    )
    .join('');
}
function layout() {
  const split = mode !== 'sum';
  const side =
    split &&
    $('charts').clientWidth > 525 &&
    (['circle', 'line', 'exact'].includes(q.id) ||
      mode === 'detail' ||
      $('charts').clientHeight < 260);
  $('charts').classList.toggle('side', side);
}
function stepMode(number) {
  return number === 11 ? 'integral' : number === 7 ? 'sum' : 'detail';
}
function setMode(next) {
  stop();
  if (step && next !== stepMode(step)) step = null;
  mode = next;
  const detail = next === 'detail',
    integral = next === 'integral',
    sum = next === 'sum',
    circle = q.id === 'circle';
  if (!integral && end > q.b) {
    end = q.b;
    t = min(t, end);
  }
  showTangent = integral ? q.variable === 't' : detail && !!q.points && (!step || step >= 8);
  showDirect = integral;
  $('proof').hidden = sum;
  $('proof').classList.toggle('detail', detail);
  $('charts').classList.toggle('split', !sum);
  $('polygons').hidden = !detail;
  $('settings').hidden = !detail && !q.step;
  for (const el of all('[data-mode]')) press(el, el.dataset.mode === mode);
  for (const el of all('[data-step]')) press(el, +el.dataset.step === step);
  $('parameter').textContent = sum ? '分段数 n' : detail ? '第 i 段' : '动点 ' + q.variable;
  $('primitive').innerHTML = detail
    ? '局部放大'
    : math((q.variable === 'x' ? T`\frac{ds}{dx}=` : 'v(t)=') + q.rate);
  $('marks').replaceChildren();
  const btn = (id, text, act) => {
    const el = document.createElement('button');
    el.id = id;
    el.textContent = text;
    el.onclick = () => {
      stop();
      act();
      redraw();
      fit();
    };
    $('marks').append(el);
  };
  if (integral) {
    btn('start', '起点', () => {
      t = q.a;
    });
    btn('finish', '终点', () => {
      t = end;
    });
    if (circle)
      btn('twice', '两圈', () => {
        end = end === q.b ? q.b * 2 : q.b;
        t = q.a;
        lesson();
      });
    btn('direct', '连线', () => {
      showDirect = !showDirect;
      lesson();
    });
    btn('tangent', '切向', () => {
      showTangent = !showTangent;
      lesson();
    });
  } else {
    btn('half', '减半', () => divide(max(minN(), floor(n / 2))));
    btn('double', '加倍', () => divide(min(128, n * 2)));
    if (detail && q.points)
      btn('parallel', '平行切线', () => {
        showTangent = !showTangent;
        lesson();
      });
    if (sum)
      btn('direct', '端点连线', () => {
        showDirect = !showDirect;
        lesson();
      });
  }
  layout();
  lesson();
  redraw();
  fit();
}
function lesson() {
  const sum = mode === 'sum',
    integral = mode === 'integral',
    detail = mode === 'detail';
  const mvt = showTangent && detail;
  const second = end > q.b;
  const keys = integral
    ? [
        [second ? '第一圈' : '已行弧长', 'blue'],
        ...(second ? [['第二圈', 'orange']] : []),
        ['累积长度', 'teal', 'tone'],
      ]
    : [
        ['曲线', 'blue'],
        ['折线', 'orange'],
      ];
  if (showDirect) keys.push(['端点连线', 'teal']);
  if (mvt) keys.push(['平行切线', 'violet']);
  if (integral && showTangent) keys.push(['切向', 'orange']);
  labels(keys);
  if ($('parallel')) press($('parallel'), showTangent);
  if ($('direct')) press($('direct'), showDirect);
  if ($('tangent')) press($('tangent'), showTangent);
  if ($('twice')) press($('twice'), second);
  $('bounds').textContent = '[' + pretty(q.a) + ', ' + pretty(end) + ']';
  const vv = q.variable;
  $('caption').textContent = step
    ? '证明 · 第 ' + step + ' 步'
    : sum
      ? '用弦长之和逼近弧长'
      : detail
        ? mvt
          ? '割线与平行切线'
          : '勾股定理'
        : vv === 'x'
          ? '累积弧长'
          : '速率的积分';
  const rule = step
    ? steps[step - 1][0]
    : integral
      ? vv === 'x'
        ? cart
        : param
      : detail
        ? chord
        : T`S_n=\sum_{i=1}^n\ell_i,\quad S_n\le L`;
  const more = mvt
    ? T`f'(c_i)=\frac{\Delta y_i}{\Delta x_i}`
    : integral
      ? T`L=\int_{${q.a}}^{${pretty(end).replace('π', T`\pi`)}}${q.id === 'exact' ? '(' + q.rate + ')' : q.rate}\,d${vv}`
      : null;
  $('principle').innerHTML = eq(rule) + (more && more !== rule ? eq(more) : '');
  $('hint').textContent = step
    ? steps[step - 1][1]
    : second
      ? '当前演示两圈。转过第一圈后，动点回到起点，弧长继续增加。原题只绕一圈。'
      : mvt
        ? '紫色切线与橙色弦平行。拖动滑块更换子区间，两条线的斜率仍然相等。'
        : q.mode === mode && q.hint
          ? q.hint
          : sum
            ? '按「加倍」依次平分每一段。折线越来越贴近曲线，弦长之和不会减小。'
            : integral
              ? '移动曲线上的点，观察积分图的阴影如何增加。端点连线给出的是两点间的直线距离。'
              : '拖动滑块观察不同的弦。两条直角边分别对应横坐标和纵坐标的增量，斜边就是弦。';
}
function range(el, value, l, r) {
  el.min = l;
  el.max = r;
  el.value = value;
  el.style.setProperty('--pct', (100 * (value - l)) / max(1, r - l) + '%');
}
function divide(k) {
  i = min(k - 1, floor((k * (i + 0.5)) / n));
  n = k;
  p = partition(q, n);
}
function redraw() {
  if (!q) return;
  const integral = mode === 'integral',
    sum = mode === 'sum';
  const piece = p.pieces[i],
    { dx, dy, d, c } = piece;
  draw($('plot'), $('accumulation'), state());
  const slider = $('where');
  range($('count'), n, minN(), 128);
  $('pieces').textContent = n;
  if (integral) range(slider, round((10000 * (t - q.a)) / (end - q.a)), 0, 10000);
  else {
    if (sum) range(slider, n, minN(), 128);
    else range(slider, i + 1, 1, n);
    $('double').disabled = n === 128;
    $('half').disabled = n === minN();
  }
  $('pos').textContent = integral ? pretty(t) : sum ? n : i + 1 + ' / ' + n;
  slider.setAttribute('aria-valuetext', $('pos').textContent);
  const v = integral ? speed(q, t) : 0;
  const row = (name, value) =>
    `<div class="entry"><span>${name}</span><strong>${value}</strong></div>`;
  const now = integral ? length(q, q.a, t) : 0;
  const [x, y] = q.point(integral ? t : end),
    [x0, y0] = q.point(q.a);
  const direct = hypot(x - x0, y - y0);
  $('total').textContent = integral
    ? (q.variable === 'x' ? 'ds/dx' : 'v(t)') + ' ≈ ' + fmt(v, 4)
    : 'ℓᵢ ≈ ' + fmt(d, 4);
  $('slope').textContent = integral
    ? 's(' + q.variable + ') ≈ ' + fmt(now, 4)
    : sum
      ? 'Sₙ ≈ ' + fmt(p.total, 4)
      : abs(dx) < 1e-10
        ? '竖直弦'
        : '弦斜率 ≈ ' + fmt(dy / dx, 4);
  $('numbers').innerHTML = integral
    ? row('当前点', '(' + fmt(x) + ', ' + fmt(y) + ')') +
      row('两点距离', fmt(direct, 5)) +
      row('累积弧长', fmt(now, 6))
    : sum
      ? row('折线长', fmt(p.total, 6)) +
        row('弧长', fmt(p.actual, 6)) +
        row('差值', fmt(max(0, p.actual - p.total), 7))
      : row('横向增量 Δx', fmt(dx, 5)) +
        row('纵向增量 Δy', fmt(dy, 5)) +
        (showTangent && c !== undefined
          ? row('中值点 cᵢ', fmt(c, 5)) + row('相同斜率', fmt(q.derivative(c)[1], 5))
          : '') +
        row('弦长', fmt(d, 6));
}

function stop() {
  playing = false;
  cancelAnimationFrame(frame);
  icon($('moveBtn'), 'play');
}
function move(s) {
  if (mode === 'sum') {
    const k = max(minN(), min(128, round(minN() * (128 / minN()) ** s)));
    if (n === k) return;
    divide(k);
  }
  if (mode === 'detail') i = min(n - 1, floor(s * n));
  if (mode === 'integral') t = q.a + (end - q.a) * s;
  redraw();
}
function play() {
  if (playing) {
    stop();
    return;
  }
  playing = true;
  icon($('moveBtn'), 'pause');
  phase =
    mode === 'sum'
      ? Math.log(n / minN()) / Math.log(128 / minN())
      : mode === 'detail'
        ? i / n
        : (t - q.a) / (end - q.a);
  if (
    phase > 0.9999 ||
    (mode === 'detail' && i === n - 1) ||
    (mode === 'integral' && t === q.a + 0.75 * (q.b - q.a) && q.id === 'circle')
  )
    phase = 0;
  stamp = performance.now();
  frame = requestAnimationFrame(tick);
}
function tick(time) {
  if (!playing) return;
  if ($('helpBox').open) stamp = time;
  if (time - stamp > 28) {
    phase = min(
      1,
      phase +
        min(100, time - stamp) /
          (mode === 'detail'
            ? max(3200, min(16000, n * 950))
            : mode === 'integral'
              ? (8000 * end) / q.b
              : 7900),
    );
    stamp = time;
    move(phase);
    if (phase === 1) {
      stop();
      return;
    }
  }
  frame = requestAnimationFrame(tick);
}
$('moveBtn').onclick = play;
$('where').oninput = (e) => {
  stop();
  if (mode === 'sum') divide(+e.target.value);
  if (mode === 'detail') i = +e.target.value - 1;
  if (mode === 'integral') t = q.a + ((end - q.a) * e.target.value) / 10000;
  redraw();
};
$('count').oninput = (e) => {
  stop();
  divide(+e.target.value);
  redraw();
};
all('[data-mode]').forEach((btn) => (btn.onclick = () => setMode(btn.dataset.mode)));
for (const el of all('.drawing svg')) {
  function drag(e) {
    const ratio = position(el, e, state());
    if (ratio === null) return;
    stop();
    if (mode === 'sum') setMode('detail');
    move(ratio);
  }
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId);
    drag(e);
  };
  el.onpointermove = (e) => {
    if (el.hasPointerCapture(e.pointerId)) drag(e);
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
  layout();
  fit();
  redraw();
}).observe($('charts'));
init();
document.fonts.ready.then(fit);
