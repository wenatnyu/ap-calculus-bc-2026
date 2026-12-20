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
// The two review courses keep their teaching order. The three books use
// their own chapter numbers, independent of the AP lesson numbers.
const sequences=['standard','long','barron','white','workbook','years','topics','mock'];
const books=sequences.slice(0,5);
const bookName=k=>categories[sequences.indexOf(k)];
const packetMode=k=>k==='standard'||k==='long';
const barronChapters=['函数','极限与连续','求导','微分的应用','不定积分','定积分','积分的几何应用','积分的其他应用','微分方程','数列与级数','综合选择题','综合解答题'];
const chapterLabel=(book,id)=>id==='6s'?'学期一':book==='long'&&id==='7'?'07–08':pad(id);
const chapterTitle=(book,id)=>{
 if(book==='long')return id==='6s'?'学期综合复习':id==='7'?'积分近似与基础积分':long[Number(id)];
 return (book==='barron'?barronChapters:standard)[Number(id)-1];
};
const chapterURL=u=>`../${isLong(u)?'long-':''}unit-${num(u)}-notes/index.html`;
const unique=list=>[...new Set(list)];
const sets=Object.fromEntries(books.map(k=>[k,window.BC_SETS.filter(q=>q.book===k)]));
const sourceYear=q=>q.source?.match(/\b(?:19|20)\d{2}\b/)?.[0]||'';
for(const q of window.BC_SETS){
 q.unit=String(q.unit);
 q.longTags=longKeys.filter(k=>toStd(k).some(s=>q.tags.includes(s)));
 q.year=Number(sourceYear(q));
 q.n=Number(q.number?.match(/\d+/)?.[0]);
 const keywords=[...q.tags,...q.longTags].map(k=>[k,describe(k),...lessons[k].slice(0,2),extra[k]||''].join(' '));
 q.text=norm([bookName(q.book),q.title,q.part,q.number,q.number?.startsWith('例')?'例题':'',q.source,q.edition,q.kind,q.after,q.kind==='订正'?'订正作业 corrective assignment':'',
   chapterTitle(q.book,q.unit),...keywords].join(' '));
 byId.set(q.id,q);
}
function matchesContext(q,from){
 if(!from)return true;
 if(q.chapters)return q.chapters.includes(unitOf(from));
 if(!q.tags.length&&q.book==='barron')return from==='L0';
 if(from.includes('.'))return (isLong(from)?q.longTags:q.tags).includes(from);
 return inUnit(q,from);
}
function contextLinks(from){
 if(!from)return '';
 const links=[...books,'mock'].map((b,i)=>{
  const matches=(b==='mock'?mock.items:sets[b]).filter(q=>matchesContext(q,from));
  if(!matches.length)return '';
  const label=['标准版复习','长课版复习','Barron’s','小白书','单元练习','模拟考试'][i];
  return `<a href="${url(b,{from})}">${label}<b>${matches.length}</b></a>`;
 }).join('');
 return links?`<div class="companion"><span>配套练习</span>${links}</div>`:'';
}
function bookRoute(mode,v){
 const text=v('q').slice(0,160);
 const validate=(key,field)=>sets[mode].some(q=>q[field]===v(key))?v(key):'';
 return {mode,c:validate('c','unit'),ver:validate('ver','edition'),part:validate('part','part'),kind:validate('kind','kind'),
  from:Object.hasOwn(lessons,v('from'))||Object.hasOwn(units,v('from'))?v('from'):'',
  item:v('item'),q:text,page:Math.max(1,parseInt(v('page'),10)||1),yr:/^(19|20)\d{2}$/.test(v('yr'))?v('yr'):''};
}
function bookResults(r,skip=''){
 return sets[r.mode].filter(q=>(!r.c||skip==='c'||q.unit===r.c)&&(!r.ver||skip==='ver'||q.edition===r.ver)&&
   (!r.part||skip==='part'||q.part===r.part)&&(!r.kind||skip==='kind'||q.kind===r.kind)&&(!r.yr||skip==='yr'||q.year===+r.yr)&&
   matchesContext(q,r.from)&&(!r.q||find(q,r.q)));
}
function bookIntro(){
 const r=route,b=r.mode,packet=packetMode(b),all=sets[b],countUnit=packet?'份':'题';
 const groups=unique(all.map(q=>q.unit)),listed=bookResults({...r,part:''},'c');
 const groupLink=c=>url(b,{...values(),c,page:1,part:''});
 let options=option('','全部章节',r.c);
 const chapters=groups.map(c=>{
  const n=listed.filter(q=>q.unit===c).length;
  const title=chapterTitle(b,c),label=chapterLabel(b,c);
  options+=option(c,label+' · '+title,r.c);
  return `<a class="unit-btn" href="${esc(groupLink(c))}"${attr(r.c===c)}><b>${label}</b>${esc(title)}<small>${n}</small></a>`;
 }).join('');
 const side=$('#side'),key=JSON.stringify(r);
 if(sideKey!==key){
  const pos=side.scrollTop;
  side.innerHTML=`<div class="side-title">${b==='barron'?'原书章节':'章节目录'}<span>${groups.length} 组</span></div><div class="tree book-tree">
   <a class="unit-btn" href="${esc(groupLink(''))}"${attr(!r.c)}>全部章节<small>${listed.length}</small></a>${chapters}</div>`;
  side.scrollTop=pos;
  const chosen=$('.unit-btn[aria-current]',side);
  if(chosen&&side.clientHeight){
   const distance=chosen.getBoundingClientRect().top-side.getBoundingClientRect().top;
   if(distance<54||distance>side.clientHeight-44)side.scrollTop+=distance-side.clientHeight*.4;
  }
  sideKey=key;
 }
 const heading=r.c?`<strong>${chapterLabel(b,r.c)}</strong>　${esc(chapterTitle(b,r.c))}`:bookName(b);
 const subtitles={standard:'15 套复习及配套订正',long:'暑期预习至第 11 章',barron:'按原书题号排列',white:'修订版与旧版分列',workbook:'分单元模拟题与真题'};
 const stats=r.c?bookName(b):subtitles[b];
 const ver=b==='white'?select('ver','小白书版本',option('','两版合看',r.ver)+['修订版','旧版'].map(v=>option(v,v,r.ver)).join('')):'';
 const types=unique(all.map(q=>q.kind));
 const filtered=bookResults(r,'kind');
 const kindButtons=['',...types].map(x=>{
  const off=x&&x!==r.kind&&!filtered.some(q=>q.kind===x);
  const text=({订正:'订正作业',复习:'复习',资料:'公式表'})[x]||x||'全部';
  return `<button data-kind="${esc(x)}" class="${x===r.kind?'active':''}" aria-pressed="${r.kind===x}" ${off?'disabled':''}>${esc(text)}</button>`;
 }).join('');
 const parts=unique(all.filter(q=>(!r.c||q.unit===r.c)&&(!r.ver||q.edition===r.ver)).map(q=>q.part).filter(Boolean));
 const sections=parts.length>1&&b!=='long'?select('part',b==='white'?'小节':'分组',option('',b==='white'?'全部小节':'全部分组',r.part)+parts.map(p=>option(p,p,r.part)).join('')):'';
 const years=unique(all.map(sourceYear).filter(Boolean)).sort().reverse();
 const yearsMenu=years.length>1?select('yr','题目来源年份',option('','全部年份',r.yr)+years.map(y=>option(y,y+' 年',r.yr)).join('')):'';
 let links='';
 if(b==='barron'&&r.c)links+=iconLink(`packets/barron-${pad(r.c)}.pdf`,'整章 PDF · 含解析');
 if(b==='workbook')links+='<button class="plain-link" data-appendix>附卷真题'+svg('next')+'</button>';
 if(r.c&&packet)links+=all.find(q=>q.unit===r.c).chapters.map(u=>iconLink(chapterURL(u),`第 ${num(u)} 章`)).join('');
 const from=r.from,lesson=from.includes('.');
 const context=from?`<div class="companion"><a href="${url('topics',lesson?{lesson:from}:{unit:from})}">${svg('back')}${describe(from)}${lesson?' · '+esc(lessons[from][0]):' · '+units[from]}</a><span>${packet?'本章复习':'相关题目'}</span><a href="#${b}">查看全库</a></div>`:'';
 return `<div class="mobile-select">${select('c','章节',options)}</div>
 <div class="bar"><div><h2>${heading}</h2><p class="sub">${stats}　·　${results.length} ${countUnit}</p></div><div class="bar-links">${links}</div></div>
 ${context}<div class="filters books"><div class="types" aria-label="题型">${kindButtons}</div>${ver}${sections}${yearsMenu}
 ${r.q||r.kind||r.part||r.yr||r.ver?'<button class="clear" data-clear>重置</button>':''}</div>`;
}
function setRef(q){
 const chapter=chapterLabel(q.book,q.unit);
 const name=({standard:'标准版',long:'长课版',white:'小白书 · '+q.edition,barron:'Barron’s',workbook:'单元练习'})[q.book];
 return [name,chapter,q.part,q.number|| (q.kind==='订正'?'订正作业':'')].filter(Boolean).join(' · ');
}
function setCard(q){
 const packet=!!q.pdf,chapter=chapterLabel(q.book,q.unit),white=q.book==='white';
 const href=url(q.book,{...values(),item:q.id});
 const part=q.kind==='订正'?q.part.replace('复习','订正'):q.part;
 const title=packet?part+' · '+q.title:q.title;
 const labels=packet?[q.after?'第 '+q.after+' 节后':'',q.q.length+' 页',q.note|| (q.a.length?'附答案':'')]:
   [q.edition,q.part,q.source];
 const left=packet?chapter:(q.number||'').replace(/^第\s*(\d+)\s*题$/,'Q$1').replace(/\s+/g,'');
 const small=q.kind==='订正'?'订正作业':q.kind;
 const isLongView=isLong(route.from);
 const tags=isLongView&&q.longTags.length?q.longTags:q.tags;
 const chips=packet?iconLink(q.pdf,q.note?'资料 PDF':'题目 PDF')+(q.answers?iconLink(q.answers,'答案 PDF'):''):
  tags.slice(0,2).map(k=>iconLink(notes(k),`${isLong(k)?'长 ':''}${num(k)} ${lessons[k][0]}`)).join('')+
  (tags.length>2?`<button class="more" data-more="${q.id}">+${tags.length-2}</button>`:'');
 if(!packet&&!route.c)labels.unshift('第 '+Number(q.unit)+' 章');
 if(white)labels.push('学生册 p. '+q.pageQ);
 return `<article class="entry set-entry${packet?' packet-entry':''}"><div class="ref"><b>${esc(left)}</b><small>${esc(small)}</small></div>
 <div class="info"><div class="meta">${labels.filter(Boolean).map(t=>'<span>'+esc(t)+'</span>').join('')}</div>
 <h3><a href="${esc(href)}" data-item="${q.id}" aria-label="${esc(setRef(q)+' · '+q.title)}">${esc(title)}</a></h3>
 ${chips?'<div class="chips">'+chips+'</div>':''}</div><span class="chevron">${svg('next')}</span></article>`;
}
function materialLinks(q){
 const chapters=q.chapters||[];
 const rows=chapters.map(u=>`<a class="jump" target="_blank" rel="noopener" href="${chapterURL(u)}"><b>${describe(u)}</b>${units[u]}${svg('arrow')}</a>`).join('');
 const topics=chapters.map(u=>`<a class="jump" href="${url('topics',{unit:u})}"><b>${describe(u)}</b>${units[u]}${svg('next')}</a>`).join('');
 showDrawer('关联讲义',rows+'<h3 class="group-label">07 · 本章习题</h3>'+topics);
}
function appendix(){
 showDrawer('练习册附卷 · 历年解答题',[2018,2019,2021,2022].map(y=>
 `<a class="resource" href="${url('years',{year:y,kind:'FRQ'})}"><b>${y}</b>AP Calculus BC · FRQ${svg('next')}</a>`).join(''));
}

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
 const mode=sequences.includes(name)?name:sequences[Number(name)-1]||'years';
 const p=new URLSearchParams(query), v=k=>p.get(k)||'';
 if(mode==='mock')return mock.parse(v);
 if(books.includes(mode))return bookRoute(mode,v);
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
  if(/^\d{1,3}$/.test(word)){
   if(q.pdf)return q.chapters.includes((q.book==='long'?'L':'')+Number(word));
   return q.n===Number(word)||(q.book==='white'&&Number(q.source.match(/(?:MCQ|FRQ) (\d+)/)?.[1])===Number(word));
  }
  if(/^\d{4}$/.test(word))return q.year===Number(word);
  if(q.pdf&&/^l?\d+\.\d+$/.test(word))return q.chapters.includes(unitOf(word.toUpperCase()))||q.chapters.includes('L'+unitOf(word));
  if(/^l?\d+\.\d+$/.test(word))return [...q.tags,...q.longTags].includes(word.toUpperCase());
  if(word==='b'&&!q.book)return q.b;
  if(word==='q')return true;
  return q.text.includes(norm(word));
 });
}
function selection(){
 if(route.mode==='mock')return mock.results(route);
 if(books.includes(route.mode))return bookResults(route);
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
 if(route.mode==='mock'){sideKey='';return mock.intro(route,results.length)}
 if(books.includes(route.mode))return bookIntro();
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
 ${contextLinks(k||r.unit)}<div class="filters"><div class="types" aria-label="题型">${byType}</div>
 ${yearMode||isClass?'':yearChoice()}${withB?select('form','试卷',option('','全部卷别',r.form)+option('main','常规卷',r.form)+option('B','Form B',r.form)):''}
 ${r.q||r.form||(!yearMode&&r.year!=='all')?'<button class="clear" data-clear>重置</button>':''}</div>`;
}
function reference(q){
 if(q.paper)return mock.reference(q);
 if(q.book)return setRef(q);
 if(q.exercise)return `课堂练习 · ${q.tags[0]} · 第 ${q.n} 题`;
 return `${q.year}${q.b?' Form B':''} · ${q.kind} ${q.n}`;
}
function card(q){
 if(q.paper)return mock.card(q,route);
 if(q.book)return setCard(q);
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
 document.title=bookName(r.mode)+' · AP Calculus BC';
 $('#query').placeholder=packetMode(r.mode)?'搜章节、主题、资料':'搜年份、题号、知识点';
 $$('.views a').forEach(a=>a.dataset.mode===r.mode?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 if($('#query').value!==r.q)$('#query').value=r.q;
 const overview=r.mode==='mock'&&mock.overview(r);
 const max=overview?1:Math.max(1,Math.ceil(results.length/pageSize));
 $('#content').classList.toggle('single-paper',r.mode==='years'&&results.length<=6);
 r.page=Math.min(max,r.page);
 $('#listing').innerHTML=intro();
 const from=(r.page-1)*pageSize;
 $('#rows').innerHTML=overview?mock.index():results.slice(from,from+pageSize).map(card).join('')||(books.includes(r.mode)||r.mode==='mock'?
  `<div class="empty"><h3>当前筛选下没有结果</h3><p>试试其他章节或搜索词。</p><a class="plain-link" href="#${r.mode}">查看全部</a></div>`:
  `<div class="empty"><h3>当前筛选下没有题目</h3><p>${r.lesson?'可试试本节课堂练习，或返回本章查看其他知识点。':'可调整题型、卷别或搜索词。'}</p>
  ${r.lesson?`<a class="plain-link" href="${url('topics',{lesson:r.lesson,kind:'class'})}">本节课堂练习</a> `:''}<a class="plain-link" href="${r.mode==='years'?openYear('all'):url('topics',{unit:unitOf(r.lesson||r.unit)})}">${r.lesson?'全章试题':'清除筛选'}</a></div>`);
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
 if(q.chapters)return materialLinks(q);
 if(q.book&&!q.tags.length){
  showDrawer('预备知识',iconLink(chapterURL('L0'),'长课版 · 预备知识','book')+
   '<a class="resource" href="#topics?unit=L0">预备知识练习'+svg('next')+'</a>');
  return;
 }
 const chapter=(title,keys)=>keys.length?`<h3 class="group-label">${title}</h3>`+keys.map(k=>
  `<a class="jump" href="${notes(k)}" target="_blank" rel="noopener"><b>${num(k)}</b>${esc(lessons[k][0])}${svg('arrow')}</a>`).join(''):'';
 const year=q.exercise||q.book?'':`<a class="resource" href="${url('years',{year:q.year,focus:q.id})}"><b>06</b>${q.year} 年全部试题${svg('next')}</a>`;
 const links=q.tags.map(k=>`<a class="jump" href="${url('topics',{lesson:k,focus:q.book?'':q.id,kind:q.exercise?'class':''})}"><b>${k}</b>${esc(lessons[k][0])}${svg('next')}</a>`).join('');
 showDrawer('关联讲义',year+chapter('标准版 · 新标签页打开',q.tags)+chapter('长课版 · 新标签页打开',q.longTags)+
   '<h3 class="group-label">07 · 同考点习题</h3>'+links);
}
function catalog(){
 showDrawer('习题库分类',categories.map((title,i)=>{
  return `<a class="resource" href="#${sequences[i]}"><b>${pad(i+1)}</b>${esc(title)}${svg('next')}</a>`;
 }).join(''));
}
let sheetPage=0,questionPage=0;
// Some reviews begin with a syllabus or put several problems on a single
// page. Their answer files follow the problem numbers, not the page count.
function keyRange(q,page){
 const first=q.pairs?.[page]??Math.min(page+1,q.a.length);
 const end=q.pairs?.[page+1]||q.a.length+1;
 return [first,q.pairs?Math.max(first,end-1):first];
}
function paint(){
 const q=current;
 let blocks='',source='';
 const mode=answer?'a':'q';
 const menu=$('#sheet-page'),pdf=$('#paper-pdf');
 const outline=q.pdf&&!answer&&q.pairs?.[sheetPage]===0;
 menu.hidden=!q.pdf||q[mode].length<2;
 pdf.hidden=!q.pdf;
 $('#sheet-back').hidden=$('#sheet-forward').hidden=menu.hidden;
 $('#reader').classList.toggle('packet',!!q.pdf);
 if(q.paper){
   blocks=mock.body(q,answer);
   source=[reference(q),mock.calcText(q),answer?(q.why?'本站推导 · 非原卷答案':'原书解析'):''].filter(Boolean).join('　·　');
 }else if(q.book){
   const title=answer?'解答':'题面',seq=q[mode];
   let files=seq;
   if(q.pdf){
    sheetPage=Math.max(0,Math.min(sheetPage,seq.length-1));
    files=[seq[sheetPage]];
    $('#sheet-back').disabled=sheetPage===0;
    $('#sheet-forward').disabled=sheetPage===seq.length-1;
    menu.innerHTML=seq.map((_,i)=>option(i,(i+1)+' / '+seq.length+' 页',sheetPage)).join('');
    pdf.href=(answer?q.answers:q.pdf)+'#page='+(sheetPage+1);
    source=[bookName(q.book),q.kind==='订正'?'订正作业':q.part,answer?'参考答案':q.note||'题目',`第 ${sheetPage+1} / ${seq.length} 页`].join(' · ');
    if(q.pairs){
     const [start,end]=keyRange(q,answer?questionPage:sheetPage);
     if(start&&start!==end)source+=`　·　本页对应答案第 ${start}–${end} 页`;
    }
   }else{
    source=[bookName(q.book),q.edition,q.source,`${title} p. ${answer?q.pageA:q.pageQ}`].filter(Boolean).join(' · ');
   }
   const small=answer&&q.book==='workbook'&&q.kind==='MCQ';
   blocks=`<div class="sheet collection-sheet${small?' key-only':''}">`+files.map((file,i)=>
    `<img src="sheets/${file}.webp" alt="${esc(setRef(q))} · ${title} ${i+1} / ${files.length}">`).join('')+'</div>';
 }else if(q.exercise){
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
 if(q.book)fitCollection();
 const reveal=$('#reveal');
 reveal.disabled=q.paper?!mock.answerable(q):!!q.book&&(!q.a.length||outline);
 reveal.setAttribute('aria-pressed',String(answer));
 reveal.innerHTML=svg(answer?'book':'eye')+(answer?'返回题面':q.paper?(q.why?'参考解答':'查看答案'):q.derived?'参考解答':q.kind==='FRQ'&&q.year>=2003&&q.edition!=='小白书选编'?'查看评分':'查看答案');
 if(q.book&&answer)reveal.innerHTML=svg('book')+'返回题面';
 if(q.book&&!answer)reveal.innerHTML=reveal.disabled?(outline?'考点提要':esc(q.note||'无单独答案')):svg('eye')+'查看答案';
 reveal.title=reveal.disabled?reveal.textContent:answer?'返回题面 (空格)':'切换答案 (空格)';
 const canvas=$('.canvas');
 canvas.classList.toggle('zoom',zoom);
 $('#fit').setAttribute('aria-pressed',String(zoom));
 canvas.scrollTo(0,0);
}
function read(){
 $('#library').hidden=true;$('#reader').hidden=false;
 const index=results.indexOf(current);
 answer=false;zoom=false;sheetPage=0;questionPage=0;
 const label=reference(current);
 const compactLabel=current.paper?mock.fmt(current):current.book?[chapterLabel(current.book,current.unit),
   current.pdf?(current.kind==='订正'?current.part.replace('复习','订正'):current.part):current.number].join(' · '):label;
 $('#paper-title').dataset.compact=compactLabel;
 $('#paper-title').innerHTML=esc(label)+'<span>'+esc(current.title)+'</span>';
 $('#paper-title').focus({preventScroll:true});
 document.title=label+' · '+current.title;
 $('#prev').disabled=index<=0;
 $('#next').disabled=index>=results.length-1;
 $('#counter').textContent=(index+1)+' / '+results.length;
 paint();
}
function render(){
 mock.refresh();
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
function toggle(){
 if($('#reveal').disabled)return;
 if(current.pdf){
  if(!answer){
   questionPage=sheetPage;
   sheetPage=keyRange(current,questionPage)[0]-1;
  }else sheetPage=questionPage;
 }
 answer=!answer;zoom=false;paint();
}
$('#sheet-page').onchange=e=>{sheetPage=Number(e.target.value);paint()};

// Keep cross-page fragments at a common scale. The fit view reserves
// space for the toolbar and source line, including on a small screen.
function fitCollection(){
 const canvas=$('.canvas'),sheet=$('#sheets .collection-sheet');
 if(!sheet||!canvas.clientHeight)return;
 fitSheet(sheet,canvas.clientHeight-2*parseFloat(getComputedStyle(canvas).paddingTop)
  -$('#sheets .source').offsetHeight-($('#sheets .caution')?.offsetHeight||0)-22);
}
function fitSheet(sheet,height){
 if(!sheet||sheet.classList.contains('key-only'))return;
 const pictures=$$('img',sheet);
 if(!pictures.length||pictures.some(pic=>!pic.naturalWidth))return;
 const style=getComputedStyle(sheet);
 const available=height-2*parseFloat(style.paddingTop)-(pictures.length-1)*parseFloat(style.rowGap);
 const scale=Math.min(1.35,Math.max(90,available)/pictures.reduce((n,img)=>n+img.naturalHeight,0),
    (sheet.clientWidth-2*parseFloat(style.paddingLeft))/Math.max(...pictures.map(img=>img.naturalWidth)));
 for(const pic of pictures)pic.style.setProperty('--display-width',Math.floor(scale*pic.naturalWidth)+'px');
}
$('#sheets').addEventListener('load',fitCollection,true);
window.addEventListener('resize',fitCollection);
function stepSheet(dir){
 if(!current?.pdf)return;
 const n=sheetPage+dir;
 if(n<0||n>=current[answer?'a':'q'].length)return;
 sheetPage=n;paint();
}
$('#sheet-back').onclick=()=>stepSheet(-1);
$('#sheet-forward').onclick=()=>stepSheet(1);
function resize(){
 zoom=!zoom;
 $('.canvas').classList.toggle('zoom',zoom);
 $('#fit').setAttribute('aria-pressed',String(zoom));
 $('.canvas').scrollTo(0,0);
 if(!zoom)fitCollection();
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
 if(books.includes(route.mode)||route.mode==='mock'){update({q,page:1},true);return}
 const next={q,focus:'',year:'all',form:'',kind:route.kind==='class'?'class':'',page:1,unit:'',lesson:''};
 update(next,true);
};
$('#library').addEventListener('change',e=>{
 const key=e.target.dataset.filter, val=e.target.value;
 if(!key)return;
 if(route.mode==='mock'){mock.change(key,val);return}
 if(books.includes(route.mode)){
  const next={[key]:val,page:1};
  if(key==='ver'||key==='c')next.part='';
  update(next);return;
 }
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
 else if('appendix' in d)appendix();
 else if(route.mode==='mock'&&mock.action(d))return;
 else if(books.includes(route.mode)&&'clear' in d)update({q:'',ver:'',part:'',yr:'',kind:'',page:1});
 else if(books.includes(route.mode)&&'kind' in d)update({kind:d.kind,page:1});
 else if('kind' in d)update({kind:d.kind,form:['class','MCQ'].includes(d.kind)?'':route.form,year:d.kind==='class'?'all':route.year,page:1});
 else if(d.page)update({page:d.page});
 else if('clear' in d)update({page:1,kind:'',q:'',form:'',year:route.mode==='years'&&route.year!=='all'?route.year:'all'});
});
window.addEventListener('keydown',e=>{
 if(!current||drawer.open||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.target.matches('select'))return;
 if(current.pdf&&(e.key==='ArrowUp'||e.key==='ArrowDown')){
  e.preventDefault();stepSheet(e.key==='ArrowUp'?-1:1);return;
 }
 if(e.key==='ArrowLeft'){e.preventDefault();advance(-1)}
 if(e.key==='ArrowRight'){e.preventDefault();advance(1)}
 if(e.key==='Escape'&&!document.fullscreenElement){e.preventDefault();leave()}
 if(e.code==='Space'&&!e.repeat&&!e.target.closest('button,summary')){e.preventDefault();toggle()}
});
window.addEventListener('hashchange',()=>{
 if(!lastRow)window.scrollTo(0,0);
 render();
});
const mock=window.createBCMock({$,$$,esc,svg,url,byId,units,lessons,longKeys,toStd,describe,notes,norm,find,matchesContext,
 option,select,attr,iconLink,math,extra,update,fitSheet,state:()=>route});
render();
})();
