(() => {
'use strict';
const $ = (s,root=document)=>root.querySelector(s);
const $$ = (s,root=document)=>Array.from(root.querySelectorAll(s));
const esc = s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const svg = name=>`<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;
const {lessons,items,specific={}}=window.BC_PRACTICE;
const {standard,long,equivalent,classItems,extra}=window.BC_TOPICS;
const categories=['标准版复习','长课版复习','Barron’s 分章习题','小白书','BC 分单元练习册','历年真题','专项题库','模拟考试'];
const pad=n=>String(n).padStart(2,'0');
const isLong=k=>k.startsWith('L');
const num=k=>k.replace(/^L/,'');
const unitOf=k=>k.split('.')[0];
const describe=k=>`${isLong(k)?'长课版':'标准版'} ${num(k)}`;
const edition=k=>isLong(k)?'long':'standard';
const units=Object.fromEntries([...standard.map((n,i)=>[String(i+1),n]),...long.map((n,i)=>['L'+i,n])]);
const notes=k=>`../${isLong(k)?'long-':''}unit-${unitOf(num(k))}-notes/${num(k)}.html`;
const toStd=k=>isLong(k)?equivalent[num(k)].split(' '):[k];
const stdKeys=Object.keys(lessons).filter(k=>!isLong(k));
const longKeys=Object.keys(lessons).filter(isLong);
const iconLink=(href,title,icon='arrow')=>`<a href="${esc(href)}" target="_blank" rel="noopener">${esc(title)}${svg(icon)}</a>`;
const classroom=Object.keys(window).filter(k=>/^AP_CALCULUS_QUESTION_BANK(?:_|$)/.test(k)).flatMap(k=>window[k])
  .filter(q=>stdKeys.includes(q.topic)).map(q=>({id:'class-'+q.id,tags:[q.topic],kind:'课堂',n:Number(q.id.split('-').pop()),title:q.keyChinese||q.label.split(' / ').at(-1),exercise:q,year:0}));
classroom.sort((a,b)=>stdKeys.indexOf(a.tags[0])-stdKeys.indexOf(b.tags[0])||a.n-b.n);
const byId=new Map();
const matchLesson=(q,k)=>{
 if(!isLong(k))return q.tags.includes(k);
 if(q.exercise&&classItems[k])return classItems[k].split(' ').includes(q.exercise.id);
 if(!q.exercise&&specific[k])return specific[k].includes(q.id);
 return toStd(k).some(s=>q.tags.includes(s));
};
function norm(t){return t.toLowerCase().replace(/[\s\-–—·：:,，()（）#]/g,'')}
for(const q of [...items,...classroom]){
 if(!q.exercise){
  const parts=q.id.split('-');
  q.year=Number(parts[0]); q.kind=parts.at(-2); q.n=Number(parts.at(-1));q.b=parts[1]==='B';
 }
 q.longTags=longKeys.filter(k=>matchLesson(q,k));
 const keywords=[...q.tags,...q.longTags].map(k=>[k,describe(k),lessons[k][0],lessons[k][1],extra[k]||''].join(' '));
 q.text=norm([q.title,q.id,q.edition||'',q.b?'Form B 备用卷':'',q.exercise?.question||'',q.exercise?.label||'',...keywords].join(' '));
 byId.set(q.id,q);
}
items.sort((a,b)=>b.year-a.year||Number(a.b)-Number(b.b)||a.kind.localeCompare(b.kind)||a.n-b.n);
const years=[...new Set(items.map(x=>String(x.year)))];
const yearCount=Object.fromEntries(years.map(y=>[y,items.filter(q=>q.year===Number(y)).length]));
const inUnit=(q,u)=>(isLong(u)?q.longTags:q.tags).some(k=>unitOf(k)===u);
const countFor=(source,k)=>source.filter(q=>k.includes('.')?matchLesson(q,k):inUnit(q,k)).length;
const pageSize=12;
const drawer=$('#drawer');
let route, results=[], current, answer=false, zoom=false, sideKey='', lastRow='', scrollTop=0;
function url(mode,params={}){
 const search=new URLSearchParams();
 for(const [k,v] of Object.entries(params))if(v!==''&&v!=null&&v!==false&&k!=='mode')search.set(k,v);
 return '#'+mode+(search.size?'?'+search:'');
}
function values(){const {mode,...v}=route;return v}
function update(params={},replace=false){
 const next={...values(),...params};
 if(params.kind!==undefined||params.year!==undefined||params.lesson!==undefined)next.focus='';
 const href=url(route.mode,next);
 if(replace){history.replaceState(history.state,'',href);render()}
 else if(location.hash!==href)location.hash=href;
}
function parse(){
 const [name,query]=location.hash.slice(1).split('?');
 const mode=name==='topics'?'topics':'years';
 const p=new URLSearchParams(query), v=k=>p.get(k)||'';
 const item=byId.get(v('item')), search=v('q').slice(0,160);
 let lesson=Object.hasOwn(lessons,v('lesson'))?v('lesson'):'';
 let unit=Object.hasOwn(units,v('unit'))?v('unit'):'';
 if(mode==='years'){lesson='';unit=''}
 const year=years.includes(v('year'))||v('year')==='all'?v('year'):mode==='years'&&!search?String(item?.year||years[0]):'all';
 const ed=lesson||unit?edition(lesson||unit):v('ed')==='long'?'long':'standard';
 let kind=(mode==='years'?['FRQ','MCQ']:['FRQ','MCQ','class']).includes(v('kind'))?v('kind'):'';
 if(lesson&&!kind&&!countFor(items,lesson))kind='class';
 return {mode,lesson,unit:lesson?'':unit,year,ed,kind,form:['main','B'].includes(v('form'))?v('form'):'',page:Math.max(1,parseInt(v('page'),10)||1),q:search,focus:byId.has(v('focus'))?v('focus'):'',item:item?.id||''};
}
const openYear=y=>url('years',{year:y});
function find(q,txt){
 const words=txt.toLowerCase().trim().replace(/(\d{4})\s*(frq|mcq)/g,'$1 $2').replace(/(frq|mcq|q)\s*#?(\d{1,2})\b/g,'$1 $2').split(/[\s,，]+/).filter(Boolean);
 return words.every(word=>{
  if(/^\d{1,2}$/.test(word))return q.n===Number(word);
  if(/^\d{4}$/.test(word))return q.year===Number(word);
  if(/^l?\d+\.\d+$/.test(word))return [...q.tags,...q.longTags].includes(word.toUpperCase());
  if(word==='b')return q.b;
  if(word==='q')return true;
  return q.text.includes(norm(word));
 });
}
function selection(){
 const r=route;
 const src=r.kind==='class'?classroom:items;
 return src.filter(q=>(!r.lesson||matchLesson(q,r.lesson))&&(!r.unit||inUnit(q,r.unit))&&
   (r.kind==='class'||r.year==='all'||q.year===Number(r.year))&&(!r.kind||r.kind==='class'||q.kind===r.kind)&&
   (!r.form||r.kind==='class'||q.b===(r.form==='B'))&&(!r.q||find(q,r.q)));
}
function option(v,label,current){return `<option value="${esc(v)}"${v===current?' selected':''}>${esc(label)}</option>`}
function select(name,label,content){return `<select data-filter="${name}" aria-label="${label}">${content}</select>`}
function yearChoice(){return select('year','年份',option('all','全部年份',route.year)+years.map(y=>option(y,y+' 年',route.year)).join(''))}
function chooseEd(){return select('ed','讲义版本',option('standard','标准版',route.ed)+option('long','长课版',route.ed))}
const attr=on=>on?' aria-current="page"':'';
function navigation(){
 const r=route, side=$('#side'), yearMode=r.mode==='years';
 const keys=r.ed==='long'?longKeys:stdKeys;
 const activeUnit=r.unit||unitOf(r.lesson);
 const src=r.kind==='class'?classroom:items;
 let mobile='';
 const key=[r.mode,r.ed,r.year,r.unit,r.lesson,r.kind].join('-');
 if(yearMode){
  mobile=yearChoice();
  if(sideKey!==key){
   let decade=null;
   const ylink=(y,t,n)=>`<a class="side-link" href="${openYear(y)}"${attr(r.year===y)}>${t}<small>${n}</small></a>`;
   side.innerHTML=`<div class="side-title">考试年份<span>${years.length} 个年份</span></div><div class="year-grid">`+
    ylink('all','全部年份',items.length)+years.map(y=>{
      const group=y.slice(0,3)+'0';
      const h=decade===group?'':`<div class="years-head">${group} – ${Number(group)+9}</div>`;
      decade=group;return h+ylink(y,y,yearCount[y])
    }).join('')+'</div>';
  }
 }else{
  let options=option('','全部知识点',activeUnit), tree='';
  const kind=r.kind==='class'?'class':'';
  for(const [u,title] of Object.entries(units)){
   if(edition(u)!==r.ed)continue;
   const open=u===activeUnit;
   const sectionKeys=keys.filter(k=>unitOf(k)===u);
   const unitRoute=url('topics',{unit:u,kind});
   options+=`<optgroup label="${num(u)} · ${title}">`+option(u,'第 '+num(u)+' 章 · '+title,r.unit||r.lesson)+sectionKeys.map(k=>option(k,num(k)+' · '+lessons[k][0],r.lesson)).join('')+'</optgroup>';
   if(sideKey===key)continue;
   tree+=`<a class="unit-btn${open?' open':''}" href="${unitRoute}"${attr(r.unit===u)}><b>${pad(num(u))}</b>${title}<small>${countFor(src,u)}</small>${svg('next')}</a>`;
   if(open)tree+='<div class="lesson-branch">'+sectionKeys.map(k=>{
    const count=countFor(src,k);
    const href=url('topics',{lesson:k,kind:!count?'class':kind});
    return `<a class="lesson" href="${href}"${attr(r.lesson===k)}><b>${num(k)}</b>${esc(lessons[k][0])}<small>${count||'课内'}</small></a>`
   }).join('')+'</div>';
  }
  mobile=chooseEd()+select('topic','章节或知识点',options);
  if(sideKey!==key)side.innerHTML=`<div class="side-title">按知识点${chooseEd()}</div><div class="tree"><a class="unit-btn" href="${url('topics',{ed:r.ed,kind})}"${attr(!activeUnit)}>全部知识点<small>${src.length}</small></a>${tree}</div>`;
 }
 if(key!==sideKey){
  const active=$('[aria-current]',side);
  if(active&&side.clientHeight){
    const offset=active.getBoundingClientRect().top-side.getBoundingClientRect().top;
    if(offset<60||offset>side.clientHeight-55)side.scrollTop+=offset-side.clientHeight*.4;
  }
  sideKey=key;
 }
 return '<div class="mobile-select">'+mobile+'</div>';
}
function intro(){
 const r=route, k=r.lesson, yearMode=r.mode==='years', isClass=r.kind==='class';
 let heading='', subtitle='', links='';
 if(k){
  heading=`<strong>${describe(k)}</strong>　${esc(lessons[k][0])}`;
  subtitle=esc(lessons[k][1]);
  links=iconLink(notes(k),'打开讲义');
 }else if(r.unit){
  heading=`<strong>Unit ${num(r.unit)}</strong>　${units[r.unit]}`;
  links=iconLink(`../${isLong(r.unit)?'long-':''}unit-${num(r.unit)}-notes/index.html`,'章节目录');
 }else if(r.q)heading='搜索结果';
 else if(yearMode)heading=r.year==='all'?'全部年份':`<strong>${r.year}</strong> 年 · AP Calculus BC`;
 else heading='全部知识点';
 const base=isClass?'课堂练习':yearMode&&['2016','2017','2023','2024'].includes(r.year)?'小白书选编':'历年试题';
 if(!subtitle)subtitle=base+' · '+results.length+' 题';
 else subtitle+='　·　'+(isClass?'课堂练习 ':'')+results.length+' 题';
 if(k&&isClass&&!countFor(items,k))subtitle='本节暂无匹配真题 · 课堂练习 '+results.length+' 题';
 const kinds=[['',yearMode?'全部':'真题'],['MCQ','MCQ'],['FRQ','FRQ']];
 const available=items.filter(q=>(r.year==='all'||q.year===Number(r.year))&&(!r.lesson||matchLesson(q,r.lesson))&&(!r.unit||inUnit(q,r.unit))&&(!r.q||find(q,r.q)));
 function unavailable(v){return v!=='class'&&v!==r.kind&&!available.some(q=>!v||q.kind===v)}
 if(!yearMode)kinds.push(['class','课堂练习']);
 const byType=kinds.map(([v,t])=>`<button data-kind="${v}" ${unavailable(v)?'disabled':''} class="${r.kind===v?'active':''}" aria-pressed="${r.kind===v}">${t}</button>`).join('');
 const withB=(r.form||available.some(q=>q.b))&&r.kind!=='MCQ'&&!isClass;
 return navigation()+`<div class="bar"><div><h2>${heading}</h2><p class="sub">${subtitle}</p></div><div class="bar-links">${links}</div></div>
 <div class="filters"><div class="types" aria-label="题型">${byType}</div>
 ${yearMode||isClass?'':yearChoice()}${withB?select('form','试卷',option('','全部卷别',r.form)+option('main','常规卷',r.form)+option('B','Form B',r.form)):''}
 ${r.q||r.form||(!yearMode&&r.year!=='all')?'<button class="clear" data-clear>重置</button>':''}</div>`;
}
function reference(q){
 if(q.exercise)return `课堂练习 · ${q.tags[0]} · 第 ${q.n} 题`;
 return `${q.year}${q.b?' Form B':''} · ${q.kind} ${q.n}`;
}
function card(q){
 const {mode,ed,kind,lesson}=route;
 const compact=mode==='years'&&route.year!=='all';
 const href=url(mode,{...values(),item:q.id});
 const sub=q.exercise?'课内':q.kind;
 const labels=q.exercise?[q.tags[0]]:[q.b?'Form B':'',q.edition,q.a||q.derived?'':'仅题面'].filter(Boolean);
 let links=ed==='long'&&q.longTags.length?q.longTags:q.tags;
 links=[...new Set([...(lesson?[lesson]:[]),...links])];
 if(route.focus===q.id)labels.unshift('当前题');
 const pills=links.slice(0,3).map(t=>{
   const link=mode==='topics'&&lesson===t?notes(t):url('topics',{lesson:t,focus:q.id,kind:kind==='class'?'class':''});
   const active=lesson===t;
   return `<a href="${link}" ${active?'class="highlight" target="_blank" rel="noopener"':''} title="${active?'打开讲义':'按知识点查看'} · ${describe(t)}"><b>${isLong(t)?'长 ':''}${num(t)}</b>${esc(lessons[t][0])}</a>`
 }).join('');
 return `<article class="entry${route.focus===q.id?' pinned':''}"><div class="ref"><b>${compact||q.exercise?'Q'+q.n:q.year}</b><small>${compact||q.exercise?sub:q.kind+' '+q.n}</small></div><div class="info">
 <div class="meta">${labels.map(t=>'<span>'+esc(t)+'</span>').join('')}</div>
 <h3><a href="${esc(href)}" data-item="${q.id}" aria-label="${esc(reference(q)+' · '+q.title)}">${esc(q.title)}</a></h3>
 <div class="chips">${pills}${links.length>3?`<button class="more" data-more="${q.id}" aria-label="查看所有关联讲义">+${links.length-3}</button>`:''}</div></div>
 <span class="chevron">${svg('next')}</span></article>`;
}
function listing(){
 const r=route;
 $('#library').hidden=false;$('#reader').hidden=true;
 document.title=(r.mode==='years'?'历年真题':'专项题库')+' · AP Calculus BC';
 $$('.views a').forEach(a=>a.dataset.mode===r.mode?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 if($('#query').value!==r.q)$('#query').value=r.q;
 const max=Math.max(1,Math.ceil(results.length/pageSize));
 $('#content').classList.toggle('single-paper',r.mode==='years'&&results.length<=6);
 r.page=Math.min(max,r.page);
 $('#listing').innerHTML=intro();
 const from=(r.page-1)*pageSize;
 $('#rows').innerHTML=results.slice(from,from+pageSize).map(card).join('')||
  `<div class="empty"><h3>当前筛选下没有题目</h3><p>${r.lesson?'可试试本节课堂练习，或返回本章查看其他知识点。':'可调整题型、卷别或搜索词。'}</p>
  ${r.lesson?`<a class="plain-link" href="${url('topics',{lesson:r.lesson,kind:'class'})}">本节课堂练习</a> `:''}<a class="plain-link" href="${r.mode==='years'?openYear('all'):url('topics',{unit:unitOf(r.lesson||r.unit)})}">${r.lesson?'全章试题':'清除筛选'}</a></div>`;
 $('#paging').innerHTML=max===1?'':`<button class="icon" data-page="${r.page-1}" aria-label="上一页" ${r.page===1?'disabled':''}><svg class="turn"><use href="#i-next"/></svg></button>${r.page} / ${max}<button class="icon" data-page="${r.page+1}" aria-label="下一页" ${r.page===max?'disabled':''}>${svg('next')}</button>`;
 if(lastRow){
   const anchor=$('[data-item="'+lastRow+'"]');
   if(anchor){window.scrollTo(0,scrollTop);anchor.focus({preventScroll:true})}
   lastRow='';
 }
}
function math(text){
 return String(text).split(/\\\((.+?)\\\)/gs).map((s,i)=>i%2&&window.katex?
   katex.renderToString(s,{throwOnError:false,strict:'ignore',trust:false}):esc(s)).join('');
}
function showDrawer(title,html){
 $('#drawer-title').textContent=title;
 $('#drawer-content').innerHTML=html;
 drawer.showModal();drawer.scrollTop=0;
}
function related(q){
 const chapter=(title,keys)=>keys.length?`<h3 class="group-label">${title}</h3>`+keys.map(k=>
  `<a class="jump" href="${notes(k)}" target="_blank" rel="noopener"><b>${num(k)}</b>${esc(lessons[k][0])}${svg('arrow')}</a>`).join(''):'';
 const year=q.exercise?'':`<a class="resource" href="${url('years',{year:q.year,focus:q.id})}"><b>06</b>${q.year} 年全部试题${svg('next')}</a>`;
 const links=q.tags.map(k=>`<a class="jump" href="${url('topics',{lesson:k,focus:q.id,kind:q.exercise?'class':''})}"><b>${k}</b>${esc(lessons[k][0])}${svg('next')}</a>`).join('');
 showDrawer('关联讲义',year+chapter('标准版 · 新标签页打开',q.tags)+chapter('长课版 · 新标签页打开',q.longTags)+
   '<h3 class="group-label">07 · 同考点习题</h3>'+links);
}
function catalog(){
 showDrawer('习题库分类',categories.map((title,i)=>{
  const on=i===5||i===6;
  const start=on?'<a class="resource" href="'+(i===5?'#years':'#topics')+'">':'<div class="resource off">';
  return start+'<b>'+pad(i+1)+'</b>'+title+(on?svg('next')+'</a>':'<small>待开放</small></div>');
 }).join(''));
}
function paint(){
 const q=current;
 let blocks='',source='';
 const mode=answer?'a':'q';
 if(q.exercise){
   const x=q.exercise;
   source=`AP Calculus BC · ${x.topic} 课堂练习`;
   blocks=`<article class="sheet class-card"><p>${math(x.question)}</p>`;
   if(answer)blocks+=`<hr><b>${math(x.answer)}</b><p class="explanation">${math(x.explanation)}</p>`;
   else if(x.hint)blocks+=`<details><summary>提示</summary><p>${math(x.hint)}</p></details>`;
   blocks+='</article>';
 }else if(answer&&q.derived){
   source='2008 BC · 根据原题计算的参考解答，非官方答案';
   blocks=`<article class="sheet class-card"><b>参考答案 · ${esc(q.key)}</b><p>${math(q.derived)}</p></article>`;
 }else{
   source=`AP Calculus BC · ${reference(q)}　${q.edition||'College Board'}`;
   if(answer&&q.key) source+='　原卷答案表';
   const group=q.kind==='MCQ';
   for(let i=1;i<=q[mode];i++){
    if(!group||i===1)blocks+=`<div class="sheet${answer&&q.key?' key-only':''}">`;
    blocks+=`<img src="pages/${q.id}-${mode}${i}.webp" alt="${esc(reference(q))} · ${answer?'解答':'题面'} ${i} / ${q[mode]} · ${esc(q.title)}">`;
    if(!group||i===q[mode])blocks+='</div>';
   }
 }
 $('#sheets').innerHTML=blocks+'<div class="source">'+esc(source)+'</div>';
 const reveal=$('#reveal');
 reveal.setAttribute('aria-pressed',String(answer));
 reveal.innerHTML=svg(answer?'book':'eye')+(answer?'返回题面':q.derived?'参考解答':q.kind==='FRQ'&&q.year>=2003&&q.edition!=='小白书选编'?'查看评分':'查看答案');
 reveal.title=answer?'返回题面 (空格)':'切换答案 (空格)';
 const canvas=$('.canvas');
 canvas.classList.toggle('zoom',zoom);
 $('#fit').setAttribute('aria-pressed',String(zoom));
 canvas.scrollTo(0,0);
}
function read(){
 $('#library').hidden=true;$('#reader').hidden=false;
 const index=results.indexOf(current);
 answer=false;zoom=false;
 const label=reference(current);
 $('#paper-title').innerHTML=esc(label)+'<span>'+esc(current.title)+'</span>';
 $('#paper-title').focus({preventScroll:true});
 document.title=label+' · '+current.title;
 $('#prev').disabled=index<=0;
 $('#next').disabled=index>=results.length-1;
 $('#counter').textContent=(index+1)+' / '+results.length;
 paint();
}
function render(){
 if(drawer.open)drawer.close();
 route=parse();results=selection();
 // Follow the same problem across the year and topic views without duplicating it.
 const pin=results.findIndex(q=>q.id===route.focus);
 if(pin>0)results.unshift(results.splice(pin,1)[0]);
 current=byId.get(route.item);
 if(current&&results.includes(current)){
  route.page=Math.floor(results.indexOf(current)/pageSize)+1;
  read();
 }else{
  current=null;route.item='';listing();
 }
}
function openItem(id){
 lastRow=id;scrollTop=window.scrollY;
 history.pushState({fromList:true},'',url(route.mode,{...values(),item:id}));
 render();
}
async function leave(){
 if(document.fullscreenElement)await document.exitFullscreen().catch(()=>{});
 if(history.state?.fromList){history.back();return}
 lastRow=current.id;scrollTop=0;
 update({item:''},true);
}
function advance(dir){
 const next=results[results.indexOf(current)+dir];
 if(next)update({item:next.id},true);
}
function toggle(){answer=!answer;zoom=false;paint()}
function resize(){
 zoom=!zoom;
 $('.canvas').classList.toggle('zoom',zoom);
 $('#fit').setAttribute('aria-pressed',String(zoom));
 $('.canvas').scrollTo(0,0);
}
$('#reader').addEventListener('error',e=>{
 if(e.target.matches('img'))e.target.parentElement.classList.add('error');
},true);
$('#prev').onclick=()=>advance(-1);
$('#next').onclick=()=>advance(1);
$('#teach').onclick=()=>related(current);
$('#print').onclick=()=>window.print();
$('#leave').onclick=leave;
$('#reveal').onclick=toggle;
$('#fit').onclick=resize;
$('#sheets').onclick=e=>{if(e.target.matches('img'))resize()};
$('#full').hidden=!document.fullscreenEnabled;
$('#full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{$('#full').hidden=true}
};
$('#catalog-open').onclick=catalog;
$('#close').onclick=()=>drawer.close();
drawer.addEventListener('click',e=>{
 const rect=drawer.getBoundingClientRect();
 if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom||e.target.closest('a[href^="#"]'))drawer.close();
});
$('#query').oninput=e=>{
 if(e.isComposing)return;
 const q=e.target.value.slice(0,160);
 const next={q,focus:'',year:'all',form:'',kind:route.kind==='class'?'class':'',page:1,unit:'',lesson:''};
 update(next,true);
};
$('#library').addEventListener('change',e=>{
 const key=e.target.dataset.filter, val=e.target.value;
 if(!key)return;
 if(key==='ed')update({lesson:'',unit:'',ed:val,page:1,year:'all',q:'',form:''});
 else if(key==='topic')update({lesson:val.includes('.')?val:'',unit:val.includes('.')?'':val,q:'',page:1,year:'all',form:'',kind:val&&countFor(items,val)===0?'class':route.kind==='class'?'class':''});
 else update({[key]:val,page:1,form:key==='year'?'':val});
});
$('#library').addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 const link=e.target.closest('a,button');
 if(!link)return;
 const d=link.dataset;
 if(d.item){e.preventDefault();openItem(d.item)}
 else if(d.more)related(byId.get(d.more));
 else if('kind' in d)update({kind:d.kind,form:['class','MCQ'].includes(d.kind)?'':route.form,year:d.kind==='class'?'all':route.year,page:1});
 else if(d.page)update({page:d.page});
 else if('clear' in d)update({page:1,kind:'',q:'',form:'',year:route.mode==='years'&&route.year!=='all'?route.year:'all'});
});
window.addEventListener('keydown',e=>{
 if(!current||drawer.open||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='ArrowLeft'){e.preventDefault();advance(-1)}
 if(e.key==='ArrowRight'){e.preventDefault();advance(1)}
 if(e.key==='Escape'&&!document.fullscreenElement){e.preventDefault();leave()}
 if(e.code==='Space'&&!e.repeat&&!e.target.closest('button,summary')){e.preventDefault();toggle()}
});
window.addEventListener('hashchange',()=>{
 if(!lastRow)window.scrollTo(0,0);
 render();
});
render();
})();
