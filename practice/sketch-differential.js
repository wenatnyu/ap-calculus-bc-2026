// Miniature concept sketches. Geometry is illustrative and independent of the answers.
window.BCSketches.differential = function (q, k, seed, pen) {
  const { line, path, dot, many, round } = pen;
  const { PI, sin, cos, abs, sqrt, exp, log, atan, pow } = Math;
  const title = q.title || '';
  const u = (seed & 65535) / 65536, v = (seed >>> 16) / 65536;
  const sign = seed & 1 ? 1 : -1;
  const axis = 'opacity=".38" stroke-width="1.65"';
  const faint = 'opacity=".58"', dash = 'opacity=".6" stroke-dasharray="4 5"';
  const wash = 'fill="currentColor" fill-opacity=".12"';
  const axes = (x = 80, y = 43) => line(5,y,155,y,axis) + line(x,5,x,81,axis);
  const oval = (x,y,a,b,attrs='') =>
    `<ellipse cx="${round(x)}" cy="${round(y)}" rx="${round(a)}" ry="${round(b)}" ${attrs}/>`;
  const ring = (x,y) => oval(x,y,4.5,4.5);
  const stroke = (f,a=10,b=150,attrs='') => path(48,t => {
    const x = a + (b-a)*t;
    return [x,f(x)];
  },attrs);
  const point = (f,x) => dot(x,f(x));
  // Trim the secant, tangent or normal to the drawing area.
  function through(x,y,m,n=160,attrs=faint) {
    const reach = s => Math.min(n,s>0 ? 154-x : x-6,
      m ? (m*s>0 ? 81-y : y-5)/abs(m) : n);
    const a = reach(-1), b = reach(1);
    return line(x-a,y-a*m,x+b,y+b*m,attrs);
  }
  function fit(f) {
    const values = Array.from({length:49},(_,i)=>f(i/48));
    const lo = Math.min(...values), hi = Math.max(...values);
    return x => 72 - 59*(f((x-10)/140)-lo)/(hi-lo);
  }
  const frequency = PI*(1.6+u);
  const wave = t => sin(frequency*t+v*PI);
  const growth = t => exp((2.1+2*u)*t);
  const power = t => pow(t,1.6+u*2.5);
  const root = t => sqrt(t+.025*v);
  const logCurve = t => log(t+.03+.12*u);
  const tanCurve = t => Math.tan((t-.5)*(1.9+.8*u));
  const reciprocal = t => 1/(t+.11+.21*u);
  const arc = t => (t-.35-.3*u)**2;
  const sCurve = t => atan((t-.36-.28*u)*(4+5*v));
  const cubic = t => (t-.5)**3-(.15+.1*u)*(t-.5);
  function family() {
    if (/反正切|反三角/.test(title)) return sCurve;
    if (/反正弦|反余弦/.test(title)) return t => Math.asin(2*t-1)*(/反余弦/.test(title)?-1:1);
    if (/对数/.test(title)) return logCurve;
    if (/正切|余切/.test(title)) return tanCurve;
    if (/余割|正割/.test(title)) return t => 1/cos((t-.5)*(1.8+u));
    if (/三角|正弦|余弦|振动|潮/.test(title)) return wave;
    if (/指数/.test(title)) return growth;
    if (/根式|平方根/.test(title)) return root;
    if (/分式|有理|倒数|双曲线/.test(title)) return reciprocal;
    if (/幂/.test(title)) return power;
    if (/二次|抛物线/.test(title)) return arc;
    if (/三次|多项式|奇函数/.test(title)) return cubic;
    return null;
  }
  const curve = family();
  const c = 53+u*54;
  const flip = svg => sign===1 ? svg : `<g transform="translate(0 86) scale(1 -1)">${svg}</g>`;
  function samples(f,withLine) {
    const x = i => 16+21*i;
    return axes(13,72) + (withLine ? line(x(2),f(x(2)),x(4),f(x(4))) : '') +
      many(7,i => line(x(i),72,x(i),f(x(i)),dash)+point(f,x(i)));
  }

  if ((k==='0' && /反函数/.test(title)) || k==='3.3') {
    // Corresponding points of an inverse pair are reflections across y = x.
    const a = .44+.3*v, p = 2+u*2, b = pow(a,p);
    return axes(50,73) + line(44,79,117,6,dash) +
      path(40,t=>[50+60*t,73-60*pow(t,p)]) + path(40,t=>[50+60*pow(t,p),73-60*t]) +
      line(50+60*a,73-60*b,50+60*b,73-60*a,axis) +
      dot(50+60*a,73-60*b) + dot(50+60*b,73-60*a);
  }
  if (k==='0') {
    if (/奇偶|对称/.test(title)) {
      const f = x => 66-51*Math.exp(-(((x-80)/(23+15*u))**2));
      return axes(80,73)+stroke(f)+line(41,f(41),119,f(119),dash)+point(f,41)+point(f,119);
    }
    if (/交点/.test(title)) return axes()+stroke(fit(arc))+stroke(fit(growth),10,150,faint);
    const f = fit(curve || [cubic,arc,sCurve,wave][seed%4]);
    return axes(32,/零点/.test(title)?45:74)+stroke(f)+line(c,74,c,f(c),dash)+point(f,c);
  }

  if (k.startsWith('1.') && k!=='1.1') {
    if (k==='1.8' || /振荡|夹逼/.test(title)) {
      const spread = .32+.12*v;
      return axes() + many(2,i=>line(10,43+(1-2*i)*70*spread,150,43-(1-2*i)*70*spread,dash)) +
        path(160,t=>{
          const x = (t*2-1)*70;
          return [80+x,43+spread*x*sin((230+150*u)/(x||1))];
        });
    }
    if (k==='1.14' || /竖直渐近|垂直渐近|斜渐近/.test(title)) {
      const a=66+28*u, h=/斜渐近/.test(title) ? .23 : 0;
      return axes(29,67)+line(a,6,a,80,dash)+line(8,43+h*(8-a),152,43+h*(152-a),dash)+
        many(2,i=>path(48,t=>{
          const d=(1-2*i)*(7+6*v+43*t);
          return [a+d,43+h*d-sign*32*(7+6*v)/d];
        }));
    }
    if (k==='1.15') {
      const f = x => 21+48*exp(-(x-15)/(19+24*u));
      if (/数列/.test(title)) return axes(11,75)+line(15,21,153,21,dash)+many(11,i=>point(f,17+i*13));
      if (/增长|比较/.test(title)) return axes(10,73)+stroke(fit(growth))+stroke(fit(power),10,150,faint);
      if (/分式|有理|渐近线/.test(title)) {
        const a=61+34*v, r=6+7*u;
        return axes(24,67)+line(a,5,a,80,dash)+line(6,43,155,43,dash)+
          many(2,i=>stroke(x=>43-sign*33*r/(x-a),i?a+r:9,i?151:a-r));
      }
      return flip(axes(14,75)+line(12,21,154,21,dash)+stroke(f,15));
    }
    if (k==='1.16') {
      const f = fit(t=>t+.1*sin(3*PI*t));
      return flip(axes(23,/零点|根/.test(title)?f(c):74)+stroke(f)+line(9,f(c),150,f(c),dash)+
        line(c,75,c,f(c),dash)+point(f,10)+point(f,c)+point(f,150));
    }
    if (/取整|阶梯/.test(title)) {
      const w=31+4*u;
      return axes(68,50)+many(4,i=>{
        const x=80+(i-2)*w, y=69-17*i;
        return dot(x,y)+line(x,y,x+w-4.5,y)+ring(x+w,y);
      });
    }
    if (/邻域|严格定义/.test(title)) {
      const f = fit(sCurve), d=11+6*v;
      return axes(18,73)+many(2,i=>{
        const x=c+(1-2*i)*d;
        return line(x,7,x,78,dash)+line(8,f(x),150,f(x),dash);
      })+stroke(f)+point(f,c);
    }
    if (k==='1.4' || /表格|数表/.test(title)) return samples(fit(curve||cubic),false);
    if (k==='1.11' || k==='1.12' || /连续.*参数/.test(title)) {
      const y=26+27*v;
      return flip(axes(26,73)+stroke(x=>y+20*((c-x)/(c-10))**2,10,c)+
        line(c,y,150,13)+dot(c,y)+(k==='1.12'?dot(10,y+20)+dot(150,13):''));
    }
    const jump = /跳跃|分段|左右极限|单侧/.test(title) || (k==='1.10' && !/可去/.test(title) && v>.5);
    if (jump || (k==='1.3' && !/可去/.test(title) && u>.35)) {
      const gap=4.5/Math.hypot(1,74/(c-10));
      return flip(axes(31,73)+stroke(x=>60-37*((x-10)/(c-10))**2,10,c-gap)+
        ring(c,23)+dot(c,58)+stroke(x=>58-32*((x-c)/(150-c))**2,c,150));
    }
    if (k==='1.9') {
      const g=fit(curve||sCurve);
      return samples(g,false)+stroke(g,10,150,faint);
    }
    const f = fit(curve || (k==='1.6' ? t=>t+(.31+u)*t*t : [sCurve,cubic,arc,wave][seed%4]));
    const radius = 4.5/Math.hypot(1,(f(c+.1)-f(c-.1))*5);
    return axes(30,74)+stroke(f,10,c-radius)+stroke(f,c+radius,150)+ring(c,f(c))+
      (k==='1.13' || /可去|函数值/.test(title) ? dot(c,f(c)>43?20:65) : '');
  }

  if (k==='2.4' && !/法线/.test(title)) {
    if (/竖直|垂直/.test(title)) {
      return axes(30,71)+line(c,6,c,80,dash)+path(60,t=>[c+42*(2*t-1)**3,43+33*(2*t-1)])+dot(c,43);
    }
    const y=13+10*v;
    return flip(axes(25,73)+line(10,65,c,y)+stroke(x=>y+47*pow((x-c)/(150-c),/绝对值/.test(title)?1:.72),c,150)+dot(c,y));
  }
  if (k==='3.2' || k==='5.12') {
    const a=42+15*u, b=25+6*v;
    const angle=/竖直|垂直/.test(title)?0:/水平/.test(title)?PI/2:.44+.61*v;
    const x=80+a*cos(angle), y=43-b*sin(angle);
    const tangent=angle===0 ? line(x,6,x,80,faint) : through(x,y,b/a/Math.tan(angle),46);
    return axes()+oval(80,43,a,b)+tangent+dot(x,y);
  }
  if (k==='4.2' || k==='4.3' || k==='4.1') {
    const f=fit(curve||[wave,cubic,sCurve,arc][seed%4]);
    if (/表/.test(title)) return samples(f,true);
    if (/两车|两个物体/.test(title)) return axes(13,72)+stroke(fit(sCurve))+stroke(fit(power),10,150,dash);
    if (/反向|改变.*方向|转向|向左/.test(title)) {
      const x=99+v*35;
      return line(8,43,152,43,axis)+dot(x,43)+dot(20,43)+
        `<path d="M20 43V27H${round(x-18)}l-7 -6 m7 6l-7 6 M${round(x)} 43V59H47l7 -6 m-7 6l7 6"/>`;
    }
    if (/速度图|速度.*路程/.test(title)) {
      const y=13+12*v;
      return axes(11,53)+line(11,50,c-15,y)+line(c-15,y,c+17,72)+line(c+17,72,150,36)+dot(c-15,y)+dot(c+17,72);
    }
    if (/上抛/.test(title)) return axes(10,73)+stroke(x=>73-(53+8*v)*(1-((x-80)/70)**2))+dot(80,20-8*v);
    return axes(11,50)+stroke(f)+line(c,50,c,f(c),dash)+point(f,c);
  }

  if (k==='4.4' || k==='4.5' || k==='5.10' || k==='5.11') {
    const radius = 25+8*u;
    if (/内接|围栏|三角形.*最大|几何图形/.test(title)) {
      const triangle=/三角/.test(title), ellipse=/椭圆/.test(title), x=triangle?39+18*u:24+23*u;
      const h=ellipse?43-31*sqrt(1-(x/60)**2):11+61*(x/61)**2;
      const bottom=ellipse?86-h:72;
      const corners=triangle?[[80-x,h],[80+x,h],[80,11],[80-x,h]] :
        [[80-x,bottom],[80-x,h],[80+x,h],[80+x,bottom],[80-x,bottom]];
      return (ellipse?oval(80,43,60,31):stroke(z=>11+61*((z-80)/61)**2,19,141))+
        path(corners.length-1,t=>corners[Math.round(t*(corners.length-1))],wash)+
        (!ellipse ? line(7,72,153,72,axis) : '');
    }
    if (/圆锥|漏斗/.test(title)) {
      const r=41+8*v, a=.35+.42*u, y=76-61*a;
      return oval(80,15,r,9)+line(80-r,15,80,76)+line(80+r,15,80,76)+
        oval(80,y,r*a,9*a,wash)+line(80,15,80,76,dash)+line(80,y,80+r*a,y);
    }
    if (/圆柱|罐|水槽|桶/.test(title)) {
      const r=radius+8;
      return oval(80,15,r,9)+many(2,i=>line(80+(2*i-1)*r,15,80+(2*i-1)*r,69))+
        oval(80,69,r,9)+oval(80,32+20*v,r,9,wash)+line(80,15,80+r,15,faint);
    }
    if (/圆|球|半径/.test(title)) {
      const a=PI*(.13+.45*v), x=80+radius*cos(a), y=43-radius*sin(a);
      return oval(80,43,radius,radius)+(/球/.test(title)?oval(80,43,radius,8,faint):
        /正方形/.test(title)?`<rect x="${80-radius}" y="${43-radius}" width="${2*radius}" height="${2*radius}"/>`:
        oval(80,43,radius-8,radius-8,dash))+line(80,43,x,y)+dot(80,43)+dot(x,y);
    }
    if (/立方体|长方体/.test(title)) {
      const w=/立方体/.test(title)?48:64+18*u, dx=15+13*v;
      return many(2,i=>`<rect x="${69-w/2+dx*i}" y="${28-18*i}" width="${w}" height="48"/>`)+
        many(4,i=>{const x=69+(i%2-.5)*w,y=i<2?28:76;return line(x,y,x+dx,y-18);});
    }
    if (/三角形|梯|影子|车|矩形|正方形|相关变化率/.test(title)) {
      const square=/正方形/.test(title), w=square?48+16*u:77+39*u, x=80-w/2, top=square?72-w:14;
      return line(x,top,x,72)+line(x,72,x+w,72)+line(x,top,x+w,72)+
        line(x+10,72,x+10,62,faint)+line(x,62,x+10,62,faint)+
        (/正方形|矩形/.test(title)?line(x,top,x+w,top)+line(x+w,top,x+w,72):
         line(x+w*.61,14+58*.61,x+w*.61,72,dash));
    }
    if (/距离|运动点/.test(title)) {
      const f=fit(curve||arc);
      return axes(24,73)+stroke(f)+line(30,64,c,f(c),dash)+point(f,c)+dot(30,64);
    }
    const f=x=>13+40*((x-c)/90)**2;
    return flip(axes(11,74)+stroke(f)+line(c,74,c,13,dash)+dot(c,13));
  }

  if (k==='4.7') {
    if (/增长|无穷远/.test(title)) return axes(12,74)+stroke(fit(growth))+stroke(fit(power),10,150,faint);
    const f=x=>43-28*Math.tanh((x-80)/(17+20*u));
    return axes()+stroke(f)+stroke(x=>43-26*((x-80)/70)*(1-.24*v*((x-80)/70)**2),10,150,faint)+dot(80,43);
  }
  if (k==='5.1') {
    // A linear tilt of a parabola preserves parallelism of the secant and tangent.
    const m = /罗尔|端点值相同/.test(title)?0:(v-.5)*.39;
    const f = x=>20+(27+14*u)*((x-80)/62)**2+m*(x-80);
    return flip(axes(12,74)+stroke(f,18,142)+line(18,f(18),142,f(142),faint)+
      through(80,20,m,49,dash)+point(f,18)+point(f,142)+point(f,80));
  }
  if (['5.2','5.3','5.4','5.5','5.7'].includes(k)) {
    const a=31+8*u, b=20+8*v;
    const f=x=>{const t=(x-80)/a;return 43+b*(t*t*t-3*t)/2;};
    const end = 2*a;
    return flip(axes(27,72)+stroke(f,80-end,80+end)+many(2,i=>{
      const s=2*i-1, x=80+s*a;
      return (k==='5.3'?line(x,72,x,f(x),dash):line(x-24,f(x),x+24,f(x),dash))+
        point(f,x)+(['5.2','5.5'].includes(k)?point(f,80+s*end):'');
    }));
  }
  if (k==='5.6' || (k==='5.9' && /拐点|凹向/.test(title))) {
    const a=58+u*44, b=.022+.038*v;
    const f=x=>43-23*atan(b*(x-a));
    return flip(axes(23,76)+through(a,43,-23*b,80,dash)+stroke(f)+point(f,a));
  }
  if (k==='5.8' && /线段|分段|折线|半圆/.test(title)) {
    const r=21+9*u;
    return flip(axes(34)+line(9,14,80-r,43)+path(32,t=>[80-r*cos(PI*t),43+r*sin(PI*t)])+
      line(80+r,43,150,11+13*v)+dot(80-r,43)+dot(80+r,43));
  }
  if (k==='5.9' || (k==='5.8' && v<.55)) {
    // f(t) = t^3 - 3t and f'(t), with t measured from a common origin.
    const t=x=>(x-80)/(38+5*u), scale=8+1.5*v;
    return axes()+stroke(x=>43+sign*scale*(t(x)**3-3*t(x)))+
      stroke(x=>43+sign*scale*3*(t(x)**2-1),22,138,dash);
  }
  if (k==='5.8' || k==='3.6') {
    // Plot sin and its derivative on the same vertical scale.
    const phase=v*PI, theta=x=>phase+(x-10)*frequency/140;
    return axes(24)+stroke(x=>43-26*sin(theta(x)))+stroke(x=>43-26*cos(theta(x)),10,150,dash);
  }

  const selected=curve || ({
    '2.5': power, '2.7': growth, '2.8': t=>t*wave(t), '2.9': reciprocal,
    '2.10': tanCurve, '3.1': t=>wave(t*t), '3.4': sCurve
  })[k] || [sCurve,cubic,arc,wave,power][seed%5];
  const f=fit(selected);
  if (/数表|表格|值表/.test(title) || k==='2.3') return samples(f,true);
  const x = 52+44*v, y = f(x), m = (f(x+.01)-f(x-.01))/.02;
  const base=axes(26,73)+stroke(f)+point(f,x);
  if (/垂直|法线/.test(title)) return base+through(x,y,m,49)+
    (abs(m)<.0001?line(x,6,x,80,dash):through(x,y,-1/m,49,dash));
  if (k==='2.1' || k==='2.2' || k==='1.1') {
    const b=x+46;
    return base+through(x,y,m,55,dash)+through(x,y,(f(b)-y)/(b-x),76)+point(f,b);
  }
  if (k==='4.6' || /线性近似/.test(title)) {
    const b=130, a=67+19*u, g=fit(power), h=g(a), slope=(g(a+.01)-g(a-.01))/.02;
    return axes(16,73)+stroke(g)+through(a,h,slope,90,faint)+point(g,a)+
      line(b,g(b),b,h+slope*(b-a),dash)+point(g,b)+dot(b,h+slope*(b-a));
  }
  return base+through(x,y,m,64);
};
