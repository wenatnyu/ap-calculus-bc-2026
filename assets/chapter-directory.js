(() => {
  const directory = document.querySelector('.directory');
  if (!directory) return;

  const chapter = location.pathname.match(/\/(long-)?unit-(\d+)-notes\//);
  if (chapter) {
    const practice = document.createElement('a');
    practice.href = '../practice/index.html#topics?unit=' + (chapter[1] ? 'L' : '') + chapter[2];
    practice.className = 'notes-home practice-home';
    practice.setAttribute('aria-label', '本章习题');
    practice.title = '本章习题';
    practice.innerHTML = '<svg class="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h10M4 4v16h16v-8M10 15l1-4 8-8 3 3-8 8z"/></svg><span>本章习题</span>';
    directory.querySelector('.notes-home').before(practice);

    // Keep the links to the original PDFs beside the interactive review.
    const longCourse = Boolean(chapter[1]);
    const group = longCourse ? 'long' : 'standard';
    const chapterNumber = longCourse && chapter[2] === '8' ? '7' : chapter[2];
    for (const row of directory.querySelectorAll('.catalog-review, .catalog-supplement')) {
      const heading = row.querySelector('strong, .catalog-supplement > span');
      if (!heading || (row.matches('.catalog-supplement') && chapter[2] !== '0')) continue;
      const query = new URLSearchParams({c:row.id === 'semester-review' ? '6s' : chapterNumber});
      if (!longCourse) query.set('part', row.id === 'mid-unit-review' ? '期中复习' : '章末复习');
      const link = document.createElement('a');
      link.href = '../practice/index.html#' + group + '?' + query;
      link.className = 'review-reader';
      link.title = longCourse ? '打开在线复习' : '打开在线复习与订正作业';
      link.setAttribute('aria-label', heading.textContent.trim() + ' · ' + link.title);
      link.append(...heading.childNodes);
      heading.append(link);
    }
  }

  const list = directory.querySelector('.catalog-list');
  const entries = Array.from(list.children);
  const pager = directory.querySelector('.pagination');
  const previous = pager.querySelector('[data-prev]');
  const next = pager.querySelector('[data-next]');
  const counter = pager.querySelector('[data-page]');
  const language = directory.querySelector('button[data-language]');
  let pages = [];
  let current = 0;
  let scheduled = 0;

  function entryIndex(element) {
    return entries.findIndex(entry => entry.contains(element));
  }

  function fragmentIndex() {
    const target = document.getElementById(location.hash.slice(1));
    return target ? entryIndex(target) : -1;
  }

  function readingPosition() {
    const focused = entryIndex(document.activeElement);
    if (focused !== -1) return focused;
    const linked = fragmentIndex();
    if (linked !== -1) return linked;
    return pages[current]?.start ?? history.state?.chapterEntry ?? 0;
  }

  function showPage(number) {
    current = number;
    const page = pages[number];
    list.style.setProperty('--rows', page.rows);
    entries.forEach((entry, index) => { entry.hidden = index < page.start || index >= page.end; });
    pager.hidden = pages.length === 1;
    const active = document.activeElement;
    previous.disabled = number === 0;
    next.disabled = number === pages.length - 1;
    const text = (number + 1) + ' / ' + pages.length;
    if (counter.textContent !== text) counter.textContent = text;
    if (!pager.hidden) {
      if (active === previous && previous.disabled) next.focus({ preventScroll: true });
      if (active === next && next.disabled) previous.focus({ preventScroll: true });
    }
  }

  function showEntry(index) {
    const page = pages.findIndex(p => index >= p.start && index < p.end);
    showPage(Math.max(0, page));
  }

  function paginate(position = readingPosition()) {
    directory.setAttribute('data-paged', '');
    entries.forEach(entry => { entry.hidden = false; });
    pager.hidden = true;
    // Use one item per grid row while measuring so taller neighbours cannot
    // stretch short items. The real column widths are still set by CSS.
    list.style.setProperty('--rows', entries.length);
    const css = getComputedStyle(list);
    const columns = Math.max(1, parseInt(css.getPropertyValue('--columns'), 10) || 1);
    const gap = parseFloat(css.rowGap) || 0;
    const padding = parseFloat(css.paddingTop) + parseFloat(css.paddingBottom);
    const heights = entries.map(entry => {
      const style = getComputedStyle(entry);
      return entry.getBoundingClientRect().height + parseFloat(style.marginTop) + parseFloat(style.marginBottom);
    });

    function requiredHeight(start, end, rows) {
      let height = Math.max(0, rows - 1) * gap;
      for (let row = 0; row < rows; row++) {
        let tallest = 0;
        for (let index = start + row; index < end; index += rows) {
          tallest = Math.max(tallest, heights[index]);
        }
        height += tallest;
      }
      return height;
    }

    function fit(start, end, available) {
      const rows = Math.ceil((end - start) / columns);
      if (requiredHeight(start, end, rows) > available) return null;
      // When there is room, keep a review in the column of the lesson it follows.
      if (columns === 2 && start + rows < end && entries[start + rows].matches('.catalog-review')
          && requiredHeight(start, end, rows + 1) <= available) {
        return { start, end, rows: rows + 1 };
      }
      return { start, end, rows };
    }

    const whole = fit(0, entries.length, list.clientHeight - padding);
    if (whole) {
      pages = [whole];
      showPage(0);
      return;
    }

    pager.hidden = false;
    const available = list.clientHeight - padding;
    const result = [];
    for (let start = 0; start < entries.length;) {
      let page = null;
      // Row heights depend on which items share a row across the two columns.
      for (let end = entries.length; end > start; end--) {
        page = fit(start, end, available);
        if (page) break;
      }
      if (!page) {
        // At extreme zoom a single item may exceed the available viewport.
        // Restore ordinary document flow so every link is still reachable.
        directory.removeAttribute('data-paged');
        pages = [{ start: 0, end: entries.length, rows: Math.ceil(entries.length / columns) }];
        showPage(0);
        return;
      }
      result.push(page);
      start = page.end;
    }
    pages = result;
    showEntry(position);
  }

  function turn(delta) {
    const target = current + delta;
    if (target < 0 || target >= pages.length) return;
    showPage(target);
    const url = new URL(location.href);
    const linked = fragmentIndex();
    if (linked !== -1 && entries[linked].hidden) url.hash = '';
    history.replaceState({ ...history.state, chapterEntry: pages[target].start }, '', url);
  }

  function scheduleLayout() {
    if (scheduled) return;
    scheduled = requestAnimationFrame(() => {
      scheduled = 0;
      paginate();
    });
  }

  previous.addEventListener('click', () => turn(-1));
  next.addEventListener('click', () => turn(1));
  language?.addEventListener('click', () => {
    const position = readingPosition();
    const showEnglish = directory.dataset.language !== 'en';
    directory.dataset.language = showEnglish ? 'en' : 'zh';
    language.textContent = showEnglish ? '中' : 'EN';
    language.setAttribute('aria-label', showEnglish ? '显示中文课名' : '显示英文课名');
    language.setAttribute('aria-pressed', String(showEnglish));
    paginate(position);
  });
  window.addEventListener('resize', scheduleLayout);
  window.visualViewport?.addEventListener('resize', scheduleLayout);
  window.addEventListener('pageshow', scheduleLayout);
  window.addEventListener('hashchange', () => {
    const linked = fragmentIndex();
    if (linked !== -1) showEntry(linked);
  });
  document.fonts?.ready.then(scheduleLayout);
  paginate();
})();
