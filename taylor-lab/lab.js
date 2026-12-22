import {
  chapters,
  resolve,
  coef,
  poly,
  remainder,
  slope,
  fact,
  estimate,
  boundRule,
} from './models.js';
import { draw, fmt, pick } from './plots.js';
const $ = (id) => document.getElementById(id),
  all = (s) => [...document.querySelectorAll(s)];
const { abs, min, max, round } = Math;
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
    if (el.clientWidth && el.scrollWidth > el.clientWidth + 1) {
      const font = parseFloat(getComputedStyle(el).fontSize);
      el.style.fontSize = (font * 0.96 * el.clientWidth) / el.scrollWidth + 'px';
    }
  }
}
function goto(hash) {
  history.replaceState(null, '', hash);
  init();
}

let q, mode, c, x, n, grid, tight, frame, playing, stamp, phase;
const rows = () => chapters[q.topic];
const names = {
  curve: '曲线',
  coeff: '系数',
  residual: '余项',
  bound: '误差界',
  order: '选阶',
  secant: '割线',
  limit: '系数',
};
function init() {
  stop();
  q = resolve(location.hash);
  n = q.n;
  c = q.c;
  x = q.x;
  mode = q.mode;
  grid = true;
  tight = false;
  press($('gridBtn'), grid);
  for (const btn of all('[data-topic]')) {
    press(btn, btn.dataset.topic === q.topic);
    btn.onclick = () => goto(chapters[btn.dataset.topic][0].hash);
  }
  document.title = q.topic + ' · ' + q.title + ' | 泰勒近似实验室';
  $('title').textContent = q.title;
  $('num').textContent = q.topic + '　·　' + (q.example ? '示例 · ' : '') + q.label;
  $('num').href = $('back').href = '../unit-10-notes/' + q.topic + '.html#q-' + q.group;
  $('questions').innerHTML =
    '<div class="subrow ' +
    (rows().length === 5 ? 'short' : '') +
    '">' +
    rows()
      .map(
        (v) =>
          `<button data-hash="${v.hash}" title="${v.title}" aria-label="${v.label} ${v.title}" aria-pressed="${v === q}">${v.label}</button>`,
      )
      .join('') +
    '</div>';
  for (const e of all('[data-hash]')) e.onclick = () => goto(e.dataset.hash);
  const sec = q.kind === 'third';
  $('orderRow').hidden = sec;
  $('centerRow').hidden = !q.move;
  $('count').max = q.cap;
  if (q.move) {
    $('center').min = q.move[0];
    $('center').max = q.move[1];
  }
  const modes = sec
    ? ['secant', 'limit']
    : [
        'curve',
        ...(q.topic === '10.11'
          ? ['coeff', 'residual']
          : ['residual', q.uniform ? 'order' : 'bound']),
      ];
  $('modes').innerHTML = modes.map((v) => `<button data-mode="${v}">${names[v]}</button>`).join('');
  for (const btn of all('[data-mode]'))
    btn.onclick = () => {
      stop();
      mode = btn.dataset.mode;
      lesson();
    };
  $('solution').innerHTML = q.answer.map(eq).join('');
  $('solution').hidden = true;
  $('reveal').setAttribute('aria-expanded', 'false');
  $('questions').closest('aside').scrollTop = 0;
  $('marks').innerHTML =
    (sec
      ? ''
      : '<button id="minus" class="sign" aria-label="减一阶">−</button><output id="order"></output><button id="plus" class="sign" aria-label="加一阶">+</button>') +
    '<button id="pivot">中心</button><button id="original">' +
    (q.example ? '初始' : '原题') +
    '</button>';
  if (!sec) {
    $('minus').onclick = () => setOrder(n - 1);
    $('plus').onclick = () => setOrder(n + 1);
  }
  $('pivot').onclick = () => {
    stop();
    x = c;
    redraw();
  };
  $('original').onclick = () => {
    stop();
    x = q.x;
    c = q.c;
    n = q.n;
    tight = false;
    lesson();
  };
  lesson();
}
function setOrder(value) {
  stop();
  n = max(0, min(q.cap, value));
  lesson();
}
// The coefficient view spells out short polynomials in powers of h=x-c.
function polynomialNote() {
  if (mode !== 'coeff' || n > 4 || q.kind === 'cubic') return '';
  const h = q.c === 0 && !q.move ? 'x' : 'h';
  const power = (k) => h + (k > 1 ? '^' + k : '');
  const acc = [];
  if (q.kind !== 'log') acc.push('1');
  for (let k = 1; k <= n; k++) {
    let den = q.kind === 'log' ? k : fact(k);
    let num = q.rate === 2 ? 2 ** k : 1;
    while (num % 2 === 0 && den % 2 === 0) {
      num /= 2;
      den /= 2;
    }
    const sign = q.kind === 'log' && k % 2 === 0 ? '-' : acc.length ? '+' : '';
    const term =
      num % den === 0
        ? (num === den ? '' : num / den) + power(k)
        : T`\tfrac{${num === 1 ? '' : num}${power(k)}}{${den}}`;
    acc.push(sign + term);
  }
  const terms = acc.join('') || '0';
  return eq(T`P_{${n}}(x)=` + (q.move ? T`e^c\!\left(${terms}\right)` : terms));
}
function lesson() {
  for (const e of all('[data-mode]')) press(e, e.dataset.mode === mode);
  const sec = q.kind === 'third',
    bound = mode === 'bound',
    order = mode === 'order',
    coeff = mode === 'coeff';
  const split = mode !== 'curve' && mode !== 'secant';
  $('proof').hidden = !split;
  $('charts').classList.toggle('split', split);
  $('tightRow').hidden = q.kind !== 'cos' || !bound;
  press($('tight'), tight);
  press($('one'), !tight);
  $('parameter').textContent = order ? '阶数 n' : '动点 x';
  $('expression').innerHTML = math(
    (sec ? T`f'''(x)=` : bound ? T`|f^{(${n + 1})}(t)|=\left|` : 'f(x)=') +
      (bound
        ? (q.kind === 'cos' ? ['\\cos t', '-\\sin t', '-\\cos t', '\\sin t'][(n + 1) % 4] : 'e^t') +
          T`\right|`
        : q.tex),
  );
  const subtitles = {
    coeff: T`a_k=\frac{f^{(k)}(c)}{k!}`,
    residual: T`R_{${n}}(t)=f(t)-P_{${n}}(t)`,
    limit: T`\frac{1}{4!}\frac{f'''(x)-f'''(2)}{x-2}\ (x\ne2)`,
    bound: T`\left|R_{${n}}(t)\right|`,
    order: T`B_n<1\ \text{?}`,
  };
  $('primitive').innerHTML = split ? math(subtitles[mode]) : '';
  const keys = sec
    ? [
        ['三阶导数', 'blue'],
        ['割线', 'teal'],
        ['切线', 'orange'],
      ]
    : bound
      ? [
          ['导数绝对值', 'blue'],
          ['上界 M', 'teal'],
          ['绝对误差', 'violet'],
          ['误差界', 'orange'],
        ]
      : [
          ['函数', 'blue'],
          ['多项式', 'teal'],
          ...(mode === 'residual' ? [['余项', 'violet']] : []),
          [order ? '当前阶数' : coeff ? '当前项' : '动点', 'orange'],
        ];
  $('legend').innerHTML = keys
    .map(([l, t]) => `<span style="--tone:var(--${t})">${l}</span>`)
    .join('');
  $('caption').textContent = sec
    ? '斜率与四次项系数'
    : order
      ? '全区间误差界'
      : bound
        ? '拉格朗日误差界'
        : coeff
          ? '第 n 阶系数'
          : mode === 'residual'
            ? '有符号余项'
            : '展开中心处的匹配';
  const rule = sec
    ? T`a_4=\frac{(f''')'(2)}{4!}`
    : order
      ? T`B_n=\frac{e^2\cdot 2^{n+1}}{(n+1)!}`
      : bound
        ? boundRule
        : coeff
          ? T`a_{${n}}=\frac{f^{(${n})}(c)}{${n}!}`
          : mode === 'residual'
            ? T`R_{${n}}(x)=f(x)-P_{${n}}(x)`
            : n === 0
              ? 'P_0(x)=f(c)'
              : n === 1
                ? T`P_1(x)=f(c)+f'(c)(x-c)`
                : T`P_{${n}}(x)=\sum_{k=0}^{${n}}\frac{f^{(k)}(c)}{k!}(x-c)^k`;
  const expanded = polynomialNote();
  $('principle').innerHTML =
    eq(rule + (expanded && (q.move || q.c !== 0) ? T`,\ h=x-c` : '')) + expanded;
  $('hint').textContent =
    mode === q.mode || sec
      ? q.hint
      : coeff
        ? '点选一根柱子切换阶数，观察相应系数对上图多项式的影响。'
        : bound
          ? '上图虚线给出从中心到动点的导数绝对值上界。下图比较实际误差与由此得到的误差界。'
          : mode === 'residual'
            ? '下图放大中心到动点之间的余项。余项为正时，多项式低估了函数值。注意纵轴刻度会随动点改变。'
            : '拖动 x 比较函数与近似值，点「＋」再增加一阶。虚线表示泰勒多项式。';
  if (!sec) {
    $('order').textContent = 'n = ' + n;
    $('minus').disabled = n === 0;
    $('plus').disabled = n === q.cap;
  }
  $('pivot').hidden = order;
  $('accumulation').style.cursor = coeff || order ? 'pointer' : 'default';
  redraw();
  fit();
}
function range(el, v, l = +el.min, r = +el.max) {
  el.min = l;
  el.max = r;
  el.value = v;
  el.style.setProperty('--pct', (100 * (v - l)) / (r - l) + '%');
}
function redraw() {
  if (!q) return;
  const st = { q, n, x, c, mode, grid, tight };
  const order = mode === 'order',
    bound = mode === 'bound',
    sec = q.kind === 'third';
  if (order) range($('where'), n, 0, q.cap);
  else range($('where'), round((10000 * (x - q.a)) / (q.b - q.a)), 0, 10000);
  $('pos').textContent = order ? n : fmt(x, 5);
  $('where').setAttribute('aria-valuetext', $('pos').textContent);
  range($('count'), n);
  $('degree').textContent = n;
  if (q.move) {
    range($('center'), c);
    $('at').textContent = fmt(c);
  }
  const row = (k, value, cls = '') =>
    `<div class="entry"><span>${k}</span><strong class="${cls}">${value}</strong></div>`;
  const F = q.deriv(0, x);
  if (sec) {
    const m = slope(x);
    $('bounds').textContent = 'c = 2';
    $('total').textContent = x === c ? '极限值' : '割线斜率 ÷ 24';
    $('slope').textContent = (x === c ? '切线' : '割线') + '斜率 ≈ ' + fmt(m);
    $('numbers').innerHTML =
      row('横向增量', fmt(x - c)) +
      row('三阶导数值', fmt(F, 8)) +
      row(x === c ? '切线斜率' : '割线斜率', fmt(m, 8)) +
      row(x === c ? '四次项系数' : '斜率 ÷ 4!', fmt(m / 24, 8));
  } else {
    const P = poly(q, c, n, x),
      R = remainder(q, c, n, x);
    const actual = row('函数值', fmt(F, 10)) + row('近似值', fmt(P, 10));
    $('bounds').textContent = 'c = ' + fmt(c, 4);
    $('slope').textContent = '|R| ≈ ' + fmt(abs(R), 5);
    if (order || bound) {
      const { M, d, B } = estimate(q, n, x, tight);
      if (bound) $('bounds').textContent = 'M ≈ ' + fmt(M, 5);
      $('total').textContent = order ? '对数刻度' : '上界 ≈ ' + fmt(B, 5);
      $('numbers').innerHTML =
        row('导数上界 M', fmt(M, 8)) +
        row(order ? '最远距离' : '离中心的距离', fmt(d)) +
        (!order ? row('绝对误差', fmt(abs(R), 7)) : '') +
        row('误差界', fmt(B, 8)) +
        (order ? row('小于 1', B < 1 ? '满足' : '尚未满足', B < 1 ? 'good' : 'high') : '');
      $('slope').textContent = order ? 'B ≈ ' + fmt(B, 6) : '|R| ≈ ' + fmt(abs(R), 5);
    } else if (mode === 'coeff') {
      $('total').textContent = '系数 ≈ ' + fmt(coef(q, c, n));
      $('numbers').innerHTML =
        row('中心处的 n 阶导数', fmt(q.deriv(n, c), 8)) +
        row('阶乘 n!', fact(n)) +
        row('第 n 阶系数', fmt(coef(q, c, n), 8)) +
        row('该项的值', fmt(coef(q, c, n) * (x - c) ** n, 8)) +
        row('多项式的值', fmt(P, 9));
    } else {
      $('total').textContent = 'R ≈ ' + fmt(R, 5);
      $('numbers').innerHTML =
        row('横向增量', fmt(x - c)) +
        actual +
        row('余项', fmt(R, 7)) +
        row('绝对误差', fmt(abs(R), 7));
    }
  }
  draw($('plot'), $('accumulation'), st);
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
  icon($('moveBtn'), 'pause');
  phase = mode === 'order' ? n / q.cap : (x - q.a) / (q.b - q.a);
  if (phase > 0.999 || q.kind === 'third') phase = 0;
  stamp = performance.now();
  frame = requestAnimationFrame(tick);
}
function tick(time) {
  if (!playing) return;
  if ($('helpBox').open) stamp = time;
  if (time - stamp > 30) {
    phase = min(1, phase + min(100, time - stamp) / 8200);
    stamp = time;
    if (mode === 'order') {
      if (n !== round(phase * q.cap)) {
        n = round(phase * q.cap);
        lesson();
      }
    } else {
      x = q.kind === 'third' ? q.x + (c - q.x) * phase : q.a + (q.b - q.a) * phase;
      redraw();
    }
    if (phase >= 1) {
      stop();
      return;
    }
  }
  frame = requestAnimationFrame(tick);
}
$('moveBtn').onclick = play;
$('where').oninput = (e) => {
  stop();
  if (mode === 'order') setOrder(+e.target.value);
  else {
    x = +(q.a + ((q.b - q.a) * e.target.value) / 10000).toFixed(6);
    redraw();
  }
};
$('count').oninput = (e) => setOrder(+e.target.value);
$('center').oninput = (e) => {
  stop();
  c = +e.target.value;
  redraw();
};
$('one').onclick = () => {
  stop();
  tight = false;
  lesson();
};
$('tight').onclick = () => {
  stop();
  tight = true;
  lesson();
};
for (const el of all('.drawing svg')) {
  function drag(e) {
    const value = pick(el, e);
    if (value === null) return;
    if (el === $('plot')) {
      stop();
      x = abs(value - c) < (q.b - q.a) * 0.008 ? c : +value.toFixed(5);
      redraw();
    } else if (mode === 'order' || mode === 'coeff') setOrder(value);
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
  fit();
  redraw();
}).observe($('charts'));
init();
document.fonts.ready.then(fit);
