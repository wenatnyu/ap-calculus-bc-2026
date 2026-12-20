// Questions 03–08 · Differentiability, mean values and intermediate values.
window.ftcInquiries.push(
  {
    id: 3,
    title: '闭区间上连续、开区间内可导，能保证导函数连续吗？',
    short: '可导就能保证导数连续吗？',
    brief: String.raw`不能。可导（differentiable）要求每一点有确定的切线斜率。导数连续还要求附近的斜率趋向这一点的斜率。下面的函数在零点有水平切线，附近的斜率却反复振荡。`,
    steps: [
      {
        title: '先检查零点的切线',
        text: String.raw`在 \([-1,1]\) 上，令 \(f(0)=0\)，其余点取 \(f(x)=x^2\sin(1/x)\)。用定义求零点的导数。差商的绝对值不超过 \(|h|\)，由夹逼定理可知 \(f'(0)=0\)。`,
        math: String.raw`\frac{f(h)-f(0)}{h}=h\sin\frac1h\to0`
      },
      {
        title: '再求附近各点的斜率',
        text: String.raw`在 \(x\ne0\) 处用乘积法则和链式法则。第一项趋向零，第二项中的 \(x^2\) 与内层求导产生的分母抵消，余弦项的振幅没有变小。`,
        math: String.raw`f'(x)=2x\sin\frac1x-\cos\frac1x`
      },
      {
        title: '沿两列点靠近零',
        text: String.raw`取正整数 \(n\)。当 \(x=1/(n\pi)\) 时，正弦项为零。偶数项的斜率是 \(-1\)，奇数项的斜率是 \(1\)，所以 \(f'(x)\) 在零点没有极限。`,
        math: String.raw`f'\!\left(\frac1{n\pi}\right)=(-1)^{n+1}`
      }
    ],
    note: String.raw`这个函数在零点可导，当然也在零点连续。微分中值定理（MVT）的条件都满足，尽管 \(f'\) 在零点不连续。`
  },
  {
    id: 4,
    title: '柯西中值定理怎样把一条弦和一条切线联系起来？',
    short: '柯西中值定理说了什么？',
    brief: String.raw`柯西中值定理（Cauchy’s Mean Value Theorem）同时比较两个量的变化。若 \(f,g\) 在 \([a,b]\) 上连续，在 \((a,b)\) 内可导，且 \(a<b\)，则存在同一个内点 \(c\) 满足下面的等式。`,
    steps: [
      {
        title: '用乘法写定理',
        text: String.raw`设 \(f,g\) 在 \([a,b]\) 上连续、在 \((a,b)\) 内可导。用 \(\Delta\) 表示右端值减左端值。曲线 \((g(t),f(t))\) 上存在内点参数 \(c\) 满足下式。若弦向量和速度向量均非零，它们就平行。`,
        math: String.raw`f'(c)\,\Delta g=g'(c)\,\Delta f`
      },
      {
        title: '找一条平行于弦的切线',
        text: String.raw`令 \(g(t)=t^2,\ f(t)=t^4\)，其中 \(0\le t\le2\)。弦从 \((0,0)\) 到 \((4,16)\)，斜率是 \(4\)。切线斜率也等于 \(4\) 时，参数为 \(\sqrt2\)，切点为 \((2,4)\)。`,
        math: String.raw`\frac{f'(c)}{g'(c)}=2c^2=\frac{16}{4}`
      },
      {
        title: '把横坐标改成参数本身',
        text: String.raw`取 \(g(t)=t\)，就有 \(g'(c)=1\)，且 \(\Delta g=b-a\)。柯西中值定理立刻给出普通微分中值定理（MVT）。图中同一条抛物线改写为 \(f(t)=t^2\)，其中 \(0\le t\le4\)，此时 \(c=2\)。`,
        math: String.raw`f'(c)=\frac{f(b)-f(a)}{b-a}`
      }
    ],
    note: String.raw`写成比值前，先检查 \(g'(c)\ne0\) 和 \(\Delta g\ne0\)。若某个向量为零，乘法形式仍然成立，但零向量不能给出方向。`
  },
  {
    id: 5,
    title: '介值定理、微分中值定理和柯西中值定理，谁能推出谁？',
    short: 'IVT、MVT、CMVT 怎样推导？',
    brief: '教材中的证明顺序可以有多种。在实数上，通常分别从完备性证明介值定理（IVT）和最值定理（EVT）。证明微分中值定理（MVT）时，常用的是最值定理。',
    steps: [
      {
        title: '先证明罗尔定理',
        text: String.raw`函数在 \([a,b]\) 上连续、在 \((a,b)\) 内可导，且两端函数值相等。若它非常数，EVT 保证最大值或最小值至少有一个在内部取得。费马定理给出水平切线。常数函数的结论直接成立。`,
        math: String.raw`f'(c)=0,\quad a<c<b`
      },
      {
        title: '从罗尔定理得到两个中值定理',
        text: String.raw`对满足连续、可导条件的 \(f,g\)，记 \(\Delta f=f(b)-f(a)\)，同理定义 \(\Delta g\)。下面的 \(H\) 两端相等。罗尔定理给出 \(H'(c)=0\)，即 CMVT。取 \(g(x)=x\) 得 MVT。两端函数值相等时，MVT 又给出罗尔定理。`,
        math: String.raw`H(x)=\Delta g\,f(x)-\Delta f\,g(x)`
      },
      {
        title: 'MVT 还能反过来证明 IVT',
        text: String.raw`假设连续的 \(f\) 从 \(L\) 下方到达上方却没取到 \(L\)。令 \(s(x)=\operatorname{sgn}(f(x)-L)\)。由连续性，每点附近符号不变，故 \(s'=0\)。MVT 要求 \(s(b)-s(a)=0\)，与实际差值矛盾。`,
        math: String.raw`s(b)-s(a)=1-(-1)=2`
      }
    ],
    note: String.raw`若把 IVT 作为对所有连续函数成立的原理，也能间接推出 MVT。数轴若有缺口，在缺口两侧分别取常数 \(-1,1\) 的函数就会连续却漏掉 \(0\)。排除这种缺口得到完备性，再可推出 EVT。直接把 IVT 用在 \(f'\) 上则需要另外检查连续性。`
  },
  {
    id: 6,
    title: '费马定理需要哪些条件？导数为零就一定有极值吗？',
    short: '极值和水平切线能互推吗？',
    brief: String.raw`费马定理（Fermat’s theorem）说，若 \(c\) 是定义域的内点，\(f\) 在 \(c\) 处可导，且在这里取得局部极值（local extremum），则 \(f'(c)=0\)。这三个条件各有作用。`,
    steps: [
      {
        title: '从一个局部最大值向两边看',
        text: String.raw`在 \(c\) 附近，\(f(c+h)-f(c)\le0\)。左边的 \(h\) 为负，差商非负。右边的 \(h\) 为正，差商非正。可导意味着两个单侧极限相等，只可能同为零。局部最小值时不等号反向。`,
        math: String.raw`0\le f'_-(c)=f'_+(c)\le0`
      },
      {
        title: '去掉可导或内点条件会怎样？',
        text: String.raw`函数 \(f(x)=|x|\) 在零点有最小值，却有尖角。换成定义在 \([0,1]\) 上的 \(g(x)=x\)，最小值在左端点，右导数为 \(1\)。端点无法同时比较左右两侧。`,
        math: String.raw`f'_-(0)=-1,\quad f'_+(0)=1`
      },
      {
        title: '检验逆命题',
        text: String.raw`取 \(f(x)=x^3\)。零点处有水平切线，可是左边的函数值为负，右边为正。函数一路递增穿过原点，既没有局部最大值，也没有局部最小值。`,
        math: String.raw`f'(x)=3x^2,\qquad f'(0)=0`
      }
    ],
    note: '找闭区间上的绝对极值时，要比较端点、内部导数为零的点，以及函数有定义但导数不存在的内点处的函数值。'
  },
  {
    id: 7,
    title: '达布定理为什么对不连续的导数也成立？',
    short: '导数为什么具有介值性质？',
    brief: String.raw`达布定理（Darboux’s theorem）说，若 \(f\) 在一个区间上可导，那么任取两点，介于这两点导数值之间的每个斜率，都能在两点之间取得。证明只用到函数本身的可导性，无须假设导数连续。`,
    steps: [
      {
        title: '指定想要的斜率',
        text: String.raw`设 \(f\) 在一个区间上可导。在区间内取 \(a<b\)，且 \(f'(a)<m<f'(b)\)。目标是找一点 \(c\)，使切线斜率恰为 \(m\)。令 \(H(x)=f(x)-mx\)，目标就变成找 \(H\) 的水平切线。`,
        math: String.raw`H'(x)=f'(x)-m`
      },
      {
        title: '排除两端的最小值',
        text: String.raw`从左端往右走一小步，\(H\) 会比左端低。从右端往左走一小步，\(H\) 也会比右端低。因为 \(H\) 在闭区间上连续，最值定理保证它取得最小值，位置只能在内部。`,
        math: String.raw`H'(a)<0,\qquad H'(b)>0`
      },
      {
        title: '在内部最低点用费马定理',
        text: String.raw`设 \(c\) 是这个内部最低点。\(H\) 在此可导，由费马定理得 \(H'(c)=0\)。将减去的斜率加回来，就找到了原函数上斜率为 \(m\) 的切线。`,
        math: String.raw`H'(c)=0\implies f'(c)=m`
      }
    ],
    note: String.raw`若 \(f'(a)>m>f'(b)\)，就找 \(H\) 的最大值。两种情况用的都是 \(H\) 的连续性。若直接对 \(f'\) 用普通介值定理，就多假设了导数连续。`
  },
  {
    id: 8,
    title: '导数可以振荡间断，为什么不能跳跃间断？',
    short: '导数能振荡，为什么不能跳？',
    brief: String.raw`振荡间断（oscillatory discontinuity）时，斜率可以在两个值之间来回变化，途中取遍中间值。跳跃间断（jump discontinuity）时，两侧极限不同，跳过的斜率会与达布定理矛盾。`,
    steps: [
      {
        title: '左图的斜率反复经过中间高度',
        text: String.raw`令 \(f(0)=0\)，在 \(x\ne0\) 时取 \(f(x)=x^2\sin(1/x)\)。\(f'(0)=0\)。靠近零点时，导数在 \(-1\) 和 \(1\) 之间反复穿行，每次都经过 \(1/2\)。零点以外的导数如下。`,
        math: String.raw`f'(x)=2x\sin\frac1x-\cos\frac1x`
      },
      {
        title: '右图跳过了整个区间',
        text: String.raw`设想把右图的阶梯函数 \(p\) 当作某个函数的导数。在零点左右各取一个点，斜率分别为 \(-1\) 和 \(1\)，中间却找不到任何一点的斜率等于 \(1/2\)。`,
        math: String.raw`p(x)=\begin{cases}-1,&x<0,\\1,&x\ge0.\end{cases}`
      },
      {
        title: '改变跳点处的值也补不齐',
        text: String.raw`若导数在 \(c\) 两侧的极限是 \(L<R\)，选一个与 \(f'(c)\) 不同的中间值 \(m\)。充分靠近 \(c\) 时，左边只取小于 \(m\) 的值，右边只取大于 \(m\) 的值，违背达布定理。反向跳跃同理。`,
        math: String.raw`L<m<R,\qquad m\ne f'(c)`
      }
    ],
    note: String.raw`若函数在断点本身不可导，结论就不同。例如 \(|x|\) 的导数在零点无定义。它只在两段分开的区间取 \(-1\) 和 \(1\)，不能跨过零点套用达布定理。`
  }
);

