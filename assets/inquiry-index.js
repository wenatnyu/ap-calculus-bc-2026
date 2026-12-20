(async () => {
  'use strict';
  const {sections, targets, load} = window.calculusInquiries;
  const area = document.getElementById('questions');
  const menu = document.getElementById('topics');
  const find = document.getElementById('find');
  const feedback = document.getElementById('feedback');
  const all = sections.flatMap(topic => topic.ids);
  try {
    await load(all);
  } catch {
    area.removeAttribute('aria-busy');
    feedback.textContent = '问答暂时无法载入，请刷新重试。';
    return;
  }
  const articles = new Map(window.ftcInquiries.map(item => [item.id,item]));
  const normalize = text => text.toLowerCase().replace(/\s+/g,'');
  const rows = [];
  let selected = 0;
  const buttons = [{label:'全部问题',ids:all},...sections].map(({label,ids}, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.innerHTML = label + '<small>' + ids.length + '</small>';
    button.addEventListener('click', () => {
      selected = i;
      find.value = '';
      update();
      window.scrollTo(0,0);
    });
    menu.append(button);
    return button;
  });
  for (const [i,{label,ids}] of sections.entries()) {
    const group = document.createElement('section');
    group.className = 'group';
    group.innerHTML = '<h2>' + label + '</h2>';
    for (const id of ids) {
      const article = articles.get(id);
      const number = String(id).padStart(2,'0');
      const pages = targets[id];
      const href = p => p.path + '?ask=' + id + '#q-' + p.group;
      const entry = document.createElement('div');
      entry.className = 'entry';
      const title = article.title.replace(/\\\((.*?)\\\)/g, (_, math) => katex.renderToString(math));
      entry.innerHTML = '<small>' + number + '</small><a href="' + href(pages[0]) + '">' + title + '</a>';
      const versions = document.createElement('div');
      versions.className = 'versions';
      for (const edition of ['standard','long']) {
        const primary = pages.find(p => p.edition === edition);
        if (!primary) continue;
        const a = document.createElement('a');
        a.href = href(primary);
        a.textContent = primary.label;
        a.title = primary.label + ' · 第 ' + primary.group + ' 屏';
        versions.append(a);
      }
      entry.append(versions);
      group.append(entry);
      const text = [number,label,article.title,article.short,article.brief,...pages.map(p => p.label)].join(' ');
      rows.push({menuIndex:i+1, entry, text:normalize(text)});
    }
    area.append(group);
  }
  function update() {
    const term = normalize(find.value);
    let count = 0;
    for (const row of rows) {
      row.entry.hidden = (selected !== 0 && row.menuIndex !== selected) || !row.text.includes(term);
      if (!row.entry.hidden) count++;
    }
    buttons.forEach((b,i) => b.setAttribute('aria-pressed',String(i === selected)));
    for (const group of area.querySelectorAll('.group')) group.hidden = !group.querySelector('.entry:not([hidden])');
    feedback.textContent = count ? '' : '没有匹配的问题，试试其他关键词或切换到全部问题。';
  }
  find.addEventListener('input',update);
  update();
  area.removeAttribute('aria-busy');
})();
