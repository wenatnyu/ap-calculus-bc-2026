(() => {
  'use strict';

  function svgElement(tag, attributes = {}, value) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, attr] of Object.entries(attributes)) node.setAttribute(key, attr);
    if (value !== undefined) node.textContent = value;
    return node;
  }

  // Work in mathematical coordinates. Positive ordinates point up in every panel.
  function chart(svg, xmax, base, scale, f, variable = 't') {
    const x = t => 30 + 299 * t / xmax;
    const y = t => base - f(t) * scale;
    const path = (d, cls) => svg.append(svgElement('path', { d, class: cls }));
    const label = (cx, cy, value, cls = '', anchor = 'middle') =>
      svg.append(svgElement('text', { x: cx, y: cy, class: cls, 'text-anchor': anchor }, value));
    const point = (t, cls = '') => svg.append(svgElement('circle', {
      cx: x(t), cy: y(t), r: 4.5, class: 'ftc-anchor ' + cls
    }));
    const boundary = (t, cls = 'ftc-bound') => path('M'+x(t)+' '+base+'V'+y(t), cls);
    function trace(a, b, offset = 0) {
      const count = Math.max(1, Math.ceil(Math.abs(x(b) - x(a)) / 1.8));
      return Array.from({ length: count + 1 }, (_, i) => {
        const t = a + (b - a) * i / count;
        return x(t).toFixed(2) + ' ' + (y(t) - offset).toFixed(2);
      }).join('L');
    }
    const area = (a, b, cls = 'ftc-area') =>
      path('M'+x(a)+' '+base+'L'+trace(a, b)+'V'+base+'Z', cls);
    const curve = (offset = 0, cls = '') => path('M'+trace(0, xmax, offset), 'ftc-curve ' + cls);
    function axes() {
      path('M18 '+base+'H346m-5 -4 5 4 -5 4M30 157V10m-4 5 4 -5 4 5','ftc-axis');
      label(15, base + 16, '0');
      label(353, base + 5, variable, 'ftc-var');
    }
    return { x, y, label, boundary, point, area, curve, axes, path };
  }

  function accumulation(svg) {
    const p = chart(svg, 4, 142, 80, t => .62 + .13 * t + .15 * Math.sin(2 * t - 1));
    const a = .6, b = 1.75, end = 3.35;
    p.area(a, end);
    p.area(a, b, 'ftc-change');
    p.boundary(b, 'ftc-helper');
    p.label(p.x(b), 164, 'b', 'ftc-var');
    p.axes();
    p.boundary(a, 'ftc-helper');
    p.boundary(end);
    p.curve();
    p.point(end);
    p.label(p.x(a), 164, 'a', 'ftc-var');
    p.label(p.x(end), 164, 'x', 'ftc-var');
    p.label(230, 27, 'y = f(t)', 'ftc-var');
    return '把起点从 a 移到 b，右端点仍是 x。';
  }

  function variable(svg, step) {
    const symbol = step === 2 ? 'u' : 't';
    const p = chart(svg, 2.2, 141, 25, t => t * t, symbol);
    if (step === 3) p.path('M30 41H'+p.x(2)+'V141H30Z', 'ftc-change');
    p.area(0, 2);
    p.axes();
    p.boundary(2);
    p.path('M30 41H'+p.x(2), 'ftc-helper');
    p.label(16, 47, '4');
    p.label(113, 31, 'y = '+symbol+'²');
    p.label(p.x(2), 164, 'x = 2');
    if (step !== 3) {
      p.boundary(1.3, 'ftc-mobile-edge');
      p.point(1.3, 'ftc-mobile-dot');
      p.label(p.x(1.3), 164, symbol, 'ftc-var ftc-mobile-label');
    }
    p.curve();
    p.point(2);
    return step === 3 ? '若处处取终点高度，面积就多了橙色部分。' : symbol+' 标出沿途的位置，x 标出终点。';
  }

  function family(svg, step) {
    const p = chart(svg, 4, 85, 7, x => x * x - 9, 'x');
    p.axes();
    p.curve(21, 'ftc-second');
    p.curve();
    p.label(152, 33, 'F(x) = x² + C', 'ftc-var');
    if (step > 1) {
      p.point(3);
      p.label(p.x(3)+26, 107, '(3, 0)');
    }
    return step === 1 ? '同一横坐标处，两条曲线的斜率相同。' : '只有一条抛物线经过指定的点。';
  }

  function movingEdge(svg, caption, step) {
    // g(x) = x² at x = 2. Move the upper limit rather than the entire graph.
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = '-40';
    slider.max = '40';
    slider.value = step === 1 ? '20' : '1';
    slider.setAttribute('aria-label', '改变自变量增量 Δx');
    const readout = document.createElement('output');
    caption.className = 'ftc-drag';
    caption.append(readout, slider);
    const signed = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Number(Math.abs(n).toFixed(4));
    function draw() {
      const h = Number(slider.value) / 100;
      const end = (2 + h) ** 2;
      svg.replaceChildren();
      const p = chart(svg, 6.2, 139, 47, t => 1 + t / 6);
      p.area(0, Math.min(4, end));
      if (h) p.area(4, end, 'ftc-change');
      p.axes();
      p.boundary(4, 'ftc-helper');
      p.boundary(end, 'ftc-mobile-edge');
      p.curve();
      p.point(end, 'ftc-mobile-dot');
      p.label(p.x(4), 163, 'g(2) = 4');
      p.label(40, 22, 'g(x) = x²', 'ftc-var', 'start');
      p.label(38, 83, 'f(t)', 'ftc-var', 'start');
      p.label(p.x(end), p.y(end) - 12, 'g(2 + Δx)', 'ftc-mobile-label');
      readout.textContent = 'Δx = ' + signed(h) + '　  Δu = ' + signed(end - 4);
      slider.setAttribute('aria-valuetext', readout.textContent);
      svg.setAttribute('aria-label', '上限从 4 移到 ' + Number(end.toFixed(4)) + '。' + readout.textContent);
    }
    slider.addEventListener('input', draw);
    draw();
  }

  function sine(svg, id, step) {
    const a = Math.PI / 2, end = 5 * Math.PI / 6;
    const same = id === 18 && step >= 2;
    const p = chart(svg, Math.PI + .33, 127, 88, Math.sin);
    if (!same) p.area(a, end);
    p.axes();
    p.boundary(a, same ? 'ftc-bound' : 'ftc-helper');
    if (!same) p.boundary(end);
    p.curve();
    p.point(same ? a : end);
    p.label(15, p.y(a) + 6, '1');
    p.label(97, 32, 'y = sin t');
    p.label(p.x(a), 150, same ? 'x³ = π/2' : 'π/2');
    p.label(p.x(Math.PI), 150, 'π', 'ftc-var');
    if (!same) p.label(p.x(end), 150, 'x³', 'ftc-var');
    return same ? '上下限重合，积分区间的宽度为零。' : '示意图中，积分从 π/2 到 x³。';
  }

  function sineSquaredArgument(svg) {
    const a = Math.PI / 2, zero = Math.sqrt(Math.PI), end = 2.28;
    const p = chart(svg, 2.57, 91, 60, t => Math.sin(t * t));
    p.area(a, zero);
    p.area(zero, end, 'ftc-change');
    p.axes();
    p.boundary(a, 'ftc-helper');
    p.boundary(end);
    p.curve();
    p.point(end);
    p.label(94, 28, 'y = sin(t²)');
    p.label(p.x(a) - 5, 112, 'π/2');
    p.label(p.x(end), 80, 'x³', 'ftc-var');
    return '蓝色区域计正，橙色区域计负。';
  }

  function linear(svg) {
    const p = chart(svg, 3, 141, 24, t => 2 + t);
    p.area(1, 2.5);
    p.axes();
    p.boundary(1, 'ftc-helper');
    p.boundary(2.5);
    p.curve();
    p.point(2.5);
    p.label(15, 98, '2');
    p.label(112, 41, 'y = 2 + t');
    p.label(p.x(1), 164, '1');
    p.label(p.x(2.5), 164, 'x²', 'ftc-var');
    return '图示为 x² > 1 的情形，阴影是一个梯形。';
  }

  window.ftcIllustration = (id, step = 3) => {
    const figure = document.createElement('figure');
    figure.className = 'ftc-art';
    const svg = svgElement('svg', { viewBox: '0 0 368 176', role: 'img' });
    const caption = document.createElement('figcaption');
    let description;
    switch (id) {
      case 12: description = accumulation(svg); break;
      case 13: description = variable(svg, step); break;
      case 14: description = family(svg, step); break;
      case 15: movingEdge(svg, caption, step); break;
      case 16: case 17: case 18: description = sine(svg, id, step); break;
      case 19: description = sineSquaredArgument(svg); break;
      case 20: description = linear(svg); break;
      default: throw new RangeError('Unknown FTC topic');
    }
    if (description) {
      svg.setAttribute('aria-label', description);
      caption.textContent = description;
    }
    figure.append(svg, caption);
    return figure;
  };
})();
