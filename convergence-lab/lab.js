import { chapters, resolve, data } from './models.js';
import { draw, fmt, describe, pick } from './plots.js';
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

const { abs, min, max, round } = Math;
let q, state, display;
const rows = () => chapters[q.topic];
const clamp = (x, l, r) => max(l, min(x, r));
function go(hash) {
  history.replaceState(null, '', hash);
  init();
}
const btn = (id, txt, title = txt) =>
  `<button id="${id}" title="${title}" aria-label="${title}">${txt}</button>`;
function init() {
  stop();
  q = resolve(location.hash);
  state = { n: q.n, choice: 0, x: q.param?.[2], zoom: q.zoom ?? false, grid: true, mode: q.mode };
  $('questions').closest('aside').scrollTop = 0;
  $('num').textContent =
    q.topic +
    ' · ' +
    (q.example ? '示例 · ' : '') +
    (/^\d/.test(q.label) ? '第 ' + q.label + ' 题' : q.label);
  $('num').href = $('back').href = '../unit-10-notes/' + q.topic + '.html#q-' + q.group;
  $('title').textContent = q.title;
  document.title = q.topic + ' · ' + q.title + ' | 级数判别实验室';
  for (const el of all('[data-topic]')) {
    press(el, q.topic === el.dataset.topic);
    el.onclick = () => go(chapters[el.dataset.topic][0].hash);
  }
  $('questions').innerHTML =
    `<div class="subrow" style="--cols:${rows().length > 6 ? Math.ceil(rows().length / 2) : rows().length}">` +
    rows()
      .map(
        (r) =>
          `<button data-hash="${r.hash}" aria-pressed="${r === q}" title="${r.title}" aria-label="${r.label} ${r.title}">${r.label}</button>`,
      )
      .join('') +
    '</div>';
  for (const el of all('[data-hash]')) el.onclick = () => go(el.dataset.hash);
  $('solution').innerHTML = q.answer
    .map((s) => (/^[\u3400-\u9fff]/.test(s) ? '<p>' + s + '</p>' : eq(s)))
    .join('');
  $('solution').hidden = true;
  $('reveal').setAttribute('aria-expanded', 'false');
  $('hint').textContent = q.hint;
  $('param').hidden = !q.param;
  $('settings').hidden = !q.choices && !q.param;
  $('settingsButtons').replaceChildren();
  if (q.choices) {
    q.choices.forEach((v, i) => {
      const el = document.createElement('button');
      el.textContent = v.name;
      el.onclick = () => {
        stop();
        state.choice = i;
        setVariant();
      };
      $('settingsButtons').append(el);
    });
  } else if (q.param) {
    const [c, r] = q.param;
    const field = $('from');
    field.min = c - r * 1.5;
    field.max = c + r * 1.5;
    field.step = r === 1 ? 0.05 : 0.25;
    field.oninput = () => {
      stop();
      state.x = +field.value;
      setVariant();
    };
    [c - r, c, c + r].forEach((v, i) => {
      const el = document.createElement('button');
      el.textContent = ['左端', '中心', '右端'][i] + ' ' + fmt(v);
      el.onclick = () => {
        stop();
        state.x = v;
        setVariant();
      };
      $('settingsButtons').append(el);
    });
  }
  const special = q.epsilon === 0.001;
  $('marks').innerHTML =
    btn('prev', '−', '减少一项') +
    btn('next', '+', '增加一项') +
    (special ? btn('before', '999') : '') +
    btn('preset', String(q.n), '定位到 ' + q.n) +
    btn('zoom', '局部', '放大所选下标附近');
  $('prev').onclick = () => seek(state.n - 1);
  $('next').onclick = () => seek(state.n + 1);
  if (special) $('before').onclick = () => seek(999);
  $('preset').onclick = () => seek(q.n);
  $('zoom').onclick = () => {
    stop();
    state.zoom = !state.zoom;
    setMode();
  };
  press($('gridBtn'), true);
  $('where').max = q.max;
  for (const el of all('[data-mode]'))
    el.onclick = () => {
      stop();
      state.mode = el.dataset.mode;
      setMode();
    };
  setVariant();
}
function setVariant() {
  const m = (state.q = { ...q, ...q.choices?.[state.choice] });
  if (q.param) {
    range($('from'), state.x);
    $('left').textContent = fmt(state.x);
    $('from').setAttribute('aria-valuetext', fmt(state.x));
  }
  all('#settingsButtons button').forEach((el, i) =>
    press(el, q.param ? state.x === q.param[0] + (i - 1) * q.param[1] : i === state.choice),
  );
  state.rows = data(m, state.x);
  $('where').min = max(1, m.first);
  state.n = max(state.n, +$('where').min);
  $('expression').innerHTML = math('a_n=' + m.formula);
  $('second').hidden = !m.other;
  $('expression2').innerHTML = m.other ? math('b_n=' + m.comparison) : '';
  $('bounds').hidden = !!m.other;
  $('bounds').innerHTML = q.param ? math('x=' + state.x) : math('n\\ge ' + m.first);
  $('principle').innerHTML = eq(m.rule);
  setMode();
}
function setMode() {
  const { mode, q: m } = state;
  display = describe(m, mode, state.zoom);
  for (const el of all('[data-mode]')) {
    press(el, el.dataset.mode === mode);
    if (el.dataset.mode === 'test') el.textContent = display.test;
  }
  $('caption').textContent = display.caption;
  $('parameter').textContent =
    m.first === 0 ? '项数 N' : display.axes === 'N' ? '下标 N' : '下标 n';
  const keys = display.columns.map(({ label, color }) => [label, color]);
  if (display.parity) keys.push([mode === 'term' ? '偶数项' : '偶数项部分和', 'violet']);
  if (display.shade) keys.push(['夹逼区间', 'gain']);
  if (display.lines.length && !display.shade)
    keys.push([
      mode === 'sum' ? '总和' : q.epsilon ? '目标误差' : m.limit != null ? '比值极限' : '基准 1',
      'teal',
    ]);
  $('legend').innerHTML = keys
    .map(([s, c]) => `<span style="--key:var(--${c})">${s}</span>`)
    .join('');
  $('table').hidden = !q.table;
  $('table').replaceChildren();
  if (q.table) {
    for (const pt of state.rows.slice(1, 9)) {
      const el = document.createElement('button');
      const label = mode === 'sum' ? 'S' : mode === 'test' ? 'E' : 'a';
      const value = mode === 'sum' ? pt.s : mode === 'test' ? pt.error : pt.a;

      const nums = [1, 1, 5, 7, 47, 37, 319, 533],
        dens = [1, 2, 6, 12, 60, 60, 420, 840];
      const num = mode === 'sum' ? nums[pt.k - 1] : pt.k % 2 === 1 ? 1 : -1,
        den = mode === 'sum' ? dens[pt.k - 1] : pt.k;
      const frac = den === 1 ? '1' : (num < 0 ? '-' : '') + '\\frac{' + abs(num) + '}{' + den + '}';
      const exact = mode === 'test' ? '' : '<span class="fraction">' + math(frac) + '</span>';
      el.innerHTML =
        label + '(' + pt.k + ')' + exact + '<span class="values">' + fmt(value) + '</span>';

      el.onclick = () => seek(pt.k);
      $('table').append(el);
    }
  }
  fit();
  update();
}
function numbers() {
  const { q: m, rows, n, x } = state;
  const p = rows[n];
  const { a, b, next, s } = p;
  let values = row('通项 a' + sub(p.n), fmt(a, 6), 'term');
  switch (m.kind) {
    case 'comparison':
      values += row('比较项 b' + sub(p.n), fmt(b, 6), 'alternate');
      values += row('部分和 S' + sub(n), fmt(s, 6)) + row('比较部分和', fmt(p.other, 6));
      values += row('同下标之比', fmt(p.test, 6), 'gain');
      break;
    case 'alternating':
      values +=
        row('下一项', fmt(next, 6)) +
        row('项幅之差', fmt(b - abs(next), 6)) +
        row('相邻项幅之比', fmt(p.ratio, 6)) +
        row('部分和 S' + sub(n), fmt(s, 6), 'gain');
      break;
    case 'ratio':
      values +=
        row('下一项', fmt(next, 6)) +
        row('部分和 S' + sub(n), fmt(s, 6)) +
        row('相邻项之比', fmt(p.ratio, 6), 'gain');
      break;
    case 'absolute':
      if (m.param) values += row('比值极限', x === m.param[0] ? '各项为零' : fmt(q.ratio(x)));
      values +=
        row('项幅', fmt(b, 6)) +
        row('相邻项幅之比', fmt(p.ratio, 6)) +
        row('部分和 S' + sub(n), fmt(s, 6), 'term') +
        row('绝对值和 A' + sub(n), fmt(p.other, 6), 'alternate');
      break;
    case 'errors':
      values +=
        row('部分和 S' + sub(n), fmt(s, 7), 'term') + row('遗漏项 a' + sub(p.n + 1), fmt(next, 7));
      values +=
        row('实际误差', fmt(p.error, 7), 'term') + row('误差上界', fmt(p.bound, 7), 'alternate');
      if (m.epsilon)
        values += row(
          '上界 < ' + fmt(m.epsilon),
          p.bound < m.epsilon ? '是' : '否',
          p.bound < m.epsilon ? 'gain' : 'loss',
        );
      else if (state.mode === 'sum') values += row('夹逼宽度', fmt(p.bound, 7), 'gain');
      break;
  }
  $('numbers').innerHTML = values;
  const main = p[display.main || display.columns[0].key];
  const ticker =
    state.mode === 'test' && m.kind === 'errors'
      ? '界'
      : display.symbol.replace('ₙ₋₁', sub(p.n)).replaceAll('ₙ', sub(n));
  $('slope').textContent =
    ticker + ' ≈ ' + fmt(main, q.epsilon === 0.001 && state.mode === 'test' ? 7 : 5);
}
function sub(n) {
  return String(n)
    .split('')
    .map((c) => '₀₁₂₃₄₅₆₇₈₉'[c])
    .join('');
}
function update() {
  const { n, q: m } = state;
  range($('where'), n);
  $('where').setAttribute('aria-valuetext', String(n));
  $('pos').textContent = n;
  press($('zoom'), state.zoom);
  press($('preset'), n === q.n);
  if ($('before')) press($('before'), n === 999);
  $('prev').disabled = n === +$('where').min;
  $('next').disabled = n === m.max;
  all('#table button').forEach((btn, i) => press(btn, n === i + 1));
  numbers();
  draw($('plot'), state, display);
}
let playing = false,
  frame = 0,
  stamp = 0;
