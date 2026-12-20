// Graphing, numerical integration and constants of integration.
window.ftcInquiries.push(
  {
    id: 1,
    title: String.raw`两塔拉线题输入了 \(Y_1\)，按 GRAPH 为什么看不到曲线？`,
    short: String.raw`按 GRAPH 后一片空白？`,
    brief: String.raw`两段拉线至少分别有 \(28\) 和 \(12\) 英尺长。标准窗口（ZStandard）的纵轴最高只到 \(10\)，整条曲线都在屏幕上方。`,
    steps: [
      {
        title: '先估算纵坐标',
        text: String.raw`地桩距矮塔 \(x\) 英尺。每段拉线至少有塔高那么长，故 \(Y_1(x)\ge 28+12=40\)。`,
        math: String.raw`\begin{aligned}Y_1(x)&=\sqrt{784+(30-x)^2}\\&\quad+\sqrt{144+x^2}\end{aligned}`
      },
      {
        title: '按 WINDOW 调整范围',
        text: String.raw`试算 \(x=0,15,30\) 处的总长，约为 \(53.0,51.0,60.3\) 英尺。按下式设窗口，再按 GRAPH。`,
        math: String.raw`\begin{aligned}X_{\min}&=0,& X_{\max}&=30\\Y_{\min}&=45,& Y_{\max}&=65\end{aligned}`
      },
      {
        title: '用 minimum 找最低点',
        text: String.raw`按 2nd → TRACE → 3（minimum）。依次给出左界 \(5\)、右界 \(15\) 和猜测值 \(10\)，每次按 ENTER。再与两端的总长比较。`,
        math: String.raw`x\approx9,\qquad Y_1(x)\approx50`
      }
    ],
    note: String.raw`怎样验证精确值？把矮塔顶沿地面镜像，拉直两段绳子。直线长 \(\sqrt{30^2+40^2}=50\) 英尺，与地面的交点距矮塔 \(30\cdot12/40=9\) 英尺。<br><small>按键参考 TI《Best Practices for the TI-84 Plus CE》（PDF 第 20、24 页）。</small>`
  },
  {
    id: 2,
    title: String.raw`APPS 里只有 Finance，怎样画 \(y\le 2x+3\)？`,
    short: '怎样给不等式的解集涂色？',
    brief: String.raw`TI-84 Plus CE 的函数编辑器自带阴影样式（shading）。先画边界直线，再选下方阴影。等号说明直线上的点也属于解集。`,
    steps: [
      {
        title: '输入边界直线',
        text: String.raw`在 FUNC 模式按 Y=，在 \(Y_1\) 输入 \(2X+3\)。用 X,T,θ,n 键输入 \(X\)，保留编辑器原有的等号。`,
        math: String.raw`Y_1=2X+3`
      },
      {
        title: '选择下方阴影',
        text: String.raw`按 ← 直到 \(Y_1\) 左侧的样式图标闪烁。按 ENTER，再按 ↓ 到 Line，按 → 切换到向下填充的三角形。按 ↓ 选 OK，再按 ENTER。`,
        math: String.raw`y\le Y_1(x)`
      },
      {
        title: '按 GRAPH，用原点检验',
        text: String.raw`若沿用拉线题的窗口，按 ZOOM → 6 恢复标准窗口。代入原点可知它应落在阴影内。再试 \((0,5)\)，它应在阴影外。`,
        math: String.raw`0\le 3,\qquad 5>3`
      }
    ],
    note: String.raw`若题目是 \(y<2x+3\)，阴影方向相同，但边界不属于解集。手绘时要用虚线。普通阴影样式本身不能区分严格与非严格不等式。<br><small>按键参考 TI 知识库第 34916 条。</small>`
  },
  {
    id: 9,
    title: String.raw`把 \([-1,2]\) 三等分，怎样快速算出梯形近似值？`,
    short: '三等分的梯形法怎样按？',
    brief: String.raw`对 \(f(x)=10-x^2\)，查表取四个高度。两端各算半份，内部各算一份，再乘步长，得到梯形近似值 \(26.5\)。`,
    steps: [
      {
        title: '三段需要四个端点',
        text: String.raw`按 Y=，输入 \(Y_1=10-X^2\)。区间长度是 \(3\)，分成三段，每段宽度（step size）为 \(1\)。`,
        math: String.raw`\Delta x=\frac{2-(-1)}{3}=1`
      },
      {
        title: '用 TABLE 一次读出四个高度',
        text: String.raw`按 2nd → WINDOW（TBLSET），设 TblStart 为 \(-1\)、ΔTbl 为 \(1\)，两项都选 Auto。按 2nd → GRAPH（TABLE）。`,
        math: String.raw`\begin{array}{c|rrrr}x&-1&0&1&2\\\hline Y_1&9&10&9&6\end{array}`
      },
      {
        title: '两个相邻梯形共用中间的高',
        text: String.raw`内部高度 \(10\) 和 \(9\) 各出现两次，端点高度只出现一次。按 2nd → MODE 回主屏，输入下式计算。`,
        math: String.raw`T_3=\frac{9+6}{2}+10+9=26.5`
      }
    ],
    note: String.raw`直接计算 \(\int_{-1}^{2}(10-x^2)\,dx\) 得到 \(27\)。函数向下凹，连接相邻端点的弦在曲线下方，所以梯形法（trapezoidal rule）低估了 \(0.5\)。<br><small>按键参考 TI 知识库第 34427 条。</small>`
  },
  {
    id: 10,
    title: String.raw`分成 \(100\) 段，怎样让 TI-84 自动调用 \(Y_1\) 算梯形和？`,
    short: String.raw`怎样用 \(Y_1\) 自动求和？`,
    brief: String.raw`用求和模板（summation）遍历内部的 \(99\) 个分点，最后给两个端点各一半权重。下面用 \(Y_1=10-X^2\) 在 \([-1,2]\) 上演示。`,
    steps: [
      {
        title: '保存段数和步长',
        text: String.raw`按 Y= 输入 \(10-X^2\)，按 2nd → MODE 回主屏。用 STO→ 存值，ALPHA 选字母。每条按 ENTER。`,
        math: String.raw`100\to N,\qquad 3/N\to H`
      },
      {
        title: '把内部高度之和存入 S',
        text: String.raw`MathPrint 下按 MATH → 0，照下式填模板。用 ALPHA → TRACE → 1 调出 \(Y_1\)。按 → 退出模板，存入 S。`,
        math: String.raw`\sum_{K=1}^{N-1}Y_1(-1+KH)\to S`
      },
      {
        title: '补回两端的半份高度',
        text: String.raw`两端高度为 \(9\) 和 \(6\)。输入 \(H\times(S+(9+6)/2)\)，按 ENTER。改用 \(3\) 段重做，结果为 \(26.5\)。`,
        math: String.raw`T_{100}=0.03(S+7.5)=26.99955`
      }
    ],
    note: String.raw`换成任意区间 \([a,b]\)，取 \(H=(b-a)/N\)，第 \(K\) 个分点为 \(a+KH\)。最后乘 \(H\) 前，记得加上 \((Y_1(a)+Y_1(b))/2\)。输入负数用 (−) 键。这套按法会改写所用变量。<br><small>按键参考 TI《Getting Started with the TI-84 Plus CE》（PDF 第 22 页）。</small>`
  },
  {
    id: 11,
    title: String.raw`\(\int \frac{1}{x}\,dx\) 中的常数，在零点两边可以不同吗？`,
    short: String.raw`零点两侧的 \(C\) 可以不同吗？`,
    brief: String.raw`可以。\(1/x\) 的定义域分成两个区间。每个区间上的原函数（antiderivative）各有一个独立常数，平移其中一支不会改变另一支的导数。`,
    steps: [
      {
        title: '先在每一侧求导',
        text: String.raw`右侧用 \(\ln x\)，左侧用 \(\ln(-x)\)。在左侧用链式法则，内层的负号刚好抵消分母中的负号。`,
        math: String.raw`\frac{d}{dx}\ln(-x)=\frac{-1}{-x}=\frac1x\quad(x<0)`
      },
      {
        title: '只平移右边的曲线',
        text: String.raw`把 \(\ln|x|\) 的右支上移 \(2\)。此时 \(F(-1)=0\) 而 \(F(1)=2\)，两支仍满足 \(F'(x)=1/x\)。`,
        math: String.raw`F(x)=\begin{cases}\ln(-x),&x<0,\\\ln x+2,&x>0.\end{cases}`
      },
      {
        title: '为什么两边不必共用常数？',
        text: String.raw`\(D=F-\ln|x|\) 的导数为零。由中值定理，\(D\) 在每侧都恒定。零点无定义，不能跨过它应用定理。`,
        math: String.raw`D(x)=\begin{cases}C_-,&x<0,\\C_+,&x>0.\end{cases}`
      }
    ],
    note: String.raw`在一个区间上写 \(\ln|x|+C\) 就够了。若要求在整个 \(\mathbb{R}\setminus\{0\}\) 上列出所有原函数，\(C_-\) 和 \(C_+\) 可以独立选择。例如 \(F(1)=2\) 只确定 \(C_+=2\)。`
  }
);

