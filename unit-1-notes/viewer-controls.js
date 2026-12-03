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
  const lessonNumber = topic.title.match(/\d+\.\d+/);
  if (lessonNumber) topic.dataset.lessonNumber = lessonNumber[0];

  const returnPaper = header.querySelector('.return-paper');
  if (returnPaper) setIcon(returnPaper, 'paper', '回到原题');

  const calculator = document.createElement('a');
  calculator.href = 'https://mycalculatorpal.com/ti84-calculator/ti84/index.html';
  calculator.target = '_blank';
  calculator.rel = 'noopener noreferrer';
  setIcon(calculator, 'calculator', '打开 MyCalculatorPal TI-84 Plus CE 计算器（新标签页）');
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
})();
