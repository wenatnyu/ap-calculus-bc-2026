'use strict';
window.BCYearbook=(()=>{
 const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
 const L=$('#library'),page=$('#peek-body');
 const data=Object.fromEntries(window.printedQuestions.map(item=>[item.id,item]));
 const {asSvg,pen:{path,many}}=window.BCSketches;
 const {sin,cos,PI}=Math, tau=PI*2;
 // Oblique projection of a torus.  Both families of parameter curves stay visible.
 const torus=asSvg(many(48,i=>path(50,t=>{
  const a=t*tau, b=i*tau/48, r=49+20*cos(a);
  return [80+r*cos(b),43+r*.41*sin(b)+18*sin(a)-.18*r*cos(b)]
 })) + many(10,i=>path(108,t=>{
  const a=i*tau/10, b=t*tau, r=49+20*cos(a);
  return [80+r*cos(b),43+r*.41*sin(b)+18*sin(a)-.18*r*cos(b)]
 },'opacity=".55"')), '0 -6 160 98');
 const print=(s)=>s.split(/(\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\])/g).map((token,i)=>{
  if(!(i%2))return token.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  return katex.renderToString(token.slice(2,-2),{displayMode:token[1]==='[',throwOnError:true,trust:false,strict:'ignore'});
 }).join('');
 function figure(q){
  const [x,y,w,h]=q.figure;
  return `<svg class="diagram" style="aspect-ratio:${w}/${h}" viewBox="${x} ${y} ${w} ${h}" role="img" aria-label="第 ${q.id.slice(-1)} 题原图"><image width="1487" height="${q.height}" href="pages/${q.id}-q1.webp"/></svg>`;
 }
 function compose(q){
  let table='';
  if(q.table)table='<div class="tabular"><table><tbody>'+q.table.map(row=>'<tr>'+row.map((s,i)=>i?'<td>'+print(s)+'</td>':'<th>'+print(s)+'</th>').join('')+'</tr>').join('')+'</tbody></table></div>';
  let lead=q.intro.map(s=>s==='@table'?table:s==='@figure'?q.figureAfter?'':figure(q):
    `<p class="${s.startsWith('(Note')?'note':''}">${print(s)}</p>`).join('');
  let parts=q.parts.map((s,i)=>{
    const letter='ABCD'[i];
    let text=s.split('\n').map(t=>'<p>'+print(t)+'</p>').join('');
    if(q.figureAfter===letter)text+=figure(q);
    return `<section class="part"><b>${letter}</b><div>${text}</div></section>`;
  }).join('');
  return `<article class="typeset" lang="en">${lead}${parts}</article>`;
 }
 const composeCache=new Map();
 let size=0,orig=false,current='',redraw=()=>{},raf;
 function fit(){
  const t=$('.typeset');
  if(!t||!t.clientWidth)return;
  const goal=Math.round(page.clientHeight-parseFloat(getComputedStyle(page).paddingTop)-parseFloat(getComputedStyle(page).paddingBottom));
  const set=s=>{t.style.fontSize=s+'px'};
  let min=innerWidth<960?16:14, max=22;
  if(!size){
    for(let i=0;i<6;i++){
      const mid=(min+max)/2;set(mid);
      if(t.getBoundingClientRect().height<=goal-1)min=mid;else max=mid;
    }
  }
  set(size?[0,23,27][size]:Math.floor(min*4)/4);
  for(const x of all('.typeset .katex-display')){
    x.style.fontSize=''; const r=x.clientWidth/x.scrollWidth;
    if(r<1)x.style.fontSize=(r*0.985)+'em';
  }
  page.classList.toggle('long-text',page.scrollHeight>page.clientHeight+2);
 }
 const adjust=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(fit)};
 new ResizeObserver(adjust).observe(page);
 document.fonts.ready.then(adjust);
 document.fonts.addEventListener('loadingdone',adjust);
 $('#size').onclick=()=>{size=(size+1)%3;$('#size').dataset.step=size;$('#size').title=['调整字号 · 自动','调整字号 · 大','调整字号 · 特大'][size];page.scrollTop=0;adjust()};
 $('#facsimile').onclick=()=>{orig=!orig;redraw()};
 function paper(q,route,answer,draw){
  redraw=draw;
  if(current!==q.id){orig=false;current=q.id}
  const exact=data[q.id],fresh=exact&&!answer&&!orig;
  $('#size').hidden=!fresh;
  $('#facsimile').hidden=!exact||answer;
  $('#facsimile').textContent=orig?'排版稿':'原卷';
  $('#facsimile').setAttribute('aria-pressed',orig);
  page.classList.toggle('print-page',!!fresh);
  if(fresh){
    if(!composeCache.has(q.id))composeCache.set(q.id,compose(exact));
    page.innerHTML=composeCache.get(q.id);
    fit();adjust();
  }
  if(exact&&route.mode==='years'){
   $('#preview-title').innerHTML=`<i>Question ${q.n}</i><small>${q.kind}</small>`;
  }
 }
 function side(open){
  if(!open&&$('#side').contains(document.activeElement))$('.index-button')?.focus({preventScroll:true});
  L.classList.toggle('expanded',open);
  const btn=$('.index-button');if(btn)btn.setAttribute('aria-expanded',String(open));
  if(open){
   const c=$('#side [aria-current]')||$('#side a');
   c?.focus({preventScroll:true});
   c?.scrollIntoView({block:'nearest'});
  }
 }
 $('.veil').onclick=()=>side(false);
 $('#side').addEventListener('click',e=>{
  if(e.target.closest('a')&&!e.metaKey&&!e.ctrlKey)side(false);
 });
 function listed(r,results){
  L.classList.remove('reading');
  side(false);
  const yearly=r.mode==='years', yr=yearly&&r.year!=='all'&&!r.q;
  const one=yr&&results.length&&results.every(x=>x.kind===results[0].kind);
  const single=one&&results.length<=6;
  L.classList.toggle('one-type',!!single);
  const split=$('#split-view');
  const btn=`<button class="index-button" aria-controls="side" aria-expanded="false" title="${yearly?'切换年份':'选择章节'}"><span>${yearly?(yr?r.year:'全部年份'):r.mode==='topics'?'知识点':r.mode==='mock'?'试卷':'章节'}</span><svg><use href="#i-next"/></svg></button>`;
  if(!$('#side').hidden){
   const bar=$('.bar');
   if(yearly){
    const label=single?`${results[0].kind==='FRQ'?'Free Response':'Multiple Choice'} · ${results.length} 题`:$('.bar .sub').textContent;
    bar.insertAdjacentHTML('afterbegin',`<div class="year-control">${btn}<small>${label}</small></div>${single?'<div id="plaque" aria-hidden="true">'+torus+'</div>':''}`);
    L.classList.toggle('year-list',!!yr);
    if(r.q)$('.year-control small').textContent='搜索结果 · '+results.length+' 题';
    if(single)for(const b of all('#rows .entry .ref b'))b.textContent=b.textContent.replace(/^Q/,'').padStart(2,'0');
   }else bar.insertAdjacentHTML('afterbegin',btn);
   $('.index-button').onclick=()=>side(!L.classList.contains('expanded'));
  }
  const tools=$('.filters');
  if(tools&&single&&!r.kind&&!r.form&&tools.querySelectorAll('[data-kind]:not(:disabled)').length===2)tools.classList.add('fixed-kind');
  if(split){split.title='展开或收起题面';split.setAttribute('aria-label',split.title)}
  adjust();
 }
 document.addEventListener('keydown',e=>{
  if(L.hidden||$('dialog[open]')||e.target.matches('select,textarea,input'))return;
  if(e.key==='Escape'){side(false);L.classList.remove('reading')}
 });
 return {paper,listed};
})();
