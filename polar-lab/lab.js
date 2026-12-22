import { chapters, resolve, turn, polar, tangent, clamp, slices, pieces, radii } from './models.js';
import { draw, drawProfile, geometry, pointer, angle, fmt } from './plots.js';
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
  $('num').textContent =
    q.topic + ' · ' + (q.example ? '示例 · ' + q.label : '第 ' + q.label + ' 题');
  $('num').href = $('back').href = '../unit-9-notes/' + q.topic + '.html#q-' + q.group;
  $('title').textContent = q.title;
  document.title = q.topic + ' · ' + q.title + ' | 极坐标实验室';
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
  $('expression').innerHTML = math(q.formula);
  $('second').hidden = !q.r2;
  $('expression2').innerHTML = q.r2 ? math(q.formula2) : '';
  $('bounds').hidden = Boolean(q.r2);

  $('principle').innerHTML = q.principle.map(eq).join('');
  $('solution').hidden = true;
  $('reveal').setAttribute('aria-expanded', 'false');
  const modes =
    q.kind === 'area'
      ? ['area', 'sectors', 'profile']
      : q.kind === 'point'
        ? ['trace', 'project']
        : ['trace', 'project', 'tangent'];
  for (const el of all('[data-mode]')) {
    el.hidden = !modes.includes(el.dataset.mode);
    el.onclick = () => {
      stop();
      state.mode = el.dataset.mode;
      refresh();
    };
  }
  $('plot').setAttribute('aria-label', q.title + '，拖动橙色动点改变极角');
}
const near = (a, b) => Math.abs(a - b) < 1e-8;
const label = (t) => angle(t, state.degrees);
function init() {
  stop();
  q = resolve(location.hash);
  state = {
    q,
    t: q.at ?? q.range[1],
    range: q.range,
    radius: q.radius ?? 0,
    degrees: false,
    geo: geometry(q, false),
    mode: q.kind === 'line' ? 'project' : q.mode,
    grid: 1,
    zoom: false,
    n: q.parts || 10,
  };
  navigation();
  refresh();
  document.querySelector('aside').scrollTop = 0;
}
function settings() {
  const { mode } = state;
  const sector = mode === 'sectors',
    point = q.kind === 'point';
  $('param').hidden = !sector && !point;
  $('paramLabel').textContent = point ? '有向半径 r' : '扇形数 n';
  Object.assign($('from'), point ? { min: -4, max: 4, step: 0.05 } : { min: 1, max: 96, step: 1 });
  $('from').oninput = () => {
    state[sector ? 'n' : 'radius'] = +$('from').value;
    update();
  };
  const panel = $('settingsButtons');
  panel.innerHTML = '';
  if (q.negative) {
    panel.innerHTML = button('zoomBtn', state.zoom ? '看整条曲线' : '放大选区');
    $('zoomBtn').onclick = () => {
      state.zoom = !state.zoom;
      state.geo = geometry(q, state.zoom);
      refresh();
    };
  }
  if (q.repeat) {
    panel.innerHTML = button('single', '一圈') + button('double', '两圈');
    press($('single'), state.range[1] < turn);
    press($('double'), state.range[1] === turn);
    for (const id of ['single', 'double'])
      $(id).onclick = () => {
        stop();
        state.range = id === 'double' ? [0, turn] : q.range;
        state.t = state.range[1];
        refresh();
      };
  }
}
function marks() {
  const [a, b] = state.range;
  let items = [];
  if (q.kind === 'point') {
    items = [
      [
        'sign',
        '负半径',
        () => {
          state.radius = -(state.radius || 2);
          seek(state.t);
        },
      ],
      [
        'same',
        '同一点',
        () => {
          state.radius = -state.radius;
          seek((state.t + Math.PI) % turn);
        },
      ],
      [
        'origin',
        '极点',
        () => {
          state.radius = 0;
          seek(state.t);
        },
      ],
    ];
  } else if (q.cusp) {
    const next = (angles) => () => seek(angles.find((v) => v > state.t + 1e-8) ?? angles[0]);
    items = [
      ['horizontal', '水平', next(q.horizontal)],
      ['vertical', '竖直', next(q.vertical)],
      ['cusp', '尖点', () => seek(q.cusp)],
    ];
  } else if (q.kind === 'slope') {
    items = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((x, i) => [
      'angle' + i,
      label(x),
      () => seek(x),
    ]);
  } else {
    items = [['start', '起点', () => seek(a)]];
    if (q.cuts.length && !q.between) {
      items.push([
        'cut',
        '分界角',
        () => seek(q.cuts.find((t) => t > state.t + 1e-8) ?? q.cuts[0]),
      ]);
    }
    if (q.cuts.length !== 1 || q.between)
      items.push(['mid', q.cuts.length === 2 ? '上半' : '中点', () => seek((a + b) / 2)]);
    items.push(['end', '终点', () => seek(b)]);
  }
  $('marks').innerHTML = items.map(([id, title]) => button(id, title)).join('');
  for (const [id, , cb] of items)
    $(id).onclick = () => {
      if (q.cusp && state.mode !== 'tangent') {
        state.mode = 'tangent';
        refresh();
      }
      cb();
    };
}
function refresh() {
  const {
    mode,
    range: [a, b],
    grid,
    degrees,
  } = state;
  $('hint').textContent =
    q.hint +
    (mode === 'profile' ? ' 半径图的着色高度表示取用的半径范围，面积仍按半径平方积分。' : '');
  $('caption').textContent =
    q.kind === 'area'
      ? q.between
        ? '外减内'
        : q.r2
          ? '公共区域'
          : '极坐标面积'
      : q.kind === 'slope'
        ? '参数导数'
        : '坐标变换';
  for (const btn of all('[data-mode]')) press(btn, btn.dataset.mode === mode);
  $('units').textContent = degrees ? 'DEG' : 'RAD';
  press($('gridBtn'), grid !== 0);
  $('profileBox').hidden = mode !== 'profile';
  $('bounds').textContent = 'θ ∈ [' + label(a) + ', ' + label(b) + ']';
  settings();
  marks();
  update();
  fit();
}
const total = (parts) => parts.reduce((s, p) => s + p.value, 0);
function areaStats() {
  const { mode, t, n } = state;
  const stats = {
    ...radii(q, t),
    fragments: pieces(q, t),
    sections: mode === 'sectors' ? slices(q, t, n) : [],
  };
  const value = total(stats.fragments);
  const colors = ['var(--teal)', 'var(--violet)'];
  const twice = q.repeat && t > Math.PI + 1e-9;
  const keys =
    q.r2 && !q.between
      ? [
          [colors[0], '取 r₁'],
          [colors[1], '取 r₂'],
        ]
      : [[colors[0], mode === 'sectors' ? '中点扇形' : twice ? '深色为重复' : '已扫区域']];
  if (q.r2 && !q.between) {
    keys.push(['var(--orange)', '较短半径']);
  } else {
    keys.push(['var(--orange)', q.between ? '内外间距' : '有向半径']);
  }
  if (mode === 'sectors') {
    keys.push(['var(--blue)', 'n = ' + n + '　S ≈ ' + fmt(total(stats.sections))]);
  }
  $('legend').innerHTML = legend(...keys);
  let values = q.r2
    ? row('r₁ ，r₂', fmt(q.r(t)) + ' ，' + fmt(q.r2(t)))
    : row('有向半径 r', fmt(stats.outer), 'line');
  if (q.r2)
    values += row(
      q.between ? '外半径 − 内半径' : '公共半径',
      fmt(stats.outer - stats.inner),
      'gain',
    );
  if (mode === 'sectors') {
    const sum = total(stats.sections),
      error = Math.abs(value - sum);
    values +=
      row('中点扇形和', fmt(sum, 5), 'line') +
      row('绝对误差', error > 0 && error < 1e-5 ? '＜ 0.00001' : fmt(error, 5));
  } else if (q.r2) {
    const cuts = [q.range[0], ...q.cuts, q.range[1]];
    values += cuts
      .slice(1)
      .map((end, i) =>
        row(label(cuts[i]) + ' → ' + label(end), fmt(stats.fragments[i]?.value ?? 0)),
      )
      .join('');
  } else if (q.repeat) {
    values +=
      row('已描圈数', fmt(t / Math.PI)) +
      (twice ? row('去重后面积', fmt((25 * Math.PI) / 4), 'gain') : '');
  } else values += row('面积变化率 dA/dθ', fmt(stats.outer ** 2 / 2));
  $('numbers').innerHTML =
    values + row(twice ? '积分值（重复计入）' : '累计面积 A', fmt(value, 5), 'gain');
  $('slope').textContent = (twice ? '∫ = ' : 'A = ') + fmt(value);
  return stats;
}
function curveStats() {
  const { t, mode, radius } = state;
  const pt = q.kind === 'point';
  const stats = pt ? { r: radius } : tangent(q, t);
  const { r, dx, dy, vertical, cusp, dr } = stats;
  const slope = cusp ? '尖点 · 竖直' : vertical ? '竖直' : 'm = ' + fmt(dy / dx);
  const xy = pointText(polar(r, t));
  let values = row('(r, θ)', '(' + fmt(r) + ', ' + label(t) + ')', 'line');
  if (!pt && (mode === 'tangent' || q.kind === 'slope')) {
    values += row('半径变化率 r′', fmt(dr)) + row('x′ ，y′', fmt(dx) + ' ，' + fmt(dy));
    if (cusp) values += row('y′ / x′', '0 / 0');
    values += row('切线', slope, 'gain');
  }
  $('numbers').innerHTML = values + row('(x, y)', xy, 'gain');
  $('slope').textContent = mode === 'tangent' ? slope : pt ? xy : 'r = ' + fmt(r);
  if (pt) {
    const title = radius < 0 ? '正半径' : '负半径';
    $('sign').textContent = $('sign').title = title;
  }
  $('legend').innerHTML = legend(
    ['var(--orange)', r < 0 ? '反向取点' : '有向半径'],
    mode === 'project' && ['var(--teal)', '坐标投影'],
    mode === 'tangent' && ['var(--teal)', '切线'],
    !pt && ['var(--blue)', '已描曲线'],
    pt && ['var(--violet)', '极角 θ'],
  );
  return stats;
}
function update() {
  const {
    t,
    range: [a, b],
    mode,
  } = state;
  const stats = q.kind === 'area' ? areaStats() : curveStats();
  range($('where'), ((t - a) / (b - a)) * 12000);
  $('pos').textContent = label(t);
  $('where').setAttribute('aria-valuetext', label(t));
  if (!$('param').hidden) {
    const value = mode === 'sectors' ? state.n : state.radius;
    range($('from'), value);
    $('left').textContent = fmt(value);
  }
  draw($('plot'), state, stats);
  if (mode === 'profile') drawProfile($('profile'), state, stats);
}
function stop() {
  cancelAnimationFrame(frame);
  stamp = 0;
  playing = false;
  icon($('moveBtn'), 'play');
}
function seek(value) {
  stop();
  state.t = clamp(value, ...state.range);
  update();
}
function tick(time) {
  if (!playing) return;
  const dt = time - stamp;
  if (!stamp || dt >= 30) {
    const [a, b] = state.range;
    state.t = Math.min(b, state.t + ((stamp ? Math.min(dt, 100) : 0) * (b - a)) / 7900);
    stamp = time;
    update();
    if (near(state.t, b)) return stop();
  }
  frame = requestAnimationFrame(tick);
}
function play() {
  if (playing) return stop();
  const [a, b] = state.range;
  if (near(state.t, b)) state.t = a;
  playing = true;
  icon($('moveBtn'), 'pause');
  frame = requestAnimationFrame(tick);
}
$('moveBtn').onclick = play;
$('where').oninput = () => {
  const [a, b] = state.range;
  seek(a + ((b - a) * +$('where').value) / 12000);
};
for (const svg of [$('plot'), $('profile')]) {
  const move = (e) => {
    const p = pointer(svg, e, state);
    if (q.kind === 'point') state.radius = p.radius;
    const fraction = (Math.round((p.t * 12) / Math.PI) * Math.PI) / 12;
    const snap = [...state.range, ...q.cuts, fraction].find((v) => Math.abs(p.t - v) < 0.014);
    seek(snap ?? p.t);
  };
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
  state.grid = (state.grid + 1) % 3;
  refresh();
};
$('reset').onclick = init;
$('units').onclick = () => {
  state.degrees = !state.degrees;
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
  if (state.mode === 'sectors' && (k === '+' || k === '=' || k === '-')) {
    e.preventDefault();
    state.n = clamp(state.n + (k === '-' ? -1 : 1), 1, 96);
    update();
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
    d: () => $('units').click(),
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
