'use strict';

// Small topic illustrations. Values and scales are illustrative, not the exercise's answer.
window.BCSketches.integral = function(q, k, seed, {line, path, many, dot}) {
  const {sin, cos, exp, log, abs, sqrt, PI} = Math;
  const title = q.title || '';
  const s = seed / 4294967295;
  const choice = n => (seed >>> 8) % n;
  const axis = 'opacity=".44" stroke-width="1.75"';
  const light = 'opacity=".56" stroke-width="1.7"';
  const dash = 'stroke-dasharray="4 5" opacity=".63" stroke-width="1.8"';
  const wash = 'fill="currentColor" fill-opacity=".14" stroke="none"';
  const ink = 'stroke-width="2.65"';
  const x = t => 17 + t * 126;
  const axes = (y = 73, x0 = 14) => line(5,y,155,y,axis) + line(x0,6,x0,80,axis);
  const trace = (f, attr = ink, a = 0, b = 1) =>
    path(40, t => [x(a+(b-a)*t), f(a+(b-a)*t)], attr);
  const area = (f, g, a = 0, b = 1, attr = wash) => path(65, i => {
    const j = Math.round(i*65), t = a + (b-a) * Math.min(j,65-j)/32;
    return [x(t), (j <= 32 ? f : g)(t)];
  }, attr);
  const at = (f,t,y = 73) => line(x(t), y, x(t), f(t), light) + dot(x(t), f(t), 2.4);
  const piece = (ys, t) => {
    const u = t * (ys.length-1), i = Math.min(Math.floor(u),ys.length-2);
    return ys[i]+(u-i)*(ys[i+1]-ys[i]);
  };

  // Shapes are in screen coordinates. The same curve is sampled for every element
  // of an illustration, including limits, quadrature nodes and average values.
  function profile() {
    const p = 1.5 + 1.8*s;
    if (/半圆/.test(title)) return t => t < .5 ? 45-sqrt(Math.max(0,31.5**2-(x(t)-48.5)**2))
      : piece([45,57+15*s,14+18*s],2*t-1);
    if (/折线|线段|分段/.test(title)) return t => piece([62,13+15*s,52,65-25*s,16],t);
    if (/绝对值/.test(title)) return t => 65-77*abs(t-.36-.28*s);
    if (/高斯|钟形/.test(title)) return t => 71-58*exp(-((t-.48)**2)*(9+9*s));
    if (/反三角|反正切/.test(title)) return t => 42-21*Math.atan((t-.45)*3*p);
    if (/三角|正弦|余弦/.test(title)) return t => 42-27*sin((1.3+.7*s)*PI*t+(/余弦/.test(title)?PI/2:0));
    if (/根式|根号|平方根/.test(title)) return t => 69-53*sqrt(t)*(1-.27*s*t);
    if (/对数/.test(title)) return t => 69-55*log(1+9*p*t)/log(1+9*p);
    if (/指数/.test(title)) return t => 70-57*exp(p*(t-1));
    if (/分式|分母|有理|倒数/.test(title)) return t => 71-60/(1+2*p*t);
    if (/平方和|凹向上|幂函数/.test(title)) return t => 66-54*t**(/平方/.test(title)?2:p);
    if (/二次|抛物线/.test(title)) return t => 14+133*(t-.38-.24*s)**2;
    return [
      t => 64-50*t**p, t => 69-56*exp(-p*t),
      t => 15+150*(t-.43-.14*s)**2, t => 42-25*sin(PI*(1.3+.6*s)*t),
      t => 45+22*cos(5*t)-13*s*t, t => 69-55*(1-(1-t)**p)
    ][choice(6)];
  }

  function riemann() {
    const f = profile(), dense = k === '6.3';
    const n = dense ? 13+choice(3) : /三等分/.test(title) ? 3 : 4+choice(3);
    const partition = i => /不等距|不等宽/.test(title) ? (i/n)**1.5 : i/n;
    const trap = /梯形/.test(title);
    const offset = /左/.test(title) ? 0 : /中点/.test(title) ? .5 : /右/.test(title) ? 1 : (seed%3)/2;
    const bins = many(n,i => {
      const a = partition(i), b = partition(i+1), u = a+(b-a)*offset;
      const l = trap ? f(a) : f(u), r = trap ? f(b) : f(u);
      return path(3,t => [[x(a),73],[x(a),l],[x(b),r],[x(b),73]][Math.round(3*t)],
        'fill="currentColor" fill-opacity=".11" stroke-width="1.4" stroke-opacity=".6"') +
        (dense ? '' : trap ? dot(x(a),l,2.3) : dot(x(u),l,2.3));
    });
    if (/辛普森/.test(title)) {
      const g = t => 15+153*(t-.42-s*.15)**2;
      return axes()+area(g,()=>73)+trace(g)+many(5,i=>at(g,i/4));
    }
    return axes()+bins+(trap ? trace(f,dash)+dot(x(1),f(1),2.3) : trace(f));
  }

  function integral() {
    const f = profile();
    if (k === '8.1' || /平均值/.test(title)) {
      let mean = 0;
      for (let i=0;i<128;i++) mean += f((i+.5)/128)/128;
      return axes()+area(f,()=>73)+trace(f)+line(x(0),mean,x(1),mean,'stroke-dasharray="6 4"')+
        line(x(1),73,x(1),Math.min(f(1),mean),light);
    }
    if (k === '6.8' || /不定积分|原函数/.test(title)) {
      const g = t => 43+.64*(f(t)-42), a = .26+s*.48;
      return axes(69,26)+trace(t=>g(t)+14,light)+trace(t=>g(t)-14,light)+trace(g)+
        (/点|初值|已知/.test(title)? dot(x(a),g(a)): '');
    }
    if (k === '6.6' && /对称|奇函数|偶函数/.test(title)) {
      const odd = /奇函数/.test(title);
      const g = t => odd ? 43-30*sin(PI*(2*t-1)) : 64-(48+8*s)*(2*t-1)**2;
      const y = odd ? 43 : 67;
      return axes(y,80)+area(g,()=>y)+trace(g);
    }
    if (k === '6.5' || /半圆|分段|折线|被积函数图/.test(title)) {
      const y = /半圆/.test(title) ? 45 : 41+7*s;
      return axes(y,49)+area(f,()=>y)+trace(f)+line(x(1),y,x(1),f(1),light);
    }
    if (k === '6.4') {
      const a = /下限|移动/.test(title) ? .15 : 0, b = .57+.26*s;
      return axes()+area(f,()=>73,a,b)+trace(f)+at(f,b)+
        line(x(a),73,x(a),f(a),light)+area(f,()=>73,b,b+.06,'fill="currentColor" fill-opacity=".34" stroke="none"');
    }
    if (k === '6.11') {
      // Two complementary regions for integration by parts.
      const g = /对数/.test(title) ? t => 72-59*log(1+(4+13*s)*t)/log(5+13*s)
        : /三角|正弦|余弦/.test(title) ? t=>72-59*sin(PI*t/2)**(.7+s) : t=>72-59*t**(1.45+1.85*s);
      return axes(72,17)+area(g,()=>72)+trace(g)+line(17,13,143,13,light)+line(143,13,143,72,light)+
        many(7,i=>line(x((i+1)/8),13,x((i+1)/8),g((i+1)/8),light));
    }
    const a = .04+.16*s, b = .86+.08*s;
    return axes()+area(f,()=>73,a,b)+trace(f)+at(f,a)+at(f,b)+
      (k === '6.6' ? line(x(.45),73,x(.45),f(.45),dash) : '');
  }

  function rational() {
    if (k === '6.12') {
      const a = .21+.09*s, b = 1-a;
      const f = t => 44-(seed%2?1:-1)*.8/((t-a)*(t-b));
      return axes(44,80)+line(x(a),7,x(a),79,dash)+line(x(b),7,x(b),79,dash)+
        trace(f,ink,0,a-.064)+trace(f,ink,a+.077,b-.077)+trace(f,ink,b+.064,1);
    }
    if (k === '6.10') {
      const a = .4+.18*s;
      const g = t => /同次/.test(title) ? 39 : 60-36*t;
      const f = t => g(t)+1.95/(t-a);
      return axes(61,26)+line(x(a),6,x(a),80,dash)+trace(g,dash)+trace(f,ink,0,a-.067)+trace(f,ink,a+.067,1);
    }
    const p = 1+s;
    if (/端点|原点|根式|瑕积分/.test(title)) {
      const f = t => 73-(9+3*s)/sqrt(t);
      return axes()+area(f,()=>73,.04,1)+trace(f,ink,.04,1)+line(x(0),6,x(0),73,dash);
    }
    if (/奇点|奇异|无界函数|无穷间断/.test(title)) {
      const a = .42+s*.16, f = t => 73-10/sqrt(abs(t-a));
      return axes()+line(x(a),6,x(a),73,dash)+[ [0,a-.03],[a+.03,1] ].map(([l,r])=>
        trace(f,ink,l,r)+area(f,()=>73,l,r)).join('');
    }
    const f = /指数/.test(title) ? t => 73-61*exp(-3*p*t) : t=>73-61/(1+7*t)**p;
    return axes()+area(f,()=>73)+trace(f)+many(6,i=>line(x(i/7),73,x(i/7),f(i/7),light));
  }

  // Each field has a matching analytic solution, with both axes in screen units.
  function slopeField() {
    const a = .62+.23*s, b = 43+17*s, c = .23+.09*s;
    const [slope,solution] = [
      [u=>a*cos(u/26),u=>a*26*sin(u/26)],
      [(u,v)=>-v/b,u=>6*exp(-u/b)],
      [u=>u/(2*b),u=>u*u/(4*b)-16],
      [(u,v)=>(c*u-v)/36,u=>c*(u-36)+3*exp(-u/36)]
    ][choice(4)];
    const show = k !== '7.3' || /特解|初值/.test(title);
    return many(6,j=>many(9,i=>{
      const u = (i-4)*17, v = (j-2.5)*13;
      const dx = (4.6+1.1*(seed%107)/106)/Math.hypot(1,slope(u,v)), dy = dx*slope(u,v);
      return line(80+u-dx,43+v-dy,80+u+dx,43+v+dy,show ? light : '');
    }))+(show ? trace(t=>43+solution(x(t)-80))+dot(80,43+solution(0),2.7) : '');
  }

  function euler() {
    const n = /两步|二步/.test(title) ? 2 : /三步/.test(title) ? 3 : 4;
    const r = 1.5+.66*s, initial = (52+10*(seed%41)/40)*exp(-r), step = 1+r/n;
    const f = t=>72-initial*exp(r*t), g = i=>72-initial*step**i;
    return axes()+trace(f,dash)+many(n,i=>line(x(i/n),g(i),x((i+1)/n),g(i+1),ink))+
      many(n+1,i=>dot(x(i/n),g(i),2.7));
  }

  function solutions() {
    const r = 1.75+1.5*s;
    if (k === '7.9' || /环境容量|逻辑斯|Logistic/i.test(title)) {
      const f = t => 73-60/(1+exp(-(7+3*s)*(t-.37-.21*s)));
      return axes()+line(14,13,151,13,dash)+trace(f)+dot(x(.37+.21*s),43,2.6);
    }
    if (k === '7.8' || /指数|增长|衰减|温度|降温|升温|冷却|终端速度|排水|排空/.test(title)) {
      const f = /线性/.test(title) ? t=>67-(39+19*s)*t
        : /衰减|降温|冷却|减少|放射|半衰|排水|排空/.test(title) ? t=>71-59*exp(-r*t)
        : /升温|接近|终端速度/.test(title) ? t=>13+56*exp(-r*t) : t=>72-60*exp(r*(t-1));
      return axes()+trace(f)+at(f,.32)+at(f,.76);
    }
    const g = /三角|正割/.test(title) ? t=>43+16*sin(PI*(t*1.8+s)) : [
      t => 44+17*cos(4.3*t+.6*s), t => 26+115*(t-.41-.18*s)**2,
      t => 43+15*sin(PI*(t*1.8+s)), t => 60-32*t**r
    ][choice(4)];
    const u = .36+.32*s, family = k === '7.6' || /通解/.test(title);
    return axes(68,28)+trace(g)+trace(t=>g(t)+14,light)+trace(t=>g(t)-14,light)+
      (family ? '' : dot(x(u),g(u),3.4));
  }

  function rates() {
    if (/中点和|黎曼和|左端点和/.test(title)) return riemann();
    if (k === '8.2') {
      const f = /匀加速|恒定/.test(title) ? t=>68-(40+17*s)*t :
        /图像|分段|表/.test(title) ? t=>piece([29,10+10*s,46,73,28],t) :
        t=>43-29*sin((1.6+.9*s)*PI*t-.55);
      const g = /速率图/.test(title) ? t=>73-abs(f(t)-43)*2 : f;
      const y = f === g ? 43 : 73;
      return axes(y)+area(g,()=>y)+trace(g);
    }
    if (/进出|流入|排水|队列|排队|鱼|除雪|进水|注水与漏水/.test(title)) {
      const f = t=>41-27*sin((1.32+.5*s)*PI*t), g = t=>61-38*t;
      return axes()+area(f,g)+trace(f)+trace(g,'stroke-dasharray="6 4"');
    }
    const f = /漏|下降|降温|减少|流失|流出/.test(title) ? t=>71-59*exp(-(1.3+2*s)*t) : profile();
    return axes()+area(f,()=>73)+trace(f)+line(x(1),73,x(1),f(1),light)+
      (/表/.test(title) ? many(6,i=>dot(x(i/5),f(i/5),2.4)) : '');
  }

  function strips() {
    const horizontal = k === '8.5';
    const h = t => t*(1-t);
    const [f,g] = k === '8.6' ? (/正弦.*余弦/.test(title) ?
      [t=>43-(25+9*s)*sin(2*PI*t+PI/4),t=>43-(25+9*s)*cos(2*PI*t+PI/4)] :
      /余弦/.test(title) ? [t=>64-52*sin(PI*t),()=>35] :
      [t=>43+(265+95*s)*h(t)*(2*t-1),()=>43]) :
      /横轴/.test(title) ? [t=>70-(188+51*s)*h(t),()=>70] :
      /指数/.test(title) ? [t=>69-55*t,t=>69-55*(exp((2+4*s)*t)-1)/(exp(2+4*s)-1)] :
      /正弦|余弦/.test(title) ? [t=>59-(39+12*s)*sin(PI*t),t=>59+36*h(t)] :
      /抛物线|二次/.test(title) ? [t=>59-(168+30*s)*h(t),t=>59+45*h(t)] :
      /对数/.test(title) ? [t=>69-56*log(1+(10+20*s)*t)/log(11+20*s),t=>69-56*t] :
      /根式/.test(title) || choice(3)===1 ? [t=>70-58*sqrt(t),t=>70-58*t**(1+s)] :
      choice(3)===2 ? [t=>67-(182+38*s)*h(t),t=>67-62*h(t)] :
      [t=>70-58*t**(.43+.28*s),t=>70-58*t**(2.4+1.9*s)];
    const point = (t,y) => horizontal ? [80+(y-43)*2,73-62*t] : [x(t),y];
    return (horizontal ? axes(76,20) : axes()) +
      path(65,i=>{
        const j = Math.round(i*65), t = Math.min(j,65-j)/32;
        return point(t, j<=32 ? f(t) : g(t));
      },wash)+
      many(9,i=>{
        const t = (i+1)/10;
        return line(...point(t,f(t)),...point(t,g(t)),light);
      })+path(48,t=>point(t,f(t)),ink)+path(48,t=>point(t,g(t)));
  }

  // An oblique stack of parallel sections, with rails following matching vertices.
  function sections() {
    const quarter = /四分之一圆/.test(title);
    const semi = /半圆/.test(title);
    const triangle = /三角形/.test(title) || k === '8.8' && !semi && !quarter;
    const scale = /圆形底面/.test(title) ? t=>sqrt(1-((1.7+.22*s)*(t-.5))**2)
      : /抛物线/.test(title) ? t=>1-(.53+.29*s)*(2*t-1)**2 :
      t=>.38+.62*(1-(1-t)**(1.25+1.75*s));
    const p = (t,u,v) => [23+102*t+(14+5*(seed%73)/72)*u*scale(t),64-13*t+(10*u-34*v)*scale(t)];
    const vertices = triangle ? [[-1,0],[0,1],[1,0],[-1,0]] :
      quarter ? [[-1,0],[-1,1],[1,0],[-1,0]] :
      [[-1,0],[-1,1],[1,1],[1,0],[-1,0]];
    function section(t,attr) {
      if (!semi && !quarter) return path(vertices.length-1,i=>p(t,...vertices[Math.round(i*(vertices.length-1))]),attr);
      return path(24,u=>{
        const a = PI*(1-u)*(quarter ? .5 : 1);
        return p(t,quarter ? 2*cos(a)-1 : cos(a),sin(a));
      },attr) + line(...p(t,-1,0),...p(t,1,0),attr) +
        (quarter ? line(...p(t,-1,0),...p(t,-1,1),attr) : '');
    }
    const rails = semi ? [[-1,0],[0,1],[1,0]] : vertices.slice(1);
    return rails.map(([u,v])=>path(24,t=>p(t,u,v),light)).join('')+
      many(5,i=>section(i/5, i === 0 ? '' : light))+
      section(1,'fill="currentColor" fill-opacity=".14"');
  }

  function revolution() {
    const vertical = /纵轴|竖直|花瓶|漏斗/.test(title);
    const washer = k === '8.11' || k === '8.12' || /垫圈/.test(title);
    const r = /椭球|球体/.test(title) ? t=>sqrt(1-((1.8+.18*s)*(t-.5))**2)
      : /球冠/.test(title) ? t=>sqrt(1-(1-t)**2)
      : /漏斗/.test(title) ? t=>exp(-(1.85+s)*t)
      : /花瓶|玩具/.test(title) ? t=>.69-(.18+.1*s)*sin(2*PI*t)
      : k === '6.13' || /双曲|有理|反常/.test(title) ? t=>1/(1+(2+3*s)*t)
      : /抛物线|根式/.test(title) ? t=>sqrt(1-(.8+.19*s)*(1-t))
      : /指数/.test(title) ? t=>exp((1.25+.85*s)*(t-1))
      : /正弦|余弦/.test(title) ? t=>1-(.3+.25*s)*(1-sin(PI*t))
      : [t=>.3+.7*t**(1.5+s),t=>1-(.4+.3*s)*(1-(2*t-1)**2),t=>1-(.45+.36*s)*(1-t)][choice(3)];
    const project = (t,u,v) => vertical ? [80+48*u,17+54*t+10*v] : [25+109*t+13*v,43+34*u];
    const ring = (t,radius,attr) => {
      const [cx,cy] = project(t,0,0), rx = vertical ? 48 : 13, ry = vertical ? 10 : 34;
      return '<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+(rx*radius).toFixed(2)+'" ry="'+(ry*radius).toFixed(2)+'" '+attr+'/>';
    };
    const n = vertical ? 4 : 6;
    const end = r(1)>=r(0) ? 1 : 0;
    return (vertical ? line(80,4,80,82,dash) : line(5,43,155,43,dash))+
      [-1,1].map(u=>path(32,t=>project(t,u*r(t),0))).join('') +
      many(n,i=>{
        const t = end ? i/n : 1-i/n;
        return ring(t,r(t),i===0 ? '' : light);
      })+ring(end,r(end),ink)+
      (washer ? ring(end,.5*r(end),ink)+ring(end,.75*r(end),
        'opacity=".17" stroke-width="7"') : ring(end,r(end),wash));
  }

  function arcLength() {
    const f = profile();
    return axes()+trace(f)+many(4,i=>line(x(i/4),f(i/4),x((i+1)/4),f((i+1)/4),dash))+
      many(5,i=>dot(x(i/4),f(i/4),2.5));
  }

  switch (k) {
    case '6.1': case '8.2': case '8.3': return rates();
    case '6.2': case '6.3': return riemann();
    case '6.10': return /配方|反正切/.test(title) ? integral() : rational();
    case '6.12': return rational();
    case '6.13': return /旋转体/.test(title) ? revolution() : rational();
    case '7.3': case '7.4': return slopeField();
    case '7.5': return euler();
    case '7.1': case '7.2': case '7.6': case '7.7': case '7.8': case '7.9':
      return /斜率场/.test(title) ? slopeField() : /欧拉/.test(title) ? euler() : solutions();
    case '8.4': case '8.5': case '8.6': return strips();
    case '8.7': case '8.8': return sections();
    case '8.9': case '8.10': case '8.11': case '8.12': return revolution();
    case '8.13': return arcLength();
    default: return integral();
  }
};