function stop() {
  playing = false;
  cancelAnimationFrame(frame);
  icon($('moveBtn'), 'play');
}
function setN(n) {
  state.n = clamp(n, +$('where').min, q.max);
  update();
}
function seek(n) {
  stop();
  setN(n);
}
function play() {
  if (playing) {
    stop();
    return;
  }
  if (state.n === q.max) setN(+$('where').min);
  playing = true;
  icon($('moveBtn'), 'pause');
  stamp = performance.now();
  frame = requestAnimationFrame(tick);
}
function tick(now) {
  if (!playing) return;
  const dense = q.max > 200;
  const delay = dense ? 70 : q.max <= 12 ? 850 : state.n < 14 ? 460 : 160;
  if (now - stamp >= delay) {
    const step = dense && state.n < 989 ? min(12, 990 - state.n) : 1;
    stamp = now;
    setN(state.n + step);
    if (state.n === q.max) {
      stop();
      return;
    }
  }
  frame = requestAnimationFrame(tick);
}
$('moveBtn').onclick = play;
$('where').oninput = (e) => seek(+e.target.value);
const svg = $('plot');
let locate;
svg.onpointerdown = (e) => {
  svg.setPointerCapture(e.pointerId);
  locate = pick(svg);
  seek(locate(e.clientX));
};
svg.onpointermove = (e) => {
  if (locate && svg.hasPointerCapture(e.pointerId)) seek(locate(e.clientX));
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
  press($('gridBtn'), state.grid);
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
