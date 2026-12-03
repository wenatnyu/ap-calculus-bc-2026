// Render the typed TI expression while keeping cursor offsets in its editable source.
(() => {
  'use strict';

  const glyphs = { '*': '×', '/': '÷', '-': '−', pi: 'π', Ans: 'Ans', ans: 'Ans' };
  const variableSubscripts = '₀₁₂₃₄₅₆₇₈₉';

  function span(className, text) {
    const el = document.createElement('span');
    el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function expression(raw, caret = null) {
    const formula = span('ti-expression');
    formula.dataset.expression = raw;
    let cursorDrawn = false;

    function cursorAt(parent, start, end = start + 1) {
      if (cursorDrawn || caret === null || caret < start || caret >= end) return;
      const marker = span('ti-insertion');
      marker.setAttribute('aria-hidden', 'true');
      parent.append(marker);
      cursorDrawn = true;
    }

    const pairs = new Map();
    const opens = [];
    for (let i = 0; i < raw.length; i++) {
      if (raw[i] === '(') opens.push(i);
      if (raw[i] === ')' && opens.length) pairs.set(opens.pop(), i);
    }

    // TI power notation raises the following operand; explicit parentheses can
    // enclose several terms. Ordinary parentheses remain visible elsewhere.
    function operandEnd(start, limit) {
      let pos = start;
      if (pos < limit && ['-', '−', '+'].includes(raw[pos])) pos++;
      if (pos >= limit) return pos;
      if (raw[pos] === '(') return Math.min(limit, (pairs.get(pos) ?? limit) + 1);
      const atom = /^(?:\d+(?:\.\d*)?|\.\d+|[a-z]+\d*)/i.exec(raw.slice(pos, limit));
      if (!atom) return Math.min(pos + 1, limit);
      pos += atom[0].length;
      if (/[a-z]/i.test(atom[0]) && raw[pos] === '(' && pos < limit) {
        pos = Math.min(limit, (pairs.get(pos) ?? limit) + 1);
      }
      return pos;
    }

    function draw(parent, start, limit) {
      let i = start;
      while (i < limit) {
        const remaining = raw.slice(i, limit);
        const rootToken = /^(sqrt|cbrt)\(/i.exec(remaining);
        if (rootToken) {
          const open = i + rootToken[0].length - 1;
          const close = Math.min(pairs.get(open) ?? limit, limit);
          cursorAt(parent, i, open + 1);
          const radical = span('ti-radical');
          if (rootToken[1].toLowerCase() === 'cbrt') radical.append(span('ti-root-index', '3'));
          radical.append(span('ti-hook', '√'));
          const body = span('ti-radicand');
          draw(body, open + 1, close);
          cursorAt(body, close);
          if (close === open + 1) body.append(span('ti-slot', '□'));
          radical.append(body);
          parent.append(radical);
          i = close < limit ? close + 1 : limit;
          continue;
        }

        if (raw[i] === '^' || /^exp\(/i.test(remaining)) {
          const exponential = raw[i] !== '^';
          cursorAt(parent, i, exponential ? i + 3 : i + 1);
          if (exponential) parent.append('e');
          const power = span('ti-power');
          let startPower = exponential ? i + 3 : i + 1;
          const grouped = raw[startPower] === '(';
          if (grouped) {
            cursorAt(power, startPower);
            startPower++;
          }
          const endPower = grouped ? Math.min(pairs.get(startPower - 1) ?? limit, limit) : operandEnd(startPower, limit);
          if (!grouped && endPower === startPower && startPower < limit) {
            // Keep a malformed or partially edited operator visibly editable.
            parent.append('^');
            i++;
            continue;
          }
          draw(power, startPower, endPower);
          if (grouped || startPower === endPower) cursorAt(power, endPower);
          if (startPower === endPower) power.append(span('ti-slot', '□'));
          parent.append(power);
          i = grouped && endPower < limit ? endPower + 1 : endPower;
          continue;
        }

        const name = /^(?:ans|pi|Y[0-9])/i.exec(remaining);
        if (name) {
          const token = name[0];
          cursorAt(parent, i, i + token.length);
          parent.append(/^y/i.test(token) ? 'Y' + variableSubscripts[Number(token[1])] : glyphs[token.toLowerCase()]);
          i += token.length;
          continue;
        }
        cursorAt(parent, i);
        parent.append(glyphs[raw[i]] ?? raw[i]);
        i++;
      }
    }

    draw(formula, 0, raw.length);
    cursorAt(formula, raw.length);
    return formula;
  }

  globalThis.TI84Display = { expression };
})();