(() => {
  'use strict';
  const art = window.inquiryArt ||= {};
  function drawing() {
    const figure = document.createElement('figure');
    figure.className = 'ftc-art';
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('role', 'img');
    svg.setAttribute('viewBox', '0 0 368 176');
    function add(tag, attrs, value) {
      const el = document.createElementNS(svg.namespaceURI, tag);
      for (const [key, val] of Object.entries(attrs)) el.setAttribute(key, val);
      if (value !== undefined) el.textContent = value;
      svg.append(el);
    }
    const label = (x,y,text,accent=false) => add('text', { x, y, 'text-anchor':'middle', class:accent?'ftc-mobile-label':'' }, text);
    const line = (x1,y1,x2,y2,cls='ftc-axis') => add('line', { x1, y1, x2, y2, class:cls });
    const dot = (cx,cy,accent=false) => add('circle', { cx, cy, r:4.4, class:accent?'ftc-anchor ftc-mobile-dot':'ftc-anchor' });
    function plot(start, end, coord, cls='ftc-curve', count=90) {
      const points = Array.from({length:count+1}, (_,i) => coord(start + i*(end-start)/count).map(v=>v.toFixed(2)).join(','));
      add('polyline', { points:points.join(' '), class:cls });
    }
    function done(text) {
      svg.setAttribute('aria-label',text);
      const caption = document.createElement('figcaption');
      caption.textContent = text;
      figure.append(svg,caption);
      return figure;
    }
    return {add,line,label,dot,plot,done};
  }

  // Sample uniformly in phase so tight oscillations near zero are not aliased.
  // The point at zero is drawn separately, with no spurious connecting line.
  function wave(p, cx, cy, radius, scale, derivative) {
    const X = x => cx+x*radius/.24;
    const Y = y => cy-y*scale;
    p.line(cx-radius-4,cy,cx+radius+4,cy);
    p.line(cx,cy-60,cx,cy+60);
    if (!derivative) {
      for (const sign of [-1,1]) p.plot(-.24,.24,x=>[X(x),Y(sign*x*x)],'ftc-helper');
    }
    for (const sign of [-1,1]) {
      p.plot(1/.24,38*Math.PI,t=>{
        const x = sign/t;
        const y = derivative ? 2*Math.sin(t)/t-Math.cos(t) : sign*Math.sin(t)/(t*t);
        return [X(x),Y(y)];
      },'ftc-curve',540);
    }
    p.dot(cx,cy,true);
    return {X,Y};
  }

  art[3] = (step=3) => {
    const p = drawing();
    const {X,Y} = wave(p,182,95,149,step===1?1000:47,step!==1);
    p.label(182,20,step===1?'f(x)':'f ′(x)');
    p.label(348,101,'x');
    if (step===1) {
      p.line(118,95,246,95,'ftc-mobile-edge');
      p.dot(182,95,true);
      p.label(52,37,'x²');
      p.label(284,162,'−x²');
      return p.done('曲线夹在两条抛物线之间，在原点有水平切线。');
    }
    for (const sign of [-1,1]) {
      p.label(18,Y(sign)+5,sign===1?'1':'−1');
      p.line(32,Y(sign),332,Y(sign),'ftc-helper');
    }
    if (step===3) {
      for (let n=2;n<=6;n++) p.dot(X(1/(n*Math.PI)),Y(n%2?1:-1),true);
    }
    return p.done(step===2?'越靠近零点，斜率振荡得越快。':'右侧橙点交替落在两个高度，原点的导数仍为零。');
  };

  art[4] = (step=3) => {
    const p = drawing();
    const X = x => 40+70*x, Y = y => 144-7.6*y;
    p.line(18,144,345,144);
    p.line(40,156,40,12);
    p.label(351,149,step===3?'x':'g');
    p.label(25,22,step===3?'y':'f');
    p.line(40,144,X(4),Y(16),'ftc-helper');
    p.plot(0,4,x=>[X(x),Y(x*x)]);
    p.dot(40,144); p.dot(X(4),Y(16));
    p.label(46,166,'(0, 0)');
    p.label(279,25,'(4, 16)');
    p.label(170,49,'y = x²');
    if (step===1) return p.done('虚线连接曲线的两个端点，弦的斜率是 4。');
    p.line(X(.7),Y(-1.2),X(3.7),Y(10.8),'ftc-mobile-edge');
    p.dot(X(2),Y(4),true);
    p.label(221,130,'(2, 4)',true);
    return p.done(step===2?'橙色切线与弦平行，切点对应的参数是 √2。':'同一个切点，改用横坐标作参数时，参数值是 2。');
  };

  art[5] = (step=3) => {
    const p = drawing();
    const box = (cx,cy,w,name,active) => {
      p.add('rect',{x:cx-w/2,y:cy-17,width:w,height:34,rx:7,fill:active?'#ffead5':'#d8ecff',stroke:active?'#d69657':'#9bbddd'});
      p.label(cx,cy+6,name,active);
    };
    const arrow = (x1,y1,x2,y2,both=false) => {
      p.line(x1,y1,x2,y2,'ftc-bound');
      const head = (x,y,angle) => p.add('path',{d:'M-6 -4L0 0L-6 4',class:'ftc-bound',transform:'translate('+x+' '+y+') rotate('+angle+')'});
      const angle = Math.atan2(y2-y1,x2-x1)*180/Math.PI;
      head(x2,y2,angle);
      if (both) head(x1,y1,angle+180);
    };
    box(82,24,144,'EVT + Fermat',step===1);
    box(82,88,88,'Rolle',step===1);
    box(193,88,78,'MVT',step!==1);
    box(305,88,94,'CMVT',step===2);
    box(193,151,78,'IVT',step===3);
    arrow(82,43,82,67);
    arrow(129,88,151,88,true);
    arrow(235,88,255,88,true);
    arrow(193,107,193,130);
    return p.done(['先找内部极值，再用费马定理。','横向的三个定理能相互推出。','箭头表示一种证明途径。MVT 还可以推出 IVT。'][step-1]);
  };

  art[6] = (step=3) => {
    const p = drawing();
    const graphs = step===2
      ? [['|x|',Math.abs],['x',x=>x]]
      : [['−x²',x=>-x*x],['|x|',Math.abs],['x³',x=>x*x*x]];
    graphs.forEach(([name,f],i)=>{
      const singleSide = name==='x';
      const width=368/graphs.length;
      const mid=width*(i+.5), x0=singleSide?mid-52:mid, y0=name==='−x²'?65:name==='x³'?99:139;
      const X=x=>x0+x*(singleSide?104:width*.4), Y=y=>y0-y*(name==='x³'?52:76);
      p.line(mid-width*.45,y0,mid+width*.45,y0);
      p.line(x0,41,x0,160);
      p.label(mid,24,'y = '+name);
      p.plot(singleSide?0:-1,1,t=>[X(t),Y(f(t))]);
      if (name==='−x²'||name==='x³') p.line(mid-43,y0,mid+43,y0,'ftc-mobile-edge');
      p.dot(x0,y0,true);
      if (singleSide) p.dot(X(1),Y(1));
    });
    return p.done(['左图在内部最高点有水平切线。','左图的最低点是尖角，右图的最低点是端点。','右图在原点有水平切线，但在那里没有极值。'][step-1]);
  };

  art[7] = (step=3) => {
    const p = drawing();
    const X = x=>27+65*x, Y = y=>140-24*y;
    const U = x=>210+65*x, V = y=>67-73*y;
    p.label(92,23,'f(x) = x²');
    p.line(16,140,173,140); p.line(27,145,27,37);
    p.plot(0,2,x=>[X(x),Y(x*x)]);
    p.dot(X(0),Y(0)); p.dot(X(2),Y(4));
    p.label(X(0),161,'0'); p.label(X(2),161,'2');
    p.label(275,23,'H(x) = x² − 2x');
    p.line(199,67,354,67); p.line(210,153,210,37);
    p.plot(0,2,x=>[U(x),V(x*x-2*x)]);
    p.dot(U(0),V(0)); p.dot(U(2),V(0));
    p.label(U(0)+11,56,'0'); p.label(U(2),56,'2');
    if (step!==2) {
      p.line(X(.25),Y(-.5),X(1.85),Y(2.7),'ftc-mobile-edge');
      p.label(83,65,'m = 2',true);
    }
    if (step>1) {
      p.line(U(.32),V(-1),U(1.68),V(-1),'ftc-mobile-edge');
      p.dot(U(1),V(-1),true); p.label(U(1),161,'1');
    }
    if (step===3) {
      p.dot(X(1),Y(1),true); p.line(X(1),Y(1)+5,X(1),Y(0),'ftc-helper'); p.label(X(1),161,'1');
    }
    return p.done(['示例中，目标斜率 2 介于两端的斜率 0 和 4 之间。','减去 2x 后，右图的最低点在区间内部。','右图在 1 处斜率为零，左图在同一位置斜率为 2。'][step-1]);
  };

  art[8] = (step=3) => {
    const p = drawing();
    p.label(96,19,'f ′(x)');
    p.label(278,19,'p(x)');
    wave(p,96,95,68,47,true);
    p.line(206,95,350,95);
    p.line(278,35,278,155);
    p.line(210,142,278,142,'ftc-curve');
    p.line(278,48,346,48,'ftc-curve');
    p.add('circle',{cx:278,cy:142,r:4.5,fill:'#f4f9ff',stroke:'#1d5ac2','stroke-width':2});
    p.dot(278,48);
    for (const x of [96,278]) {
      const focus = step===3 || (step===1 ? x===96 : x===278);
      p.line(x-72,71.5,x+72,71.5,focus?'ftc-mobile-edge':'ftc-helper');
      p.label(x-83,77,'½',focus);
    }
    return p.done(['左图的斜率反复经过橙线所示的高度。','右图的取值只有 −1 和 1，漏掉了 1/2。','橙线的高度是 1/2。左图反复经过它，右图从未经过。'][step-1]);
  };
})();
