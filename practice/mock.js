'use strict';
// Each book keeps its printed section boundaries, numbering and time limits.
window.createBCMock = function({$,$$,esc,svg,url,byId,units,lessons,longKeys,toStd,describe,notes,norm,find,matchesContext,
 option,select,attr,iconLink,math,extra,update,fitSheet,state}){
 const papers=window.BC_MOCKS;
 const byPaper=new Map(papers.map(p=>[p.id,p]));
 const items=papers.flatMap(p=>p.items);
 const unique=list=>[...new Set(list)];
 const groupLabels={full:'整卷模考',mcq:'原创选择题',diagnostic:'诊断测验'};
 const secId=q=>q.kind+q.part;
 const secLabel=q=>q.part?`${q.kind} ${q.part}`:(q.kind==='MCQ'?'选择题':'简答题');
 const calcText=q=>!q.part?'按题目要求':q.calc?'可用计算器':'不用计算器';
 const fmt=q=>`${secLabel(q)} · Q${q.number}`;
 const answerable=q=>!!(q.a.length||q.why);
 for(const p of papers){
  p.total=p.minutes.reduce((a,b)=>a+b,0);
  p.sections=p.minutes.map((min,i)=>{
   const id=unique(p.items.map(secId))[i],questions=p.items.filter(q=>secId(q)===id);
   return {id,min,questions,first:questions[0]};
  });
  for(const q of p.items){
   q.book='mock';q.paper=p.id;q.n=Number(q.number);
   q.year=Number(p.group.match(/\d{4}/)?.[0])||0;
   q.longTags=longKeys.filter(k=>toStd(k).some(s=>q.tags.includes(s)));
   const terms=[...q.tags,...q.longTags].map(k=>[k,describe(k),...lessons[k].slice(0,2),extra[k]||''].join(' '));
   q.text=norm([q.title,p.group,p.name,p.short,secLabel(q),calcText(q),...terms].join(' '));
   byId.set(q.id,q);
  }
 }
 function parse(v){
  const from=v('from');
  return {mode:'mock',c:byPaper.has(v('c'))?v('c'):'',item:v('item'),q:v('q').slice(0,160),
   from:Object.hasOwn(lessons,from)||Object.hasOwn(units,from)?from:'',
   kind:['MCQ','FRQ'].includes(v('kind'))?v('kind'):'',
   part:['A','B'].includes(v('part'))?v('part'):'',
   tool:['yes','no'].includes(v('tool'))?v('tool'):'',
   page:Math.max(1,parseInt(v('page'),10)||1)};
 }
 const overview=r=>!r.c&&!r.q&&!r.from&&!r.kind&&!r.part&&!r.tool;
 function results(r){
  return (r.c?byPaper.get(r.c).items:items).filter(q=>
    (!r.kind||r.kind===q.kind)&&(!r.part||r.part===q.part)&&
    (!r.tool||(q.part&&q.calc===(r.tool==='yes')))&&matchesContext(q,r.from)&&(!r.q||find(q,r.q.replace(/\b5\s+steps?\b/ig,'5steps'))));
 }
 function paperSelection(r,c){
  const exam=byPaper.get(c)?.type!=='diagnostic';
  return {c,from:r.from,q:r.q,kind:r.kind,part:exam?r.part:'',tool:exam?r.tool:''};
 }
 function nav(r){
  const dest=c=>url('mock',paperSelection(r,c));
  const name=p=>p.group+' · '+p.name;
  const available=papers.filter(p=>!r.from||p.items.some(q=>matchesContext(q,r.from)));
  let options=option('','全部试卷',r.c),lastGroup='';
  const links=available.map(p=>{
   const diagnostic=p.type==='diagnostic',group=diagnostic?groupLabels.diagnostic:p.group;
   const prefix=lastGroup===group?'':`<div class="years-head">${esc(group)}</div>`;
   lastGroup=group;
   const count=r.from?p.items.filter(q=>matchesContext(q,r.from)).length:p.items.length;
   options+=option(p.id,name(p),r.c);
   return prefix+`<a class="unit-btn" href="${dest(p.id)}"${attr(p.id===r.c)}>${diagnostic?esc(p.group.replace('5 Steps · ',''))+' 版':esc(p.name)}<small>${count}</small></a>`;
  }).join('');
  const side=$('#side'),old=side.scrollTop;
  side.innerHTML=`<div class="side-title">${svg('list')}试卷目录<span>${available.length} 份</span></div><div class="tree mock-tree">
   <a class="unit-btn" href="${dest('')}"${attr(!r.c)}>全部试卷<small>${available.length}</small></a>${links}</div>`;
  side.scrollTop=old;
  const current=$('[aria-current]',side);
  if(current&&side.clientHeight){
   const delta=current.getBoundingClientRect().top-side.getBoundingClientRect().top;
   if(delta<50||delta>side.clientHeight-42)side.scrollTop+=delta-side.clientHeight*.45;
  }
  return `<div class="mobile-select">${select('c','选择试卷',options)}</div>`;
 }
 const downloads=p=>iconLink(p.qpdf,'试卷 PDF')+(p.apdf?iconLink(p.apdf,p.id==='xdf'?'参考解答 PDF':'解析 PDF'):'');
 const title=p=>`${esc(p.group)} · ${esc(p.name)}`;
 // Pick one representative exercise from each paper for the catalogue.
 const coverTopic={
  's24-1':'7.3','s24-2':'9.6','bar-1':'5.8','bar-2':'8.7','bar-3':'10.11',
  's14-1':'6.2','s14-2':'7.9','s14-3':'8.4','pet-3':'9.5','pet-4':'3.2',
  xdf:'9.9','own-1':'9.1','own-2':'9.6','s24-d':'8.11','s14-d':'7.5'
 };
 function index(){
  return Object.entries(groupLabels).map(([type,label])=>{
   const group=papers.filter(p=>p.type===type);
   return `<section class="mock-group" data-group="${type}"><h3>${label}<small>${group.length} 份</small></h3><div class="mock-covers">`+
    group.map(p=>`<a href="${url('mock',{c:p.id})}" class="mock-cover"><span>${esc(p.group)}</span>
      <strong>${esc(p.name)}</strong>${window.BCSketches.mini(p.items.find(q=>q.tags[0]===coverTopic[p.id])||p.items[0])}
      <small>${p.total?p.total+' 分钟':'不限时'}　·　${p.items.length} 题</small></a>`).join('')+'</div></section>';
  }).join('');
 }
 function intro(r,total){
  const chosen=byPaper.get(r.c),home=overview(r),from=r.from;
  const headline=chosen?title(chosen):home?'模拟考试':from?'同考点模拟题':'模拟题检索';
  const sub=home?`${papers.filter(p=>p.type==='full').length} 套整卷 · ${papers.length} 份资料 · ${items.length} 题`:
   [from&&!chosen?describe(from):'',chosen?.total?`原卷 ${chosen.total} 分钟`:'',`${total} 题`,chosen?.type==='diagnostic'?'独立诊断 · 不限时':'',
    chosen?.id==='xdf'?'另附本站推导解答':''].filter(Boolean).join('　·　');
  let html=(home?'':nav(r))+`<div class="bar"><div><h2>${headline}</h2><p class="sub">${sub}</p></div>
   <div class="bar-links">${chosen?downloads(chosen):''}</div></div>`;
  if(home)return html;
  const lesson=from.includes('.');
  if(from)html+=`<div class="companion"><a href="${url('topics',lesson?{lesson:from}:{unit:from})}">${svg('back')}${describe(from)} · ${esc(lesson?lessons[from][0]:units[from])}</a><a href="${url('mock',{c:r.c})}">查看整卷目录</a></div>`;
  if(chosen&&!from){
   if(chosen.sections.length){
    const controls=chosen.sections.map(s=>`<button data-start="${s.id}">${sectionLabel(chosen,s)}</button>`).join('');
    html+=`<details class="timed"><summary>${svg('next')}分段计时 <small>按原卷规则</small></summary><div>${controls}</div></details>`;
   }
   if(chosen.pair)html+=`<div class="companion">原卷推荐搭配<a href="${url('years',{year:chosen.pair,kind:'FRQ'})}">${chosen.pair} 年 FRQ${svg('next')}</a></div>`;
   if(chosen.type==='diagnostic')html+=`<p class="exam-note">${esc(chosen.note)}</p>`;
   if(chosen.id.startsWith('bar-'))html+='<p class="exam-note">原书引用的 AB 卷解法已附在逐题答案和解析 PDF 末尾。</p>';
  }
  const kinds=[['','全部'],['MCQ','MCQ'],['FRQ',chosen?.type==='diagnostic'?'简答题':'FRQ']];
  const available=results({...r,kind:''});
  const filters=kinds.map(([k,t])=>`<button data-kind="${k}" class="${r.kind===k?'active':''}" aria-pressed="${r.kind===k}" ${k&&r.kind!==k&&!available.some(q=>q.kind===k)?'disabled':''}>${t}</button>`).join('');
  const part=select('part','试卷分部',option('','全部分部',r.part)+['A','B'].map(t=>option(t,'Part '+t,r.part)).join(''));
  const calc=select('tool','计算器规则',option('','计算器规则',r.tool)+option('yes','可用计算器',r.tool)+option('no','不用计算器',r.tool));
  return html+`<div class="filters mock-filters"><div class="types">${filters}</div>${chosen?.type==='diagnostic'?'':part+calc}
   ${r.q||r.kind||r.tool||r.part?'<button class="clear" data-clear>重置</button>':''}</div>`;
 }
 const reference=q=>byPaper.get(q.paper).short+' · '+fmt(q);
 function card(q,r){
  const heading=byPaper.get(q.paper),link=url('mock',{...r,item:q.id});
  const keys=r.from.startsWith('L')&&q.longTags.length?q.longTags:q.tags;
  const chips=keys.slice(0,2).map(k=>iconLink(notes(k),`${k.startsWith('L')?'长 ':''}${k.replace(/^L/,'')} ${lessons[k][0]}`)).join('');
  const meta=[r.c?'':heading.short,calcText(q),q.caution?'附说明':''].filter(Boolean).join('　·　');
  return `<article class="entry set-entry"><div class="ref" data-type="${esc(q.kind)}"><b>Q${esc(q.number)}</b><small>${secLabel(q)}</small></div>
  <div class="info"><div class="meta">${esc(meta)}</div><h3><a href="${esc(link)}" data-item="${q.id}" aria-label="${esc(reference(q)+' · '+q.title)}">${esc(q.title)}</a></h3>
  <div class="chips">${chips}${keys.length>2?`<button class="more" data-more="${q.id}">+${keys.length-2}</button>`:''}</div></div>
  ${window.BCSketches.mini(q)}</article>`;
 }
 function body(q,answer){
  const caution=answer&&q.caution?`<p class="caution">${math(q.caution)}</p>`:'';
  if(answer&&q.why){
   const lines=q.why.split('\n').map(x=>`<p>${math(x)}</p>`).join('');
   return caution+`<article class="sheet class-card mock-explanation"><b>参考解答${q.key?' · '+esc(q.key):''}</b>${lines}${q.id==='m-xdf-FRQ-5'?solutionPlot():''}</article>`;
  }
  return caution+`<div class="sheet collection-sheet">`+q[answer?'a':'q'].map((file,i)=>
   `<img src="mock/${file}.webp" alt="${esc(reference(q))} · ${answer?'解析':'原题'} ${i+1}">`).join('')+'</div>';
 }
 function solutionPlot(){
  const line=(a,b)=>'M'+a.join(' ')+'L'+b.join(' ');
  const graph=f=>Array.from({length:421},(_,i)=>{const x=i/100-2.1;return (i?'L':'M')+(230+100*x)+' '+(220-66*f(x))}).join('');
  return `<svg class="solution-plot" viewBox="0 0 540 434" role="img" aria-label="过 (0,1) 的直线与过 (0,-1) 的指数曲线">
   <defs><clipPath id="bounds5"><rect x="10" y="10" width="440" height="410"/></clipPath></defs>
   <g stroke="#8eaec6" stroke-width="1"><path d="${line([12,220],[472,220])} ${line([230,12],[230,416])}"/></g>
   <g stroke-width="3" fill="none" clip-path="url(#bounds5)"><path stroke="#195abe" d="${graph(x=>2*x+1)}"/><path stroke="#bd6027" d="${graph(x=>2*x+1-2*Math.exp(2*x))}"/></g>
   <g stroke="none" fill="#113e69" font-size="18"><text x="480" y="226">x</text><text x="212" y="22">y</text>
   <circle cx="230" cy="154" r="4" fill="#195abe"/><circle cx="230" cy="286" r="4" fill="#bd6027"/>
   <text x="240" y="166">(0, 1)</text><text x="245" y="287">(0, −1)</text></g></svg>`;
 }
 function change(key,val){
  if(key==='c')location.hash=url('mock',paperSelection(state(),val));
  else update({[key]:val,page:1});
 }
 function action(d){
  if(d.start)start(byPaper.get(state().c),d.start);
  else if('kind' in d)change('kind',d.kind);
  else if('clear' in d)update({q:'',kind:'',part:'',tool:'',page:1});
  else return false;
  return true;
 }

 // Optional timed practice is scoped to a single printed part. The clock
 // uses a deadline so that switching tabs never pauses a running attempt.
 const dialog=$('#timed-exam'),memory=new Map();
 let session,timer;
 const storageKey=(p,s)=>'bc.part.v1.'+p.id+'.'+s.id;
 function getAttempt(p,s){
  const name=storageKey(p,s);
  if(memory.has(name))return memory.get(name);
  try{return JSON.parse(sessionStorage.getItem(name))||memory.get(name)}catch{return memory.get(name)}
 }
 function sectionLabel(p,s){
  const a=getAttempt(p,s);
  const caption=a?(a.done||a.deadline<=Date.now()?'查看结果':'继续作答'):s.min+'′';
  return `<strong>${secLabel(s.first)}<i>${caption}</i></strong>
    <span>${s.questions.length} 题 · ${calcText(s.first)}${a?' · '+s.min+'′':''}</span>`;
 }
 function save(){
  const {paper,section,attempt}=session,key=storageKey(paper,section);
  memory.set(key,attempt);
  try{sessionStorage.setItem(key,JSON.stringify(attempt))}catch{}
 }
 function start(paper,id){
  const section=paper.sections.find(s=>s.id===id);
  if(!section)return;
  const attempt=getAttempt(paper,section);
  session={paper,section,attempt,screen:attempt?(attempt.done?'summary':'work'):'intro',zoom:false};
  showExam();dialog.showModal();tick();
  clearInterval(timer);timer=setInterval(tick,500);
 }
 function begin(){
  session.attempt={answers:{},cursor:0,deadline:Date.now()+session.section.min*60000,done:false};
  save();showScreen('work');
 }
 function showScreen(screen){session.screen=screen;session.zoom=false;showExam()}
 function tick(){
  if(!session?.attempt||session.attempt.done)return;
  const remain=Math.ceil((session.attempt.deadline-Date.now())/1000);
  if(remain<=0){finish(true);return}
  const clock=$('[data-clock]',dialog);
  if(clock){
   clock.textContent=String(Math.floor(remain/60)).padStart(2,'0')+':'+String(remain%60).padStart(2,'0');
   clock.classList.toggle('urgent',remain<=300);
  }
 }
 function finish(timeout){
  session.attempt.done=true;session.attempt.timeout=timeout;
  save();showScreen('summary');
 }
 function grade(q,choice){
  if(q.kind!=='MCQ'||!q.key||q.caution&&!q.accepted)return 'manual';
  return !choice?'miss':(q.accepted||[q.key]).includes(choice)?'correct':'wrong';
 }
 const act=(key,label,primary=false,disabled=false)=>`<button data-act="${key}" class="${primary?'primary':''}" ${disabled?'disabled':''}>${label}</button>`;
 function showExam(){
  const {paper,section,attempt,screen,zoom}=session;
  const {questions,first,min}=section;
  const answers=attempt?.answers||{},done=attempt?.done;
  const mc=first.kind==='MCQ',i=attempt?.cursor||0,q=questions[i];
  const answered=questions.filter(x=>answers[x.id]).length;
  const stats=questions.map(x=>grade(x,answers[x.id]));
  const manual=stats.filter(x=>x==='manual').length;
  const statsText=`已${mc?'作答':'标记'} ${answered} / ${questions.length}`;
  const nav=questions.map((x,j)=>{
    const val=answers[x.id]||'';
    const css=done?stats[j]:val?'marked':'';
    const marker=!done?(val||'–'):({correct:'✓',wrong:'×',miss:'–',manual:'自评'})[css];
    return `<button class="${css}" data-pos="${j}" aria-label="第 ${x.number} 题 · ${marker}">${esc(x.number)}<small>${marker}</small></button>`;
  }).join('');
  const badge=`${secLabel(first)} · ${calcText(first)}`;
  let main='',bottom='';
  if(screen==='intro'||screen==='restart'){
   main=`<section class="exam-box"><p>${title(paper)}</p><h2>${badge}</h2>
   <strong>${questions.length} 题　·　${min} 分钟</strong>
   <p>${mc?'点击选项作答，可在答题卡里返回任意题。交卷后核对选择题。':'请在纸上写出解答，逐题标记完成。交卷后对照解析自行评分。'}</p>
   <p>离开试卷后计时继续。到时自动交卷，作答仅保留在当前标签页。</p>
   ${screen==='restart'?'<p>重新开始会替换本次结果。</p>':''}</section>`;
   bottom=act(screen==='intro'?'close':'summary','取消')+act('begin',screen==='intro'?'开始计时':'重新开始',true);
  }else if(['sheet','summary','confirm'].includes(screen)){
   const summary=mc?`答对 ${stats.filter(x=>x==='correct').length} / ${questions.length-manual}${manual?'　·　另有 '+manual+' 题需自评':''}`:statsText;
   main=`<section class="exam-box"><p>${badge}</p><h2>${done?(attempt.timeout?'时间到，已交卷':'已交卷'):screen==='confirm'?'确认交卷？':'答题卡'}</h2>
    <strong>${done?summary:statsText}</strong>
    <p>${done?'点题号查看原题和解析。'+(mc?'未答题以横线标记。':'请对照解析给自己的书面步骤评分。'):screen==='confirm'?'交卷后本次作答将锁定。':'点题号切换题目。'}</p>
    <div class="answer-grid">${nav}</div></section>`;
   bottom=done?act('restart','再练一次')+act('review','逐题核对',true):
    act('work','继续答题')+(screen==='confirm'?act('finish','确认交卷',true):act('confirm','交卷',true));
  }else{
   const answer=screen==='solution',pick=answers[q.id];
   const controls=mc?'ABCDE'.slice(0,q.choices).split('').map(letter=>`<button data-choice="${letter}" aria-pressed="${pick===letter}">${letter}</button>`).join(''):
     `<button data-choice="✓" aria-pressed="${!!pick}">${pick?'✓ 已写完':'标记完成'}</button>`;
   const result=mc?`你的选择　${esc(pick||'未答')}${q.key?'　·　'+(q.why?'参考':'原书')+'答案　'+esc(q.accepted?.join(' 或 ')||q.key):''}`:'对照解析自评';
   main=`<div class="exam-body${zoom?' enlarged':''}"><div class="exam-paper"><div class="exam-id"><b>Q${esc(q.number)}</b>${badge}${done?window.BCSketches.mini(q):''}
   ${act('zoom',zoom?'适合窗口':'放大')}</div>${body(q,answer)}</div></div>`;
   bottom=`<div class="exam-actions">${act(done?'summary':'sheet',done?'结果':'答题卡')}<small>${i+1} / ${questions.length}</small></div>
   <div class="exam-options">${done?(answer?`<span>${result}</span>`:'')+act(answer?'question':'solution',answer?'返回原题':'查看答案',true):controls}</div>
   <div class="exam-actions">${act('prev','上一题',false,i===0)}${i+1===questions.length?act(done?'summary':'confirm',done?'结果':'交卷',true):act('next','下一题',true)}</div>`;
  }
  dialog.innerHTML=`<header><h2 id="exam-title">${esc(paper.short)} · ${secLabel(first)}</h2>
   ${attempt&&!done?'<strong data-clock></strong>':''}${act('close','关闭')}</header>
   <main>${main}</main><footer>${bottom}</footer>`;
  tick();
 }
 dialog.addEventListener('click',e=>{
  const btn=e.target.closest('button');if(!btn||!session)return;
  const {act:key,pos,choice}=btn.dataset;
  const {attempt,section}=session;
  if(key==='close'){dialog.close();return}
  if(key==='begin'){begin();return}
  if(attempt&&!attempt.done&&Date.now()>=attempt.deadline){finish(true);return}
  if(key==='finish'){finish(false);return}
  if(key==='zoom'){session.zoom=!session.zoom;showExam();return}
  if(choice&&!attempt.done){
   const id=section.questions[attempt.cursor].id;
   if(attempt.answers[id]===choice)delete attempt.answers[id];else attempt.answers[id]=choice;
   save();
   $$('[data-choice]',dialog).forEach(x=>{
    const active=x.dataset.choice===attempt.answers[id];
    x.setAttribute('aria-pressed',active);
    if(x.dataset.choice==='✓')x.textContent=active?'✓ 已写完':'标记完成';
   });
   return;
  }
  if(pos!==undefined||['next','prev','review'].includes(key)){
   attempt.cursor=pos!==undefined?+pos:key==='review'?0:attempt.cursor+(key==='prev'?-1:1);
   save();showScreen(attempt.done?'question':'work');return;
  }
  if(key)showScreen(key);
 });
 function fitExam(){
  if(!dialog.open||session?.zoom)return;
  const main=$('main',dialog),sheet=$('.collection-sheet',dialog);
  if(!sheet)return;
  const note=$('.caution',dialog);
  const height=main.clientHeight-2*parseFloat(getComputedStyle(main).paddingTop)
   -$('.exam-id',dialog).offsetHeight-12-(note?note.offsetHeight+10:0);
  fitSheet(sheet,height);
 }
 dialog.addEventListener('load',fitExam,true);
 window.addEventListener('resize',fitExam);
 dialog.addEventListener('close',()=>{
  if(dialog.open)return;
  clearInterval(timer);
  if(session&&state().c===session.paper.id){
   const btn=$(`[data-start="${session.section.id}"]`);
   if(btn)btn.innerHTML=sectionLabel(session.paper,session.section);
  }
  session=null;
 });
 function refresh(){if(dialog.open)dialog.close()}
 return {parse,overview,results,nav,intro,index,reference,card,body,fmt,change,action,refresh,answerable,calcText,items};
};
