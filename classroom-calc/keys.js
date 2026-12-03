(() => {
  'use strict';

  // The rows below follow the faceplate. Each key keeps a stable action ID
  // separate from the primary, second-function, and alphabetic legends.
  const rows = [
    [
      ['Y=', 'y=', 'statplot', 'STATPLOT', 'f1', 'F1'],
      ['WINDOW', 'window', 'tblset', 'TBLSET', 'f2', 'F2'],
      ['ZOOM', 'zoom', 'format', 'FORMAT', 'f3', 'F3'],
      ['TRACE', 'trace', 'calc', 'CALC', 'f4', 'F4'],
      ['GRAPH', 'graph', 'table', 'TABLE', 'f5', 'F5']
    ],
    [
      ['2nd', '2nd'], ['MODE', 'mode', 'quit', 'HOME'], ['DEL', 'del', 'ins', 'INS']
    ],
    [
      ['ALPHA', 'alpha', 'A-lock', 'ALOCK'],
      ['X', 'X,T,θ,n', 'link', 'LINK', '▫'],
      ['STAT', 'stat', 'list', 'LIST']
    ],
    [
      ['MATH', 'math', 'test', 'TEST', 'A'], ['APPS', 'apps', 'angle', 'ANGLE', 'B'],
      ['PRGM', 'prgm', 'draw', 'DRAW', 'C'], ['VARS', 'vars', 'distr', 'DISTR'], ['CLEAR', 'clear']
    ],
    [
      ['RECIP', 'x⁻¹', 'matrix', 'MATRIX', 'D'], ['sin(', 'sin', 'sin⁻¹', 'asin(', 'E'],
      ['cos(', 'cos', 'cos⁻¹', 'acos(', 'F'], ['tan(', 'tan', 'tan⁻¹', 'atan(', 'G'],
      ['^', '^', 'π', 'pi', 'H']
    ],
    [
      ['SQUARE', 'x²', '√', 'sqrt(', 'I'], [',', ',', 'EE', 'EE', 'J'],
      ['(', '(', '{', '{', 'K'], [')', ')', '}', '}', 'L'], ['/', '÷', 'e', 'e', 'M']
    ],
    [
      ['log(', 'log', '10ˣ', '10^(', 'N'], ['7', '7', 'u', 'u', 'O'],
      ['8', '8', 'v', 'v', 'P'], ['9', '9', 'w', 'w', 'Q'], ['*', '×', '[', '[', 'R']
    ],
    [
      ['ln(', 'ln', 'eˣ', 'exp(', 'S'], ['4', '4', 'L₄', 'L4', 'T'],
      ['5', '5', 'L₅', 'L5', 'U'], ['6', '6', 'L₆', 'L6', 'V'], ['-', '−', ']', ']', 'W']
    ],
    [
      ['STO', 'sto➞', 'rcl', 'RCL', 'X'], ['1', '1', 'L₁', 'L1', 'Y'],
      ['2', '2', 'L₂', 'L2', 'Z'], ['3', '3', 'L₃', 'L3', 'θ'], ['+', '+', 'mem', 'MEM', '“', '"']
    ],
    [
      ['ON', 'on', 'off', 'OFF'], ['0', '0', 'catalog', 'CATALOG', '␣', ' '],
      ['.', '.', 'ⅈ', 'i', ':'], ['NEG', '(−)', 'ans', 'Ans', '?'],
      ['ENTER', 'enter', 'entry', 'ENTRY', 'solve', 'SOLVE']
    ]
  ];

  const keypad = document.getElementById('keypad');
  const rowTops = [313, 382, 438, 495, 552, 609, 665, 722, 779, 836];
  const digitKeys = new Set(['0','1','2','3','4','5','6','7','8','9','.','NEG']);
  const operatorKeys = new Set(['/','*','-','+','ENTER']);
  const fragment = document.createDocumentFragment();

  function legend(className, value) {
    const span = document.createElement('span');
    span.className = className;
    span.textContent = value;
    span.setAttribute('aria-hidden', 'true');
    return span;
  }

  function faceKey(spec, column, row) {
    const [id,label,second,secondAction,alpha,alphaAction] = spec;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'key';
    button.dataset.key = id;
    button.setAttribute('aria-label', label);
    button.style.setProperty('--col', column);
    button.style.setProperty('--top', (rowTops[row] / 9) + '%');
    if (row === 0) button.classList.add('route-key');
    if (digitKeys.has(id)) button.classList.add('number-key');
    if (operatorKeys.has(id)) button.classList.add('operator-key');
    if (second) {
      button.dataset.alt = second;
      button.dataset.second = secondAction;
      button.append(legend('key-second', second));
    }
    if (alpha) {
      if (id !== 'X') button.dataset.alpha = alphaAction ?? alpha;
      button.append(legend('key-alpha', alpha));
    }
    button.append(legend('key-main', label));
    button.title = [
      label,
      second && '2nd → ' + second,
      button.dataset.alpha && 'alpha → ' + alpha
    ].filter(Boolean).join(' · ');
    return button;
  }

  rows.forEach((row, rowIndex) => {
    row.forEach((key, column) => fragment.append(faceKey(key,column,rowIndex)));
  });

  const pad = document.createElement('div');
  pad.className = 'direction-pad';
  pad.setAttribute('role','group');
  pad.setAttribute('aria-label','方向键');
  // These four wedge buttons are real focusable controls with separate hit
  // regions. The central opening belongs to none of the four directions.
  const arrows = [
    ['UP','↑','向上','ArrowUp'], ['RIGHT','→','向右','ArrowRight'],
    ['DOWN','↓','向下','ArrowDown'], ['LEFT','←','向左','ArrowLeft']
  ];
  const svgNS = 'http://www.w3.org/2000/svg';
  function draw(tag,attrs,parent) {
    const el = document.createElementNS(svgNS,tag);
    Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));
    parent.append(el);
    return el;
  }
  const art = draw('svg',{viewBox:'0 0 100 100',class:'pad-art','aria-hidden':'true'},pad);
  arrows.forEach(([id,symbol,name,shortcut], index) => {
    const shape = draw('g',{transform:'rotate('+index*90+' 50 50)',class:'petal petal-'+id},art);
    draw('path',{d:'M15.6 15.6A48.7 48.7 0 0 1 84.4 15.6L61.8 38.2A16.7 16.7 0 0 0 38.2 38.2Z',class:'petal-face'},shape);
    draw('path',{d:'M50 5 45 11h10Z',fill:'#000'},shape);
    if (id==='LEFT' || id==='RIGHT') {
      draw('path',{d:'M50 22 45 28h10ZM44 19h12v1.2H44Z',fill:'#005696'},shape);
    } else {
      // CE uses the up/down keys for brightness or contrast as a secondary function.
      const contrast = id==='DOWN' ? draw('g',{transform:'rotate(180 50 24)'},shape) : shape;
      draw('circle',{cx:39,cy:24,r:3.7,fill:id==='UP'?'#005696':'none',stroke:'#005696','stroke-width':1.3},contrast);
      draw('path',{d:'M39 16v2m0 12v2m-8-8h2m12 0h2m-14-6 1.5 1.5m8 8 1.5 1.5m-11 0 1.5-1.5m8-8 1.5-1.5',fill:'none',stroke:'#005696','stroke-width':1.1},contrast);
      draw('path',{d:'M60 16 55 21h10ZM55 23h10v1.3H55Zm0 3h10v1.2H55Zm0 3h10v1.2H55Z',fill:'#236000'},contrast);
    }
    const btn = document.createElement('button');
    btn.type='button';
    btn.className='direction dir-'+id;
    btn.dataset.key=id;
    btn.setAttribute('aria-label',name);
    btn.setAttribute('aria-keyshortcuts',shortcut);
    btn.title=symbol+' '+name;
    btn.append(legend('key-main sr-only',symbol));
    pad.append(btn);
  });
  fragment.append(pad);
  keypad.replaceChildren(fragment);
})();
