// Each target is a worksheet group, not a PDF page. The first target in each
// edition is the return link used by the reader and the question directory.
(() => {
  const locations = {
     1: ['long/6.3#4', 'long/0.3#4', 'standard/5.10#5', 'standard/5.11#3'],
     2: ['long/0.3#4'],
     3: ['long/2.3#3', 'standard/2.4#4'],
     4: ['long/2.3#4', 'standard/5.1#1'],
     5: ['long/1.4#10', 'long/2.3#4', 'standard/1.16#1', 'standard/5.1#3'],
     6: ['long/5.1#6', 'standard/5.2#3'],
     7: ['long/2.3#2', 'long/5.1#5', 'standard/2.4#2', 'standard/5.2#3'],
     8: ['long/2.3#2', 'standard/1.10#2', 'standard/2.4#3'],
     9: ['long/7.2#6', 'standard/6.2#6'],
    10: ['long/7.2#10', 'standard/6.2#6', 'standard/6.3#3'],
    11: ['long/8.3#2', 'standard/6.8#4', 'long/10.4#3'],
    12: ['long/9.1#6', 'standard/6.4#3', 'long/9.1#1', 'long/9.1#5', 'standard/6.4#1', 'standard/6.4#2'],
    13: ['long/9.1#6', 'standard/6.4#3', 'long/9.1#1', 'long/9.1#7', 'standard/6.4#1'],
    14: ['long/9.1#6', 'long/8.3#3', 'standard/6.4#3', 'standard/6.8#1', 'long/9.1#1', 'long/9.1#4', 'standard/6.4#2'],
    15: ['long/9.1#6', 'standard/6.4#4', 'long/3.4#1', 'standard/3.1#2', 'long/9.1#5', 'long/9.1#7',
         'long/9.1#9', 'long/9.1#10', 'long/9.1#11', 'long/9.1#12', 'standard/6.4#6'],
    16: ['long/9.1#8', 'standard/6.4#5'],
    17: ['long/9.1#8', 'long/8.2#6', 'standard/6.4#5', 'standard/6.7#5'],
    18: ['long/9.1#8', 'standard/6.4#5', 'long/8.3#3'],
    19: ['long/9.1#6', 'standard/6.4#4'],
    20: ['long/9.1#6', 'long/8.2#6', 'standard/6.4#4', 'standard/6.7#5', 'long/9.1#4', 'long/9.1#9', 'long/9.1#12'],
    21: ['long/9.3#5', 'long/2.3#4', 'standard/8.1#2', 'standard/5.1#1'],
    22: ['standard/6.13#5', 'standard/6.13#7'],
    23: ['long/10.1#2', 'standard/7.3#1', 'standard/7.4#1'],
    24: ['long/10.1#4', 'long/10.4#3', 'standard/7.4#1', 'standard/7.7#1'],
    25: ['long/10.4#3', 'standard/7.7#1'],
    26: ['long/10.4#3', 'standard/7.7#1', 'standard/7.2#1'],
    27: ['long/10.2#3', 'long/3.4#1', 'standard/6.9#1', 'standard/3.1#2'],
    28: ['long/10.2#7', 'standard/6.9#3', 'standard/6.14#1'],
    29: ['long/10.2#6', 'long/9.2#2', 'standard/6.14#1'],
    30: ['long/10.2#6', 'standard/6.9#3', 'standard/6.14#1'],
    31: ['long/11.4#5', 'standard/8.8#3', 'long/11.3#2', 'standard/8.11#2',
         'long/11.4#1', 'standard/8.7#2', 'standard/8.12#4'],
    32: ['standard/6.11#1', 'standard/6.11#2'],
    33: ['standard/6.11#2'],
    34: ['standard/6.11#3'],
    35: ['standard/6.11#2', 'standard/6.11#3'],
    36: ['standard/6.13#9'],
    37: ['standard/6.13#9'],
    38: ['standard/6.13#3', 'standard/6.13#2', 'standard/6.13#7']
  };
  const categories = [
    [1, '计算器与图像'], [3, '连续性、导数与中值定理'], [9, '梯形近似与原函数'],
    [12, '微积分基本定理与累积函数'], [21, '积分中值定理与反常积分'],
    [23, '斜率场与微分方程'], [27, '换元与三角积分'], [31, '截面与体积'], [32, '分部积分']
  ];
  // Later questions can belong to an existing topic without changing their permanent IDs.
  const topicStart = {36: 21, 37: 21, 38: 21};
  const sections = categories.map(([first, label], i) => ({
    label, ids: Object.keys(locations).map(Number).filter(n => {
      const topic = topicStart[n] ?? n;
      return topic >= first && topic < (categories[i+1]?.[0] || Infinity);
    })
  }));
  const lessons = {};
  const targets = {};
  for (const [key, refs] of Object.entries(locations)) {
    targets[key] = refs.map(ref => {
      const [lesson, position] = ref.split('#');
      const [edition, topic] = lesson.split('/');
      const unit = topic.split('.')[0];
      const group = Number(position);
      const groups = lessons[lesson] ??= {};
      (groups[group] ??= []).push(Number(key));
      return {
        edition, topic, group,
        label: (edition === 'long' ? '长课版 ' : '标准版 ') + topic,
        path: (edition === 'long' ? 'long-' : '') + 'unit-' + unit + '-notes/' + topic + '.html'
      };
    });
  }
  // Only fetch the collections used by this lesson. The directory requests all.
  const collections = [
    {ids:[1,2,9,10,11], files:['inquiry-tools.js']},
    {ids:[3,4,5,6,7,8], files:['inquiry-theorems.js']},
    {ids:sections[3].ids, files:['ftc-inquiries.js', 'ftc-illustrations.js']},
    {ids:sections.slice(4).flatMap(section => section.ids), files:['inquiry-integrals.js']}
  ];
  const root = new URL('../', document.currentScript.src);
  function script(path) {
    return new Promise((resolve, reject) => {
      const node = document.createElement('script');
      node.src = new URL(path + '?v=course-1', root);
      node.onload = resolve;
      node.onerror = reject;
      document.head.append(node);
    });
  }
  async function load(ids) {
    window.ftcInquiries = [];
    const files = collections.filter(c => c.ids.some(id => ids.includes(id)))
      .flatMap(c => c.files.map(file => 'assets/' + file));
    if (!window.katex) files.push('unit-1-notes/math/katex.min.js');
    await Promise.all(files.map(script));
    if (ids.some(id => !window.ftcInquiries.some(q => q.id === id))) {
      throw new Error('Missing inquiry data');
    }
  }
  window.calculusInquiries = {lessons, targets, sections, load, script};
})();
