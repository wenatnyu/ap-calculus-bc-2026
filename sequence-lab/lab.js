import { chapters, resolve, model, values } from './models.js';
import { draw, pointer, fmt } from './plots.js';
const T = String.raw;
const $ = (id) => document.getElementById(id),
  all = (s) => [...document.querySelectorAll(s)];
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
      el.style.fontSize =
        (0.96 * parseFloat(getComputedStyle(el).fontSize) * el.clientWidth) / el.scrollWidth + 'px';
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
  $('num').textContent = q.topic + ' · ' + (q.example ? '示例 · ' : '') + q.label;
  $('num').href = $('back').href = '../unit-10-notes/' + q.topic + '.html#q-' + q.group;
  $('title').textContent = q.title;
  document.title = q.topic + ' · ' + q.title + ' | 数列与级数实验室';
  for (const btn of all('[data-topic]')) {
    const topic = btn.dataset.topic;
    press(btn, topic === q.topic);
    btn.onclick = () => {
      if (topic === q.topic) return;
      go(chapters[topic][0].hash);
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
  $('solution').hidden = true;
  $('reveal').setAttribute('aria-expanded', 'false');
  for (const el of all('[data-mode]')) {
    el.onclick = () => {
      stop();
      state.mode = el.dataset.mode;
      refresh();
    };
  }
  $('plot').setAttribute('aria-label', q.title + '，拖动橙点改变下标');
}

const clamp = (x, a, b) => Math.max(a, Math.min(x, b));
const numTex = (v) => String(+v.toFixed(5));
const choiceLabel = (x) => (x === 3 * Math.PI ? '3π' : x === (3 * Math.PI) / 2 ? '3π/2' : fmt(x));
function init() {
  stop();
  q = resolve(location.hash);
  state = { n: q.n, v: q.param?.[4], choice: 0, mode: q.mode, side: 'both', grid: true, anchor: 1 };
  navigation();
  refresh();
  document.querySelector('aside').scrollTop = 0;
}
function options(panel, items, chosen, select) {
  const host = $(panel);
  host.replaceChildren();
  for (const [s, value] of items) {
    const el = document.createElement('button');
    el.textContent = s;
    press(el, value === chosen);
    el.onclick = () => {
      stop();
      select(value);
      refresh();
    };
    host.append(el);
  }
}
function settings() {
  const { mode, choice, v, anchor, side } = state;
  $('param').hidden = !q.param;
  if (q.param) {
    const [title, min, max, step, , marks] = q.param;
    $('paramLabel').textContent = title;
    Object.assign($('from'), { min, max, step });
    range($('from'), v);
    $('left').textContent = choiceLabel(v);
    $('from').setAttribute('aria-valuetext', choiceLabel(v));
    options(
      'settingsButtons',
      marks.map((x) => [choiceLabel(x), x]),
      v,
      (x) => (state.v = x),
    );
  } else if (q.choices) {
    options(
      'settingsButtons',
      q.choices.map(([s], i) => [s, i]),
      choice,
      (x) => (state.choice = x),
    );
  } else $('settingsButtons').replaceChildren();
  if (q.anchor) {
    options(
      'extra',
      [
        ['已知 a₀', 0],
        ['已知 a₁', 1],
        ['已知 a₂', 2],
      ],
      anchor,
      (x) => {
        state.anchor = x;
        state.n = Math.max(x, state.n);
      },
    );
  } else if (mode === 'bars') {
    options(
      'extra',
      [
        ['左端点', 'left'],
        ['右端点', 'right'],
        ['夹逼', 'both'],
      ],
      side,
      (x) => (state.side = x),
    );
  } else $('extra').replaceChildren();
  $('settings').hidden = !q.param && !q.choices && !q.anchor && mode !== 'bars';
}
function marks() {
  const { min, max } = state;
  const numbers =
    q.marks && state.mode !== 'bars'
      ? q.marks
      : [min, Math.min(max, min + 4), Math.min(max, 16), max];
  $('marks').innerHTML = button('minus', '−', '上一项 (−)') + button('plus', '+', '下一项 (+)');
  if (q.max >= 1000 && state.mode !== 'bars') {
    $('marks').insertAdjacentHTML('beforeend', button('twice', '×2', '下标加倍'));
    $('twice').onclick = () => seek(state.n * 2);
  }
  for (const v of new Set(numbers)) {
    if (v < min || v > max) continue;
    const el = document.createElement('button');
    el.textContent = v;
    el.dataset.n = v;
    el.setAttribute('aria-label', '下标 ' + v);
    el.onclick = () => seek(v);
    $('marks').append(el);
  }
  $('minus').onclick = () => seek(state.n - 1);
  $('plus').onclick = () => seek(state.n + 1);
}
function refresh() {
  const { v, choice, anchor } = state;
  const m = (state.m = model(q, v, choice));
  const canIntegrate = !!m.primitive && ['10.4', '10.5'].includes(q.topic);
  if (!canIntegrate && state.mode === 'bars') state.mode = 'both';
  const { mode } = state;
  const bars = mode === 'bars',
    sum = mode === 'sum',
    both = mode === 'both';
  const min = (state.min = bars ? m.k + 1 : m.k);
  const max = (state.max = bars ? Math.min(48, q.max) : q.max);
  state.n = clamp(state.n, min, max);
  Object.assign($('where'), { min, max, step: 1 });
  $('parameter').textContent = bars ? '上限 N' : '下标 n';
  for (const el of all('[data-mode]')) {
    el.hidden = el.dataset.mode === 'bars' && !canIntegrate;
    press(el, mode === el.dataset.mode);
  }
  const formula =
    m.formula ||
    (m.r === 0
      ? T`a_0=${numTex(m.first)},\quad a_n=0\ (n\ge1)`
      : T`a_n=${m.first === 1 ? '' : numTex(m.first)}(${numTex(m.r)})^n`);
  $('expression').innerHTML = math(formula);
  $('bounds').innerHTML = math(
    q.trig
      ? 'x=' + choiceLabel(v).replace('π', T`\pi`)
      : q.param
        ? q.param[0].at(-1) + '=' + numTex(v)
        : q.max === 5
          ? T`1\le n\le5`
          : T`n\ge ${m.k}`,
  );
  $('caption').textContent = bars
    ? '积分与矩形面积'
    : (m.choices?.[choice]?.[0] ??
      (q.anchor
        ? '已知项与公比'
        : q.topic === '10.3'
          ? '通项判别'
          : q.topic === '10.5'
            ? '收敛条件'
            : '原理'));
  const rules = [...q.rule];
  if (q.anchor && m.r !== 0)
    rules.push(T`a_n=${numTex(m.fn(anchor))}(${numTex(m.r)})^{n-${anchor}}\quad(n\ge ${anchor})`);
  if (m.bound) rules.push(m.bound);
  if (q.anchor && m.r === 0) rules.splice(0, rules.length, T`a_{n+1}=0\quad (n\ge0)`);
  if (bars && q.topic !== '10.4') rules.unshift(T`R\le\int_1^N f(x)\,dx\le L`);
  if (bars && q.topic === '10.5' && q.group === 2) rules.pop();
  $('principle').innerHTML = rules.map(eq).join('');
  const keys = bars
    ? [
        ['blue', '曲线'],
        ...(state.side !== 'right' ? [['orange', '左矩形']] : []),
        ...(state.side !== 'left' ? [['teal', '右矩形']] : []),
      ]
    : [
        ...(!sum ? [['blue', '单项']] : []),
        ...(both || sum ? [['violet', '部分和']] : []),
        ...(q.anchor && !sum ? [['teal', '已知项']] : []),
        ...(m.compare && !sum ? [['teal', '比较项']] : []),
        ...(m.limits && !sum ? [['teal', '上下界']] : []),
        ...((m.limit != null && (sum || both)) || (m.termLimit != null && !sum)
          ? [['teal', '极限']]
          : []),
        ...(m.goal && mode !== 'term' ? [['orange', '目标']] : []),
      ];
  $('legend').innerHTML = legend(...keys.map(([c, s]) => ['var(--' + c + ')', s]));
  $('hint').textContent =
    bars && q.topic === '10.5' && q.group === 2
      ? '积分的值是上限 N 的自然对数。左端点和比它更大，所以上限无限增加时，调和级数的部分和也没有上界。'
      : q.anchor && m.r === 0
        ? '公比为零。第 0 项之后的所有项都为零，无法从这些零项唯一恢复第 0 项。'
        : q.hint;
  settings();
  marks();
  update();
  fit();
}
function update() {
  const { n, m, mode, anchor } = state;
  const stats = (state.stats = values(m, n));
  const { data, left, right, integral } = stats;
  const { a, sum } = data.at(-1);
  const bars = mode === 'bars';
  range($('where'), n);
  $('pos').textContent = n;
  $('minus').disabled = n === state.min;
  $('plus').disabled = n === state.max;
  if ($('twice')) $('twice').disabled = n === state.max;
  for (const btn of all('#marks [data-n]')) press(btn, +btn.dataset.n === n);
  press($('gridBtn'), state.grid);
  let out = '';
  if (m.r != null) out += row('公比 r', fmt(m.r, 6), 'gain');
  if (m.power != null) out += row('指数 p', fmt(m.power), 'gain');
  if (m.compare)
    out +=
      row('比较指数 4k − 1', fmt(m.asymptote)) +
      row('与比较项的比值', fmt(a / m.compare(n), 6), 'gain');
  if (q.anchor) out += row('已知项 a' + ['₀', '₁', '₂'][anchor], fmt(m.fn(anchor)), 'gain');
  if (bars) {
    out +=
      row('右端点和 R', fmt(right, 6), 'gain') +
      row('积分 I', fmt(integral, 6), 'line') +
      row('左端点和 L', fmt(left, 6), 'loss') +
      row('部分和', fmt(sum, 6), 'sum');
  } else {
    out += row('第 n 项 aₙ', fmt(a, 7), 'line');
    if (q.topic === '10.3')
      out += row(
        '通项极限',
        m.termLimit != null ? fmt(m.termLimit) : m.fn(1) === -1 ? '不存在' : '+∞',
        'gain',
      );
    if (q.topic === '10.2' && !q.anchor) out += row('首项', fmt(m.first, 6));
    if (mode !== 'term' || q.topic === '10.3') {
      if (m.limit != null && !q.anchor) {
        out += row('级数和 S', fmt(m.limit, 7), 'gain');
        if (m.goal) out += row('与目标的差 S − 23', fmt(m.limit - 23, 6));
        else if (q.topic === '10.1' && q.group === 6) out += row('余量 1 − Sₙ', fmt(2 ** -n, 7));
        else if (q.topic === '10.1' && q.group === 7)
          out += row('余量 S − Sₙ', fmt(m.limit - sum, 7));
      } else if (q.topic === '10.2' && !q.anchor) out += row('级数和', '发散', 'loss');
      if (q.topic === '10.5' && q.group === 2 && n >= 2 && n % 2 === 0)
        out += row('后半段的和', fmt(sum - data[n / 2 - 1].sum, 6), 'gain');
      out += row('部分和 Sₙ', fmt(sum, 7), 'sum');
    } else if (n > m.k) out += row('相邻差', fmt(a - data.at(-2).a, 6));
  }
  $('numbers').innerHTML = out;
  $('slope').textContent = bars
    ? 'R ≤ I ≤ L'
    : mode === 'term'
      ? 'aₙ ≈ ' + fmt(a, 5)
      : mode === 'both' && n > m.k
        ? 'Sₙ − Sₙ₋₁ ≈ ' + fmt(a, 5)
        : 'Sₙ ≈ ' + fmt(sum, 5);
  draw($('plot'), state);
}
function stop() {
  cancelAnimationFrame(frame);
  stamp = 0;
  playing = false;
  icon($('moveBtn'), 'play');
}
function seek(n) {
  stop();
  state.n = clamp(n, state.min, state.max);
  update();
}
function tick(time) {
  if (!playing) return;
  if (!stamp) stamp = time;
  const delay = Math.max(65, Math.min(800, 11000 / (state.max - state.min)));
  if (time - stamp >= delay) {
    stamp = time;
    state.n = Math.min(state.max, Math.max(state.n + 1, Math.floor(state.n * 1.04)));
    update();
    if (state.n === state.max) return stop();
  }
  frame = requestAnimationFrame(tick);
}
function play() {
  if (playing) return stop();
  if (state.n === state.max) seek(state.min);
  playing = true;
  icon($('moveBtn'), 'pause');
  frame = requestAnimationFrame(tick);
}
$('moveBtn').onclick = play;
$('where').oninput = () => seek(+$('where').value);
$('from').oninput = () => {
  stop();
  state.v = +$('from').value;
  refresh();
};
const svg = $('plot');
function move(e) {
  const n = pointer(svg, e);
  if (n != null) seek(n);
}
svg.onpointerdown = (e) => {
  state.frozenN = state.n;
  svg.setPointerCapture(e.pointerId);
  move(e);
};
svg.onpointermove = (e) => {
  if (svg.hasPointerCapture(e.pointerId)) move(e);
};
svg.onlostpointercapture = () => {
  state.frozenN = null;
  update();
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
  update();
};
$('reset').onclick = init;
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
  if (k === '+' || k === '=' || k === '-') {
    e.preventDefault();
    seek(state.n + (k === '-' ? -1 : 1));
    return;
  }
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
