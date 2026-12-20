'use strict';

// Small topic illustrations for the parametric, polar and series chapters.
window.BCSketches.bc = function (q, k, seed, pen) {
  const {line, path, many, dot} = pen;
  const {PI, sin, cos, exp, abs, min, max} = Math;
  const title = q.title || '', u = (seed & 65535) / 65535, v = (seed >>> 16) / 65535;
  const light = 'opacity=".43"', guide = 'opacity=".58" stroke-dasharray="4 5"';
  const tint = 'fill="currentColor" fill-opacity=".14"';
  const axes = (x, y) => line(5,y,155,y,light) + line(x,5,x,81,light);
  const point = (p, r) => dot(p[0],p[1],r);
  const join = (p, b, attr) => line(p[0],p[1],b[0],b[1],attr);
  function arrow([x,y], [a,b]) {
    const t = Math.atan2(b-y,a-x);
    return line(x,y,a,b) + [-.52,.52].map(w=>line(a,b,a-10*cos(t+w),b-10*sin(t+w))).join('');
  }
  // Centered differences keep tangents and velocity arrows on the drawn path.
  function tangent(f, t, vector = false) {
    const [x,y] = f(t), p = f(t-.0001), b = f(t+.0001);
    const a = Math.atan2(b[1]-p[1],b[0]-p[0]);
    const end = d => {
      const dx = cos(a)*d, dy = sin(a)*d;
      const s = min(1, (dx>0 ? 155-x : x-5)/abs(dx), (dy>0 ? 81-y : y-5)/abs(dy));
      return [x+s*dx,y+s*dy];
    };
    return (vector ? arrow([x,y],end(39)) : join(end(-41),end(41))) + dot(x,y,3.6);
  }

  if (/^9\.[1-6]$/.test(k)) {
    const height = 42+14*u;
    const ellipse = /椭圆|卫星|返回/.test(title), cycle = /摆线/.test(title);
    let curve = t=>[13+134*t, 71-height*4*t*(1-t)];
    if (cycle) curve = t=>[12+136*(t-sin(2*PI*t)/(2*PI)),71-22*(1-cos(2*PI*t))];
    else if (/螺旋/.test(title)) curve = t=>[84+(6+31*t)*cos(4*PI*t),43-(6+31*t)*sin(4*PI*t)];
    else if (/圆弧|辨认圆/.test(title)) curve = t=>[80-(48+13*u)*cos(PI*t),70-(48+13*u)*sin(PI*t)];
    else if (/线段/.test(title)) curve = t=>[15+130*t,70-height*t];
    else if (/自交/.test(title)) curve = t=>[80-65*cos(2*PI*t),43-27*sin(4*PI*t)];
    else if (ellipse || /竖直|消去|轨迹|奇异/.test(title) && k==='9.1') {
      curve = t=>[80+57*cos(2*PI*t),43-(22+10*v)*sin(2*PI*t)];
    } else if (/三角|正弦|余弦/.test(title) || k==='9.2' && !/常量|多项式/.test(title)) {
      curve = t=>[13+134*t,43-(20+10*u)*sin(2*PI*(t-.15*v))];
    } else if (/指数|对数|渐近/.test(title)) {
      curve = t=>[13+134*t,72-height*exp((3+3*v)*(t-1))];
    } else if (k==='9.2') curve = t=>[13+134*t,14+height*4*t*(1-t)];
    else if (!/抛物线|抛射|跳水|碰撞|两粒子|面积/.test(title) && k!=='9.1') {
      if (seed%3===0) curve = t=>[13+134*t,43+(22+8*u)*cos((1.23+.53*v)*PI*t)];
      if (seed%3===1) curve = t=>[13+134*t,43+(22+8*u)*Math.tanh(6*(t-.42-.18*v))];
    }

    if (k==='9.3') {
      const n = 4+seed%3;
      return path(92,curve) + many(n,i=>join(curve(i/n),curve((i+1)/n),guide))
        + many(n+1,i=>point(curve(i/n),2.9));
    }
    if (k==='9.1' || k==='9.2') {
      const base = axes(80,71);
      if (/面积/.test(title)) return base + path(72,curve,tint);
      if (/水平|竖直/.test(title) && !/自交/.test(title)) {
        // Mark extrema on an ellipse, including both directions when requested.
        const oval = t=>[80+(47+12*u)*cos(2*PI*t),44-(21+8*v)*sin(2*PI*t)];
        return axes(80,44) + path(72,oval) + (/水平/.test(title)? tangent(oval,.25):'')
          + (/竖直/.test(title)? tangent(oval,0):'');
      }
      return base + path(72,curve) + tangent(curve,/自交/.test(title) ? .375 : .26+.43*v);
    }
    if (/碰撞|两粒子/.test(title)) {
      const t = .32+.27*v, [x,y] = curve(t);
      return path(48,curve)+line(x-50,y+min(31,y-6),x+50,y-min(31,y-6),guide)+dot(x,y,4);
    }
    if (/分量|向量大小|加速度向量/.test(title) && k==='9.4') {
      const x = 92+46*v, y = 12+22*u;
      return axes(22,70)+line(x,70,x,y,guide)+line(22,y,x,y,guide)+arrow([22,70],[x,y])+dot(22,70);
    }
    if (/静止|零速度/.test(title)) {
      const t = .35+.3*u;
      return path(60,curve,light)+many(7,i=>point(curve(t+.31*((i-3)/3)**3),2.8));
    }
    if (k==='9.5' || /位移/.test(title)) {
      const a = curve(.04), b = curve(.63+.28*v);
      return path(60,curve)+arrow(a,b)+point(a,3.4)+point(b,3);
    }
    if (/加速度/.test(title) && !/速度分量|切线/.test(title)) {
      const t = .3+.37*v, [x,y] = curve(t), [x0,y0] = curve(t-.04), [x1,y1] = curve(t+.04);
      const a = Math.atan2(y1+y0-2*y,x1+x0-2*x);
      return path(72,curve,light)+tangent(curve,t,true)+arrow([x,y],[x+29*cos(a),y+29*sin(a)]);
    }
    return path(84,curve,light)+many(5,i=>point(curve((i+.32)/5),2.25))
      +tangent(curve,.21+.44*v,true);
  }

  if (/^9\.[789]$/.test(k)) {
    const rose = /玫瑰|花瓣/.test(title), hearts = /心形/.test(title);
    const loop = /内环/.test(title), spiral = /螺线|极径等于/.test(title);
    const change = /转换|转直角|转极坐|化为|负半径/.test(title);
    const two = k==='9.9' || /交点/.test(title);
    const phase = /正弦/.test(title) ? PI/2 : /余弦/.test(title) ? 0 : (v-.5)*.65;
    const origin = [80,43];
    const polar = (a,r)=>[80+r*cos(a),43-r*sin(a)];
    if (change && !two) {
      const a = .35+.55*u, p = polar(a,46), neg = /负半径/.test(title);
      return axes(...origin)+join(origin,p)+point(p,3.6)
        + (neg ? join(origin,polar(a+PI,41),guide) : line(p[0],43,p[0],p[1],guide))
        + path(16,t=>polar(a*t,18));
    }
    const size = 30+7*u, ratio = .28+.2*v;
    const radius = a=>{
      if (rose) return size*cos(3*a-phase);
      if (hearts) return (22+6*u)*(1+cos(a));
      if (loop) return (size/(1+ratio))*(ratio+cos(a-phase));
      if (spiral) return size*a/(2*PI);
      if (/双纽|双瓣/.test(title)) return (49+13*u)*Math.sqrt(max(0,cos(2*a)));
      if (/圆|恒定半径|扇形|扇区/.test(title)) return 30+5*u;
      return 25+(10+6*u)*cos((seed%2+1)*a-phase);
    };
    const curve = t=>polar(2*PI*t,radius(2*PI*t));
    const base = axes(...origin);
    if (two) {
      const circles = /两圆/.test(title);
      const r1 = a=>circles ? max(0,(44+11*u)*cos(a)) : max(0,radius(a));
      const r2 = a=>circles ? max(0,(32+7*v)*cos(a-1.1)) : /两条玫瑰/.test(title)
        ? max(0,36*cos(3*a+1.5)) : 19+6*v;
      const overlap = /重叠|公共|交点/.test(title);
      const band = t=>{
        const a = overlap ? 2*PI*t : 4*PI*min(t,1-t), lo = min(r1(a),r2(a));
        return polar(a,overlap || t>=.5 ? lo : /圆内/.test(title) ? r2(a) : r1(a));
      };
      return base+path(96,t=>polar(2*PI*t,r1(2*PI*t)))
        +path(96,t=>polar(2*PI*t,r2(2*PI*t)))
        +path(192,band,tint+' stroke="none"');
    }
    if (k==='9.7') {
      let t = .06+.12*u;
      if (/竖直/.test(title)) {
        for (let i=0; i<200; i++) if (curve(i/200)[0]>curve(t)[0]) t = i/200;
      }
      return base+path(112,curve)+join(origin,curve(t),guide)+tangent(curve,t);
    }
    let a = .1*PI, b = (.47+.25*v)*PI;
    if (rose) { a=(phase-PI/2)/3; b=a+PI/3; }
    if (loop) { a=phase+Math.acos(-ratio); b=2*PI+2*phase-a; }
    if (spiral || /总面积|双纽/.test(title)) { a=0; b=2*PI; }
    const sector = t=>curve((a+(b-a)*t)/(2*PI));
    return base+path(128,curve)+path(80,t=>t===0 || t===1 ? origin : sector((80*t-1)/78),tint+' stroke="none"')
      +join(origin,sector(0))+join(origin,sector(1));
  }

  // Mark a radius above the number line. Endpoint rings invite separate testing.
  if (k==='10.13' || k==='10.2' && /范围/.test(title)) {
    const c = /麦克劳林/.test(title) ? 80 : 68+24*u, r = 35+19*v, y = 57;
    const axis = line(5,y,155,y,light) + many(11,i=>line(10+14*i,y-4,10+14*i,y+4,light));
    if (/Zero radius/i.test(title)) return axis+dot(c,y,4.4)+line(c,21,c,y,guide);
    if (/所有实数|Infinite radius/i.test(title)) return axis+arrow([c,y],[8,y])+arrow([c,y],[152,y])+dot(c,y);
    const arc = d => path(34,t=>[c+d*r*t,y-5-28*sin(PI*t)],d<0?guide:'');
    const ring = x=>path(24,t=>[x+5*cos(2*PI*t),y+5*sin(2*PI*t)]);
    return axis+arc(1)+arc(-1)+line(c-r+5,y,c+r-5,y,'stroke-width="3.5"')
      +ring(c-r)+dot(c,y,3.8)+ring(c+r);
  }

  // Polynomial overlays use actual truncations of the plotted reference function.
  if (/^10\.1[1245]$/.test(k)) {
    const family = /余弦|cos/i.test(title) ? 1 : /正弦|三角|sine/i.test(title) ? 0
      : /指数|e[ˣ³]|Exponential/i.test(title) ? 2 : /对数/.test(title) ? 3
      : /等比|有理|倒数|Geometric|Rational/i.test(title) ? 4 : /反正切/.test(title) ? 5
      : /根式|二项/.test(title) ? 6 : seed % 5;
    const [f,p1,p2,left,right,y0,h] = [
      [sin, x=>x-x**3/6, x=>x-x**3/6+x**5/120, -2.9,2.9,43,24],
      [cos, x=>1-x*x/2, x=>1-x*x/2+x**4/24, -2.3,2.3,36,23],
      [exp, x=>1+x+x*x/2, x=>1+x+x*x/2+x**3/6, -2.1,1.36,65,14.5],
      [Math.log1p, x=>x-x*x/2, x=>x-x*x/2+x**3/3, -.89,1.3,42,16],
      [x=>1/(1-x), x=>1+x, x=>1+x+x*x+x**3, -.87,.78,74,14.3],
      [Math.atan, x=>x-x**3/3, x=>x-x**3/3+x**5/5, -1.5,1.5,43,17],
      [x=>Math.sqrt(1+x), x=>1+x/2, x=>1+x/2-x*x/8, -.98,1.75,74,35]
    ][family];
    const l = left*(.93+.07*u), r = right*(.93+.07*v);
    const x = t=>l+(r-l)*t, plot = g=>t=>[10+140*t,y0-h*g(x(t))];
    const center = -l/(r-l);
    const base = axes(10+140*center,y0)+path(56,plot(f))+dot(10+140*center,y0-h*f(0),3);
    if (k==='10.12' || /误差|余项/.test(title)) {
      const t = [2,3,6].includes(family) ? .02 : .98;
      return base+path(48,plot(p1),guide)+join(plot(f)(t),plot(p1)(t))
        +point(plot(f)(t),2.8)+point(plot(p1)(t),2.8);
    }
    const fill = /积分|面积|Integrate/i.test(title) ? path(44,t=>{
      if (t===0) return [10+140*center,y0];
      if (t===1) return [150,y0];
      return plot(f)(center+(1-center)*(44*t-1)/42);
    },tint+' stroke="none"') : '';
    return fill+base+path(42,plot(p1),light)+path(42,plot(p2),guide);
  }

  const left = 14, floor = 74, width = 132;
  const base = axes(left,floor);
  const n = 7+seed%4;
  const X = i=>left+width*i/n;
  const stems = (values, y=floor)=>many(n,i=>{
    const x = X(i+.5), b = y-values(i);
    return line(x,y,x,b,light) + dot(x,b,2.8);
  });

  if (k==='10.4') {
    const curve = i=>floor-61/(1+i*(.4+.62*u))**(.85+.45*v);
    const offset = seed%2;
    return base+many(n,i=>{
      const h = curve(i+offset);
      return path(3,t=>[[X(i),floor],[X(i),h],[X(i+1),h],[X(i+1),floor]][Math.round(t*3)],
        tint+' stroke-opacity=".5"');
    })+path(60,t=>[X(n*t),curve(n*t)]);
  }

  if (k==='10.5' || k==='10.6') {
    const p = /Below|根式|Radical/i.test(title) ? .55 : /调和|Harmonic/i.test(title) ? 1 : .75+.8*u;
    const ref = i=>(47+12*v)/(1+i*.52)**p;
    const compare = i=>ref(i)*(.39+.28*v);
    return base+many(n,i=>{
      const x=X(i+.5), top=floor-ref(i), bottom=floor-compare(i);
      return line(x,floor,x,top,light) + dot(x,top,2.7) + (k==='10.6'?dot(x,bottom,2.1):'');
    })+path(40,t=>[X(.5+(n-1)*t),floor-ref((n-1)*t)],guide);
  }

  if (/^10\.(7|9|10)$/.test(k) || /交替|负的|Negative Ratio|Oscillating/i.test(title)) {
    const mid = 43, err = k==='10.10' || /误差|Partial Sums/i.test(title);
    const geometric = k==='10.2', oscillating = k==='10.3';
    const amplitude = i=>31*(geometric ? (.61+.2*u)**i : oscillating ? 1 : 1/(1+.47*i)**(.68+.53*u));
    const series = i=>mid-(-1)**i*amplitude(i);
    const axis = axes(left,mid);
    if (err) {
      const m = n-3;
      return axis+many(n-1,i=>line(X(i),series(i),X(i+1),series(i+1)))
        +many(n,i=>dot(X(i),series(i),2.4))
        +[m,m+1].map(i=>line(X(i),series(i),149,series(i),guide)).join('')
        +line(149,series(m),149,series(m+1),'stroke-width="3.6"');
    }
    return axis+stems(i=>mid-series(i),mid)
      +(k==='10.9' ? many(n,i=>i%2?dot(X(i+.5),mid-amplitude(i),2.7,light):'')
        : path(35,t=>[X(.5+(n-1)*t),mid-amplitude((n-1)*t)],guide));
  }

  if (k==='10.2' || k==='10.8') {
    const ratio = .57+.23*u;
    const term = i=>k==='10.8' && /阶乘|Factorial/i.test(title)
      ? 47*(1+.44*u)**i / [1,1,2,6,24,120,720,5040,40320,362880][i]
      : 59*ratio**(/Greater Than One/i.test(title) ? n-i-1 : i);
    if (/Bouncing/i.test(title)) {
      return base+many(6,i=>path(18,t=>[left+width*(1-.67**i*(1-.33*t)),floor-4*t*(1-t)*term(i)]));
    }
    return base+many(n,i=>line(X(i+.5),floor,X(i+.5),floor-term(i),
      'stroke-width="8" stroke-linecap="butt" opacity=".6"'))
      +many(n-1,i=>line(X(i+.5),floor-term(i),X(i+1.5),floor-term(i+1)));
  }

  // Partial sums and term limits.
  const limit = k==='10.3' ? (/Zero-Limit/i.test(title)?0:14+15*v) : 55+7*v;
  const value = i=>limit+(k==='10.3'?61-limit:-limit)*(.54+.26*u)**(i+1);
  return base+line(left,floor-limit,151,floor-limit,guide)+stems(value);
};
