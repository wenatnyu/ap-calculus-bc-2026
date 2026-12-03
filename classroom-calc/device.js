(() => {
  'use strict';
  const { createGraphScreen, completeExpression } = globalThis.TI84Graph;

  const math = globalThis.TI84Math;
  const screen = document.getElementById('screen');
  const keypad = document.getElementById('keypad');
  const soundButton = document.getElementById('sound');
  const fullButton = document.getElementById('fullscreen');
  const keys = new Map();
  const alternate = new Map();
  function saved(key, fallback) {
    try {return JSON.parse(readPreference(key,'null')) ?? fallback;} catch {return fallback;}
  }
  const savedHistory = saved('history',[]);
  const history = Array.isArray(savedHistory) ? savedHistory.filter(item=>typeof item?.text==='string' && typeof item?.result==='string').slice(-40) : [];
  const memory = Object.create(null);
  for(const [letter,value] of Object.entries(saved('variables',{}))) {
    if (/^[A-Z]$/.test(letter) && Number.isFinite(value)) memory[letter]=value;
  }
  const storedLists = saved('lists',[]);
  const lists = Array.from({length:6}, (_,i)=>Array.isArray(storedLists[i]) ? storedLists[i].filter(Number.isFinite).slice(0,999) : []);
  let alpha = false;
  let alphaLocked = false;
  let powered = true;

  let listIndex = 0;
  let listRow = 0;
  let listEntry = '';
  let mathTab = 0;
  let menuOrigin = 'home';
  let menu = [];
  let menuLabel='';
  let showMenuTabs = [];
  let text = readPreference('entry','').slice(0,200);
  let caret = text.length;
  let historyIndex = history.length;
  let answer = Number(readPreference('ans','0')) || 0;
  let page = 'home';
  let shifted = false;
  let choice = 0;
  let hint = '';
  let error = '';
  let justEvaluated = false;
  let insertMode = false;

  function readPreference(key, fallback) {
    try { return localStorage.getItem('bc-classroom-' + key) ?? fallback; }
    catch { return fallback; }
  }
  function savePreference(key, value) {
    try { localStorage.setItem('bc-classroom-' + key, value); } catch {}
  }
  let angle = readPreference('angle', 'rad') === 'deg' ? 'deg' : 'rad';
  let soundOn = readPreference('sound', 'on') !== 'off';
  let audio;

  function clickTone() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!soundOn || !Context) return;
    try {
      audio ??= new Context();
      const play = () => {
        if (!soundOn || audio.state !== 'running') return;
        const now = audio.currentTime;
        const oscillator = audio.createOscillator();
        const volume = audio.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(780, now);
        oscillator.frequency.exponentialRampToValueAtTime(520, now + .048);
        volume.gain.setValueAtTime(.0001, now);
        volume.gain.exponentialRampToValueAtTime(.095, now + .004);
        volume.gain.exponentialRampToValueAtTime(.0001, now + .052);
        oscillator.connect(volume).connect(audio.destination);
        oscillator.onended = () => { oscillator.disconnect(); volume.disconnect(); };
        oscillator.start(now);
        oscillator.stop(now + .055);
      };
      if (audio.state === 'running') play();
      else audio.resume().then(play).catch(() => {});
    } catch { /* Input also works on devices without audio output. */ }
  }

  globalThis.TI84ClassroomTone=clickTone;
  for(const button of keypad.querySelectorAll('button[data-key]')) {
    keys.set(button.dataset.key,button);
    if(button.dataset.second) alternate.set(button.dataset.key,button.dataset.second);
  }
  function node(tag, cls, value) {
    const element = document.createElement(tag);
    if (cls) element.className = cls;
    if (value != null) element.textContent = value;
    return element;
  }

  function updateStrip() {
    document.getElementById('angle-state').textContent = angle === 'deg' ? 'DEGREE' : 'RADIAN';
    document.getElementById('shift-state').hidden = !shifted;
    const alphaState=document.getElementById('alpha-state');
    if(alphaState) {alphaState.hidden=!alpha;alphaState.textContent=alphaLocked?'A-LOCK':'ALPHA';}
    keys.get('2nd').setAttribute('aria-pressed',String(shifted));
    keys.get('ALPHA').setAttribute('aria-pressed',String(alpha));
    keypad.classList.toggle('shifted',shifted);
    keypad.classList.toggle('alpha-active',alpha);
  }
  const displayExpression=globalThis.TI84Display.expression;
  function lineWithCursor(value, cursor) {
    const line = node('div','command');
    line.dataset.expression=value;
    line.append(displayExpression(value,cursor));
    return line;
  }
  function renderHome() {
    document.getElementById('view-name').textContent = 'HOME';
    const log = node('div', 'history');
    for (const item of history) {
      const entry = node('div', 'entry');
      const expression =node('div','expression');expression.dataset.expression=item.text;
      expression.append(displayExpression(item.text));
      entry.append(expression, node('div','result',item.result));
      log.append(entry);
    }
    const command = lineWithCursor(text, caret);
    command.setAttribute('aria-label', '输入 ' + (text || '空'));
    screen.replaceChildren(log, command);
    if (error || hint) screen.append(node('div', error ? 'lcd-error' : 'lcd-hint', error || hint));
    screen.scrollTop = screen.scrollHeight;
  }
  function home() {
    if (page === 'graph') graph.close();
    page = 'home';
    error = '';
    hint = '';
    renderHome();
  }
  const graph = createGraphScreen({screen,math,angleMode:()=>angle,answer:()=>answer,variables:()=>memory,home,
    displayExpression,stored:saved('graph',{}),save:data=>savePreference('graph',JSON.stringify(data))});
  const graphPages = new Set(['Y=', 'WINDOW', 'ZOOM', 'TRACE', 'GRAPH', 'CALC', 'TABLE', 'TBLSET', 'FORMAT']);

  function format(value) {
    return Number(value.toPrecision(12)).toString();
  }
  function insert(token, overwrite = false) {
    const remove = overwrite && !insertMode ? 1 : 0;
    const updated = text.slice(0, caret) + token + text.slice(caret + remove);
    if (updated.length > 200) { error = '表达式已达长度上限'; return; }
    text = updated;
    caret += token.length;
    historyIndex = history.length;
  }
  function recall(direction) {
    historyIndex = Math.min(history.length, Math.max(0, historyIndex + direction));
    text = history[historyIndex]?.text || '';
    caret = text.length;
  }
  function evaluateEntry() {
    const input = text.trim() || history.at(-1)?.text;
    if (!input) return;
    try {
      const parts=input.split('→');
      if(parts.length>2 || (parts.length===2 && !/^[A-Z]$/i.test(parts[1].trim()))) throw Error('Use STO→ followed by a letter');
      const value = graph.compiler().compile(parts[0])(memory.X ?? 0);
      if (!Number.isFinite(value)) throw Error('Domain error');
      answer = value;
      if(parts.length===2) {
        memory[parts[1].trim().toUpperCase()]=answer;
        savePreference('variables',JSON.stringify(memory));
      }
      savePreference('ans',String(answer));
      history.push({text: input, result: format(answer)});
      if (history.length > 40) history.shift();
      historyIndex = history.length;
      savePreference('history',JSON.stringify(history));
      text = '';
      caret = 0;
      justEvaluated = true;
      insertMode = false;
      hint = '';
    } catch (err) {
      error = '计算错误 · ' + (err.message || '请检查表达式');
    }
  }
  const templates = { SQUARE: '^2', RECIP: '^(-1)', NEG: '-', X: 'X', STO:'→', EE:'E', pi:'π' };
  function homePress(key) {
    error = '';
    if (key === 'ENTER') evaluateEntry();
    else if (key === 'CLEAR') {
      if (!text) history.length = 0;
      text = ''; caret = 0; hint = ''; historyIndex = history.length;
    } else if (key === 'DEL' || key === 'BACKSPACE') {
      const index = key === 'DEL' && caret < text.length ? caret : caret - 1;
      if (index >= 0) { text = text.slice(0, index) + text.slice(index + 1); caret = index; }
    } else if (key === 'START' || key === 'END') caret = key === 'START' ? 0 : text.length;
    else if (key === 'LEFT') caret = Math.max(0, caret - 1);
    else if (key === 'RIGHT') {
      if (caret === text.length && completeExpression(text) !== text) insert(')');
      else caret = Math.min(text.length, caret + 1);
    }
    else if (key === 'UP' || key === 'ENTRY') recall(-1);
    else if (key === 'DOWN') recall(1);
    else {
      const token = templates[key] ?? key;
      if (!text && justEvaluated && ['+', '-', '*', '/', '^', 'SQUARE', 'RECIP'].includes(key)) insert('Ans');
      insert(token, true);
    }
    if (key !== 'ENTER') justEvaluated = false;
    savePreference('entry',text);
    if(key==='CLEAR') savePreference('history',JSON.stringify(history));
    renderHome();
  }
  function insertCommand(token) {
    const toGraph=menuOrigin==='graph';
    page=toGraph?'graph':'home'; error=''; hint='';
    if(toGraph) {graph.paste(token);graph.refresh();}
    else {justEvaluated=false;insert(token);savePreference('entry',text);renderHome();}
  }
  function items(commandList) {
    return commandList.map(([digit,name,action])=>({digit,name,run:typeof action==='function' ? action : ()=>insertCommand(action)}));
  }
  function drawMenu(){
    document.getElementById('view-name').textContent=menuLabel;
    screen.replaceChildren();
    if(showMenuTabs.length) {
      const tabs=node('div','lcd-title menu-tabs');
      showMenuTabs.forEach((tab,i)=>tabs.append(node('span',i===mathTab?'lcd-selected':'',tab.name+' ')));
      screen.append(tabs);
    }else screen.append(node('div','lcd-title',menuLabel));
    const first=Math.max(0,choice-5);
    menu.slice(first,first+7).forEach((item,i)=>screen.append(node('div','lcd-line'+(first+i===choice?' lcd-selected':''),item.digit+':'+item.name)));
  }
  function showMenu(label,entries,tabs=[]){
    page='menu';menuLabel=label;choice=0;menu=entries;showMenuTabs=tabs;drawMenu();
  }
  function selectTab(i){
    mathTab=(i+showMenuTabs.length)%showMenuTabs.length;
    choice=0;menu=showMenuTabs[mathTab].entries;drawMenu();
  }
  function tabMenu(label,tabs) {
    mathTab=0;showMenu(label,tabs[0].entries,tabs);
  }
  function message(title,lines){
    page='message';document.getElementById('view-name').textContent=title;
    screen.replaceChildren(node('div','lcd-title',title),...lines.map(line=>node('div','lcd-line',line)));
  }
  function unavailable(which){
    message(which,['This function needs the device OS.','Use the local ROM option.','CLEAR: Quit']);
  }
  function modes(){
    page='mode';choice=angle==='deg'?1:0;
    drawMode();
  }
  function drawMode(){
    document.getElementById('view-name').textContent='MODE';
    screen.replaceChildren(node('div','lcd-title','MODE'));
    const row=node('div','lcd-line');
    ['RADIAN','DEGREE'].forEach((name,i)=>row.append(node('span',i===choice?'lcd-selected':'',name+(i===0?'  ':''))));
    screen.append(row);
  }
  function statsList(){
    page='list';screen.replaceChildren(node('div','lcd-title','STAT LIST EDITOR'));
    const table=node('table','lcd-table');const row=table.createTHead().insertRow();
    const left=Math.min(listIndex,3);
    for(let j=left;j<left+3;j++) row.insertCell().textContent='L'+(j+1);
    const body=table.createTBody(), top=Math.max(0,listRow-3);
    for(let i=top;i<top+5;i++){
      const r=body.insertRow();
      for(let j=left;j<left+3;j++){
        const cell=r.insertCell();cell.textContent=lists[j][i]!==undefined ? format(lists[j][i]) : '—';
        if(j===listIndex && i===listRow) cell.className='lcd-selected';
      }
    }
    screen.append(table,node('div','lcd-line','L'+(listIndex+1)+'('+String(listRow+1)+')='+listEntry));
  }
  function listPress(key){
    try{
      if(key==='ENTER'){
        if(listEntry){lists[listIndex][listRow]=math.evaluate(completeExpression(listEntry),{angle,ans:answer,variables:memory});listEntry='';savePreference('lists',JSON.stringify(lists));}
        listRow=Math.min(998,lists[listIndex].length,listRow+1);
      } else if(key==='UP'||key==='DOWN') {listEntry='';listRow=Math.max(0,Math.min(998,lists[listIndex].length,listRow+(key==='UP'?-1:1)));}
      else if(key==='LEFT'||key==='RIGHT') {listEntry='';listIndex=Math.max(0,Math.min(5,listIndex+(key==='LEFT'?-1:1)));listRow=Math.min(listRow,lists[listIndex].length);}
      else if(key==='DEL' && !listEntry){lists[listIndex].splice(listRow,1);savePreference('lists',JSON.stringify(lists));}
      else if(key==='BACKSPACE'||key==='DEL') listEntry=listEntry.slice(0,-1);
      else if(key==='CLEAR'){if(!listEntry)return home();listEntry='';}
      else if(/^[0-9.+*/^()-]$/.test(key)||key==='NEG')listEntry+=(templates[key]??key);
      statsList();
    }catch(cause){statsList();screen.append(node('div','lcd-error',cause.message));}
  }
  function describeList(){
    const vals=lists[0],n=vals.length;
    if(!n){message('1-Var Stats',['L1 is empty','STAT → Edit to enter data']);return;}
    const sum=vals.reduce((a,b)=>a+b,0),avg=sum/n;
    const ss=vals.reduce((a,x)=>a+(x-avg)**2,0);
    message('1-Var Stats  L1',['x̄='+format(avg),'Σx='+format(sum),'Sx='+(n>1?format(Math.sqrt(ss/(n-1))):'undef'),'σx='+format(Math.sqrt(ss/n)),'n='+n,'min='+format(Math.min(...vals)),'max='+format(Math.max(...vals))]);
  }
  function regression(){
    const x=lists[0],y=lists[1],n=x.length;
    if(n<2||n!==y.length){message('LinReg(ax+b)',['L1 and L2 need the same length.','Enter two or more pairs.']);return;}
    const mx=x.reduce((a,b)=>a+b,0)/n,my=y.reduce((a,b)=>a+b,0)/n;
    const sx=x.reduce((a,b)=>a+(b-mx)**2,0),sy=y.reduce((a,b)=>a+(b-my)**2,0);
    const cov=x.reduce((a,v,i)=>a+(v-mx)*(y[i]-my),0);
    if(!sx){message('LinReg(ax+b)',['ERR: SINGULAR']);return;}
    message('LinReg(ax+b)',['a='+format(cov/sx),'b='+format(my-mx*cov/sx),'r='+(sy ? format(cov/Math.sqrt(sx*sy)) : 'undef')]);
  }
  function openMath(){
    tabMenu('MATH',[
      {name:'MATH',entries:items([['3','³','^3'],['4','³√(','cbrt('],['8','nDeriv(','nDeriv('],['9','fnInt(','fnInt(']])},
      {name:'NUM',entries:items([['1','abs(','abs('],['2','round(','round('],['3','iPart(','iPart('],['5','int(','int('],['6','min(','min('],['7','max(','max(']])},
      {name:'PRB',entries:items([['4','!','!']])}]);
  }
  function openVars(){
    const functions=items(curveNames().map((n,i)=>[String((i+1)%10),n,n]));
    tabMenu('VARS',[
      {name:'VARS',entries:items([['1','Window…',()=>message('Window',['WINDOW: edit graph bounds'])]])},
      {name:'Y-VARS',entries:items([['1','Function…',()=>showMenu('FUNCTION',functions)]])}]);
  }
  function curveNames(){return Array.from({length:10},(_,i)=>'Y'+((i+1)%10));}
  function openStat(){
    tabMenu('STAT',[
      {name:'EDIT',entries:items([['1','Edit…',()=>{listRow=0;listIndex=0;listEntry='';statsList();}]])},
      {name:'CALC',entries:items([['1','1-Var Stats',describeList],['4','LinReg(ax+b)',regression]])}]);
  }
  function press(inputKey) {
    let key=inputKey;
    if (!powered) {
      if (key === 'ON') {
        powered = true;
        screen.closest('.display').style.visibility = '';
        home();
      }
      return;
    }
    if(key==='2nd'){shifted=!shifted;alpha=alphaLocked=false;updateStrip();return;}
    if(key==='ALPHA'){
      if(shifted){alpha=alphaLocked=true;shifted=false;}
      else {alpha=!alpha;alphaLocked=false;}
      updateStrip();return;
    }
    const wasShifted=shifted;
    if(shifted){
      const secondaryArrow = {LEFT:'START', RIGHT:'END', UP:'BRIGHTUP', DOWN:'BRIGHTDOWN'};
      key = alternate.get(key) ?? secondaryArrow[key] ?? key;
      shifted=false;updateStrip();
    }
    else if(alpha){
      const value=keys.get(key)?.dataset.alpha;
      if(!alphaLocked)alpha=false;
      updateStrip();
      if(value && /^[A-Zθ]$/.test(value)){key=value==='θ'?'X':value;}
      else if(value && /^F[1-5]$/.test(value)){openVars();selectTab(1);return;}
    }
    if(key==='ON') {home();return;}
    if(key==='OFF') {
      powered = false;
      screen.replaceChildren();
      screen.closest('.display').style.visibility = 'hidden';
      return;
    }
    if (key === 'BRIGHTUP' || key === 'BRIGHTDOWN') {
      const display = screen.closest('.display');
      const brightness = Number(display.dataset.brightness || 1);
      const next = Math.max(.45, Math.min(1, brightness + (key === 'BRIGHTUP' ? .1 : -.1)));
      display.dataset.brightness = String(next);
      display.style.filter = 'brightness(' + next + ')';
      return;
    }
    if(key==='HOME'){home();return;}
    if(graphPages.has(key)) {
      page='graph';document.getElementById('view-name').textContent=key;
      graph.open(key);return;
    }
    if(key==='MODE'){if(page==='graph')graph.close();modes();return;}
    if(key==='MATH'||key==='VARS'||key==='STAT'||key==='CATALOG'||key==='ANGLE'||key==='TEST'||key==='LIST'){
      if(page==='home'||page==='graph')menuOrigin=page;
      if(key==='MATH')openMath();
      else if(key==='VARS')openVars();
      else if(key==='STAT'||key==='LIST')openStat();
      else if(key==='CATALOG')showMenu('CATALOG',items([['1','abs(','abs('],['2','cos(','cos('],['3','fnInt(','fnInt('],['4','nDeriv(','nDeriv('],['5','sin(','sin('],['6','sqrt(','sqrt(']]));
      else if(key==='ANGLE')showMenu('ANGLE',items([['1','Radian',()=>{angle='rad';savePreference('angle',angle);updateStrip();home();}],['2','Degree',()=>{angle='deg';savePreference('angle',angle);updateStrip();home();}]]));
      else unavailable(key);
      return;
    }
    if(key==='INS'){
      if(page==='graph')graph.press('INS');
      else if(page==='home'){insertMode=!insertMode;hint=insertMode?'INS':'';renderHome();}
      return;
    }
    if(key==='RCL'){menuOrigin=page;showMenu('RECALL',items(Object.keys(memory).slice(0,10).map((name,i)=>[String((i+1)%10),name+' = '+format(memory[name]),String(memory[name])])));return;}
    if(['APPS','PRGM','MATRIX','DISTR','LINK','DRAW','STATPLOT','FINANCE','MEM','SOLVE','CALC','BRIGHTUP','BRIGHTDOWN','ALOCK'].includes(key)||/^L[1-6]$/.test(key)|| (wasShifted && ['{','}','[',']','i'].includes(key))){unavailable(key);return;}
    if(page==='mode'){
      if(key==='CLEAR'){home();return;}
      if(key==='LEFT'||key==='RIGHT'||key==='UP'||key==='DOWN'){choice=1-choice;drawMode();}
      if(key==='ENTER'||key==='1'||key==='2'){if(key!=='ENTER')choice=Number(key)-1;angle=choice?'deg':'rad';savePreference('angle',angle);updateStrip();home();}
      return;
    }
    if(page==='message'){if(key==='CLEAR'||key==='ENTER')home();return;}
    if(page==='list'){listPress(key);return;}
    if(page==='menu'){
      if(key==='CLEAR'){if(menuOrigin==='graph'){page='graph';graph.refresh();}else home();return;}
      if((key==='LEFT'||key==='RIGHT') && showMenuTabs.length){selectTab(mathTab+(key==='LEFT'?-1:1));return;}
      if(key==='UP'||key==='DOWN'){choice=Math.max(0,Math.min(menu.length-1,choice+(key==='UP'?-1:1)));drawMenu();return;}
      const item=key==='ENTER'?menu[choice]:menu.find(row=>row.digit===key);
      if(item)item.run();return;
    }
    if(page==='graph'){graph.press(key==='RECIP'?'^(-1)':key);return;}
    if(page==='home')homePress(key);
  }

  function activate(key) {
    clickTone();
    const button = keys.get(key === 'BACKSPACE' ? 'DEL' : key);
    if (button) {
      button.classList.add('pressed');
      setTimeout(() => button.classList.remove('pressed'), 100);
    }
    press(key);
  }
  keypad.addEventListener('click', event => {
    const button = event.target.closest('button[data-key]');
    if (button) activate(button.dataset.key);
  });
  soundButton.setAttribute('aria-pressed', String(soundOn));
  soundButton.addEventListener('click', () => {
    soundOn = !soundOn;
    soundButton.setAttribute('aria-pressed', String(soundOn));
    savePreference('sound', soundOn ? 'on' : 'off');
    if (soundOn) clickTone();
  });
  if (document.fullscreenEnabled) {
    fullButton.hidden = false;
    fullButton.addEventListener('click', async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch { /* The calculator still fits the tab when fullscreen is unavailable. */ }
    });
    document.addEventListener('fullscreenchange', () => {
      fullButton.setAttribute('aria-pressed', String(Boolean(document.fullscreenElement)));
      document.getElementById('full-label').textContent = document.fullscreenElement ? '退出全屏' : '全屏';
    });
  }
  const shortcuts = {Enter:'ENTER', '=':'ENTER', Backspace:'BACKSPACE', Delete:'DEL', Escape:'CLEAR', ArrowLeft:'LEFT', ArrowRight:'RIGHT', ArrowUp:'UP', ArrowDown:'DOWN', F1:'Y=', F2:'WINDOW', F3:'ZOOM', F4:'TRACE', F5:'GRAPH', F6:'2nd', x:'X', X:'X', 'π':'pi'};
  let tabFocus = false;
  document.addEventListener('pointerdown', () => { tabFocus = false; });
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.isComposing ||
        event.target.closest?.('input, textarea, select, dialog, [contenteditable=true]') || document.querySelector('dialog[open]')) return;
    if (['Enter',' '].includes(event.key) && event.target.closest?.('#device-toolbar button')) return;
    if (event.key === 'Tab') { tabFocus = true; return; }
    if (tabFocus && event.key === 'Enter' && event.target.closest('button')) return;
    const key = shortcuts[event.key] ?? (/^[0-9a-zA-Z.+*/^(),-]$/.test(event.key) ? event.key : null);
    if (!key) return;
    tabFocus = false;
    event.preventDefault();
    if (!event.repeat || ['DEL','BACKSPACE','UP','DOWN','LEFT','RIGHT'].includes(key)) activate(key);
  });
  document.addEventListener('paste', event => {
    if(event.defaultPrevented || !powered || document.querySelector('dialog[open]') || event.target.closest?.('input,textarea,select,[contenteditable=true]')) return;
    if (page !== 'home' && page !== 'graph') return;
    const value = event.clipboardData?.getData('text/plain').trim();
    if (!value || value.length > 200) return;
    event.preventDefault();
    if (page === 'home') { error = ''; insert(value); justEvaluated = false; savePreference('entry',text); renderHome(); }
    else graph.paste(value);
  });
  updateStrip();
  renderHome();
})();