(() => {
  'use strict';
  const art = window.inquiryArt ||= {};

  // Draw in graph coordinates so the same samples drive the plot and the readout.
  function panel([xmin, xmax, ymin, ymax]) {
    const figure = document.createElement('figure');
    figure.className = 'ftc-art';
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 368 176');
    svg.setAttribute('role', 'img');
    const caption = document.createElement('figcaption');
    figure.append(svg, caption);
    function add(tag, attrs, text) {
      const node = document.createElementNS(svg.namespaceURI, tag);
      Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
      if (text !== undefined) node.textContent = text;
      svg.append(node);
      return node;
    }
    const x = t => 34 + (t - xmin) * 304 / (xmax - xmin);
    const y = t => 145 - (t - ymin) * 129 / (ymax - ymin);
    const at = (a,b) => [x(a).toFixed(2), y(b).toFixed(2)].join(' ');
    function trace(f, a, b) {
      const count = Math.ceil(x(b) - x(a));
      return Array.from({length:count+1}, (_,i) => {
        const t = a+(b-a)*i/count;
        return at(t,f(t));
      }).join('L');
    }
    const path = (d, cls) => add('path', {d, class: cls});
    const dot = (a, b, orange = false) => add('circle', {
      cx:x(a), cy:y(b), r:4.4, class:orange?'ftc-anchor ftc-mobile-dot':'ftc-anchor'
    });
    const label = (cx,cy,text,cls='',anchor='middle') =>
      add('text', {x:cx,y:cy,class:cls,'text-anchor':anchor}, text);
    function captionText(text) {
      caption.textContent = text;
      svg.setAttribute('aria-label', text);
      return figure;
    }
    function slider(title, min, max, start, draw) {
      const input = document.createElement('input');
      input.type = 'range';
      input.min = min;
      input.max = max;
      input.value = start;
      input.setAttribute('aria-label',title);
      caption.className = 'ftc-drag';
      const output = document.createElement('output');
      caption.append(output,input);
      function render() {
        svg.replaceChildren();
        output.textContent = draw(Number(input.value));
        input.setAttribute('aria-valuetext',output.textContent);
        svg.setAttribute('aria-label',title+'。'+output.textContent);
      }
      input.addEventListener('input',render);
      render();
      return figure;
    }
    return {x,y,at,trace,path,dot,label,captionText,slider};
  }

  art[1] = (step = 3) => {
    const f = t => Math.hypot(28,30-t) + Math.hypot(12,t);
    if (step === 1) {
      const p = panel([-10,30,-10,75]);
      p.path('M'+p.at(-10,-10)+'H'+p.x(10)+'V'+p.y(10)+'H34Z','ftc-area');
      p.path('M34 '+p.y(0)+'H345M110 147V10','ftc-axis');
      p.path('M'+p.trace(f,-10,30),'ftc-curve');
      p.label(213,31,'Y₁(x)','ftc-var');
      p.label(28,p.y(10)+5,'10','','end');
      p.label(28,p.y(-10)+5,'−10','','end');
      p.label(35,166,'−10');
      p.label(p.x(10),166,'10');
      p.label(337,166,'30');
      p.label(262,113,'ZStandard');
      return p.captionText('浅蓝色区域是标准窗口，曲线在它上方。');
    }
    const p = panel([0,30,45,65]);
    p.path('M34 16H338V145H34Z','ftc-axis');
    for (let a=0;a<=30;a+=5) p.label(p.x(a),165,String(a));
    for (let b=45;b<=65;b+=5) {
      p.label(25,p.y(b)+5,String(b),'','end');
      if (b>45 && b<65) p.path('M34 '+p.y(b)+'H338','ftc-helper');
    }
    p.path('M'+p.trace(f,0,30),'ftc-curve');
    if (step === 2) {
      for (const t of [0,15,30]) p.dot(t,f(t));
      return p.captionText('纵轴从 45 到 65，三个试算点都在窗口内。');
    }
    p.path('M'+p.at(9,45)+'V'+p.y(50),'ftc-helper');
    p.dot(9,50,true);
    p.label(126,94,'(9, 50)','ftc-mobile-label');
    return p.captionText('地桩距矮塔 9 英尺时，拉线总长最短。');
  };

  art[2] = (step = 3) => {
    const p = panel([-5,5,-7,9]);
    const edge = 'M'+p.at(-5,-7)+'L'+p.at(3,9);
    if (step > 1) p.path(edge+'H338V145Z','ftc-area');
    p.path('M20 '+p.y(0)+'H350m-5 -4 5 4 -5 4M186 151V9m-4 5 4 -5 4 5','ftc-axis');
    p.label(355,p.y(0)+5,'x','ftc-var');
    p.label(170,15,'y','ftc-var');
    p.path(edge,'ftc-curve');
    p.label(94,46,'y = 2x + 3','ftc-var');
    p.dot(0,3);
    p.label(198,p.y(3)+5,'(0, 3)','','start');
    if (step > 1) p.label(268,129,'y ≤ 2x + 3','ftc-var');
    if (step === 3) {
      p.dot(0,0,true);
      p.label(196,p.y(0)+20,'(0, 0)','ftc-mobile-label','start');
      p.dot(0,5,true);
      p.label(176,p.y(5)+3,'(0, 5)','ftc-mobile-label','end');
    }
    return p.captionText(['先画经过 (0, 3) 的边界线。','给边界下方涂色，实线也计入解集。','原点在阴影内，点 (0, 5) 在阴影外。'][step-1]);
  };

  const quadratic = x => 10-x*x;
  function trapezoids(p, n, step) {
    const h = 3/n;
    const nodes = Array.from({length:n+1}, (_,i) => -1+i*h);
    const corners = nodes.map(t => p.at(t,quadratic(t))).join('L');
    if (step === 3) p.path('M'+p.at(-1,0)+'L'+corners+'V145Z','ftc-area');
    p.path('M22 145H352m-5 -4 5 4 -5 4M'+p.x(0)+' 148V25','ftc-axis');
    p.label(358,150,'x','ftc-var');
    p.path('M'+p.trace(quadratic,-1,2),'ftc-curve');
    if (step === 3) p.path('M'+corners,'ftc-mobile-edge').setAttribute('fill','none');
    for (const [i,t] of nodes.entries()) {
      const v = quadratic(t);
      const line = p.path('M'+p.at(t,0)+'V'+p.y(v),step===3?'ftc-bound':'ftc-helper');
      if (n>12) line.style.strokeWidth = '.8';
      if (n<=10 || i===0 || i===n) p.dot(t,v);
      if (n===3 && step>1) p.label(p.x(t),p.y(v)-11,String(v));
    }
    for (const t of [-1,0,1,2]) p.label(p.x(t),165,t<0?'−1':String(t));
    if (n===3) {
      for (let i=0;i<3;i++) p.label(p.x(i-.5),112,step===1?'Δx = 1':['9.5','9.5','7.5'][i]);
    }
    return h * nodes.reduce((total,t,i) => total + (i===0 || i===n ? .5 : 1)*quadratic(t),0);
  }
  art[9] = (step = 3) => {
    const p = panel([-1,2,0,12]);
    trapezoids(p,3,step);
    return p.captionText(['三个等宽区间一共用到四个分点。','用相邻两点的平均高度求每个梯形的面积。','橙色弦在蓝色曲线下方，三个梯形共 26.5。'][step-1]);
  };
  art[10] = (step = 3) => {
    const p = panel([-1,2,0,12]);
    const counts = [2,3,4,5,8,10,20,25,50,100];
    return p.slider('改变梯形的个数，观察近似值',0,counts.length-1,[1,5,9][step-1],index=>{
      const n = counts[index];
      const sum = trapezoids(p,n,3);
      return '段数 '+n+'　　梯形和 '+Number(sum.toFixed(7));
    });
  };

  art[11] = (step = 3) => {
    const p = panel([-3,3,-3,4.5]);
    function draw(c) {
      p.path('M20 '+p.y(0)+'H350m-5 -4 5 4 -5 4M186 156V9m-4 5 4 -5 4 5','ftc-axis');
      p.label(356,p.y(0)+5,'x','ftc-var');
      p.label(171,17,'y','ftc-var');
      for (const side of [-1,1]) {
        const start = side===1 ? c : 0;
        // Sample the branches by height to resolve the near-vertical parts.
        const path = Array.from({length:100},(_,i)=>{
          const v = -3+(3+Math.log(3)+start)*i/99;
          return p.at(side*Math.exp(v-start),v);
        }).join('L');
        p.path('M'+path,side===1?'ftc-curve ftc-mobile-edge':'ftc-curve');
        p.dot(side,start,side===1);
        p.label(p.x(side)+side*8,p.y(start)+(start===1?36:20),'('+(side===1?'1':'−1')+', '+String(start).replace('-','−')+')',
          side===1?'ftc-mobile-label':'',side===1?'start':'end');
      }
      return '左侧常数 0　　右侧常数 '+String(c).replace('-','−');
    }
    if (step===3) return p.slider('只平移右侧的对数曲线',-2,3,2,draw);
    draw(step===1?0:2);
    return p.captionText(step===1?'左右两支在横坐标为 −1 和 1 时都取零。':'右支上移 2，左支的位置完全不变。');
  };
})();
