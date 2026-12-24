const cards=[{"id":1,"title":"Functions & Graphs","zh":"函数与图像","formula":"(f\\circ g)(x)=f\\bigl(g(x)\\bigr)","q":"For which real $x$ is $\\sqrt{(3-x)-1}$ defined?","a":"$x\\le 2$. The expression under the radical must be nonnegative.","x":125,"y":423,"name":"Functions","term":"函数与图像","refs":[]},{"id":2,"title":"Limits & Asymptotes","zh":"极限与渐近线","formula":"\\lim_{x\\to2}\\frac{x^2-4}{x-2}=4","q":"At $x=2$, is there a hole or a vertical asymptote?","a":"A hole at $(2,4)$. For $x\\ne2$, the expression simplifies to $x+2$.","x":339,"y":414,"name":"Limits","term":"极限","refs":["L1.1","L1.2","L1.3","S1.15"]},{"id":3,"title":"Continuity & the IVT","zh":"连续与介值定理","formula":"\\begin{gathered}f\\text{ continuous on }[a,b]\\\\ f(a)<0<f(b)\\\\ \\Longrightarrow\\ \\exists\\,c\\in(a,b),\\ f(c)=0\\end{gathered}","q":"Must this zero be unique?","a":"No. A continuous curve can cross the axis several times.","x":530,"y":206,"name":"Continuity","term":"连续与介值","refs":["L1.4","S1.11","S1.16"]},{"id":4,"title":"The Derivative","zh":"导数定义","formula":"f^\\prime(a)=\\lim_{h\\to0}\\frac{f(a+h)-f(a)}h","q":"Why does $|x|$ have no derivative at $0$?","a":"The left slope is $-1$. The right slope is $1$.","x":545,"y":387,"name":"Derivative","term":"导数定义","refs":["L2.1","L2.2","L2.3","S2.4"]},{"id":5,"title":"Differentiation Rules","zh":"求导法则","formula":"\\begin{gathered}(uv)^\\prime=u^\\prime v+uv^\\prime\\\\[3pt][f(g(x))]^\\prime=f^\\prime(g(x))\\,g^\\prime(x)\\end{gathered}","q":"Which function has derivative $2x\\cos(x^2)$?","a":"$\\sin(x^2)$ works. The factor $2x$ comes from differentiating $x^2$.","x":788,"y":350,"name":"Derivative Rules","term":"求导法则","refs":["L3.1","L3.2","L3.4","L3.5","L4.1","L4.2","L4.3","S3.6"]},{"id":6,"title":"Mean Value & Extrema","zh":"中值定理与最值","formula":"\\begin{gathered}f\\text{ continuous on }[a,b]\\\\f\\text{ differentiable on }(a,b)\\\\[3pt]\\exists\\,c\\in(a,b):\\ f^\\prime(c)=\\frac{f(b)-f(a)}{b-a}\\end{gathered}","q":"If $f^\\prime>0$ and $f^{\\prime\\prime}<0$ on $(a,b)$, where is the maximum?","a":"At $b$. The function rises even as its slope decreases.","x":771,"y":165,"name":"MVT & Extrema","term":"中值与最值","refs":["S5.1","L5.1","L5.2","L5.3","L6.3"]},{"id":7,"title":"Motion & Related Rates","zh":"运动与相关变化率","formula":"V=\\frac{\\pi h^3}{12}\\quad\\Rightarrow\\quad \\frac{dV}{dt}=\\frac{\\pi h^2}{4}\\frac{dh}{dt}","q":"With constant inflow, what happens to $\\frac{dh}{dt}$ when the water depth doubles?","a":"It falls to one quarter. Twice the depth gives four times the surface area.","x":1043,"y":346,"name":"Related Rates","term":"运动与相关变化率","refs":["L3.3","L6.1","L6.2","S4.2"]},{"id":8,"title":"Slope Fields & Euler’s Method","zh":"斜率场与欧拉法","formula":"\\begin{gathered}y^\\prime=f(x,y)\\\\y_{n+1}=y_n+h\\,f(x_n,y_n)\\end{gathered}","q":"For $y^\\prime=x+y$, $y(0)=1$, estimate $y(1)$ with two equal steps.","a":"$y(1)\\approx2.5$. Use slopes $1$ and $2$, each over a step of $0.5$.","x":1056,"y":159,"name":"Slope Fields","term":"斜率场与欧拉法","refs":["L10.1","S7.1","S7.2","S7.5","S4.6"]},{"id":9,"title":"Rectangles & Trapezoids","zh":"矩形与梯形近似","formula":"T_n=\\frac{L_n+R_n}{2}","q":"Will one trapezoid overestimate or underestimate $\\int_0^1 x^2\\,dx$?","a":"Overestimate. The secant lies above the curve, so $\\tfrac12>\\tfrac13$.","x":343,"y":626,"name":"Area Sums","term":"矩形与梯形近似","refs":["L7.1","L7.2","S6.1","S6.2"]},{"id":10,"title":"Riemann Sums & Integrals","zh":"黎曼和与定积分","formula":"\\int_a^b f(x)\\,dx=\\lim_{\\|P\\|\\to0}\\sum_i f(x_i^*)\\,\\Delta x_i","q":"Why is $\\int_{-1}^1x\\,dx=0$ despite two visible triangles?","a":"The signed areas $-\\tfrac12$ and $\\tfrac12$ cancel. The geometric area is $1$.","x":572,"y":662,"name":"Definite Integral","term":"黎曼和与定积分","refs":["L8.1","S6.3","S6.6"]},{"id":11,"title":"Antiderivatives","zh":"原函数","formula":"\\int\\frac{dx}{1+x^2}=\\arctan x+C","q":"Why do all these curves have the same slope at $x=1$?","a":"Vertical shifts leave derivatives unchanged. At $x=1$, every slope equals $\\tfrac12$.","x":802,"y":528,"name":"Antiderivatives","term":"原函数","refs":["L8.3","L9.2","S6.8","S6.10"]},{"id":12,"title":"Fundamental Theorem of Calculus","zh":"微积分基本定理","formula":"\\begin{gathered}f\\text{ continuous},\\quad F^\\prime=f\\\\[3pt]\\frac{d}{dx}\\int_a^x f(t)\\,dt=f(x)\\\\[4pt]\\int_a^b f(t)\\,dt=F(b)-F(a)\\end{gathered}","q":"Why is $A^\\prime(0)=0$ for $A(x)=\\int_1^{x^2}e^t\\,dt$?","a":"The upper limit stops momentarily. By the chain rule, $A^\\prime(x)=2x e^{x^2}$.","x":1034,"y":538,"name":"FTC","term":"微积分基本定理","refs":["L8.2","L9.1","S6.4","S6.5","S6.7"]},{"id":13,"title":"Substitution","zh":"换元积分","formula":"u=g(x),\\qquad du=g^\\prime(x)\\,dx","q":"Why save one $\\cos x$ factor in $\\int\\cos^3x\\,dx$?","a":"With $u=\\sin x$, it gives $du=\\cos x\\,dx$. The remaining factor becomes $1-u^2$.","x":888,"y":664,"name":"Substitution","term":"换元积分","refs":["L10.2","L10.3","S6.9"]},{"id":14,"title":"Net Change & Average Value","zh":"净变化与平均值","formula":"\\begin{gathered}s(b)-s(a)=\\int_a^b v(t)\\,dt\\\\[4pt]\\bar v=\\frac{s(b)-s(a)}{b-a}\\end{gathered}","q":"Walk $3\\,\\mathrm m$ east and back in $6\\,\\mathrm s$. Average velocity? Average speed?","a":"Average velocity is zero. Average speed is $\\tfrac{6\\,\\mathrm m}{6\\,\\mathrm s}=1\\,\\mathrm{m/s}$.","x":1293,"y":477,"name":"Net Change","term":"净变化与平均值","refs":["L9.3","L9.4","S8.1","S8.2","S8.3"]},{"id":15,"title":"Area & Volume","zh":"面积与体积","formula":"\\begin{gathered}V=\\int_a^b A(x)\\,dx\\\\[4pt]A_{\\text{washer}}=\\pi(R^2-r^2)\\end{gathered}","q":"For a washer with $R=\\tfrac12$ and $r=\\tfrac14$, what is its area?","a":"$\\pi[(\\tfrac12)^2-(\\tfrac14)^2]=\\tfrac{3\\pi}{16}$ square units.","x":1275,"y":647,"name":"Area & Volume","term":"面积与体积","refs":["L11.1","L11.2","L11.3","L11.4","S8.4","S8.7","S8.9","S8.11"]},{"id":16,"title":"Separation & Growth","zh":"分离变量与增长模型","formula":"\\frac{dP}{dt}=kP\\!\\left(1-\\frac PK\\right),\\quad k,K>0","q":"At what population is logistic growth fastest?","a":"$P=K/2$. The growth rate peaks halfway between the equilibria $0$ and $K$.","x":1313,"y":178,"name":"Growth Models","term":"分离变量与增长","refs":["L10.4","S7.6","S7.7","S7.8","S7.9"]},{"id":17,"title":"Integration by Parts","zh":"分部积分","formula":"\\int u\\,dv=uv-\\int v\\,du","q":"For $v=u^2$, what area lies above the curve in the unit square?","a":"The two areas sum to $1$. Above the curve, $\\int_0^1\\sqrt v\\,dv=1-\\int_0^1 u^2\\,du=\\tfrac23$.","x":696,"y":870,"name":"Integration by Parts","term":"分部积分","refs":["S6.11"]},{"id":18,"title":"Partial Fractions","zh":"部分分式","formula":"\\frac1{(x-1)(x+2)}=\\frac A{x-1}+\\frac B{x+2}","q":"Which two substitutions isolate $A$ and $B$ after clearing denominators?","a":"In $1=A(x+2)+B(x-1)$, set $x=1$ and $x=-2$. Thus $A=\\tfrac13$, $B=-\\tfrac13$.","x":927,"y":870,"name":"Partial Fractions","term":"部分分式","refs":["S6.12"]},{"id":19,"title":"Improper Integrals","zh":"反常积分","formula":"\\int_1^\\infty\\frac{dx}{x^p}=\\lim_{b\\to\\infty}\\int_1^b\\frac{dx}{x^p}","q":"Both $\\tfrac1x$ and $\\tfrac1{x^2}$ approach zero. Which integral converges on $[1,\\infty)$?","a":"Only $\\int_1^\\infty x^{-2}\\,dx=1$. The other integral grows like $\\ln b$ as $b\\to\\infty$.","x":1164,"y":870,"name":"Improper Integrals","term":"反常积分","refs":["S6.13"]},{"id":20,"title":"Parametric Curves & Vectors","zh":"参数曲线与向量","formula":"\\begin{gathered}\\mathbf v(t)=\\langle x^\\prime(t),y^\\prime(t)\\rangle\\\\[3pt]\\frac{dy}{dx}=\\frac{y^\\prime(t)}{x^\\prime(t)}\\quad(x^\\prime(t)\\ne0)\\end{gathered}","q":"For $(x,y)=(t^2,t)$, does the particle stop at $t=0$?","a":"No. Its velocity is $\\langle0,1\\rangle$. It moves straight up at that instant.","x":1556,"y":310,"name":"Parametric Motion","term":"参数曲线与向量","refs":["S9.1","S9.2","S9.4","S9.5","S9.6"]},{"id":21,"title":"Arc Length & Polar Area","zh":"弧长与极坐标面积","formula":"\\begin{gathered}L=\\int_a^b\\sqrt{(x^\\prime)^2+(y^\\prime)^2}\\,dt\\\\[4pt]A=\\frac12\\int_\\alpha^\\beta r(\\theta)^2\\,d\\theta\\end{gathered}","q":"Why does $r=2$ over $0\\le\\theta\\le4\\pi$ give $8\\pi$ instead of $4\\pi$?","a":"The circle is traced twice. Integrate over $0\\le\\theta\\le2\\pi$ to count the disk once.","x":1761,"y":425,"name":"Arc Length & Polar","term":"弧长与极坐标","refs":["S8.13","S9.3","S9.7","S9.8","S9.9"]},{"id":22,"title":"Series & Convergence Tests","zh":"无穷级数与收敛判别","formula":"\\sum_{n=1}^\\infty a_n=\\lim_{N\\to\\infty}\\sum_{n=1}^N a_n","q":"Does $a_n\\to0$ guarantee convergence?","a":"No. The harmonic series $\\sum_{n=1}^\\infty 1/n$ diverges even though $1/n\\to0$.","x":1478,"y":824,"name":"Series Tests","term":"级数与判别","refs":["S10.1","S10.2","S10.3","S10.4","S10.5","S10.6"]},{"id":23,"title":"Power Series & Convergence","zh":"幂级数与收敛区间","formula":"\\sum_{n=1}^\\infty \\frac{x^n}{n},\\qquad R=1","q":"Which endpoints belong to the interval of convergence?","a":"Only $-1$. The alternating harmonic series converges, while the harmonic series diverges. The interval is $[-1,1)$.","x":1704,"y":726,"name":"Power Series","term":"幂级数与收敛区间","refs":["S10.7","S10.8","S10.9","S10.10","S10.13"]},{"id":24,"title":"Taylor Series & Error","zh":"泰勒展开与误差","formula":"\\begin{gathered}P_n(x)=\\sum_{k=0}^n\\frac{f^{(k)}(a)}{k!}(x-a)^k\\\\[4pt]|f^{(n+1)}|\\le M\\ \\text{on the interval}\\\\[3pt]|R_n(x)|\\le\\frac{M|x-a|^{n+1}}{(n+1)!}\\end{gathered}","q":"For $e^x$ on $[0,0.1]$, bound the quadratic Maclaurin error using $M=2$.","a":"The third derivative is below $2$. Thus $|R_2(x)|\\le \\tfrac{2(0.1)^3}{3!}=\\tfrac1{3000}$.","x":1747,"y":884,"name":"Taylor Series","term":"泰勒展开与误差","refs":["S10.11","S10.14","S10.15","S10.12"]}], edges=[[1,2,"Follow the output as the input approaches a point"],[2,3,"Match the limit to the value"],[2,4,"Take the limit of secant slopes"],[3,6,"Check continuity on the closed interval"],[4,5,"Derive rules from difference quotients"],[5,6,"Test slope and concavity"],[5,7,"Differentiate both sides with respect to time"],[4,8,"Step along the tangent"],[8,16,"Compare numerical and exact solutions"],[1,9,"Multiply height by width"],[9,10,"Refine the partition"],[2,10,"Take the limit of sums"],[5,11,"Read derivative rules backwards"],[10,12,"Vary the upper limit"],[11,12,"Subtract antiderivative values at the endpoints"],[11,13,"Recognize a familiar antiderivative"],[12,13,"Transform both integration limits"],[12,14,"Accumulate the rate of change"],[10,15,"Sum thin strips or slices"],[11,16,"Integrate both sides after separating"],[11,18,"Integrate simple fractions using logarithms"],[5,17,"Reverse the product rule"],[12,19,"Evaluate on finite intervals first"],[7,20,"Track motion in two dimensions"],[14,20,"Integrate velocity component by component"],[20,21,"Integrate speed along a path"],[15,21,"Replace strips with circular sectors"],[19,22,"Apply the integral test"],[22,23,"Test convergence for each input"],[23,24,"Check where the expansion converges"],[3,12,"Use continuity at the moving endpoint"],[4,12,"Differentiate accumulated change"],[5,13,"Reverse the chain rule"],[7,14,"Recover displacement from velocity"],[6,16,"Maximize the growth rate"],[2,19,"Approach a singularity or infinity"],[11,17,"Find an antiderivative for the second factor"],[2,22,"Take the limit of partial sums"],[5,24,"Match derivatives at the center"],[6,24,"Bound the next derivative over an interval"]];
function folioPlot(id,solved=false) {
  const mint='#77e2c7', gold='#ffcb7a', ink='#f4f4e7', slate='#89acc0', axis='#638991', pi=Math.PI;
  const svg=[], put=s=>svg.push(s), r=x=>Math.round(x*100)/100;
  const M=(x,y)=>'M'+r(x)+' '+r(y), L=(x,y)=>'L'+r(x)+' '+r(y);
  const trace=(a,b,fn,n=72)=>Array.from({length:n+1},(_,i)=>(i?L:M)(...fn(a+(b-a)*i/n))).join('');
  const timing=(delay,draw=false)=>delay==null?'':' class="'+(draw?'fp-ink':'fp-rise')+'" style="animation-delay:'+delay+'s"';
  const stroke=(d,c=mint,w=2.45,delay=0,dash='')=>put('<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" '+(dash?'stroke-dasharray="'+dash+'"':'pathLength="1"')+timing(delay,!dash)+'/>');
  const line=(x,y,a,b,...opt)=>stroke(M(x,y)+L(a,b),...opt);
  const grid=(x,y,a,b)=>line(x,y,a,b,axis,1.05,null);
  const dash=(x,y,a,b,c=slate,t=.05)=>line(x,y,a,b,c,1.2,t,'3 4');
  const fill=(d,c=mint,alpha=.16,t=.15,rule='nonzero')=>put('<path d="'+d+'" fill="'+c+'" fill-rule="'+rule+'" fill-opacity="'+alpha+'"'+timing(t)+'/>');
  const rect=(x,y,w,h,...opt)=>fill(M(x,y)+'h'+r(w)+'v'+r(h)+'h'+r(-w)+'Z',...opt);
  const text=(x,y,s,c=ink,sz=16,align='middle',t=.18)=>put('<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="'+align+'" font-family="Georgia, Times New Roman, serif" font-style="italic" font-size="'+sz+'"'+timing(t)+'>'+s+'</text>');
  const dot=(x,y,c=gold,t=.35,size=3.9,hollow=false)=>put('<g'+timing(t)+'><circle cx="'+r(x)+'" cy="'+r(y)+'" r="'+(size+4)+'" fill="'+c+'" opacity=".12"/><circle cx="'+r(x)+'" cy="'+r(y)+'" r="'+size+'" fill="'+(hollow?'#0a2228':c)+'" stroke="'+c+'" stroke-width="2"/></g>');
  const arrow=(x,y,a,b,c=gold,t=.2,w=1.8)=>{
    const th=Math.atan2(b-y,a-x);
    line(x,y,a,b,c,w,t);
    stroke([th-.51,th+.51].map(z=>M(a,b)+L(a-8*Math.cos(z),b-8*Math.sin(z))).join(''),c,w,t+.32);
  };
  const oval=(x,y,rx,ry)=>M(x-rx,y)+'a'+rx+' '+ry+' 0 1 1 '+2*rx+' 0a'+rx+' '+ry+' 0 1 1 -'+2*rx+' 0Z';
  const axes=(x=42,y=126)=>{grid(17,y,322,y);grid(x,10,x,140);};
  const label=[
    'Composition through two functions','Two-sided approach to a hole','Three distinct crossings on one continuous curve','One-sided slopes at a corner',
    'Chain rule through the inner function','A secant parallel to a tangent','Two depths in similar cones','Two Euler steps against the exact solution',
    'A trapezoid above a convex graph','Equal positive and negative signed areas','A family of vertical translations','Accumulation with a moving upper limit',
    'Unequal image intervals under sine','Opposite velocities with equal displacement magnitudes','A vertical slice becomes a washer','Logistic growth rate versus population',
    'A rectangle split by an increasing graph','Two simple poles and the sum of their terms','Contrasting tails of reciprocal powers','Parametric motion with vertical tangent',
    'Two turns around the same polar circle','Blocks in the harmonic series','One open and one closed endpoint','Taylor polynomial and exponential curve'
  ][+id-1];
  switch (+id) {
    case 1:{
      [[44,24,'x'],[154,30,'3 − x'],[282,42,'√(2 − x)']].forEach(([x,s,v],i)=>{
        const p=oval(x,79,s,s);
        fill(p,i===1?gold:mint,.075,i*.25);
        stroke(p,i===1?gold:mint,1.6,.22*i);
        text(x,85,v,ink,18,'middle',i*.25);
      });
      arrow(76,79,116,79,gold,.08);arrow(192,79,232,79,mint,.37);
      text(96,65,'g',gold,20);text(212,65,'f',mint,20);
      break;
    }
    case 2:{
      axes(98,130);
      dash(167,71,167,130);dash(98,71,167,71);
      text(166,149,'2');text(84,76,'4');
      line(60,116.75,161,73.565,mint,2.6);
      line(293,17.13,173,68.435,mint,2.6);
      dot(167,71,gold,.43,5,true);
      arrow(80,103,122,85,gold,.27);arrow(263,40,218,59.4,gold,.27);
      break;
    }
    case 3:{
      axes(39,80);
      const X=u=>170+121*u,Y=u=>80-80*u*(u*u-.39);
      stroke(trace(-1,1,u=>[X(u),Y(u)]));
      for(const u of [-1,1]){dash(X(u),80,X(u),Y(u));dot(X(u),Y(u),mint,.23,3.2)}
      for(const u of [-Math.sqrt(.39),0,Math.sqrt(.39)])dot(X(u),80,gold,.45+u*.2,3);
      text(48,69,'a');text(292,101,'b');
      break;
    }
    case 4:{
      axes(170,123);
      line(64,17,170,123,gold,2.6);line(170,123,276,17,mint,2.6,.13);
      dash(106,59,106,123,gold);dash(106,123,170,123,gold);
      dash(234,59,234,123,mint);dash(170,123,234,123,mint);
      text(76,78,solved?'−1':'?',gold,19);text(267,78,solved?'+1':'?',mint,19);
      dot(170,123,ink,.42,3.5);text(170,146,'0',ink,14);break;
    }
    case 5:{
      const xs=[40,144,270];
      xs.forEach((x,i)=>{
        text(x,53,['x','x²',solved?'sin(x²)':'?'][i],ink,22,'middle',i*.18);
        dash(x,66,x,92,slate,.15+i*.14);
        text(x,119,['1','2x','2x cos(x²)'][i],i===1?gold:mint,20,'middle',.36+i*.18);
      });
      arrow(63,46,116,46,gold,.03);arrow(174,46,217,46,mint,.27);
      arrow(63,112,116,112,gold,.25);arrow(174,112,207,112,mint,.46);break;
    }
    case 6:{
      axes(31,132);
      const X=t=>56+225*t, Y=t=>119-174*t+88*t*t;
      stroke(trace(0,.98,t=>[X(t),Y(t)]));
      line(X(0),Y(0),X(.98),Y(.98),gold,1.65,.12);
      const s=-174+176*.49, P=t=>Y(.49)+(t-.49)*s;
      line(X(.07),P(.07),X(.91),P(.91),gold,1.9,.38);
      [0,.49,.98].forEach((u,i)=>{dash(X(u),Y(u),X(u),132);dot(X(u),Y(u),i===1?gold:mint,.44,3.5);text(X(u),149,'acb'[i],i===1?gold:ink)});
      break;
    }
    case 7:{
      for(let i=0;i<2;i++){
        const x=92+146*i,h=41*(1+i),y=132-h,r0=h/2,ry=r0*.23;
        stroke(M(x-54,24)+L(x,132)+L(x+54,24)+oval(x,24,54,12.4),slate,1.35);
        fill(M(x-r0,y)+L(x,132)+L(x+r0,y)+'Z',mint,.23,.18+i*.28);
        fill(oval(x,y,r0,ry),mint,.28,.18+i*.28);
        stroke(oval(x,y,r0,ry),mint,1.9,.18+i*.28);
        dash(x,y,x,132,gold,.18);line(x,y,x+r0,y,gold,1.5,.24);
        text(x-53,119-h*.16,i?'2h':'h',gold,18);
      }
      break;
    }
    case 8:{
      axes(41,131);
      const X=t=>41+232*t,Y=u=>131-u*31;
      for(let i=0;i<11;i++)for(let j=0;j<6;j++){
        const x=.1*i,y=.28+j*.66,dy=8*31/232*(x+y);
        line(X(x)-8,Y(y)+dy,X(x)+8,Y(y)-dy,axis,1.2,null);
      }
      stroke(trace(0,1,t=>[X(t),Y(2*Math.exp(t)-t-1)]),mint,2.2,.04);
      const pts=[[0,1],[.5,1.5],[1,2.5]];
      pts.forEach(([t,y],i)=>{
        if(i){const [a,b]=pts[i-1];line(X(a),Y(b),X(t),Y(y),gold,2.25,.22*i);dash(X(t),Y(y),X(t),131)}
        dot(X(t),Y(y),gold,.23*i,3.2);text(X(t),148,['0','½','1'][i],ink,15);
      });
      text(292,59,'y₂',gold,18);text(291,27,'y',mint,18);
      break;
    }
    case 9:{
      axes(42,125);
      const p=trace(0,1,u=>[42+232*u,125-101*u*u]);
      fill(p+'V125Z',mint,.16);
      fill(p+'Z',gold,.23,.32);
      stroke(p);line(42,125,274,24,gold,2,.26);dash(274,24,274,125);
      dot(42,125,gold,.24,3);dot(274,24,gold,.45,3);
      text(42,145,'0');text(274,145,'1');text(295,65,'x²',mint,19);break;
    }
    case 10:{
      axes(170,78);
      for(let i=-8;i<8;i++){
        const v=i+.5,h=6.8*v;
        rect(170+16*i,78,15,-h,v<0?gold:mint,.25,.035*(i+8));
      }
      line(42,132.4,298,23.6,ink,2.1,.24);
      text(42,68,'−1');text(297,98,'1');
      text(78,108,'−',gold,21);text(263,66,'+',mint,21);
      break;
    }
    case 11:{
      axes(170,79);
      dash(201,13,201,126);
      for(let j=-1;j<=1;j++){
        stroke(trace(-4.5,4.5,u=>[170+31*u,79-27*Math.atan(u)-j*25]),[slate,mint,gold][j+1],j===0?2.8:1.85,.17*(j+1));
        const c=[slate,mint,gold][j+1], y=79-27*Math.PI/4-j*25;
        line(176,y+25*13.5/31,226,y-25*13.5/31,c,1.4,.28+j*.08);
        dot(201,y,c,.5,2.5);
      }
      text(201,145,'1');text(270,97,'F',slate);text(90,65,'F + C',gold,17);
      break;
    }
    case 12:{
      axes(34,125);
      const X=t=>35+t*119,Y=t=>125-11*Math.exp(t),a=.38,b=1.72;
      fill(trace(a,b,x=>[X(x),Y(x)])+'V125H'+r(X(a))+'Z',mint,.2,.07);
      stroke(trace(0,2.27,t=>[X(t),Y(t)]));
      dash(X(a),125,X(a),Y(a));line(X(b),125,X(b),Y(b),gold,2.6,.26);dot(X(b),Y(b),gold,.47,3.1);
      text(X(a),145,'a');text(X(b),145,'x',gold,17);
      text(166,116,'A(x)',mint,16);text(261,90,'f (x)',gold,17);break;
    }
    case 13:{
      const X=t=>54+235*t;
      line(54,35,289,35,mint,1.8);line(54,110,289,110,gold,1.8,.33);
      for(let i=0;i<6;i++){
        const x=X(i/5),u=X(Math.sin(pi*i/10));
        line(x,35,u,110,axis,1.25,.1+i*.055);
        dot(x,35,mint,.1+i*.05,2.7);dot(u,110,gold,.3+i*.05,2.7);
      }
      text(23,40,'x',mint,19);text(23,115,'u',gold,19);
      text(54,23,'0');text(289,23,'π/2');text(54,134,'0');text(289,134,'1');
      text(170,144,solved?'u = sin x':'u = ?',ink,17);break;
    }
    case 14:{
      axes(41,76);
      rect(41,76,127,-43,mint,.2,.1);rect(168,76,127,43,gold,.2,.34);
      line(41,33,168,33,mint);line(168,119,295,119,gold,2.5,.37);
      dash(168,33,168,119);dash(295,119,295,76);
      text(104,61,'+3 m',mint,18);text(231,104,'−3 m',gold,18);text(157,97,'3');text(294,66,'6');text(25,25,'v');text(322,68,'t');break;
    }
    case 15:{
      const f=u=>[24+117*u,127-103*u*u],p=trace(0,1,f);
      grid(14,127,153,127);grid(24,14,24,134);fill(p+'Z',mint,.14);stroke(p);line(24,127,141,24,mint,1.9);
      dash(82.5,127,82.5,75.5);line(82.5,101.25,82.5,75.5,gold,5,.18);
      text(82,147,'½');text(141,147,'1');text(104,43,'x',mint);text(147,60,'x²',mint);
      arrow(151,78,182,78,gold,.23);
      const p1=oval(255,78,56,56),p2=oval(255,78,28,28);
      fill(p1+p2,mint,.22,.36,'evenodd');
      stroke(p1,mint,2.1,.3);stroke(p2,gold,2,.46);
      line(255,78,255,22,mint,1.5,.47);line(255,78,283,78,gold,1.5,.47);
      text(244,43,'R',mint);text(270,94,'r',gold);dot(255,78,ink,.4,2);break;
    }
    case 16:{
      axes(39,124);
      const f=u=>[39+258*u,124-404*u*(1-u)],p=trace(0,1,f);
      fill(p+'Z',mint,.09);stroke(p);dash(168,23,168,124,gold);
      line(131,23,205,23,gold,1.8,.28);dot(168,23,gold,.5);
      text(39,145,'0');text(168,145,solved?'K/2':'?',gold);text(297,145,'K');text(322,116,'P');text(23,25,'P′');
      break;
    }
    case 17:{
      const p=trace(0,1,u=>[116+112*u,131-112*u*u]);
      fill(p+'V131Z',mint,.17,.1);fill(p+'H116Z',gold,.16,.22);
      stroke('M116 131H228V19H116Z',slate,1.3,null);
      for(let j=1;j<=7;j++){
        const u=j/8;
        line(116+112*u,131,116+112*u,131-112*u*u,mint,1,.05*j);
        line(116,131-112*u,116+112*Math.sqrt(u),131-112*u,gold,1,.05*j);
      }
      stroke(p,ink,2,.18);
      text(172,150,'u',mint,18);text(104,85,'v',gold,18);
      text(66,51,'∫ u dv',gold,19);text(278,121,'∫ v du',mint,19);
      dash(66,61,151,61,gold);dash(204,101,278,101,mint);
      dot(151,61,gold,.41,2.3);dot(204,101,mint,.41,2.3);break;
    }
    case 18:{
      axes(196,76);
      const X=u=>196+48*u,Y=y=>76-68*y;
      for(const [x,label] of [[-2,'−2'],[1,'1']]){
        dash(X(x),13,X(x),140,gold);
        text(X(x)-14,65,solved?label:'?',gold,16);
      }
      for(const [a,b] of [[-3.6,-2.34],[-1.56,.56],[1.34,2.6]]){
        stroke(trace(a,b,u=>[X(u),Y(1/((u-1)*(u+2)))]),mint,2.4,.18);
      }
      for(const [k,v] of [[1,1],[-2,-1]])for(const [a,b] of [[-3.6,k-.39],[k+.39,2.6]]){
        stroke(trace(a,b,t=>[X(t),Y(v/(3*(t-k)))]),slate,1.15,.42,'3 5');
      }
      break;
    }
    case 19:{
      axes(32,126);
      const f=(p,x)=>[32+35*x,126-109/x**p];
      for(const p of [2,1]){
        const c=p===1?gold:mint,d=trace(1,8,x=>f(p,x));
        fill(d+'V126H67Z',c,.13,.1);stroke(d,c,2.45,p===1?0:.18);
      }
      dash(67,17,67,126);dot(67,17,ink,.1,3);
      text(67,147,'1');text(129,54,'1/x',gold,19);text(121,97,'1/x²',mint,16);text(308,146,'∞',ink,19);
      break;
    }
    case 20:{
      axes(65,83);
      const f=t=>[65+245*t*t,83-60*t];
      stroke(trace(-1,1,f));
      arrow(139.1125,116,119.45,111.63,mint,.26);
      arrow(65,83,65,18,gold,.32,2.5);dot(65,83,gold,.3,3.8);
      text(39,37,'v',gold,22);text(171,106,'x = t²',ink,18);text(40,103,'0');
      break;
    }
    case 21:{
      const a=170,b=78,s=57;
      grid(71,b,272,b);grid(a,10,a,146);
      const ring=oval(a,b,s,s);
      fill(ring,mint,.14,.09);
      const circle=t=>[a+s*Math.cos(t),b-s*Math.sin(t)];
      stroke(trace(0,2*pi,circle),mint,3.5,.08);
      stroke(trace(0,2*pi,circle),gold,1.5,.9);
      const [x,y]=circle(.76);
      line(a,b,x,y,ink,1.7,.18);dot(x,y,gold,.73,3);
      stroke('M193 78A23 23 0 0 0 186.67 62.15',ink,1.3,.19);
      text(199,71,'θ');text(176,51,'2');text(59,116,'2π',mint,19);text(287,116,'4π',gold,19,'middle',.9);
      break;
    }
    case 22:{
      grid(18,126,322,126);
      let k=0;
      for(let j=0;j<5;j++){
        const n=[1,1,2,4,8][j], c=j%2?gold:mint;
        const X=29+17*k,top=126-100/(k+1);
        for(let i=0;i<n;i++,k++){
          const x=29+17*k,y=126-100/(k+1);
          rect(x,y,14,126-y,c,.29,.05*k);
          line(x,y,x+14,y,c,2,.05*k);
        }
        if(j>0){
          const h=top-15, a=X+17*n-3;
          stroke(M(X,h+4)+'v-4H'+a+'v4',c,1.1,.1*j);
          text((X+a)/2,h-7,j<2?'½':'≥ ½',c,15,'middle',.15*j);
        }
      }
      text(36,146,'1');text(155,146,'8');text(291,146,'16');text(319,146,'n');break;
    }
    case 23:{
      grid(18,85,321,85);
      line(65,85,275,85,mint,4,.12);
      [[65,false,'−1'],[275,true,'1']].forEach(([x,o,s],j)=>{
        if(solved)dot(x,85,o?gold:mint,.32+j*.25,5.5,o);else text(x,78,'?',gold,18);text(x,111,s,ink,17);
        for(let i=0;i<7;i++){
          const u=x-34+10*i,v=40,sign=j?1:(i%2?1:-1);
          grid(u-3,v,u+9,v);
          rect(u,v,6,-24/(i+1)*sign,sign<0?gold:mint,.75,.2+i*.08);
        }
      });
      line(170,80,170,90,ink,1.2,null);text(170,109,'0');if(solved)text(170,141,'[−1, 1)',mint,20);
      break;
    }
    case 24:{
      axes(156,133);
      const f=(u,k)=>[156+97*u,133-29*(k===0?Math.exp(u):1+u+u*u/2)];
      const p=trace(-1.23,1.41,u=>f(u,0)),q=trace(-1.23,1.41,u=>f(u,1));
      stroke(p,mint,2.6);stroke(q,gold,2.1,.32,'5 4');
      dot(156,104,ink,.35,3.2);
      const [x,y]=f(1.41,0),z=f(1.41,1)[1];
      stroke(M(x+4,y)+'h7V'+r(z)+'h-7',ink,1.3,.54);
      text(308,31,'R₂',ink,15,'start');text(243,37,'eˣ',mint,20);text(289,68,'P₂',gold,18);text(155,150,'0');break;
    }
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 156" width="100%" role="img" aria-label="'+label+'" stroke-linecap="round" stroke-linejoin="round" style="display:block;height:auto"><style>@media(prefers-reduced-motion:no-preference){.fp-ink{stroke-dasharray:1;animation:folioDraw .78s cubic-bezier(.25,.55,.3,1) both}.fp-rise{animation:folioFade .4s ease-out both}@keyframes folioDraw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}@keyframes folioFade{from{opacity:0}to{opacity:1}}}</style>'+svg.join('')+'</svg>';
}

const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const svg=$('#map'),last=cards.length,plane=$('#plane'),towns=$$('.town'),ways=$$('.edge');
const get=n=>cards[n-1],fmt=i=>String(i).padStart(2,'0'),slow=matchMedia('(prefers-reduced-motion: reduce)');
function plotRoute(edge,on){
 const {g,p,b,d}=edge, path=on?p.dataset.alt:d;
 p.setAttribute('d',path);g.querySelector('.trail').setAttribute('d',path);
 const len=p.getTotalLength(), k=len-(b===12?53:b>16&&b<20?40:37)*(on?1.23:1), u=p.getPointAtLength(k-3),v=p.getPointAtLength(k+3);
 edge.len=len;
 g.querySelector('.head').setAttribute('transform','translate('+v.x+' '+v.y+') rotate('+Math.atan2(v.y-u.y,v.x-u.x)*180/Math.PI+')');
 return edge;
}
const arcs=ways.map((g,i)=>{
 const p=g.querySelector('.way'), [a,b,why]=edges[i];
 return plotRoute({p,a,b,g,why,i,d:p.getAttribute('d')},false);
});
towns.forEach((g,i)=>{
 const tag=g.querySelector('ellipse'),caption=g.querySelector('.caption'), width=Math.max(...Array.from(caption.querySelectorAll('text'),t=>t.getComputedTextLength()));
 tag.setAttribute('rx',width*.65+8);
});
document.documentElement.dataset.ready='true';

const grid=$('#ocean'), panel=$('#panel'), main=$('#focus'), peek=$('#peek'), notes=$('#notes'), routePop=$('#routes'), hint=$('#voyage'), travel=$('#travel');
const routes={all:cards.map(c=>c.id),quick:[2,4,10,12,14,15,17,18,19],today:[17,18,19],next:[20,21,22,23,24]};
const names={all:'All topics',quick:'Quick review',today:'Techniques',next:'Unexplored'};
const math=(s,display=false)=>katex.renderToString(s,{displayMode:display,throwOnError:true,strict:'error',trust:false});
const inline=s=>s.replace(/\$([^$]+)\$/g,(_,t)=>math(t));
const levels=['Explored','In focus','Unexplored'];
const level=i=>i<17?0:i<20?1:2;
const region=i=>['known','fresh','ahead'][level(i)];
const savedTitles=towns.map(g=>g.getAttribute('aria-label'));
const preset=location.hash.slice(1);
const poster=preset==='poster';
let stepId=0,route='all',active=0,hot=0,linkMode=false,recall=false,found=new Set(),deferPeek=0,flashId=0;
let scale=1,limit=1,V=[0,0,1920,1080],dims=[1920,1080],raf=0,fly=0,ignoreHover=false,onlineScreen=false;
const mobile=()=>matchMedia('(max-width:760px),(max-aspect-ratio:1/1)').matches&&!matchMedia('(max-height:520px) and (orientation:landscape)').matches;
let vertical=false;
const verticalPositions=[[657,60],[704,268],[884,462],[604,614],[747,706],[939,837],[740,972],[911,1114],[483,277],[377,486],[514,744],[563,1102],[426,951],[657,1383],[360,1361],[895,1237],[175,632],[177,1026],[176,1233],[763,1490],[720,1830],[261,1555],[383,1618],[169,1824]];
function orient(on){
 if(vertical===on)return false;
 vertical=on;
 arcs.forEach(edge=>plotRoute(edge,on));
 travel.replaceChildren();
 plane.classList.toggle('portrait',on);
 plane.setAttribute('transform',on?'translate(1080 0) rotate(90)':'');
 function set(g,tr){
  if(!g.hasAttribute('data-default'))g.dataset.default=g.getAttribute('transform')||'';
  g.setAttribute('transform',on?tr:g.dataset.default)
 }
 set($('.inscription'),'translate(38 1073) rotate(-90) scale(1.03)');
 set($('#key'),'translate(333 1050) rotate(-90) scale(.99)');
 set($('#needle'),'translate(1700 139) rotate(-90)');
 set($('#ship'),'translate(315 805) rotate(-90)');
 towns.forEach((el,i)=>{
  const t=cards[i],[px,py]=verticalPositions[i];
  set(el,'translate('+t.x+' '+t.y+') rotate(-90)');
  const tr='translate('+(px-1080+t.y)+' '+(py-t.x)+')';
  set(el.querySelector('.caption'),tr);
  const clue=el.querySelector('.clue');
  if(clue)set(clue,tr+' translate(-68 -26) scale(.40)');
 });
 return true;
}
const samples={"bg": "media/bg.mp3", "tick": "media/tick.mp3", "wind": "media/wind.mp3", "page": "media/page.mp3", "veil": "media/veil.mp3", "shine": "media/shine.mp3"}, clues=[{"id":1,"hint":"Can a real square root have a negative radicand?","clue":"x\\xrightarrow{g}g(x)\\xrightarrow{f}f(g(x))"},{"id":2,"hint":"Which factor cancels when $x\\ne2$?","clue":"\\lim_{x\\to2}\\frac{x^2-4}{x-2}"},{"id":3,"hint":"Can the curve cross again before reaching $b$?","clue":"f(a)<0<f(b),\\quad f(c)=0"},{"id":4,"hint":"Does $|h|/h$ approach the same value from both sides?","clue":"\\lim_{h\\to0}\\frac{f(a+h)-f(a)}{h}"},{"id":5,"hint":"Which inner function contributes the factor $2x$?","clue":"\\frac{dy}{dx}=\\frac{dy}{du}\\,\\frac{du}{dx}"},{"id":6,"hint":"Which derivative tells you whether $f$ is rising?","clue":"f'(c)=\\frac{f(b)-f(a)}{b-a}"},{"id":7,"hint":"What happens to $h^2$ when $h$ doubles?","clue":"\\frac{dV}{dt}=\\frac{dV}{dh}\\,\\frac{dh}{dt}"},{"id":8,"hint":"After stepping to $x=\\tfrac12$, what is the new slope?","clue":"y_{n+1}=y_n+h\\,f(x_n,y_n)"},{"id":9,"hint":"Where does the secant lie relative to the curve?","clue":"\\frac{f(a)+f(b)}{2}\\,(b-a)"},{"id":10,"hint":"What sign does each triangle contribute?","clue":"\\lim_{\\|P\\|\\to0}\\sum_i f(x_i^*)\\,\\Delta x_i"},{"id":11,"hint":"What happens to $C$ when you differentiate $F(x)+C$?","clue":"\\int f(x)\\,dx=F(x)+C"},{"id":12,"hint":"How fast is the upper limit moving at $x=0$?","clue":"\\frac{d}{dx}\\int_a^x f(t)\\,dt"},{"id":13,"hint":"How can you rewrite $\\cos^2 x$ using $\\sin x$?","clue":"u=g(x),\\quad du=g'(x)\\,dx"},{"id":14,"hint":"Which quantity counts both legs as positive?","clue":"\\int_a^b v(t)\\,dt\\quad\\text{vs.}\\quad\\int_a^b |v(t)|\\,dt"},{"id":15,"hint":"Which disk must you remove from the larger one?","clue":"V=\\pi\\int_a^b\\bigl(R^2-r^2\\bigr)\\,dx"},{"id":16,"hint":"Where is the vertex between the two zeros?","clue":"\\frac{dP}{dt}=kP\\!\\left(1-\\frac{P}{K}\\right)"},{"id":17,"hint":"What remains after subtracting the area below the curve?","clue":"d(uv)=u\\,dv+v\\,du"},{"id":18,"hint":"How could you make one term vanish at a time?","clue":"\\frac{1}{(x-1)(x+2)}=\\frac{A}{x-1}+\\frac{B}{x+2}"},{"id":19,"hint":"Which area stays bounded as the upper limit grows?","clue":"\\lim_{b\\to\\infty}\\int_1^b x^{-p}\\,dx"},{"id":20,"hint":"At $t=0$, do both velocity components vanish?","clue":"\\mathbf{v}(t)=\\langle x'(t),y'(t)\\rangle"},{"id":21,"hint":"At what angle does the radius first complete one turn?","clue":"A=\\frac12\\int_\\alpha^\\beta r(\\theta)^2\\,d\\theta"},{"id":22,"hint":"How much does each bracketed block add at minimum?","clue":"\\sum_{n=1}^\\infty\\frac1n"},{"id":23,"hint":"What happens to the signs at each endpoint?","clue":"\\sum_{n=1}^\\infty\\frac{x^n}{n},\\quad x=\\pm1"},{"id":24,"hint":"Which $x$ makes the cubic error bound largest?","clue":"e^x=1+x+\\frac{x^2}{2!}+R_2(x)"}];
// Start same-site recordings only after a classroom interaction.
const sound=(()=>{
 const btn=$('#soundToggle'),menu=$('#soundMenu'),slider=$('#sliders'),music=$('#musicGain'),effects=$('#effectsGain');
 const AudioEngine=window.AudioContext||window.webkitAudioContext;
 const clips=new Map(), voices=new Map();
 let ctx,master,bus,score,muted=false,current='map',duckTimer=0;
 function restore(k,f){try{return localStorage.getItem('atlas.'+k)??f}catch{return f}}
 function save(k,v){try{localStorage.setItem('atlas.'+k,String(v))}catch{}}
 muted=restore('mute','false')==='true'; music.value=restore('music',37); effects.value=restore('effects',60);
 function fade(node,amount,t=.07){
  if(!node)return;
  const p=node.gain;
  p.cancelScheduledValues(ctx.currentTime);p.setTargetAtTime(amount,ctx.currentTime,t);
 }
 function levels(){
  btn.setAttribute('aria-pressed',String(muted));btn.title=muted?'Unmute · M':'Mute · M';
  btn.setAttribute('aria-label',muted?'Unmute':'Mute');
  if(!ctx)return;
  fade(master,muted||document.hidden?0:.9,.012);
  fade(bus,effects.value/100,.018);
  fade(score,music.value/100*({map:1,wind:.45,clue:.82,reveal:.27}[current]??1),.19);
 }
 function buffer(key){
  if(!clips.has(key)){
   const clip=fetch(samples[key]).then(response=>{
    if(!response.ok)throw new Error('Cannot load '+key);
    return response.arrayBuffer();
   }).then(bytes=>ctx.decodeAudioData(bytes)).catch(error=>{
    clips.delete(key);
    throw error;
   });
   clips.set(key,clip);
  }
  return clips.get(key);
 }
 function stop(key,d=.04){
  const v=voices.get(key); if(!v)return;
  voices.delete(key);
  if(!v.src)return;
  fade(v.gain,0,d);v.src.stop(ctx.currentTime+5*d);
 }
 function play(key,vol=1,loop=false){
  if(!ctx||muted||document.hidden||poster)return;
  if(loop&&voices.has(key))return;
  stop(key,.01);
  const v={};voices.set(key,v);
  buffer(key).then(b=>{
   if(voices.get(key)!==v)return;
   const src=ctx.createBufferSource(),gain=ctx.createGain();
   Object.assign(v,{src,gain});src.buffer=b;src.loop=loop;
   src.connect(gain);gain.connect(key==='bg'?score:bus);
   gain.gain.value=loop?0:vol;
   if(loop)fade(gain,vol,key==='bg'?.32:.09);
   src.onended=()=>{if(voices.get(key)===v)voices.delete(key);gain.disconnect();src.disconnect()};
   src.start();
  }).catch(()=>{voices.delete(key);btn.title='Audio unavailable'});
 }
 function arm(){
  if(!AudioEngine||muted||poster||document.hidden)return;
  if(!ctx){
   ctx=new AudioEngine();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
   bus=ctx.createGain();score=ctx.createGain();score.gain.value=0;score.connect(master);bus.connect(master);
   levels();
  }
  if(ctx.state!=='running')ctx.resume().catch(()=>{});
  play('bg',1,true);
  if(current==='clue')play('tick',.30,true);
 }
 function cue(name){
  clearTimeout(duckTimer);
  current=name;
  for(const key of ['wind','veil','shine','tick'])stop(key,.023);
  levels();
  if(name==='wind')play('wind',.92);
  if(name==='clue'){play('veil',.64);play('tick',.30,true)}
  if(name==='reveal'){
   play('shine',.82);
   duckTimer=setTimeout(()=>{current='map';levels()},2800);
  }
 }
 function mute(){
  muted=!muted;save('mute',muted);
  if(muted){for(const key of [...voices.keys()])if(key!=='bg')stop(key,.01)}else arm();
  levels();
 }
 function popup(on){slider.hidden=!on;menu.setAttribute('aria-expanded',String(on))}
 for(const knob of [music,effects]){
  knob.addEventListener('input',()=>{
   if(muted)mute();else arm();
   save(knob===music?'music':'effects',knob.value);levels();
  });
 }
 effects.addEventListener('change',()=>play('page',.7));
 btn.onclick=mute;menu.onclick=()=>popup(slider.hidden);
 document.addEventListener('pointerdown',e=>{
  if(!e.target.closest('#mix'))popup(false);
  if(!e.target.closest('#soundToggle'))arm();
 },true);
 document.addEventListener('click',e=>{if(!e.target.closest('#soundToggle'))arm()},true);
 document.addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey)return;
  if(e.key.toLowerCase()==='m'){e.preventDefault();if(!e.repeat)mute();return}
  if(e.key==='Escape'&&!slider.hidden){e.preventDefault();popup(false);menu.focus();return}
  if(e.target.matches('input[type=range]')&&e.key!=='Escape'){e.stopImmediatePropagation();return}
  arm();
 },true);
 document.addEventListener('visibilitychange',()=>{
  if(!ctx)return;
  if(document.hidden){for(const key of [...voices.keys()])if(key!=='bg')stop(key,.015);levels();ctx.suspend().catch(()=>{})}else{levels();arm()}
 });
 window.addEventListener('pagehide',()=>{if(ctx)ctx.suspend().catch(()=>{})});
 levels();
 return {cue,popup,leaf:()=>play('page',.50),status:()=>({state:ctx?.state,active:[...voices.keys()].filter(k=>voices.get(k).src),current,muted})};
})();


