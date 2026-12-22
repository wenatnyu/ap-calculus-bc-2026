(() => {
  const controls = document.createElement('script');
  controls.src = new URL('viewer-controls.js?v=bc456-labs-1', document.currentScript.src).href;
  document.head.append(controls);
  document.querySelectorAll('.slide .source-page').forEach(line => line.remove());
  const slides = [...document.querySelectorAll('.slide')];
  // The five original decks predate data-question. A worksheet group can span several slides.
  const earlyDeck = location.pathname.match(/\/unit-1-notes\/(1\.[1-5])-lesson\.html$/);
  if (earlyDeck) {
    const questions = {
      '1.1': [1, 2, 2, 3, 4, 5, 6],
      '1.2': [1, 2, 3, 4, 5, 6, 7, 8],
      '1.3': [1, 2, 3, 4, 5, 6, 6],
      '1.4': [1, 2, 3, 4, 4, 5, 5],
      '1.5': [1, 1, 2, 3, 4, 5, 6, 6]
    }[earlyDeck[1]];
    slides.forEach((slide, i) => {
      if (!slide.dataset.question && questions[i]) slide.dataset.question = questions[i];
    });
  }
  const stage = document.getElementById('stage');
  const picker = document.getElementById('pageChoice');
  const counter = document.getElementById('counter');
  const prev = document.getElementById('prev');
  const next = document.getElementById('next');
  const fullscreen = document.getElementById('fullscreen');
  const sources = document.querySelector('.sources');
  let current = 0;
  const returnLink = document.querySelector('.return-paper');
  const group = new URLSearchParams(location.search).get('notes');
  if (returnLink && /^[1-9]\d*$/.test(group)) returnLink.hash = 'q-' + group;

  // Keep the large projection type unless an expanded solution needs more space.
  let fitFrame;
  function fitSlide() {
    cancelAnimationFrame(fitFrame);
    fitFrame = requestAnimationFrame(() => {
      const slide = slides[current];
      delete slide.dataset.fit;
      if (matchMedia('(max-width:780px)').matches) return;
      for (const fit of ['compact', 'dense']) {
        if (stage.scrollHeight <= stage.clientHeight + 1) break;
        slide.dataset.fit = fit;
      }
    });
  }
  new ResizeObserver(fitSlide).observe(stage);
  document.fonts.addEventListener('loadingdone', fitSlide);
  stage.addEventListener('toggle', fitSlide, true);

  function pageFromUrl() {
    const requested = Number(location.hash.slice(1));
    return Number.isInteger(requested) && requested > 0 ? Math.min(slides.length, requested) - 1 : 0;
  }

  function show(index, updateUrl = true) {
    current = Math.max(0, Math.min(slides.length - 1, index));
    slides.forEach((slide, i) => { slide.hidden = i !== current; });
    picker.selectedIndex = current;
    const video = document.getElementById('video');
    const slide = slides[current];
    const packet = document.getElementById('packet');
    if (packet && slide.dataset.page) {
      packet.hash = 'page=' + slide.dataset.page;
      packet.textContent = 'Packet · Notes p. ' + slide.dataset.page + ' ↗';
    }
    if (returnLink && slide.dataset.question) returnLink.hash = 'q-' + slide.dataset.question;
    const time = Number(slide.dataset.videoTime);
    if (Number.isInteger(time) && time >= 0) {
      video.href = video.dataset.url + '&t=' + time + 's';
      const stamp = Math.floor(time / 60) + ':' + String(time % 60).padStart(2, '0');
      video.textContent = '本页视频 · ' + stamp + ' ↗';
    } else {
      video.href = video.dataset.url;
      video.textContent = '原视频 ↗';
    }
    counter.textContent = (current + 1) + ' / ' + slides.length;
    prev.disabled = current === 0;
    next.disabled = current === slides.length - 1;
    document.getElementById('progress').style.width = ((current + 1) / slides.length * 100) + '%';
    stage.scrollTop = 0;
    fitSlide();
    sources.open = false;
    if (updateUrl) location.replace('#' + (current + 1));
  }

  for (const slide of slides) {
    const panels = slide.querySelectorAll('details');
    panels.forEach((panel, index) => {
      const summary = panel.querySelector(':scope > summary');
      if (!summary) return;
      const generic = summary.textContent.trim() === '展开解题过程';
      if (generic) {
        summary.replaceChildren();
        summary.lang = 'zh-CN';
      } else {
        // Keep the original question, including any typeset math, as its accessible name.
        summary.dataset.hasLabel = '';
      }
      function updateReveal() {
        const action = panel.open ? '收起解题过程' : '展开解题过程';
        summary.dataset.icon = panel.open ? 'minus' : 'plus';
        summary.title = index === 0 ? action + '（R）' : action;
        if (generic) summary.setAttribute('aria-label', action);
      }
      updateReveal();
      panel.addEventListener('toggle', updateReveal);
    });
  }

  picker.addEventListener('change', () => show(picker.selectedIndex));
  prev.addEventListener('click', () => show(current - 1));
  next.addEventListener('click', () => show(current + 1));
  window.addEventListener('hashchange', () => show(pageFromUrl(), false));
  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.target.closest('input,select,textarea,[contenteditable]')) return;
    if (event.key === ' ' && event.target.closest('summary,button,a')) return;
    const destinations = {ArrowRight: current + 1, PageDown: current + 1, ' ': current + 1, ArrowLeft: current - 1, PageUp: current - 1, Home: 0, End: slides.length - 1};
    if (Object.hasOwn(destinations, event.key)) {
      event.preventDefault();
      show(destinations[event.key]);
    } else if (event.key.toLowerCase() === 'r') {
      const reveal = slides[current].querySelector('details');
      if (reveal) reveal.open = !reveal.open;
    } else if (event.key === 'Escape') {
      sources.open = false;
    }
  });
  fullscreen.hidden = !document.fullscreenEnabled;
  fullscreen.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { fullscreen.hidden = !document.fullscreenEnabled; }
  });
  show(pageFromUrl(), false);
})();
