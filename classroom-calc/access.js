// The server returns the ROM only after it verifies the classroom password.
(() => {
  'use strict';

  window.TI84ClassroomAccess = function bindAccess(endpoint, boot, unload) {
    const gate = document.getElementById('classroom-access');
    const form = document.getElementById('class-access-form');
    const field = document.getElementById('class-password');
    const submit = form.querySelector('button');
    const status = document.getElementById('class-access-status');
    const instrument = document.getElementById('instrument-viewport');
    let pending = null;

    function busy(value) {
      form.setAttribute('aria-busy', String(value));
      submit.disabled = value;
      field.readOnly = value;
    }

    function lock() {
      pending?.abort();
      pending = null;
      instrument.inert = true;
      instrument.hidden = true;
      gate.hidden = false;
      field.value = '';
      field.removeAttribute('aria-invalid');
      status.textContent = '';
      status.removeAttribute('data-error');
      busy(false);
    }

    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (pending || !field.value) return;
      const controller = new AbortController();
      pending = controller;
      const timeout = setTimeout(() => controller.abort(), 90000);
      busy(true);
      field.removeAttribute('aria-invalid');
      status.removeAttribute('data-error');
      status.textContent = '正在开机…';
      try {
        const response = await fetch(endpoint, {
          method: 'POST', body: field.value, headers: {'Content-Type': 'text/plain;charset=UTF-8'},
          credentials: 'omit', cache: 'no-store', redirect: 'error', referrerPolicy: 'no-referrer',
          signal: controller.signal
        });
        if (pending !== controller) return;
        if (response.status === 401) {
          field.value = '';
          field.setAttribute('aria-invalid', 'true');
          throw new Error('密码不正确，请重新输入。');
        }
        if (response.status === 429) throw new Error('尝试次数较多，请稍后再试。');
        if (!response.ok || !response.headers.get('Content-Type')?.startsWith('application/octet-stream')) {
          throw new Error('计算器暂时无法打开，请稍后重试。');
        }
        const bytes = new Uint8Array(await response.arrayBuffer());
        if (pending !== controller) return;
        field.value = '';
        try {
          await boot(bytes, controller.signal);
        } catch {
          throw new Error('真机系统未能启动，请重新打开计算器。');
        }
        if (pending !== controller || controller.signal.aborted) return;
        gate.hidden = true;
        instrument.hidden = false;
        instrument.inert = false;
        instrument.querySelector('[data-key="ON"]')?.focus({preventScroll:true});
      } catch (error) {
        if (pending !== controller) return;
        const connectionError = error instanceof TypeError || error.name === 'AbortError';
        status.textContent = connectionError ? '无法连接课堂计算器，请检查网络后重试。' : error.message;
        status.setAttribute('data-error', '');
      } finally {
        clearTimeout(timeout);
        if (pending === controller) {
          pending = null;
          busy(false);
          if (!gate.hidden) field.focus({preventScroll:true});
        }
      }
    });
    // Typing and submitting this form must not activate the keyboard shortcuts.
    gate.addEventListener('keydown', event => event.stopPropagation());
    gate.addEventListener('paste', event => event.stopPropagation());
    function ignoreOutsideGate(event) {
      if (!gate.hidden && !gate.contains(event.target)) event.stopImmediatePropagation();
    }
    document.addEventListener('keydown', ignoreOutsideGate, true);
    document.addEventListener('paste', ignoreOutsideGate, true);
    window.addEventListener('pagehide', () => {
      lock();
      unload();
    });
    window.addEventListener('pageshow', event => {
      if (event.persisted) lock();
    });
    lock();
    if (matchMedia('(pointer: fine)').matches) field.focus({preventScroll:true});
  };
})();