// The teacher sets the pace. The short wind-up never advances to an answer.
const theatre=(()=>{
 const scene=$('#stage'),enlarge=$('#enlarge'),prose=$('#prose'),back=$('#stageClose'),advance=$('#advance'),again=$('#again'),skip=$('#skip');
 let n=0,mode='',phase='',timer=0,origin=null;
 const live=()=>!scene.hidden, reduced=()=>slow.matches;
 const ladder=()=>mode==='recall'?routes.all:routes[route];
 const shelf=$('#secondary'), mix=$('#mix');
 const secondaryAnchor=mix.nextSibling;
 for (const el of $$('.motes,.flecks')){
  for(let i=0;i<(el.className==='flecks'?32:43);i++){
   const p=document.createElement('i'),angle=2*Math.PI*i/32,rad=19+Math.random()*30;
   p.style.cssText='--x:'+(rad*Math.cos(angle))+'vmin;--y:'+(rad*Math.sin(angle))+'vmin;--lag:'+(Math.random()*.34)+'s;--duration:'+(7+Math.random()*10)+'s;--start:'+(-Math.random()*14)+'s;--xx:'+(Math.random()*100)+'%;--yy:'+(Math.random()*100)+'%;--size:'+(1.2+Math.random()*2.4)+'px';
   el.append(p);
  }
 }
 function plot(id,solution=false){
  const s=folioPlot(id,solution);
  return !solution&&mode==='recall'?s.replace(/aria-label="[^"]+"/,'aria-label="Mystery diagram"'):s;
 }
 function fit(){
  if(!live())return;
  const p=$('.formulaClue');if(p){
   p.style.fontSize='';const s=p.querySelector('.katex-html');
   if(s&&s.scrollWidth>p.clientWidth)p.style.fontSize=(parseFloat(getComputedStyle(p).fontSize)*p.clientWidth/s.scrollWidth*.97)+'px';
  }
  const play=$('.play');play.style.removeProperty('--smaller');
  for(let i=1;i<=5&&play.scrollHeight>play.clientHeight+2;i++)play.style.setProperty('--smaller',1-i*.075);
 }
 function label(s){$('#advance span').textContent=s}
 function display(step){
  clearTimeout(timer);
  phase=step;scene.dataset.phase=step;
  const v=get(n),q=clues[n-1],quiz=mode==='recall';
  $('#plateNo').textContent=fmt(n);
  $('#phaseName').textContent=step==='wind'?(quiz?'RECALL':'QUESTION'):step==='clue'?(quiz?'NAME THE CONCEPT':'HINT'):(quiz?'DISCOVERED':'ANSWER');
  sound.cue(step);
  if(step==='wind'){
   enlarge.replaceChildren();
   prose.innerHTML=quiz?'<div class="challenge">Name the concept</div>':'<div class="challenge">'+inline(v.q)+'</div>';
   label('Show hint');
   timer=setTimeout(()=>{if(live()&&phase==='wind')display('clue')},reduced()?0:1280);
  }else if(step==='clue'){
   enlarge.innerHTML=plot(n);
   prose.innerHTML=quiz?'<div class="formulaClue">'+math(q.clue,true)+'</div>':'<div class="brief">'+inline(v.q)+'</div><div class="guide">'+inline(q.hint)+'</div>';
   label('Reveal answer');
  }else{
   if(quiz){
    if(!found.has(n))recallOne(n);
    prose.innerHTML='<div class="discovered">'+v.title+'</div><div class="zh" lang="zh-Hans">'+v.zh+'</div>';
    label('Back to map');
   }else{
    const a=$('#answer');if(a&&a.hidden)flip(true);
    prose.innerHTML='<div class="brief">'+inline(v.q)+'</div><div class="resolved">'+inline(v.a)+'</div>';
    label('Back to topic');
   }
   if([4,5,13,16,18,23].includes(n))enlarge.innerHTML=plot(n,true);
  }
  fit();
 }
 function open(id,quiz){
  if(!get(id))return;
  stopPreview();ignoreHover=true;pop(false);book(false);sound.popup(false);
  if(!live()){
   origin=document.activeElement;
   $('.stageTools').prepend(mix);
   for(const e of [grid,panel,$('#bar')])e.inert=true;
   scene.hidden=false;
   document.body.classList.add('presenting');
  }
  mode=quiz?'recall':'question';n=id;
  scene.dataset.mode=mode;
  display('wind');
  advance.focus({preventScroll:true});
 }
 function leave(){
  if(!live())return;
  clearTimeout(timer);sound.cue('map');sound.popup(false);
  shelf.insertBefore(mix,secondaryAnchor);
  for(const e of [grid,panel,$('#bar')])e.inert=false;
  scene.hidden=true;
  document.body.classList.remove('presenting');
  enlarge.replaceChildren();prose.replaceChildren();phase='';n=0;
  if(origin?.isConnected&&origin!==document.body)origin.focus({preventScroll:true});
  else if(stepId)$('#showHint')?.focus({preventScroll:true});
  stopPreview();ignoreHover=true;resize();
 }
 function cycle(dir){
  const ids=ladder(),i=ids.indexOf(n);
  if(mode==='recall'){
   if(found.size===last&&phase==='reveal'){leave();return}
   let j=i;
   do{j=(j+dir+ids.length)%ids.length}while(j!==i&&found.has(ids[j]));
   if(i===j){leave();return}
   open(ids[j],true);
  }else{
   const id=ids[i+dir];leave();if(id)openPlace(id);
  }
 }
 function go(){if(phase==='wind')display('clue');else if(phase==='clue')display('reveal');else leave()}
 function replay(){if(phase==='clue')display('wind');else display('clue')}
 back.onclick=leave;advance.onclick=go;
 again.onclick=replay;skip.onclick=()=>cycle(1);
 document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey)return;
  const k=e.key.toLowerCase();
  if(!live()){
   if((k==='?'||k==='i')&&stepId){e.preventDefault();if(!e.repeat)open(stepId,false)}
   return;
  }
  if(k==='tab')return;
  if(k==='enter'&&e.target.closest('button'))return;
  const keys={escape:leave,enter:go,' ':go,arrowright:()=>cycle(1),arrowleft:()=>cycle(-1),pagedown:()=>cycle(1),pageup:()=>cycle(-1),r:replay,home:()=>{leave();home()},h:()=>{leave();if(recall)mask()},f:full};
  e.preventDefault();e.stopImmediatePropagation();
  if(!e.repeat&&Object.hasOwn(keys,k))keys[k]();
 },true);
 window.addEventListener('resize',fit);
 return {open,live,leave,fit};
})();


