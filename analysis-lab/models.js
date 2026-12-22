// Each model has a displayed x window [a,b]. Open points and breaks are
// independent of display bounds. The three functions are evaluated directly.
export function model(tex, a, b, f, d, e, marks, options = {}) {
  return { tex, a, b, f, d, e, marks, x: marks[0], ...options };
}
export function task(label, title, mode, curves, hint) {
  return { label, title, mode, models: Array.isArray(curves) ? curves : [curves], hint };
}
export function table(tex, xs, ys, c, x, unit = '') {
  return model(tex, xs[0], xs.at(-1), (t) => ys[xs.indexOf(t)] ?? NaN, null, null, xs, {
    table: true,
    c,
    x,
    unit,
  });
}
export const cube = model(
  'x^3-3x',
  -2.15,
  2.15,
  (x) => x * x * x - 3 * x,
  (x) => 3 * x * x - 3,
  (x) => 6 * x,
  [-1, 0, 1],
  { demo: true },
);
export const vertical = model(
  String.raw`\sqrt[3]x`,
  -1.4,
  1.4,
  Math.cbrt,
  (x) => (x ? 1 / (3 * Math.cbrt(x * x)) : NaN),
  (x) => (x ? -2 / (9 * Math.cbrt(x ** 5)) : NaN),
  [0],
  { tag: '竖直切线', vertical: [0], caps: [0, 5, 5] },
);
export const mvt = task(
  '中值',
  '中值定理 · 找平行切线',
  'mvt',
  model(
    'x^2',
    -1,
    3,
    (x) => x * x,
    (x) => 2 * x,
    () => 2,
    [-1, 3],
    { x: 1.85, demo: true },
  ),
  '拖动内点 c，看橙色切线何时与绿色割线平行。先检查闭区间上连续、开区间内可导。',
);
