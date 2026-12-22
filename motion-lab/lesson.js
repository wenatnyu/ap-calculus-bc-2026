import { fmt } from './plots.js';
const T = String.raw,
  $ = (id) => document.getElementById(id);
export const math = (expr, display = false) =>
  katex.renderToString((display ? '\\displaystyle ' : '') + expr, { throwOnError: true });
const eq = (expr) => '<div class="eq">' + math(expr, true) + '</div>';
const displacement = T`\Delta x=\int_a^b v(t)\,dt`;
const distance = T`D=\int_a^b |v(t)|\,dt`;
const net = T`\int_a^b Q'(t)\,dt=Q(b)-Q(a)`;
const recovery = T`Q(b)=Q(a)+\int_a^b Q'(t)\,dt`;
function solutions(m) {
  const long = m.edition === 'long';
  switch (m.id) {
    case 'intro':
      return [net, recovery];
    case 'ten':
    case 'fifteen':
    case 'homes':
      return [
        T`\Delta x=\int_0^{${m.time}}v(t)\,dt`,
        T`|\Delta x|\approx ${Math.abs(m.displacement(m.time)).toFixed(3)}\ \mathrm{mi}`,
      ];
    case 'journey':
      return [
        T`v(t)=0:\quad t\approx 2.632,\ 12.686,\ 17.200`,
        T`D=\int_0^{30}|v(t)|\,dt\approx28.497\ \mathrm{mi}`,
      ];
    case 'terms':
      return [displacement, distance, T`\text{speed}=|v(t)|`];
    case 'initial':
      return [
        T`x(3)=5+\int_0^3v(t)\,dt`,
        long
          ? T`=5+\left[\tfrac{t^4}{4}-\tfrac{2t^3}{3}+t\right]_0^3=\tfrac{41}{4}`
          : T`=5+\left[t^4-2t^3+t\right]_0^3=35`,
      ];
    case 'later':
      return [
        T`x(2)=-2+\int_1^2v(t)\,dt`,
        long
          ? T`=-2+\left(\tfrac23-\tfrac7{12}\right)=-\tfrac{23}{12}`
          : T`=-2+\left[t^4-2t^3+t\right]_1^2=0`,
      ];
    case 'linear':
      return long
        ? [
            T`v(t)=0\;\Rightarrow\;t=\tfrac32`,
            T`D=\int_0^{3/2} v(t)\,dt-\int_{3/2}^4 v(t)\,dt`,
            T`D=\tfrac94+\tfrac{25}4=\tfrac{17}{2}`,
          ]
        : [T`v(t)=0\;\Rightarrow\;t=2`, T`D=\int_0^2 v(t)\,dt-\int_2^4v(t)\,dt`, T`D=3+3=6`];
    case 'cosine':
      return [
        T`H(\tfrac{3\pi}2)=12+\int_{-\pi}^{3\pi/2}\cos t\,dt`,
        T`=12+\sin(\tfrac{3\pi}2)-\sin(-\pi)=11`,
      ];
    case 'summary':
      return [recovery, distance];
    case 'accel':
      return [
        T`v(t)=6t^2-4t+C,\quad v(2)=18`,
        T`v(t)=6t^2-4t+2`,
        T`x(0)=8\ \Rightarrow\ x(t)=2t^3-2t^2+2t+8`,
      ];
  }
}
function hint(m, mode) {
  if (m.scalar) return '从已知点出发，红色面积抵消一部分绿色面积。净变化加回已知函数值，得到终点值。';
  if (mode === 'acc')
    return '已知第 2 秒的速度。向左拖到更早的时刻，积分方向也跟着反过来。切换到「位置」，再从第 0 秒开始积累位移。';
  if (m.id === 'summary') return '设出发位置为 2。切换到「位移」观察积分的结果，再加回起始值求位置。';
  if (m.id === 'intro') return '以直线运动为例。速度为负时物体向左走，位置减小，路程仍在增加。';
  if (m.id === 'linear')
    return '在速度变号的时刻把面积分开。切换「位移」和「路程」，观察横轴下方的三角形如何影响两者。';
  if (m.id === 'later')
    return '已知的是第 1 秒的位置，积分从 1 开始。改变起始位置，比较图形平移前后的位移。';
  if (m.id === 'initial') return '橙点沿轨道运动。拖动起始位置，观察速度图保持不变，位置图整体平移。';
  if (m.id === 'accel') return '从第 0 秒的位置开始，累加速度。切换到「加速度」可看到速度曲线如何确定。';
  if (mode === 'travel')
    return '虚线保留原速度的负值部分。取绝对值后，这些面积也计入实际路程。轨道上的小车仍按原来的方向行驶。';
  if (m.id === 'fifteen')
    return '在第 10 和第 15 分钟之间，小车转向一次。观察这五分钟内的正、负位移如何抵消。';
  if (m.id === 'homes' || m.id === 'journey')
    return '两家间距是最终位移的绝对值。比较「路程」和「位移」，观察折返的影响。';
  return '方向向右为正。点击橙色时刻查看转向点。小车离家的距离等于位移的绝对值。';
}
export function explain(m, mode, view) {
  const rules =
    mode === 'acc'
      ? [T`v(2)=18,\quad x(0)=8`, T`v(t)=18+\int_2^t a(u)\,du`]
      : mode === 'travel'
        ? [distance]
        : m.id === 'intro' && mode === 'net'
          ? [net]
          : mode === 'net'
            ? [m.scalar ? T`\Delta H=\int_{-\pi}^t H'(u)\,du` : displacement]
            : [m.scalar ? T`H(-\pi)=12` : T`x(${m.a})=${view.base}`, view.output];
  $('principle').innerHTML = rules.map(eq).join('');
  $('caption').textContent =
    mode === 'acc'
      ? '加速度 → 速度'
      : mode === 'travel'
        ? '累加速率'
        : mode === 'position'
          ? '起始值 + 净变化'
          : m.scalar
            ? '净变化'
            : '有向面积';
  $('hint').textContent =
    view.position(m.a) !== m.x0 && mode === 'position'
      ? '紫色曲线是新位置，虚线是讲义给定的原位置。速度与位移保持不变，展开解答仍按原题计算。'
      : hint(m, mode);
  $('solution').innerHTML = solutions(m).map(eq).join('');
}
export function live(m, view, t, mode) {
  const rate = view.f(t),
    total = view.F(t),
    shift = m.displacement(t);
  const item = (name, val, cls = '') =>
    `<div class="entry"><span>${name}</span><strong class="${cls}">${fmt(val)}${m.unit ? ' ' + m.unit : ''}</strong></div>`;
  const showUnit = (u) => (u ? ' ' + u : '');
  const prefix = mode === 'travel' ? '|v(t)|' : view.key + '(t)';
  $('bounds').textContent = prefix + ' ≈ ' + fmt(rate) + showUnit(view.rateUnit);
  $('total').textContent = view.name + '(t) ≈ ' + fmt(total) + showUnit(view.valueUnit);
  $('slope').textContent = (m.scalar ? 'H' : 'x') + '(t) ≈ ' + fmt(view.position(t)) + showUnit(m.unit);
  if (m.scalar) {
    $('numbers').innerHTML =
      item('起始值', m.x0) + item('净变化', shift, 'line') + item('当前值', view.position(t), 'hi');
  } else if (mode === 'acc') {
    $('numbers').innerHTML =
      `<div class="entry"><span>已知速度</span><strong>18 cm/s</strong></div><div class="entry"><span>速度变化</span><strong class="line">${fmt(total - 18)} cm/s</strong></div><div class="entry"><span>当前速度</span><strong class="hi">${fmt(total)} cm/s</strong></div>`;
  } else {
    const d = m.distance(t);
    $('numbers').innerHTML =
      (m.car ? item('离家距离', Math.abs(shift)) : item('起始位置', view.position(m.a))) +
      item('位移', shift, shift < 0 ? 'loss' : 'gain') +
      item('总路程', d, 'line') +
      item('当前位置', view.position(t), 'hi');
  }
}
