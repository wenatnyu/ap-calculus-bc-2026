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
  const key = document.body.dataset.edition + '/' + topic.dataset.lessonNumber;
  const labs = {
    integral: {
      name: '积分实验室', demo: '积分与累积演示',
      lessons: [
        'long/7.1', 'long/7.2', 'long/8.1', 'long/8.2', 'long/8.3',
        'standard/6.1', 'standard/6.2', 'standard/6.3', 'standard/6.5', 'standard/6.6',
        'standard/6.7', 'standard/6.13'
      ]
    },
    analysis: {
      name: '导数与函数分析实验室', demo: '导数与函数分析演示',
      lessons: [
        'long/2.1', 'long/2.2', 'long/2.3', 'long/5.1', 'long/5.2',
        'long/5.3', 'standard/2.1', 'standard/2.2', 'standard/2.3', 'standard/2.4',
        'standard/5.1', 'standard/5.2', 'standard/5.3', 'standard/5.4', 'standard/5.5',
        'standard/5.6', 'standard/5.7', 'standard/5.8', 'standard/5.9'
      ]
    },
    limit: {
      name: '极限与连续实验室', demo: '极限与连续演示',
      lessons: [
        'long/1.1', 'long/1.2', 'long/1.3', 'long/1.4', 'standard/1.1',
        'standard/1.2', 'standard/1.3', 'standard/1.4', 'standard/1.5', 'standard/1.6',
        'standard/1.7', 'standard/1.8', 'standard/1.9', 'standard/1.10', 'standard/1.11',
        'standard/1.12', 'standard/1.13', 'standard/1.14', 'standard/1.15', 'standard/1.16'
      ]
    },
    applied: {
      name: '导数应用实验室', demo: '导数应用演示',
      lessons: [
        'long/6.1', 'long/6.2', 'long/6.3', 'standard/3.2', 'standard/4.4',
        'standard/4.5', 'standard/5.10', 'standard/5.11', 'standard/5.12'
      ]
    },
    sequence: {
      name: '数列与级数实验室', demo: '数列与部分和演示',
      lessons: ['standard/10.1', 'standard/10.2', 'standard/10.3', 'standard/10.4', 'standard/10.5']
    },
    convergence: {
      name: '级数判别实验室', demo: '收敛判别与误差演示',
      lessons: ['standard/10.6', 'standard/10.7', 'standard/10.8', 'standard/10.9', 'standard/10.10']
    },
    taylor: {
      name: '泰勒近似实验室', demo: '泰勒近似与误差界演示',
      lessons: ['standard/10.11', 'standard/10.12']
    },
    power: {
      name: '幂级数实验室', demo: '幂级数与收敛区间演示',
      lessons: ['standard/10.13', 'standard/10.14', 'standard/10.15']
    },
    arc: {
      name: '弧长实验室', demo: '弧长与折线逼近演示',
      lessons: ['standard/8.13', 'standard/9.3']
    },
    parametric: {
      name: '参数方程实验室', demo: '参数曲线与切线演示',
      lessons: ['standard/9.1', 'standard/9.2']
    },
    vector: {
      name: '向量运动实验室', demo: '向量与平面运动演示',
      lessons: ['standard/9.4', 'standard/9.5', 'standard/9.6']
    },
    polar: {
      name: '极坐标实验室', demo: '极坐标与面积演示',
      lessons: ['standard/9.7', 'standard/9.8', 'standard/9.9']
    },
    field: {
      name: '斜率场与欧拉法实验室', demo: '斜率场与欧拉法演示',
      lessons: ['long/10.1', 'standard/7.3', 'standard/7.4', 'standard/7.5']
    },
    substitution: {
      name: '换元积分实验室', demo: '换元积分演示',
      lessons: ['long/10.2', 'long/10.3', 'standard/6.9']
    },
    separation: {
      name: '分离变量实验室', demo: '分离变量与初值演示',
      lessons: ['long/10.4', 'standard/7.6', 'standard/7.7']
    },
    growth: {
      name: '增长实验室', demo: '增长模型演示',
      lessons: ['standard/7.8', 'standard/7.9']
    },
    trig: {
      name: '原函数实验室', demo: '导数与原函数演示',
      lessons: ['long/9.2', 'standard/6.8']
    },
    average: {
      name: '平均值实验室', demo: '平均值与变化率演示',
      lessons: ['long/9.3', 'standard/8.1']
    },
    motion: {
      name: '运动实验室', demo: '运动与净变化演示',
      lessons: ['long/9.4', 'standard/8.2']
    },
    change: {
      name: '净变化实验室', demo: '变化率与总量演示',
      lessons: ['standard/8.3']
    },
    ftc: {
      name: 'FTC 实验室', demo: '累积与导数演示',
      lessons: ['long/9.1', 'standard/6.4']
    },
    area: {
      name: '面积实验室', demo: '面积演示',
      lessons: ['long/11.1', 'standard/8.4', 'standard/8.5', 'standard/8.6']
    },
    volume: {
      name: '体积实验室', demo: '立体演示',
      lessons: [
        'long/11.2', 'long/11.3', 'long/11.4',
        'standard/8.7', 'standard/8.8', 'standard/8.9', 'standard/8.10', 'standard/8.11', 'standard/8.12'
      ]
    }
  };
  const labType = Object.keys(labs).find(id => labs[id].lessons.includes(key));
  const heightParts = ['2(a) · 平均高度', '2(b) · 平均速度'];
  const rateParts = ['3(a) · r 的平均值', '3(b) · r 的平均变化率'];
  const labParts = {
    'standard/3.2/8': ['第 4 题 · 水平切线', '第 5 题 · 竖直切线'],
    'standard/5.11/4': ['3(a) · 最右位置', '3(b) · 最大速率'],
    'standard/10.1/1': ['回顾 · 前五项', '数列 · 项与下标'],
    'standard/10.2/5': ['第 1 题 · 等比级数', '第 2 题 · 等比级数'],
    'standard/10.3/3': ['第 1 题 · 有理式', '第 2 题 · 等比项'],
    'standard/10.3/4': ['第 3 题 · 调和级数', '第 4 题 · 指数式'],
    'standard/10.4/3': ['第 1 题 · 对数分母', '第 2 题 · 平方分母'],
    'standard/10.5/3': ['第 1 题 · 立方', '第 2 题 · 平方根'],
    'standard/10.5/4': ['第 3 题 · 指数差', '第 4 题 · 指数和', '第 5 题 · 常数项'],
    'standard/10.14/2': ['第 1 题 · 指数函数', '第 2 题 · 正弦函数'],
    'standard/9.7/3': ['第 1 题 · 坐标转换', '第 2 题 · 坐标转换', '第 3 题 · 坐标转换'],
    'long/10.2/1': ['左 · 线性内函数', '右 · 三次内函数'],
    'long/10.2/2': ['左 · 一次根式', '右 · 根式的平方'],
    'long/10.2/4': ['左 · 指数与正弦', '中 · 余弦', '右 · 余切'],
    'long/10.2/5': ['左 · 分式换元', '中 · 直接拆项', '右 · 对数化简'],
    'long/10.4/7': ['(a) · 描出特解', '(b) · 求特解'],
    'standard/6.9/2': ['第 1 题 · 线性', '第 2 题 · 三次', '第 3 题 · 根式'],
    'standard/6.9/3': ['第 4 题 · 指数', '第 5 题 · 余切'],
    'standard/6.9/4': ['第 6 题 · 改写分子', '第 7 题 · 反正弦'],
    'standard/6.9/5': ['第 8 题 · 三次式', '第 9 题 · 正弦'],
    'standard/7.4/1': ['1(a) · 初值 A', '1(b) · 初值 B'],
    'standard/7.8/2': ['第 1 题 · 动物体重', '第 2 题 · 细菌数量'],
    'standard/7.8/4': ['第 3 题 · 指数增长', '第 4 题 · 指数衰减'],
    'standard/7.9/3': ['第 1 题 · 标准式', '第 2 题 · 因式分解式'],
    'standard/7.9/4': ['第 3 题 · 标准式', '第 4 题 · 因式分解式'],
    'long/9.3/6': heightParts,
    'long/9.3/7': rateParts,
    'standard/6.8/3': ['第 1 题 · 指数函数', '第 2 题 · 初值'],
    'standard/6.8/4': ['第 3 题 · 对数形式', '第 4 题 · 初值'],
    'standard/6.8/6': ['第 5 题 · 正切', '第 6 题 · 初值'],
    'standard/6.8/8': ['第 7 题 · 反正弦', '第 8 题 · 反正割'],
    'standard/6.8/9': ['第 9 题 · 分式改写', '第 10 题 · 幂函数改写'],
    'standard/8.1/3': ['第 1 题 · 平均高度', '第 1 题 · 求中值点'],
    'standard/8.1/4': heightParts,
    'standard/8.1/5': rateParts,
    'standard/8.2/2': ['2(a) · 10 分钟后', '2(b) · 15 分钟后'],
    'standard/8.2/3': ['2(c) · 两家距离', '2(d) · 总路程'],
    'standard/8.2/5': ['3(a) · 从 0 秒出发', '3(b) · 从 1 秒出发'],
    'standard/8.3/4': ['3(a) · 积分的含义', '3(b) · 左端点估计', '3(c) · 8 小时后的水量'],
    'standard/8.3/5': ['4(a) · 水量净变化', '4(b) · 精确值'],
    'standard/6.4/5': ['第 1 题 · 上限 x', '第 2 题 · 上限 x³', '第 3 题 · 上限 4x'],
    'standard/6.4/6': ['第 4 题 · 对称端点', '第 5 题 · 2x 到 3x'],
    'standard/8.7/4': ['3a · 垂直于 x 轴', '3b · 垂直于 y 轴'],
    'standard/8.8/2': ['等边三角形', '等腰直角三角形'],
    'standard/8.8/4': ['a · 等边三角形', 'b · 等腰直角三角形', 'c · 半圆']
  };
  function labLink(href) {
    return Object.assign(document.createElement('a'), {href, target: '_blank', rel: 'noopener noreferrer'});
  }
  let lab;
  if (labType) {
    lab = create('div', 'lab-tool ' + labType + '-tool');
    $('[data-icon="practice"]').before(lab);
  }
  if (lab && Object.keys(labParts).some(route => route.startsWith(key + '/'))) {
    sources.name = 'viewer-tools';
    document.addEventListener('click', event => {
      if (!lab.contains(event.target) || event.target.closest('a')) lab.querySelector('details')?.removeAttribute('open');
    });
    document.addEventListener('keydown', event => {
      const menu = lab.querySelector('details[open]');
      if (event.key === 'Escape' && menu) {
        menu.open = false;
        menu.querySelector('summary').focus();
      }
    });
  }
  function updateLab() {
    // A lesson may span multiple slides. Always address its original worksheet group.
    const group = paper ? picker.value : $('.slide:not([hidden])').dataset.question;
    const route = key + '/' + group;
    const href = '../' + labType + '-lab/#' + route;
    const parts = labParts[route];
    const {name, demo} = labs[labType];
    if (!parts) {
      // Keep focus and the existing icon when moving between single-model groups.
      const current = lab.querySelector(':scope > a');
      if (current) {
        current.href = href;
        return;
      }
      const link = labLink(href);
      setIcon(link, labType, name + ' · 打开本题' + demo + '（新标签页）');
      lab.replaceChildren(link);
      return;
    }
    // Hash and slide state can both update the counter for the same group.
    // Keep its menu (and the teacher's current focus) intact on the second update.
    if (lab.firstElementChild?.dataset.route === route) return;
    const menu = document.createElement('details');
    menu.dataset.route = route;
    menu.name = 'viewer-tools';
    const summary = document.createElement('summary');
    setIcon(summary, labType, name + ' · 选择小题');
    const choices = document.createElement('nav');
    choices.setAttribute('aria-label', '选择' + demo);
    parts.forEach((part, i) => {
      const link = labLink(href + '/' + 'abc'[i]);
      link.textContent = part;
      link.setAttribute('aria-label', part + '（新标签页）');
      choices.append(link);
    });
    menu.append(summary, choices);
    lab.replaceChildren(menu);
  }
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
    if (lab) updateLab();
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
