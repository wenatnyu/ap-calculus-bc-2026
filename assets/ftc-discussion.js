// The two editions share the same articles, but group the original packet differently.
(() => {
  'use strict';
  const long = document.body.dataset.ftc === 'long';
  const paper = document.body.classList.contains('paper-viewer');
  const edition = long ? '长课版 9.1' : '标准版 6.4';
  const articles = new Map(window.ftcInquiries.map(item => [item.id, item]));
  const ids = Array.from(articles.keys());
  const sections = [[12, '定理与记号'], [16, '第 2 题 · 正弦积分'], [19, '变式与拓展']];
  const groups = long ? {
    1: [12, 13, 14], 4: [14, 20], 5: [12, 15], 6: [12, 13, 14, 15, 19, 20],
    7: [13, 15], 8: [16, 17, 18], 9: [15, 20], 10: [15], 11: [15], 12: [15, 20]
  } : {
    1: [12, 13], 2: [12, 14], 3: [12, 13, 14], 4: [15, 19, 20], 5: [16, 17, 18], 6: [15]
  };
  const isExample = id => id >= 16 && id <= 18;
  function sourceGroup(id, isLong) {
    if (isExample(id)) return isLong ? 8 : 5;
    return isLong ? 6 : id <= 14 ? 3 : 4;
  }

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
  chapter.title = '本节问答 · 9 个问题';
  chapter.setAttribute('aria-label', chapter.title);
  chapter.innerHTML = icon('book') + '<span>本节问答</span><b>9</b>';
  $('.top .spacer').after(chapter);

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

  // Keep one set of controls. On a phone the navigation stays in thumb reach.
  const wide = matchMedia('(min-width:781px)');
  const bar = $('.top');
  const navigation = $('.controls');
  const title = paper ? $('#group-title') : create('span', 'ftc-lesson-title');
  const titleHome = title.parentElement;
  const jump = create('div', 'ftc-jump');
  const locate = $('#locate');
  const anchor = document.createComment('compact navigation');
  const pickerHome = document.createComment('question picker');
  navigation.before(anchor);
  picker.before(pickerHome);
  bar.querySelector('.topic').dataset.edition = edition;
  if (!paper) {
    title.textContent = '本题讲解';
    chapter.before(bubble);
  }
  function arrange() {
    if (wide.matches) {
      bar.querySelector(':scope > .spacer').before(navigation);
      picker.before(jump);
      jump.append(title, picker);
      if (paper) navigation.after(locate);
    } else {
      anchor.after(navigation);
      pickerHome.after(picker);
      if (paper) {
        titleHome.append(title);
        $('.question-tools').append(locate);
      }
      jump.remove();
    }
  }
  arrange();
  wide.addEventListener('change', arrange);
  if (paper) {
    $('.answer-head h2').after($('#lesson-link'), bubble);
    $('.answer-head').after(quick);
    // The original answer list and ink remain mounted while the side panel is open.
    $('#answer-key').addEventListener('click', event => {
      if (!toggled) return;
      if (!$('#answer-list').hidden) event.stopImmediatePropagation();
      sidebar(false);
    }, true);
    // Restore the pre-projection layout without hiding any revealed math.
    let restorePanel = false;
    function expandPaper() {
      if (!wide.matches || modal.open || toggled || $('#answer-list').hidden) return;
      restorePanel = true;
      $('#answer-key').click();
    }
    document.addEventListener('fullscreenchange', () => {
      if (document.fullscreenElement) expandPaper();
      else if (restorePanel) {
        restorePanel = false;
        if ($('#answer-list').hidden && !toggled) $('#answer-key').click();
      }
    });
    // A browser can decline fullscreen. Still use the width available in the tab.
    document.addEventListener('fullscreenerror', () => {
      expandPaper();
      restorePanel = false;
    });
  } else {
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
    picker.title = '切换题目 · ' + picker.selectedOptions[0].textContent;
    bubble.hidden = !related.length;
    bubble.innerHTML = icon('chat') + '<span>追问</span><b>' + related.length + '</b>';
    bubble.title = '本题追问 · ' + related.length + ' 个问题';
    bubble.setAttribute('aria-label', bubble.title);
    const caption = !long && group === 5 ? '<div class="ftc-mini">第 2 题 · 正弦积分</div>' : '';
    quick.innerHTML = caption + related.map(id => {
      const q = articles.get(id);
      return '<div class="ftc-prompt"><div class="ftc-row">' +
        '<button class="ftc-disclose" aria-expanded="false" aria-controls="ftc-reply-' + id + '" data-q="' + id + '">' +
        '<span>' + inline(q.short) + '</span></button>' +
        '<button class="ftc-start" data-show="' + id + '" title="课堂投影" aria-label="投影问题 ' + id + '">' + icon('projector') + '</button></div>' +
        '<div class="ftc-reply" id="ftc-reply-' + id + '" hidden>' + inline(q.brief) +
        '<button data-read="' + id + '">完整讲解 ' + icon('next') + '</button></div></div>';
    }).join('');
    quick.insertAdjacentHTML('beforeend', '<button class="ftc-all" data-read="' + (related[0] || 12) + '">' + icon('book') + '本节全部问答</button>');
  }
  bubble.addEventListener('click', () => sidebar(!toggled));
  chapter.addEventListener('click', () => {
    const active = toggled ? quick.querySelector('[aria-expanded="true"]') : null;
    openPanel('read', Number(active?.dataset.q) || related[0] || 12);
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
    if (window.ftcIllustration) target.append(window.ftcIllustration(current, n));
  }
  function sourceLink(isLong) {
    const place = sourceGroup(current, isLong);
    const link = (isLong ? '../long-unit-9-notes/9.1.html' : '../unit-6-notes/6.4.html') + '#q-' + place;
    const text = (isLong ? '长课版 9.1' : '标准版 6.4') + (isExample(current) ? ' · 第 2 题' : ' · 定理框');
    return '<a target="_blank" rel="noopener" href="' + link + '">' + text + icon('external') + '</a>';
  }
  function head() {
    const reading = mode === 'read';
    return '<header class="ftc-bar">' +
      '<button data-do="back" class="ftc-return">' + icon('back') + (paper ? '返回原题' : '返回讲解') + '</button>' +
      '<div class="ftc-location">' + edition + '<span> · 微积分基本定理</span></div>' +
      '<button class="ftc-switch" data-do="swap">' + (reading ? icon('projector') + '课堂投影' : icon('book') + '本节问答') + '</button>' +
      (document.fullscreenEnabled ? '<button data-do="full" aria-label="全屏"></button>' : '') + '</header>';
  }
  const entryHeader = (id, q) => '<div class="ftc-eyebrow">追问 ' + id + '　·　' +
    (id < 16 ? '定理与记号' : isExample(id) ? '第 2 题 · 正弦积分' : '变式与拓展') +
    '</div><h1 id="ftc-title">' + inline(q.title) + '</h1>';

  function readView(q) {
    const menu = sections.map(([first, label], i) => {
      const list = ids.filter(id => id >= first && id < (sections[i+1]?.[0] || Infinity));
      return '<h2>' + label + '</h2>' + list.map(id =>
        '<button data-id="' + id + '" aria-current="' + (current === id) + '"><small>' + id + '</small><span>' +
        inline(articles.get(id).short) + '</span></button>').join('');
    }).join('');
    const blocks = q.steps.map((part, i) =>
      '<section class="ftc-block"><h3><span>' + number(i+1) + '</span>' + inline(part.title) +
      '</h3><p>' + inline(part.text) + '</p>' + equation(part.math) + '</section>').join('');
    return '<div class="ftc-reading"><nav class="ftc-toc" aria-label="本节问答"><div class="ftc-nav-head">本节问答 <small>09</small></div>' +
      menu + '</nav><div class="ftc-mobile-pick"><select aria-label="切换本节问题"></select></div>' +
      '<article class="ftc-article"><div class="ftc-doc">' + entryHeader(current,q) +
      '<p class="ftc-lead">' + inline(q.brief) + '</p><div class="ftc-reading-body"><div class="ftc-steps">' + blocks +
      '<aside class="ftc-note">' + inline(q.note) + '</aside></div><div class="ftc-margin">' + diagramHeading() +
      '<div class="ftc-graphic"></div><div class="ftc-links">' + sourceLink(true) + sourceLink(false) +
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
      const slider = graphic.querySelector('input[type="range"]');
      if (slider) slider.oninput = () => { slider.dataset.adjusted = 'true'; };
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
      for (const [id,item] of articles) {
        const label = item.short.replace(/\\[()]/g, '').replace(/\\,/g,' ');
        select.add(new Option(id + '　' + label, String(id), false, id === current));
      }
    }
  }

  // Use a single history entry for the whole discussion so Back never steps through nine articles.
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
