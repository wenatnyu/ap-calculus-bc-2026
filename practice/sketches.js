'use strict';
// All drawings use local coordinates, inherit the ink colour and never depend on answer state.
window.BCSketches = (() => {
 const round=n=>Math.round(n*100)/100;
 const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const line=(x,y,u,v,attrs='')=>`<path d="M${round(x)} ${round(y)}L${round(u)} ${round(v)}" ${attrs}/>`;
 const dot=(x,y,r=3,attrs='')=>`<circle cx="${round(x)}" cy="${round(y)}" r="${round(r)}" fill="currentColor" ${attrs}/>`;
 const path=(n,fn,attrs='')=>'<path d="'+many(n+1,i=>(i?'L':'M')+fn(i/n).map(round).join(' '))+'" '+attrs+'/>';
 const pen={line,path,dot,many,round};
 const asSvg=(body,box='0 0 160 86')=>`<svg viewBox="${box}" aria-hidden="true" focusable="false">${body}</svg>`;
 const {sin,cos,PI}=Math;
 const axes=line(5,72,155,72,'opacity=".52"')+line(80,7,80,79,'opacity=".52"');
 // The short strokes in part 3 reproduce the field students must critique.
 const plot={
  1:line(11,72,154,72)+line(12,75,12,6)+[2,7,16,6,5,2,0].map((y,i)=>{
   const x=12+i*22.4,b=72-3.9*y;
   return line(x,72,x,b,'opacity=".52" stroke-dasharray="2 4"')+`<circle cx="${x}" cy="${b}" r="3.3" fill="currentColor"/>`
  }).join(''),
  2:axes+path(130,t=>{const a=t*PI,r=3+2*sin(2*a)+cos(2*a);return [80+14*r*cos(a),72-14*r*sin(a)]}),
  3:many(6,j=>many(9,i=>{const theta=Math.atan(-1.55+0.28*j),x=i*17+11,y=j*13+10;return line(x-5*cos(theta),y-5*sin(theta),x+5*cos(theta),y+5*sin(theta))})),
  4:line(5,59,155,59,'opacity=".56"')+line(80,4,80,80,'opacity=".56"')+
    '<path d="M12 64 C18 67 23 69 29 69 C37 69 40 65 46 59 C58 44 70 29 97 29 C105 29 109 34 114 44 S124 59 131 59 C139 59 145 34 148 9"/>'+
    '<g fill="currentColor" stroke="none"><circle cx="12" cy="64" r="2.7"/><circle cx="148" cy="9" r="2.7"/><circle cx="97" cy="29" r="2.7"/></g>',
  5:path(50,t=>[17+115.5*t**3,43+35*t])+path(50,t=>[17+115.5*t**3,43-35*t])+many(12,i=>`<ellipse cx="${17+i*10.5}" cy="43" rx="${11*Math.cbrt(i/11)}" ry="${35*Math.cbrt(i/11)}"/>`)+line(9,43,155,43,'stroke-dasharray="2 3"'),
  6:line(6,73,154,73,'opacity=".45"')+line(80,4,80,82,'opacity=".45"')+many(4,i=>path(120,t=>{
    const x=(t-.5)*1.56;
    return [10+140*t,73-15*(i===0?1/(1+x):(1-(-x)**(i+1))/(1+x))]
  },`opacity="${i===0?1:0.55}"`))
 };

 // Review packets are catalogued by unit, with no single lesson tag.
 const reviews={
  's-01-mid':'1.3','s-01-mid-ca':'1.8','s-01-end':'1.16','s-01-end-ca':'1.14',
  's-02-end':'2.2','s-02-end-ca':'2.7','s-03-end':'3.2','s-03-end-ca':'3.3',
  's-04-end':'4.5','s-04-end-ca':'4.6','s-05-mid':'5.4','s-05-mid-ca':'5.6',
  's-05-end':'5.8','s-05-end-ca':'5.9','s-06-mid':'6.2','s-06-mid-ca':'6.4',
  's-06-end':'6.13','s-06-end-ca':'6.9','s-07-end':'7.3','s-07-end-ca':'7.9',
  's-08-mid':'8.4','s-08-mid-ca':'8.1','s-08-end':'8.9','s-08-end-ca':'8.8',
  's-09-end':'9.8','s-09-end-ca':'9.6','s-10-mid':'10.6','s-10-mid-ca':'10.7',
  's-10-end':'10.11','s-10-end-ca':'10.13',
  'l-00-review':'0','l-01-review':'1.13','l-02-review':'2.4','l-03-review':'4.2',
  'l-03-formulas':'2.7','l-04-review':'3.3','l-05-review':'5.9','l-05-test':'5.4',
  'l-06-review':'5.11','l-6s-review':'5.1','l-07-review':'6.2','l-09-review':'6.4',
  'l-10-review':'7.3','l-11-review':'8.11','l-11-frq':'8.4'
 };
 function seedFor(id){
  let h=2166136261;
  for(let i=0;i<id.length;i++)h=Math.imul(h^id.charCodeAt(i),16777619);
  h=Math.imul(h^(h>>>16),0x7feb352d);
  h=Math.imul(h^(h>>>15),0x846ca68b);
  return (h^(h>>>16))>>>0;
 }
 function mini(q){
  const k=reviews[q.id]||q.tags[0]||'0';
  const unit=Number(k.split('.')[0]);
  const render=unit<6?api.differential:unit<9?api.integral:api.bc;
  const body=/^2026-FRQ-[1-6]$/.test(q.id)?plot[q.id.slice(-1)]:render(q,k,seedFor(q.id),pen);
  return `<span class="mini" aria-hidden="true">${asSvg(body)}</span>`;
 }
 const api={pen,asSvg,mini};
 return api;
})();
