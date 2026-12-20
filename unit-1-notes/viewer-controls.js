(function initializeViewerControls() {
  const header = document.querySelector('.top');
  const back = header.querySelector('.back');
  const topic = header.querySelector('.topic');
  const sources = header.querySelector('.sources');

  function setIcon(control, icon, label, title = label) {
    control.dataset.icon = icon;
    control.lang = 'zh-CN';
    control.setAttribute('aria-label', label);
    control.title = title;
    control.replaceChildren();
  }

  const destination = back.textContent.trim().replace(/^←\s*/, '').replace(/Unit (\d+)/, '第 $1 单元');
  setIcon(back, 'back', '返回' + destination + '目录');
  topic.title = topic.textContent.trim();
  const lessonNumber = location.pathname.match(/\d+\.\d+(?=(?:-lesson)?\.html$)/) || topic.title.match(/\d+\.\d+/);
  if (lessonNumber) topic.dataset.lessonNumber = lessonNumber[0];

  const returnPaper = header.querySelector('.return-paper');
  if (returnPaper) setIcon(returnPaper, 'paper', '回到原题');

  const calculator = document.createElement('a');
  calculator.href = '../classroom-calc/launch.html';
  calculator.target = '_blank';
  calculator.rel = 'noopener noreferrer';
  setIcon(calculator, 'calculator', '打开 TI‑84 Plus CE 真机版（新标签页）');
  sources.before(calculator);
  setIcon(sources.querySelector('summary'), 'resources', '配套资料');

  const previous = document.querySelector('#previous, #prev');
  const next = document.getElementById('next');
  const previousLabel = previous.getAttribute('aria-label');
  const nextLabel = next.getAttribute('aria-label');
  setIcon(previous, 'prev', previousLabel, previousLabel + '（←）');
  setIcon(next, 'next', nextLabel, nextLabel + '（→）');

  const fullscreen = document.getElementById('fullscreen');
  function updateFullscreenIcon() {
    if (document.fullscreenElement) setIcon(fullscreen, 'exit-fullscreen', '退出全屏');
    else setIcon(fullscreen, 'fullscreen', '进入全屏');
  }
  updateFullscreenIcon();
  document.addEventListener('fullscreenchange', updateFullscreenIcon);

  // One toolbar serves the original worksheets and the companion lesson decks.
  const $ = selector => document.querySelector(selector);
  const create = (tag, className) => Object.assign(document.createElement(tag), {className});
  const paper = document.body.classList.contains('paper-viewer');
  const long = location.pathname.includes('/long-unit-');
  const edition = (long ? '长课版 ' : '标准版 ') + topic.dataset.lessonNumber;
  // A separate tab preserves the projected slide and its answer state.
  if (lessonNumber) {
    const practice = document.createElement('a');
    const section = (long ? 'L' : '') + lessonNumber[0];
    practice.href = '../practice/index.html#topics?lesson=' + section;
    practice.target = '_blank';
    practice.rel = 'noopener';
    setIcon(practice, 'practice', '本节习题 · ' + edition + '（新标签页）');
    calculator.before(practice);
  }
  const picker = $(paper ? '#question-picker' : '#pageChoice');
  document.body.dataset.edition = long ? 'long' : 'standard';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#113e69');
  // Keep one set of controls. On a phone the navigation stays in thumb reach.
  const wide = matchMedia('(min-width:781px)');
  const navigation = $('.controls');
  const title = paper ? $('#group-title') : create('span', 'ftc-lesson-title');
  const titleHome = title.parentElement;
  const jump = create('div', 'ftc-jump');
  const locate = $('#locate');
  const anchor = document.createComment('compact navigation');
  const pickerHome = document.createComment('question picker');
  navigation.before(anchor);
  picker.before(pickerHome);
  header.querySelector('.topic').dataset.edition = edition;
  if (!paper) {
    title.textContent = '本题讲解';
  }
  function arrange() {
    if (wide.matches) {
      header.querySelector(':scope > .spacer').before(navigation);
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

  function describePicker() {
    picker.title = '切换题目 · ' + picker.selectedOptions[0].textContent;
  }
  describePicker();
  new MutationObserver(describePicker).observe($('#counter'), {childList:true});
  if (paper) {
    $('.answer-head h2').after($('#lesson-link'));
    // Restore the pre-projection layout without hiding any revealed math.
    let restorePanel = false;
    function expandPaper() {
      if (!wide.matches || $('.ftc-dialog[open],.ftc-asking') || $('#answer-list').hidden) return;
      restorePanel = true;
      $('#answer-key').click();
    }
    document.addEventListener('fullscreenchange', () => {
      if (document.fullscreenElement) expandPaper();
      else if (restorePanel) {
        restorePanel = false;
        if ($('#answer-list').hidden && !$('.ftc-asking')) $('#answer-key').click();
      }
    });
    // A browser can decline fullscreen. Still use the width available in the tab.
    document.addEventListener('fullscreenerror', () => {
      expandPaper();
      restorePanel = false;
    });
  }

  // Load only the relevant follow-ups. Navigation and answer controls work
  // independently, including when the question collections are offline.
  const key = document.body.dataset.edition + '/' + topic.dataset.lessonNumber;
  const map = document.createElement('script');
  map.src = '../assets/inquiry-map.js?v=course-1';
  map.onload = async () => {
    const course = window.calculusInquiries;
    const groups = course.lessons[key];
    if (!groups) return;
    const ids = [...new Set(Object.values(groups).flat())].sort((a,b) => a-b);
    try {
      await course.load(ids);
      await course.script('assets/ftc-discussion.js');
    } catch {
      // A failed network request should not block access to the directory.
      const fallback = document.createElement('a');
      fallback.href = '../inquiries.html';
      fallback.textContent = '数学问答';
      sources.querySelector('nav').append(fallback);
    }
  };
  document.head.append(map);
})();