function boundary(){
 const w=grid.clientWidth,h=grid.clientHeight;
 let right=w,bottom=h;
 if(stepId&&!onlineScreen){
  const pr=panel.getBoundingClientRect();
  if(mobile())bottom=pr.top;else right=pr.left;
 }
 if(!poster&&!onlineScreen&&(!stepId||!mobile())){
  bottom=Math.min(bottom,$('#bar').getBoundingClientRect().top-2);
 }
 return [right,bottom];
}
function fitArea(ids){
 const [w,h]=boundary(),pts=ids.map(get);
 const x1=Math.min(...pts.map(t=>t.x))-187,x2=Math.max(...pts.map(t=>t.x))+187;
 const y1=Math.min(...pts.map(t=>t.y))-125,y2=Math.max(...pts.map(t=>t.y))+122;
 return [(x1+x2)/2,(y1+y2)/2,Math.min(w/(x2-x1),h/(y2-y1))];
}
function clampView(v){
 const [w,h]=dims,[sw,sh]=boundary();
 const z=v[2], width=w/z,height=h/z;
 let x=v[0],y=v[1];
 const maxX=(vertical?1080:1920)-sw/z,maxY=(vertical?1920:1080)-sh/z, margin=stepId?120:0;
 if(maxX<0)x=maxX/2;else x=Math.max(-margin,Math.min(maxX+margin,x));
 if(maxY<0)y=maxY/2;else y=Math.max(-margin,Math.min(maxY+margin,y));
 return [x,y,z];
}
function draw(v){
 V=v;const [x,y,z]=v;
 svg.setAttribute('viewBox',[x,y,dims[0]/z,dims[1]/z].join(' '));
 $('#out').disabled=z<limit*1.005;$('#in').disabled=z>=limit*10-.01;
}
function tween(v,time=660){
 cancelAnimationFrame(fly);fly=0;
 if(!time||slow.matches){draw(v);return}
 const from=[...V],started=performance.now();
 const update=now=>{
  const k=Math.max(0,Math.min(1,(now-started)/time));
  const t=1-Math.pow(1-k,4),z=from[2]*(1-t)+v[2]*t;
  const x=(from[0]*from[2]*(1-t)+v[0]*v[2]*t)/z;
  const y=(from[1]*from[2]*(1-t)+v[1]*v[2]*t)/z;
  draw([x,y,z]);
  if(k<1)fly=requestAnimationFrame(update);else{fly=0;draw(v)}
 };
 fly=requestAnimationFrame(update);
}
function layout(anim=true){
 dims=[grid.clientWidth,grid.clientHeight];
 const [w,h]=boundary();
 if(w<1||h<1)return;
 if(orient(!poster&&!onlineScreen&&!stepId&&h>w*1.08))anim=false;
 if(vertical){
  limit=Math.min(w/1080,h/1920);
  const whole=[540-w/(2*limit),960-h/(2*limit),limit];
  if(route==='today'||route==='next'){
   const [cx,cy,s]=route==='today'?[213,946,limit*1.85]:[530,1590,limit*1.15];
   tween(clampView([cx-w/2/s,cy-h/2/s,s]),anim?540:0);
  }else tween(whole,anim?540:0);
  return;
 }
 limit=Math.min(w/1920,h/(stepId?1040:dims[1]<550?1020:990),dims[1]/1080);
 let z=limit,center=[960,540];
 if(stepId){
  let ids=[stepId];
  if(hot)ids.push(hot);
  else for(const {i,a,b} of arcs)if((i<30||stepId===12)&&(a===stepId||b===stepId))ids.push(a===stepId?b:a);
  const [x,y,s]=fitArea(ids);
  center=[x,y];
  z=Math.max(limit,Math.min(3*limit,s));
  if(!hot&&s<1.16*limit){center=[get(stepId).x,get(stepId).y];z=limit*1.32}
 }else if(route==='today'||route==='next'){
  const [x,y,s]=fitArea(routes[route]);center=[x,y];z=route==='today'?Math.min(s,1.74*limit):s;
 }
 const board= !stepId&&z<=limit*1.0001;
 const x=board?960-w/(2*limit):center[0]-w/(2*z);
 const y=board?Math.min(540-dims[1]/(2*limit),(dims[1]<550?503:498)-h/(2*limit)):center[1]-h/(2*z);
 let target=board?[x,y,limit]:clampView([x,y,z]);
 if(onlineScreen||poster)target=[0,0,1];
 if(onlineScreen||poster){V=target;svg.setAttribute('viewBox','0 0 1920 1080');return}
 tween(target,anim?650:0);
}
function zoom(k,x,y,instant=false){
 const [w,h]=boundary();
 if(x==null){x=w/2;y=h/2}
 const [u,v,z]=V;
 let s=Math.min(10*limit,Math.max(limit,k*z));
 if(!stepId&&s<=limit*1.001&&route!=='today'&&route!=='next'){layout(!instant);return}
 tween(clampView([u+x/z-x/s,v+y/z-y/s,s]),instant?0:210);
}
function pan(dx,dy){
 cancelAnimationFrame(fly);fly=0;
 draw(clampView([V[0]-dx/V[2],V[1]-dy/V[2],V[2]]));
}
const hit=new Map();
let moved=false,start=[];
function fingers(){
 const a=Array.from(hit.values()),p=a[0],q=a[1]||p;
 return [(p.x+q.x)/2,(p.y+q.y)/2,Math.hypot(p.x-q.x,p.y-q.y)];
}
svg.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;
 hit.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(hit.size===1){moved=false;start=fingers()}else moved=true;
 e.target.setPointerCapture(e.pointerId);
});
svg.addEventListener('pointermove',e=>{
 if(!hit.has(e.pointerId)){if(!fly)ignoreHover=false;return;}
 const old=fingers();
 hit.set(e.pointerId,{x:e.clientX,y:e.clientY});
 const [x,y,d]=fingers();
 if(Math.hypot(start[0]-x,start[1]-y)>5)moved=true;
 if(!moved)return;
 stopPreview();pan(x-old[0],y-old[1]);
 if(d>5&&old[2]>5)zoom(d/old[2],x,y,true);
});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(ev,e=>hit.delete(e.pointerId));
svg.addEventListener('wheel',e=>{
 e.preventDefault();stopPreview();ignoreHover=true;
 zoom(Math.exp(Math.max(-.32,Math.min(.32,-e.deltaY*.0028))),e.clientX,e.clientY,true);
},{passive:false});
function wake(traces){
 clearTimeout(flashId);travel.replaceChildren();
 if(!traces.length||slow.matches||poster)return;
 const ns='http://www.w3.org/2000/svg';
 for(const {i,g,a,b,len,p} of traces){
  const group=document.createElementNS(ns,'g');
  const d=p.getAttribute('d'),color=b<17?'#acffda':b<20?'#ffcf77':'#cce5ff';
  const speed=Math.min(1.34,.67+len/1600);
  const wait=.02+((a===stepId||a===active) ? .26 : 0);
  group.innerHTML='<path d="'+d+'" fill="none" stroke-linecap="round" stroke="'+color+'" stroke-width="5.6" stroke-dasharray="38 '+(len+130)+'" stroke-dashoffset="48" opacity=".9"><animate attributeName="stroke-dashoffset" begin="indefinite" from="48" to="'+(-len-8)+'" dur="'+speed+'s" fill="freeze"/></path><g opacity="0"><circle r="22" fill="url(#light)"/><circle r="4.5" fill="#fffae1"/><animateMotion path="'+d+'" begin="indefinite" dur="'+speed+'s" fill="freeze"/><animate attributeName="opacity" begin="indefinite" values="0;1;1;0" keyTimes="0;.06;.89;1" dur="'+speed+'s" fill="freeze"/></g>';
  travel.append(group);
  group.querySelectorAll('animate,animateMotion').forEach(el=>el.beginElementAt?.(wait));
 }
 flashId=setTimeout(()=>travel.replaceChildren(),1950);
}
function highlight(pulse=true){
 const at=stepId||active, subset=!at&&(linkMode||route!=='all');
 svg.classList.toggle('browsing',!!at);svg.classList.toggle('subset',subset);
 const near=new Set(at?[at]:[]),live=[];
 for(const e of arcs){
  const {a,b,i,g}=e;
  const showing=at?((a===at||b===at)&&(!hot||a===hot||b===hot)):(linkMode?i>=30:subset&&i<30&&(route==='quick'?routes.quick.includes(a)&&routes.quick.includes(b):routes[route].includes(b)));
  g.classList.toggle('live',!!showing);
  g.classList.toggle('hot',!!hot&&!!showing);
  if(showing){near.add(a);near.add(b);live.push(e)}
 }
 if(!at&&route!=='all'&&!linkMode)routes[route].forEach(n=>near.add(n));
 towns.forEach((g,j)=>{
  g.classList.toggle('lit',near.has(j+1));
  g.classList.toggle('chosen',at===j+1);
  g.classList.toggle('found',found.has(j+1));
  g.setAttribute('aria-pressed',String(stepId===j+1));
  g.setAttribute('aria-label',recall&&!found.has(j+1)?'Reveal '+fmt(j+1):savedTitles[j]);
 });
 if(pulse)wake(live);else wake([]);
}
function updateBar(){
 const ids=routes[route],ix=ids.indexOf(stepId);
 $('#quiz').setAttribute('aria-pressed',String(recall));$('#bridges').setAttribute('aria-pressed',String(linkMode));
 $('#routeName').textContent=stepId?fmt(ix+1)+' / '+fmt(ids.length):names[route];
 $('#prev').disabled=!stepId;
 $('#next').title=ix===ids.length-1?'Finish':'Next · →';
 hint.hidden=!recall;
 $('#kicker').textContent=recall?'RECALL    '+fmt(found.size)+' / 24':'AP CALCULUS BC';
 if(recall)hint.textContent=found.size===24?'24 / 24 · Complete':'Recall　'+fmt(found.size)+' / 24';
 $$('#routes button').forEach(el=>el.classList.toggle('on',el.dataset.go===route));
}
function stopPreview(){
 clearTimeout(deferPeek);peek.hidden=true;
 if(active){active=0;highlight(false)}
}
function preview(n){
 if(hit.size||stepId||fly||ignoreHover||poster||!routePop.hidden)return;
 clearTimeout(deferPeek);peek.hidden=true;
 active=n;highlight();
 deferPeek=setTimeout(()=>{
  if(active!==n||stepId||fly)return;
  const v=get(n),anon=recall&&!found.has(n);
  peek.className=region(n);
  peek.innerHTML='<div class="peekTitle"><small>'+fmt(n)+'</small>'+(anon?'Name the concept':v.name)+'</div>'+folioPlot(n);
  peek.hidden=false;
 },190);
}
function mask(){
 recall=!recall;found.clear();
 svg.classList.toggle('masking',recall);
 if(recall&&!$('.clue')){
  towns.forEach((g,j)=>{
   const cap=g.querySelector('.caption');
   const plot=document.createElementNS('http://www.w3.org/2000/svg','g');
   plot.setAttribute('class','clue');
   plot.setAttribute('transform',cap.getAttribute('transform')+' translate(-68 -26) scale(.40)');
   if(vertical)plot.dataset.default=cap.dataset.default+' translate(-68 -26) scale(.40)';
   plot.setAttribute('aria-hidden','true');
   plot.innerHTML='<rect class="hitClue" width="340" height="156" fill="transparent"/><ellipse cx="170" cy="78" rx="229" ry="128" fill="url(#shade)"/>'+folioPlot(j+1).replace(/<style>.*?<\/style>/gs,'').replace('width="100%"','width="340" height="156"').replace(/<text .*?<\/text>/gs,t=>[1,5,13,17,18,23].includes(j+1)?t.replace(/font-size="[^"]+"/g,'font-size="22"'):'');
   g.insertBefore(plot,cap)
  });
 }
 clear(true,false);
}
function recallOne(n){
 if(found.has(n)){found.delete(n)}else found.add(n);
 stopPreview();
 active=0;
 highlight(false);updateBar();
 if(!slow.matches){
  const el=towns[n-1].querySelector('.marker');
  el.animate([{transform:'scale(.82)'},{transform:'scale(1.32)'},{transform:'scale(1)'}],{duration:440,easing:'ease-out'});
 }
}


function showNotes(v){
 const ref=no=>no.slice(1);
 notes.innerHTML=['L','S'].map(letter=>{
  const ids=v.refs.filter(t=>t[0]===letter).map(ref);
  if(!ids.length)return '';
  return '<div class="edition"><b>'+(letter==='L'?'Long-block':'Standard')+' · Online notes ↗</b>'+ids.map(slug=>'<a href="../'+(letter==='L'?'long-':'')+'unit-'+slug.split('.')[0]+'-notes/'+slug+'.html" target="_blank" rel="noopener noreferrer">'+slug+'</a>').join('')+'</div>'
 }).join('');
 if(v.id===17){
  const unit='../unit-6-notes/6.11.html';
  notes.innerHTML+='<div class="edition"><b>Integration by Parts · Q&amp;A ↗</b>'+['Method','ILATE','Table','Test Prep 12'].map((title,j)=>'<a href="'+unit+'?ask='+(32+j)+'#q-'+[1,2,3,2][j]+'" target="_blank" rel="noopener noreferrer">'+title+'</a>').join('')+'</div>';
 }
 $('#book').hidden=!v.refs.length;
}
function fitMath(){
 if(!stepId)return;
 const f=$('.formula'), span=f?.querySelector('.katex-html');
 if(!span)return;
 f.style.fontSize='';
 const w=f.clientWidth,need=Math.max(f.scrollWidth,span.scrollWidth);
 if(w&&need>w)f.style.fontSize=Math.max(.54,1.04*w/need)+'em';
}
function flip(silent=false){
 if(!stepId)return;
 const a=$('#answer'),b=$('#reveal');
 a.hidden=!a.hidden;b.textContent=a.hidden?'Reveal answer':'Hide answer';b.setAttribute('aria-expanded',String(!a.hidden));
 if(!silent)sound.cue(a.hidden?'map':'reveal');
 if([4,5,13,16,18,23].includes(stepId))$('#figure').innerHTML=folioPlot(stepId,!a.hidden);
 if(!a.hidden)a.scrollIntoView({block:'nearest',behavior:slow.matches?'instant':'smooth'});
}
function examine(n){
 $('.doors').hidden=false;
 hot=hot===n?0:n;
 const item=$('#relation');
 item.replaceChildren();
 if(hot){
  const e=arcs.find(({a,b})=>a===stepId&&b===hot||a===hot&&b===stepId);
  item.innerHTML='<span>'+fmt(e.a)+' → '+fmt(e.b)+'　'+e.why+'</span>　<button id="go">Go to '+fmt(hot)+' ↗</button>';
  $('#go').onclick=()=>openPlace(hot);
 }
 $$('.line button').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.ref===hot)));
 highlight();layout();
 if(hot)item.scrollIntoView({block:'nearest',behavior:slow.matches?'instant':'smooth'});
}
function openPlace(id){
 if(recall){theatre.open(id,true);return}
 sound.cue('map');sound.leaf();
 const v=get(id);if(!v)return;
 stopPreview();active=0;ignoreHover=true;hot=0;
 if(!routes[route].includes(id))route='all';
 stepId=id;linkMode=false;

 pop(false);book(false);
 document.body.classList.add('onCard');panel.hidden=false;
 panel.className=region(id);
 $('#station').textContent=fmt(id);
 $('#status').textContent=levels[level(id)];
 let btns='';
 for(const [name,ids] of [['From',arcs.filter(e=>e.b===id).map(e=>e.a)],['To',arcs.filter(e=>e.a===id).map(e=>e.b)]]){
  if(!ids.length)continue;
  btns+='<div class="line"><b>'+name+'</b>'+ids.sort((a,b)=>a-b).map(i=>'<button data-ref="'+i+'" aria-pressed="false">'+fmt(i)+' '+get(i).name+'</button>').join('')+'</div>';
 }
 main.innerHTML='<div class="entry"><h1>'+v.title+'</h1><div class="sub" lang="zh-Hans">'+v.zh+'</div>'+
 '<div class="graph"><button aria-label="Replay diagram" title="Replay" id="replay"><svg viewBox="0 0 24 24"><path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/></svg></button><div id="figure">'+folioPlot(id)+'</div></div>'+
 '<div class="formula">'+math(v.formula,true)+'</div><div class="ask"><p class="question">'+inline(v.q)+'</p><button id="showHint" title="Enlarge hint · I"><svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M10 7v6m-3-3h6"/></svg>Hint</button><button class="reveal" id="reveal" aria-expanded="false" aria-controls="answer" title="Space">Reveal answer</button><p class="answer" id="answer" hidden>'+inline(v.a)+'</p></div>'+
 '<div class="doors" hidden>'+btns+'<div id="relation" aria-live="polite"></div></div></div>';
 $('#replay').onclick=()=>{$('#figure').innerHTML=folioPlot(id,!$('#answer').hidden)};
 $('#reveal').onclick=()=>flip();
 $('#showHint').onclick=$('#figure').onclick=()=>theatre.open(id,false);
 $$('.line button').forEach(el=>el.onclick=()=>examine(+el.dataset.ref));
 showNotes(v);
 $('#scroll').scrollTop=0;
 updateBar();layout();highlight();fitMath();document.fonts.ready.then(fitMath);
}
function clear(reset=false,quitQuiz=false){
 sound.cue('map');
 stopPreview();pop(false);book(false);ignoreHover=true;
 stepId=active=hot=0;
 if(reset){route='all';linkMode=false}
 if(quitQuiz){found.clear();recall=false;svg.classList.remove('masking')}
 panel.hidden=true;document.body.classList.remove('onCard');
 updateBar();layout();highlight();
}
function chooseRoute(r){
 route=r;linkMode=false;clear(false,true);
 if(r==='quick')openPlace(routes[r][0]);
}
function step(k){
 const ids=routes[route];
 if(!stepId&&k===1){openPlace(recall?ids.find(id=>!found.has(id))||ids[0]:ids[0]);return}
 const t=ids.indexOf(stepId)+k;
 if(t<0||t>=ids.length)clear();
 else openPlace(ids[t]);
}
function pop(shown){
 routePop.hidden=!shown;
 $('#track').setAttribute('aria-expanded',String(shown));
}
function book(shown){
 notes.hidden=!shown;
 $('#book').setAttribute('aria-expanded',String(shown));
}
function links(){
 if(stepId){
  const door=$('.doors');door.hidden=!door.hidden;
  $('#bridges').setAttribute('aria-pressed',String(!door.hidden));
  if(!door.hidden)door.scrollIntoView({block:'nearest',behavior:slow.matches?'instant':'smooth'});
  else {if(hot){examine(hot);door.hidden=true;}$('#scroll').scrollTop=0}
  return;
 }
 linkMode=!linkMode;route='all';clear(false,true);
}
function home(){clear(true,true)}
function choose(n){if(recall&&!stepId)theatre.open(n,true);else if(n===stepId)clear();else openPlace(n)}
towns.forEach((el,i)=>{
 const n=i+1;
 el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')preview(n)});
 el.addEventListener('pointerleave',()=>{if(active===n)stopPreview()});
 el.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!active&&!stepId&&!fly&&!ignoreHover&&!hit.size)preview(n)});
 el.addEventListener('click',e=>{
  e.stopPropagation();if(!moved||!e.detail)choose(n);
 });
 el.addEventListener('keydown',e=>{
  if(e.key===' '&&stepId)return;
  if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();choose(n);if(stepId)$('#close').focus({preventScroll:true})}
 });
 el.addEventListener('focus',()=>{if(el.matches(':focus-visible'))preview(n)});
 el.addEventListener('blur',()=>{if(active===n)stopPreview()});
});
svg.addEventListener('click',e=>{if(stepId&&!moved)clear()});
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest('#routes,#track'))pop(false);
 if(!e.target.closest('#notes,#book'))book(false);
});
$('#book').onclick=()=>book(notes.hidden);
$('#track').onclick=()=>pop(routePop.hidden);
$('#prev').onclick=()=>step(-1);
$('#next').onclick=()=>step(1);
$('#close').onclick=()=>clear();
$('#quiz').onclick=mask;
$('#bridges').onclick=links;
$('#home').onclick=home;
$('#in').onclick=()=>zoom(1.36);
$('#out').onclick=()=>zoom(1/1.36);
$$('#routes button').forEach(el=>el.onclick=()=>chooseRoute(el.dataset.go));
async function full(){
 const d=document,b=d.documentElement;
 try{
 if(d.fullscreenElement||d.webkitFullscreenElement)await (d.exitFullscreen||d.webkitExitFullscreen).call(d);
 else await (b.requestFullscreen||b.webkitRequestFullscreen).call(b)
 }catch{$('#full').hidden=true}
}
if(!document.documentElement.requestFullscreen&&!document.documentElement.webkitRequestFullscreen)$('#full').hidden=true;
$('#full').onclick=full;
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.altKey||e.ctrlKey||e.defaultPrevented)return;
 const keys={Escape:()=>{if(!routePop.hidden)pop(false);else if(!notes.hidden)book(false);else if(stepId)clear();else home()},ArrowRight:()=>step(1),ArrowLeft:()=>step(-1),PageDown:()=>step(1),PageUp:()=>step(-1),Home:home,'+':()=>zoom(1.25),'=':()=>zoom(1.25),'-':()=>zoom(.8),'0':()=>layout(),f:full,h:mask,l:links};
 if(e.key===' '&&stepId){e.preventDefault();if(!e.repeat)flip();return;}
 const key=e.key.length===1?e.key.toLowerCase():e.key;
 if(Object.hasOwn(keys,key)){e.preventDefault();keys[key]()}
});
function resize(){layout(false);fitMath()}
window.addEventListener('resize',resize);
window.addEventListener('beforeprint',()=>{
 onlineScreen=true;orient(false);cancelAnimationFrame(fly);svg.setAttribute('viewBox','0 0 1920 1080');
});
window.addEventListener('afterprint',()=>{onlineScreen=false;resize()});
if(poster)document.body.classList.add('poster');
layout(false);updateBar();
if(!poster){
 if(preset==='quiz'||preset==='recall')mask();
 else if(preset==='links')links();
 else if(Object.hasOwn(routes,preset))chooseRoute(preset);
 else if(get(+preset))openPlace(+preset);
 else if(!slow.matches){
   svg.animate([{opacity:.26},{opacity:1}],{duration:650,easing:'ease-out'});
   const a=[...V];draw([a[0]+46,a[1]+26,a[2]*1.05]);tween(a,1000);
 }
}
