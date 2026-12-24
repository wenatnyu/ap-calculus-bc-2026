// The two editions share the same articles, but group the original packet differently.
(() => {
  'use strict';
  const course = window.calculusInquiries;
  const paper = document.body.classList.contains('paper-viewer');
  const {edition, lessonNumber} = document.querySelector('.top .topic').dataset;
  const key = document.body.dataset.edition + '/' + lessonNumber;
  const groups = course.lessons[key];
  const ids = [...new Set(Object.values(groups).flat())].sort((a,b) => a-b);
  const articles = new Map(window.ftcInquiries.filter(q => ids.includes(q.id)).map(q => [q.id,q]));
  const fullFTC = key === 'long/9.1' || key === 'standard/6.4';
  const sections = fullFTC ? [
    {label:'定理与记号',ids:[12,13,14,15]}, {label:'第 2 题 · 正弦积分',ids:[16,17,18]},
    {label:'变式与拓展',ids:[19,20]}
  ] : course.sections.map(({label, ids:all}) => ({label, ids:all.filter(id => ids.includes(id))})).filter(s => s.ids.length);
  const isExample = id => id >= 16 && id <= 18;

  const paths = {
    chat: 'M20 11a8 8 0 0 1-8 8H8l-5 3 1.3-6A8.5 8.5 0 1 1 20 11Z',
    book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',
    projector: 'M2 4h20M4 4v12h16V4M12 16v3m-4 3 4-3 4 3',
    back: 'M20 12H4m7-7-7 7 7 7',
    prev: 'm15 5-7 7 7 7', next: 'm9 5 7 7-7 7',
    reset: 'M3 5v6h6M3.5 11A8.5 8.5 0 1 1 6 18',
    close: 'M6 6l12 12M18 6 6 18',
    expand: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
    reduce: 'M9 4v5H4m11-5v5h5M4 15h5v5m6 0v-5h5',
    external: 'M5 19 19 5M6 5h13v13'
  };
  function icon(name) {
    return '<svg class="ftc-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="' + paths[name] + '"/></svg>';
  }
  const $ = selector => document.querySelector(selector);
  const create = (tag, cls) => Object.assign(document.createElement(tag), {className: cls});
  const tex = (math, displayMode = false) => katex.renderToString(math, {displayMode, strict: 'ignore'});
  const inline = text => text.replace(/\\\((.*?)\\\)/g, (_, expr) => tex(expr));
  const equation = expr => '<div class="ftc-formula">' + tex(expr, true) + '</div>';
  const number = n => String(n).padStart(2, '0');
  const chapter = create('button', 'ftc-chapter');
  chapter.type = 'button';
  chapter.title = '本节问答 · ' + ids.length + ' 个问题';
  chapter.setAttribute('aria-label', chapter.title);
  chapter.innerHTML = icon('book') + '<span>本节问答</span><b>' + ids.length + '</b>';
  $('.top > .spacer').after(chapter);

  const modal = create('dialog', 'ftc-dialog');
  modal.id = 'ftc-dialog';
  modal.setAttribute('aria-labelledby', 'ftc-title');
  document.body.append(modal);
  const quick = create('div', 'ftc-quick');
  quick.id = 'ftc-quick';
  const bubble = create('button', 'ftc-bubble');
  bubble.type = 'button';
  bubble.setAttribute('aria-controls', quick.id);
  bubble.setAttribute('aria-expanded', 'false');
  const picker = $(paper ? '#question-picker' : '#pageChoice');
  let group, related, current, step = 1;
  let mode = '', launchContext = false;
  let toggled = false;

  if (paper) {
    $('#lesson-link').after(bubble);
    $('.answer-head').after(quick);
    // The original answer list and ink remain mounted while the side panel is open.
    $('#answer-key').addEventListener('click', event => {
      if (!toggled) return;
      if (!$('#answer-list').hidden) event.stopImmediatePropagation();
      sidebar(false);
    }, true);
  } else {
    chapter.before(bubble);
    const tray = create('dialog', 'ftc-tray');
    tray.setAttribute('aria-label', '本题追问');
    tray.innerHTML = '<div class="ftc-row"><b>本题追问</b><button type="button" aria-label="关闭追问">' + icon('close') + '</button></div>';
    tray.append(quick);
    document.body.append(tray);
    tray.querySelector('button').onclick = () => tray.close();
    tray.addEventListener('click', e => { if (e.target === tray) tray.close(); });
    tray.addEventListener('close', () => sidebar(false));
  }
  function sidebar(open) {
    toggled = open;
    bubble.setAttribute('aria-expanded', String(open));
    if (paper) {
      $('.spread').classList.toggle('ftc-asking', open);
      quick.hidden = !open;
      $('.answer-panel').scrollTop = 0;
    } else if (open) {
      $('.ftc-tray').showModal();
    }
  }
  function updateGroup() {
    group = picker.selectedIndex + 1;
    related = groups[group] || [];
    sidebar(false);
    bubble.hidden = !related.length;
    bubble.innerHTML = icon('chat') + '<span>追问</span><b>' + related.length + '</b>';
    bubble.title = '本题追问 · ' + related.length + ' 个问题';
    bubble.setAttribute('aria-label', bubble.title);
    const caption = key === 'standard/6.4' && group === 5 ? '<div class="ftc-mini">第 2 题 · 正弦积分</div>' : '';
    quick.innerHTML = caption + related.map(id => {
      const q = articles.get(id);
      return '<div class="ftc-prompt"><div class="ftc-row">' +
        '<button class="ftc-disclose" aria-expanded="false" aria-controls="ftc-reply-' + id + '" data-q="' + id + '">' +
        '<span>' + inline(q.short) + '</span></button>' +
        '<button class="ftc-start" data-show="' + id + '" title="课堂投影" aria-label="投影问题 ' + id + '">' + icon('projector') + '</button></div>' +
        '<div class="ftc-reply" id="ftc-reply-' + id + '" hidden>' + inline(q.brief) +
        '<button data-read="' + id + '">完整讲解 ' + icon('next') + '</button></div></div>';
    }).join('');
    quick.insertAdjacentHTML('beforeend', '<button class="ftc-all" data-read="' + (related[0] || ids[0]) + '">' + icon('book') + '本节全部问答</button>');
  }
  bubble.addEventListener('click', () => sidebar(!toggled));
  chapter.addEventListener('click', () => {
    const active = toggled ? quick.querySelector('[aria-expanded="true"]') : null;
    openPanel('read', Number(active?.dataset?.q) || related[0] || ids[0]);
  });
  quick.addEventListener('click', event => {
    const btn = event.target.closest('button');
    if (!btn) return;
    if (btn.dataset.q) {
      const expand = btn.getAttribute('aria-expanded') === 'false';
      quick.querySelectorAll('[data-q]').forEach(control => {
        const visible = control === btn && expand;
        control.setAttribute('aria-expanded', String(visible));
        document.getElementById(control.getAttribute('aria-controls')).hidden = !visible;
      });
      quick.querySelector('.ftc-all').dataset.read = expand ? btn.dataset.q : related[0];
      if (expand) btn.closest('.ftc-prompt').scrollIntoView({block:'nearest'});
    }
    if (btn.dataset.read) openPanel('read', Number(btn.dataset.read));
    if (btn.dataset.show) openPanel('project', Number(btn.dataset.show), true);
  });
  // Both legacy viewers update the counter on every navigation, including hotkeys and hashes.
  new MutationObserver(updateGroup).observe($('#counter'), {childList: true});
  updateGroup();

  function art(target, n) {
    const draw = window.inquiryArt?.[current];
    target.append(draw ? draw(n) : window.ftcIllustration(current, n));
  }
  function sourceLinks(q) {
    const pages = course.targets[q.id];
    const links = ['long','standard'].map(edition => pages.find(p => p.edition === edition))
      .filter(Boolean).map(p => ({
        href:'../' + p.path + '#q-' + p.group, label:p.label + ' · 第 ' + p.group + ' 屏'
      }));
    return links.map(({href,label}) =>
      '<a target="_blank" rel="noopener" href="' + href + '">' + label + icon('external') + '</a>').join('');
  }
  function linkedNote(note) {
    return inline(note).replace(/追问 (\d+)/g, (label, id) => {
      const pages = course.targets[id];
      if (!pages) return label;
      const page = pages.find(p => p.edition === document.body.dataset.edition) || pages[0];
      return '<a href="../' + page.path + '?ask=' + id + '#q-' + page.group + '">' + label + '</a>';
    });
  }
  function head() {
    const reading = mode === 'read';
    return '<header class="ftc-bar">' +
      '<button data-do="back" class="ftc-return">' + icon('back') + (paper ? '返回原题' : '返回讲解') + '</button>' +
      '<div class="ftc-location">' + edition + '</div>' +
      '<button class="ftc-switch" data-do="swap">' + (reading ? icon('projector') + '课堂投影' : icon('book') + '本节问答') + '</button>' +
      (document.fullscreenEnabled ? '<button data-do="full" aria-label="全屏"></button>' : '') + '</header>';
  }
  const entryHeader = (id, q) => '<div class="ftc-eyebrow">追问 ' + number(id) + '　·　' +
    sections.find(section => section.ids.includes(id)).label +
    '</div><h1 id="ftc-title">' + inline(q.title) + '</h1>';

  function readView(q) {
    const menu = sections.map(({label, ids:list}) => {
      return '<h2>' + label + '</h2>' + list.map(id =>
        '<button data-id="' + id + '" aria-current="' + (current === id) + '"><small>' + id + '</small><span>' +
        inline(articles.get(id).short) + '</span></button>').join('');
    }).join('');
    const blocks = q.steps.map((part, i) =>
      '<section class="ftc-block"><h3><span>' + number(i+1) + '</span>' + inline(part.title) +
      '</h3><p>' + inline(part.text) + '</p>' + equation(part.math) + '</section>').join('');
    return '<div class="ftc-reading"><nav class="ftc-toc" aria-label="本节问答"><div class="ftc-nav-head">本节问答 <small>' + number(ids.length) + '</small></div>' +
      menu + '<a class="ftc-index" href="../inquiries.html">全部数学问答 ' + icon('next') + '</a></nav><div class="ftc-mobile-pick"><select aria-label="切换本节问题"></select></div>' +
      '<article class="ftc-article"><div class="ftc-doc">' + entryHeader(current,q) +
      '<p class="ftc-lead">' + inline(q.brief) + '</p><div class="ftc-reading-body"><div class="ftc-steps">' + blocks +
      '<aside class="ftc-note">' + linkedNote(q.note) + '</aside></div><div class="ftc-margin">' + diagramHeading() +
      '<div class="ftc-graphic"></div><div class="ftc-links">' + sourceLinks(q) +
      '</div></div></div></div></article></div>';
  }
  function diagramHeading() {
    if (isExample(current)) return equation(String.raw`F(x)=\int_{\pi/2}^{x^3}\sin t\,dt`);
    if (current === 19) return equation(String.raw`F(x)=\int_{\pi/2}^{x^3}\sin(t^2)\,dt`);
    if (current === 20) return equation(String.raw`F(x)=\int_1^{x^2}(2+t)\,dt`);
    return '';
  }
  function sequence() { return launchContext ? related : ids; }
  function projectView(q) {
    const order = sequence();
    const pos = order.indexOf(current);
    return '<main class="ftc-lecture"><div class="ftc-board">' + entryHeader(current, q) +
      '<div class="ftc-demo"><div class="ftc-explanation" aria-live="polite"></div>' +
      '<div class="ftc-picture">' + diagramHeading() + '<div class="ftc-graphic"></div></div></div></div></main>' +
      '<footer class="ftc-actions"><div class="ftc-sequence"><button data-do="prev" aria-label="上一个追问" ' +
      (pos === 0 ? 'disabled' : '') + '>' + icon('prev') + '</button><span>追问 ' + (pos+1) + ' / ' + order.length +
      '</span><button data-do="next" aria-label="下一个追问" ' + (pos === order.length-1 ? 'disabled' : '') + '>' +
      icon('next') + '</button></div><div class="ftc-step-pick">' +
      q.steps.map((_,i) => '<button data-step="' + (i+1) + '" aria-label="推导第 ' + (i+1) + ' 步">' + (i+1) + '</button>').join('') +
      '</div><button class="ftc-advance" data-do="advance"></button></footer>';
  }
  function showStep(index) {
    const q = articles.get(current);
    step = Math.min(q.steps.length, Math.max(1, index));
    const part = q.steps[step-1];
    $('.ftc-explanation').innerHTML = '<div class="ftc-step-label">第 ' + step + ' 步 / ' + q.steps.length + '</div>' +
      '<h2>' + inline(part.title) + '</h2><p>' + inline(part.text) + '</p>' + equation(part.math);
    const graphic = $('.ftc-graphic');
    // Follow the numeric example until the learner takes control of the slider.
    if (!graphic.querySelector('[data-adjusted]')) {
      graphic.replaceChildren();
      art(graphic, step);
      const slider = graphic.querySelector('input[type="range"]:not([data-step-only])');
      slider?.addEventListener('input', () => { slider.dataset.adjusted = 'true'; });
    }
    modal.querySelectorAll('[data-step]').forEach(btn => btn.setAttribute('aria-current', String(+btn.dataset.step === step)));
    $('.ftc-advance').innerHTML = step === q.steps.length ? icon('reset') + '重新推导' : '下一步' + icon('next');
  }
  function fullscreenIcon() {
    const btn = modal.querySelector('[data-do="full"]');
    if (!btn) return;
    btn.title = document.fullscreenElement ? '退出全屏' : '进入全屏';
    btn.setAttribute('aria-label', btn.title);
    btn.innerHTML = icon(document.fullscreenElement ? 'reduce' : 'expand');
  }
  document.addEventListener('fullscreenchange', fullscreenIcon);
  function render() {
    const q = articles.get(current);
    modal.dataset.mode = mode;
    modal.innerHTML = head() + (mode === 'read' ? readView(q) : projectView(q));
    fullscreenIcon();
    if (mode === 'project') showStep(step);
    else {
      art($('.ftc-graphic'), 3);
      const select = $('.ftc-mobile-pick select');
      for (const id of ids) {
        const item = articles.get(id);
        const label = item.short.replace(/\\[()]/g, '').replace(/\\,/g,' ').replace('Y_1','Y₁');
        select.add(new Option(id + '　' + label, String(id), false, id === current));
      }
    }
  }

  // Use a single history entry for the whole discussion so Back never steps through individual articles.
  function saveRoute(push) {
    if (location.protocol === 'file:') return;
    const url = new URL(location.href);
    if (mode) url.searchParams.set('ask', current);
    else url.searchParams.delete('ask');
    if (mode === 'project') url.searchParams.set('view', 'project');
    else url.searchParams.delete('view');
    const state = mode ? {ftcReturn: push || history.state?.ftcReturn, step, launchContext} : null;
    history[push ? 'pushState' : 'replaceState'](state, '', url);
  }
  function openPanel(nextMode, id, fromSide = false, restore = false) {
    mode = nextMode;
    current = id;
    step = restore ? history.state?.step || 1 : 1;
    launchContext = fromSide && related.includes(id);
    $('.sources').open = false;
    render();
    if (!restore) saveRoute(!modal.open);
    if (!modal.open) modal.showModal();
  }
  function dismiss() {
    modal.close();
    mode = '';
    if (history.state?.ftcReturn) history.back();
    else saveRoute(false);
  }
  function restoreRoute() {
    const params = new URLSearchParams(location.search);
    const id = Number(params.get('ask'));
    if (articles.has(id)) openPanel(params.get('view') === 'project' ? 'project' : 'read', id, history.state?.launchContext, true);
    else if (modal.open) { modal.close(); mode = ''; }
  }
  function selectQuestion(id) {
    if (!articles.has(id)) return;
    current = id;
    step = 1;
    render();
    saveRoute(false);
  }
  window.addEventListener('popstate', restoreRoute);
  modal.addEventListener('cancel', e => { e.preventDefault(); dismiss(); });
  modal.addEventListener('change', e => {
    if (e.target.matches('select')) {
      selectQuestion(+e.target.value);
      $('.ftc-mobile-pick select').focus({preventScroll:true});
    }
  });
  modal.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const {id, step: target, do: action} = btn.dataset;
    if (action === 'back') {
      dismiss();
      $('.ftc-tray[open]')?.close();
      return;
    }
    if (action === 'full') {
      const task = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
      task.catch(() => { btn.hidden = true; });
    }
    if (id) selectQuestion(+id);
    if (target || action === 'advance') {
      showStep(target ? +target : step === articles.get(current).steps.length ? 1 : step + 1);
      saveRoute(false);
    }
    if (action === 'swap') openPanel(mode === 'project' ? 'read' : 'project', current);
    if (action === 'prev' || action === 'next') selectQuestion(sequence()[sequence().indexOf(current) + (action === 'prev' ? -1 : 1)]);
    if (e.detail === 0 && !btn.isConnected) {
      const next = modal.querySelector(id ? '[data-id="' + id + '"]' : '[data-do="' + action + '"]');
      (next && !next.disabled ? next : modal.querySelector('[data-do="back"]')).focus({preventScroll:true});
    }
  });
  // Existing presentation keyboard shortcuts must never turn pages behind a dialog.
  document.addEventListener('keydown', e => {
    if (!modal.open && !$('.ftc-tray[open]')) return;
    e.stopPropagation();
    if (!modal.open || mode !== 'project' || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.target.closest('input,select,textarea')) return;
    const keys = {ArrowRight:step+1, ArrowLeft:step-1, PageDown:step+1, PageUp:step-1, Home:1, End:3};
    if (Object.hasOwn(keys, e.key)) {
      e.preventDefault();
      showStep(keys[e.key]);
      saveRoute(false);
    }
  }, true);
  restoreRoute();
})();
