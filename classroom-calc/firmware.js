/* CE hardware mode runs a personal ROM or the course's configured online image. */
(() => {
  'use strict';
  const control = document.querySelector('#firmware');
  if (!control) return;
  const scriptBase = document.currentScript.src || document.baseURI;
  const display = document.querySelector('.display');
  const keypad = document.querySelector('#keypad');
  const bytesPerROM = 4 * 1024 * 1024;
  const frameMs = 1000 / 60;
  // Only the deployed page configures the ROM endpoint. File copies stay offline.
  const hosted = /^https?:$/.test(location.protocol);
  const accessEndpoint = hosted && document.documentElement.dataset.accessEndpoint?.trim();
  const courseROM = hosted && document.documentElement.dataset.romSrc?.trim();

  // The row/column values are hardware scan positions, not visual positions.
  const rows = [
    [],
    ['GRAPH','TRACE','ZOOM','WINDOW','Y=','2nd','MODE','DEL'],
    ['ON','STO','ln(','log(','SQUARE','RECIP','MATH','ALPHA'],
    ['0','1','4','7',',','sin(','APPS','X'],
    ['.','2','5','8','(','cos(','PRGM','STAT'],
    ['NEG','3','6','9',')','tan(','VARS'],
    ['ENTER','+','-','*','/','^','CLEAR'],
    ['DOWN','LEFT','RIGHT','UP']
  ];
  const scan = new Map();
  rows.forEach((row, r) => row.forEach((key, c) => scan.set(key, [r, c])));
  const keyboard = new Map(Object.entries({
    ArrowUp:'UP', ArrowDown:'DOWN', ArrowLeft:'LEFT', ArrowRight:'RIGHT',
    Enter:'ENTER', '=':'ENTER', Escape:'CLEAR', Backspace:'DEL', Delete:'DEL', x:'X', o:'ON',
    F1:'Y=', F2:'WINDOW', F3:'ZOOM', F4:'TRACE', F5:'GRAPH', F6:'2nd'
  }));
  for (const key of '0123456789.,()+-*/^') keyboard.set(key, key);

  const style = document.createElement('style');
  style.textContent = [
    '.display.hardware-running > :not(.hardware-view){visibility:hidden}',
    '.hardware-view{position:absolute;inset:0;z-index:3;display:grid;place-items:center;background:#fff;color:#111;overflow:hidden}',
    '.hardware-view[hidden],.hardware-view [hidden],#firmware-settings [hidden]{display:none}',
    '.hardware-view canvas{display:block;width:100%;height:100%;image-rendering:pixelated}',
    '.hardware-view .hardware-message{position:absolute;inset:0;display:grid;place-items:center;margin:0;padding:5%;text-align:center;background:#fff;color:#111;font:600 clamp(12px,2.2vmin,22px)/1.4 system-ui,sans-serif}',
    '#firmware-settings{width:min(390px,calc(100vw - 32px));box-sizing:border-box;padding:20px;border:1px solid #bbc4ce;border-radius:12px;background:#fff;color:#172c3e;box-shadow:0 8px 38px #0004;font:15px/1.55 system-ui,sans-serif}',
    '#firmware-settings::backdrop{background:#0006}',
    '#firmware-settings h2{margin:0 0 8px;font-size:19px}',
    '#firmware-settings p{margin:0 0 12px}',
    '#firmware-settings input[type=file]{box-sizing:border-box;width:100%;font:inherit;color:inherit}',
    '#firmware-settings .firmware-remember{display:flex;align-items:center;gap:7px;margin:12px 0}',
    '#firmware-settings .firmware-remember input{margin:0}',
    '#firmware-settings .firmware-actions{flex-wrap:wrap}',
    '#firmware-settings .firmware-status{margin:10px 0 0;color:#334e63}',
    '#firmware-settings .firmware-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:16px}',
    '#firmware-settings button{cursor:pointer;padding:5px 10px;border-radius:5px;border:1px solid #a8b6c1;background:#f8fafb;color:inherit;font:inherit}',
    '#firmware-settings :focus-visible{outline:2px solid #2275b7;outline-offset:2px}'
  ].join('\n');
  document.head.append(style);

  const overlay = document.createElement('div');
  overlay.className = 'hardware-view';
  overlay.hidden = true;
  overlay.innerHTML = '<canvas aria-label="真机系统显示屏"></canvas><p class="hardware-message" role="status"></p>';
  display.append(overlay);
  const canvas = overlay.querySelector('canvas');
  const lcdMessage = overlay.querySelector('p');
  const dialog = document.createElement('dialog');
  dialog.id = 'firmware-settings';
  dialog.setAttribute('aria-labelledby','firmware-heading');
  dialog.innerHTML = `
    <h2 id="firmware-heading">TI-84 Plus CE 真机版</h2>
    <p>选择自己的 TI-84 Plus CE ROM（4 MiB）。文件只在本机读取。</p>
    <label class="firmware-remember"><input id="remember-firmware" type="checkbox" checked>在这个浏览器记住 ROM，下次自动开机</label>
    <input type="file" accept=".rom,.bin,application/octet-stream" aria-label="选择本地 ROM">
    <p class="firmware-status" role="status"></p>
    <div class="firmware-actions">
      <button type="button" class="firmware-use" hidden>使用已记住的 ROM</button>
      <button type="button" class="firmware-forget" hidden>清除已记住的 ROM</button>
      <button type="button" class="firmware-leave" hidden>返回课堂模式</button>
      <button type="button" class="firmware-close">先用课堂模式</button>
    </div>`;
  document.body.append(dialog);
  const input = dialog.querySelector('input[type=file]');
  const remember = dialog.querySelector('#remember-firmware');
  const status = dialog.querySelector('.firmware-status');
  const leave = dialog.querySelector('.firmware-leave');
  const forget = dialog.querySelector('.firmware-forget');
  const reuse = dialog.querySelector('.firmware-use');
  const close = dialog.querySelector('.firmware-close');
  if (courseROM) {
    dialog.querySelector('h2 + p').textContent = '每次打开时从课程地址载入 ROM。也可以选择本地文件，仅在本次使用。';
    remember.closest('label').hidden = true;
    remember.checked = false;
    reuse.textContent = '重新载入课程 ROM';
    control.title = 'TI-84 Plus CE 真机设置';
    control.setAttribute('aria-label', control.title);
  }
  control.setAttribute('aria-haspopup','dialog');
  control.setAttribute('aria-controls',dialog.id);
  control.setAttribute('aria-pressed','false');

  let corePromise, machine, context, image, frameId = 0, previous = 0, elapsed = 0;
  let frames = 0, sawLCD = false, error = false;
  let currentImport = new AbortController();
  let saved = false;
  const queue = [];
  const held = new Map();
  let active = null;
  let needsGap = false;
  let keyboardFocus = false;

  function readBytes(element) {
    return Uint8Array.from(atob(element.textContent.trim()), c => c.charCodeAt(0));
  }
  async function loadCore() {
    const packedGlue = document.getElementById('firmware-glue');
    const packedWasm = document.getElementById('firmware-wasm');
    if (packedGlue && packedWasm) {
      const moduleURL = URL.createObjectURL(new Blob([readBytes(packedGlue)],{type:'text/javascript'}));
      try {
        const api = await import(moduleURL);
        await api.default({module_or_path:readBytes(packedWasm)});
        return api.WasmEmu;
      } finally { URL.revokeObjectURL(moduleURL); }
    }
    const api = await import(new URL('../emulator/vendor/emu_core.js', scriptBase).href);
    await api.default();
    return api.WasmEmu;
  }
  function getCore() {
    if (!corePromise) corePromise = loadCore().catch(err => { corePromise = null; throw err; });
    return corePromise;
  }
  function message(text) {
    if (lcdMessage.textContent !== text) lcdMessage.textContent = text;
    lcdMessage.hidden = !text;
  }
  function scanKey(id, down) { machine.set_key(...scan.get(id), down); }
  function resetKeys() {
    if (active && machine && !error) scanKey(active.id,false);
    active = null;
    needsGap = false;
    queue.length = 0;
    held.clear();
  }
  function press(id, source) {
    if (error || held.has(source) || queue.length >= 64) return;
    const entry = {id, down:Boolean(source), ticks:id === 'ON' ? 12 : 3};
    if (source) held.set(source,entry);
    queue.push(entry);
    if (typeof window.TI84ClassroomTone === 'function') window.TI84ClassroomTone();
  }
  function release(source) {
    const entry = held.get(source);
    if (entry) entry.down = false;
    held.delete(source);
  }
  function tick() {
    if (!active) {
      if (needsGap) needsGap = false;
      else if (queue.length) {
        active = queue.shift();
        scanKey(active.id,true);
      }
    }
    machine.run_cycles(800000);
    frames++;
    if (active && --active.ticks <= 0 && !active.down) {
      scanKey(active.id,false);
      active = null;
      needsGap = true;
    }
  }
  function paint() {
    if (machine.is_device_off()) {
      message('屏幕已关闭 · 按 ON 唤醒');
    } else if (machine.is_lcd_on()) {
      image.data.set(machine.get_framebuffer_rgba());
      context.putImageData(image,0,0);
      sawLCD = true;
      message('');
    } else {
      message(sawLCD ? '屏幕已关闭 · 按 ON 唤醒' :
        frames < 480 ? '正在启动原机系统…' : '屏幕尚未点亮 · 请检查 ROM 型号');
    }
  }
  function requestFrame() {
    if (!frameId && machine && !error && !document.hidden && !dialog.open)
      frameId = requestAnimationFrame(step);
  }
  function stopFrames() {
    cancelAnimationFrame(frameId);
    frameId = previous = elapsed = 0;
  }
  function step(time) {
    frameId = 0;
    elapsed += previous ? Math.min(2*frameMs,time-previous) : frameMs;
    previous = time;
    try {
      while (elapsed >= frameMs) { tick(); elapsed -= frameMs; }
      paint();
      requestFrame();
    } catch (err) {
      error = true;
      message('模拟已停止 · 从原机系统设置重新导入');
      status.textContent = '运行中断，可重新导入 ROM 或返回课堂模式。';
    }
  }
  function unload() {
    stopFrames();
    resetKeys();
    if (machine) machine.free();
    machine = image = null;
    overlay.hidden = true;
    display.classList.remove('hardware-running');
    control.setAttribute('aria-pressed','false');
    leave.hidden = true;
    error = sawLCD = false;
    frames = 0;
    status.textContent = '';
  }
  function startImport() {
    currentImport.abort();
    currentImport = new AbortController();
    return currentImport.signal;
  }

  // Keep this calculator's firmware separate from the course's other browser data.
  // Write and delete complete only when IndexedDB has committed the transaction.
  function storedROM(action, value, signal) {
    return new Promise((resolve, reject) => {
      const open = indexedDB.open('ap-calculus-bc-2026.ti84ce', 1);
      open.onupgradeneeded = () => open.result.createObjectStore('firmware');
      open.onerror = () => reject(open.error);
      let blocked = false;
      open.onblocked = () => { blocked = true; reject(new Error('Storage busy')); };
      open.onsuccess = () => {
        const db = open.result;
        if (blocked || signal?.aborted) { db.close(); reject(new Error('Cancelled')); return; }
        let tx;
        try {
          tx = db.transaction('firmware', ['put','delete'].includes(action) ? 'readwrite' : 'readonly');
          const store = tx.objectStore('firmware');
          const request = action === 'put' ? store.put(value, 'rom') : store[action]('rom');
          const abort = () => { try { tx.abort(); } catch {} };
          signal?.addEventListener('abort', abort, {once:true});
          const release = () => { signal?.removeEventListener('abort', abort); db.close(); };
          tx.oncomplete = () => { release(); resolve(request.result); };
          tx.onabort = () => { release(); reject(tx.error || new Error('Cancelled')); };
        } catch (err) { db.close(); reject(err); }
      };
    });
  }

  function updateSettings() {
    forget.hidden = !saved;
    reuse.hidden = !courseROM && (!saved || Boolean(machine));
    leave.hidden = !machine;
    close.textContent = machine ? '继续使用真机版' : '先用课堂模式';
  }

  function settings(text) {
    stopFrames(); resetKeys(); updateSettings();
    status.textContent = text;
    if (!dialog.open) dialog.showModal();
  }

  function dismiss() {
    currentImport.abort();
    if (dialog.open) dialog.close();
    requestFrame();
  }

  async function bootROM(bytes, signal, persist) {
    if (signal.aborted) return;
    if (!(bytes instanceof Uint8Array) || bytes.byteLength !== bytesPerROM ||
        String.fromCharCode(...bytes.subarray(0,8)) === '**TIFL**' ||
        bytes.every(v => v === bytes[0])) throw new Error('Invalid ROM');
    const Core = await getCore();
    if (signal.aborted) return;
    context = canvas.getContext('2d',{alpha:false});
    if (!context) throw new Error('Canvas unavailable');
    let candidate = new Core();
    let storageWarning = '';
    try {
      if (candidate.load_rom(bytes) !== 0) throw new Error('ROM rejected');
      const newImage = context.createImageData(candidate.framebuffer_width(), candidate.framebuffer_height());
      candidate.power_on();
      if (persist) {
        try {
          await storedROM('put', bytes, signal);
          saved = true;
        } catch {
          storageWarning = '浏览器未能保存 ROM。本次可以使用，下次请重新选择。';
        }
      }
      if (signal.aborted) return;
      unload();
      machine = candidate;
      candidate = null;
      image = newImage;
      canvas.width = image.width; canvas.height = image.height;
      control.setAttribute('aria-pressed','true');
      overlay.hidden = false;
      display.classList.add('hardware-running');
      message('正在启动原机系统…');
      updateSettings();
      if (storageWarning) {
        settings(storageWarning);
      } else {
        if (dialog.open) dialog.close();
        keypad.querySelector('[data-key="ON"]')?.focus({preventScroll:true});
        requestFrame();
      }
    } finally { if (candidate) candidate.free(); }
  }

  function importError() {
    return location.protocol === 'file:' && !document.getElementById('firmware-wasm')
      ? '直接打开本地网页时，请使用课程提供的单文件离线版。'
      : '无法启动这个文件。请选择完整的 TI-84 Plus CE ROM（4 MiB）。';
  }

  input.addEventListener('change', async () => {
    if (accessEndpoint) return;
    const file = input.files[0];
    if (!file) return;
    input.value = '';
    const signal = startImport();
    if (file.size !== bytesPerROM || /\.8[ec]u$/i.test(file.name)) {
      status.textContent = '请选择 4 MiB 的完整 CE ROM。系统升级包不能作为整机镜像。'; return;
    }
    const persist = !courseROM && remember.checked;
    status.textContent = persist ? '正在载入并保存到这个浏览器…' : '正在载入本地 ROM…';
    try {
      await bootROM(new Uint8Array(await file.arrayBuffer()), signal, persist);
    } catch { if (!signal.aborted) settings(importError()); }
  });

  const hardwareLink = new URL(location.href).searchParams.get('mode') === 'hardware' ||
    location.hash === '#hardware' || document.documentElement.dataset.mode === 'hardware' ||
    location.pathname.endsWith('/hardware.html');

  async function openRemembered(promptIfMissing, personalFile) {
    const signal = startImport();
    try {
      if (personalFile) {
        await bootROM(readBytes(personalFile), signal, false);
        return;
      }
      const bytes = await storedROM('get', undefined, signal);
      if (signal.aborted) return;
      saved = bytes !== undefined;
      updateSettings();
      if (saved) await bootROM(bytes, signal, false);
      else if (promptIfMissing) settings('');
    } catch {
      if (signal.aborted) return;
      if (saved || personalFile) settings(importError());
      else if (promptIfMissing) settings('这个浏览器暂时无法读取已记住的 ROM，你仍可以选择文件。');
    }
  }

  async function openCourseROM() {
    const signal = startImport();
    const loadingScreen = !dialog.open && !machine;
    const clearLoading = () => { if (loadingScreen && !machine) overlay.hidden = true; };
    if (loadingScreen) {
      overlay.hidden = false;
      message('正在载入课程 ROM…');
      signal.addEventListener('abort', clearLoading, {once:true});
    } else {
      status.textContent = '正在载入课程 ROM…';
    }
    try {
      const url = new URL(courseROM, document.baseURI);
      if (url.protocol !== 'https:' && !(url.protocol === 'http:' && url.origin === location.origin)) {
        throw new Error('Invalid ROM endpoint');
      }
      const response = await fetch(url, {
        signal, cache:'no-store', credentials:'include', referrerPolicy:'no-referrer'
      });
      if (response.status === 401 || response.status === 403 ||
          (response.ok && response.headers.get('Content-Type')?.includes('text/html'))) {
        if (!signal.aborted) settings('未取得课程 ROM。请确认已登录学校入口，再重新载入。');
        return;
      }
      if (!response.ok) throw new Error('ROM unavailable');
      await bootROM(new Uint8Array(await response.arrayBuffer()), signal, false);
    } catch {
      if (!signal.aborted) settings('课程 ROM 暂时无法载入。可以重试、选择本地 ROM 或先用课堂模式。');
    } finally {
      signal.removeEventListener('abort', clearLoading);
      if (!signal.aborted) clearLoading();
    }
  }

  control.addEventListener('click',async () => {
    if (accessEndpoint) return;
    const signal = startImport();
    settings('');
    if (courseROM) return;
    try {
      const key = await storedROM('getKey', undefined, signal);
      if (!signal.aborted) { saved = key !== undefined; updateSettings(); }
    } catch { /* Manual imports remain available even with storage disabled. */ }
  });
  if (!accessEndpoint) reuse.onclick = courseROM ? openCourseROM : () => openRemembered(true, null);
  forget.onclick = async () => {
    if (courseROM || accessEndpoint) return;
    const signal = startImport();
    try {
      await storedROM('delete', undefined, signal);
      if (signal.aborted) return;
      saved = false; updateSettings();
      status.textContent = machine ? '已清除浏览器中的 ROM。本次已打开的真机版仍可使用。' : '已清除浏览器中的 ROM。';
    } catch {
      if (!signal.aborted) status.textContent = '浏览器未能清除 ROM，请重试。';
    }
  };
  close.onclick = dismiss;
  leave.onclick = () => { unload(); dismiss(); };
  dialog.addEventListener('cancel', event => { event.preventDefault(); dismiss(); });
  dialog.addEventListener('close', requestFrame);
  if (accessEndpoint) {
    control.hidden = true;
    window.TI84ClassroomAccess(accessEndpoint, (bytes, signal) => bootROM(bytes, signal, false), () => {
      unload();
      canvas.width = 0;
      corePromise = null;
    });
  } else {
    const instrument = document.getElementById('instrument-viewport');
    instrument.hidden = false;
    instrument.inert = false;
    const personalFile = location.protocol === 'file:' && document.getElementById('personal-firmware');
    if (courseROM) openCourseROM();
    else openRemembered(hardwareLink, personalFile);
  }

  function keypadButton(event) {
    return event.target.closest?.('button[data-key]');
  }
  document.addEventListener('pointerdown',() => { keyboardFocus = false; },true);
  keypad.addEventListener('pointerdown',event => {
    if (!machine || event.button !== 0) return;
    const button = keypadButton(event);
    if (!button || !scan.has(button.dataset.key)) return;
    event.stopImmediatePropagation();
    button.setPointerCapture(event.pointerId);
    press(button.dataset.key, 'p'+event.pointerId);
  },true);
  for (const eventName of ['pointerup','pointercancel','lostpointercapture']) {
    keypad.addEventListener(eventName,event => {
      if (machine) { event.stopImmediatePropagation(); release('p'+event.pointerId); }
    },true);
  }
  keypad.addEventListener('click',event => {
    if (!machine) return;
    event.stopImmediatePropagation();
    const id = keypadButton(event)?.dataset.key;
    if (event.detail === 0 && scan.has(id)) press(id);
  },true);
  function keyTarget(event) {
    const button = keypadButton(event);
    if (button && (event.key === ' ' || (keyboardFocus && event.key === 'Enter'))) return button.dataset.key;
    return keyboard.get(event.key.length===1 ? event.key.toLowerCase() : event.key);
  }
  document.addEventListener('keydown',event => {
    if (event.key === 'Tab') { keyboardFocus = true; return; }
    if (!machine || dialog.open || event.target.closest?.('input,textarea,select') ||
      event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
    if (event.target.closest?.('button:not([data-key])') && (event.key === ' ' || event.key === 'Enter')) return;
    const id = keyTarget(event);
    event.stopImmediatePropagation();
    if (id && scan.has(id)) {
      event.preventDefault();
      if (!event.repeat) press(id,'k'+(event.code || event.key));
    }
  },true);
  document.addEventListener('keyup',event => {
    const source = 'k'+(event.code || event.key);
    if (machine && held.has(source)) { event.preventDefault(); event.stopImmediatePropagation(); release(source); }
  },true);
  document.addEventListener('paste',event => {
    if (machine && !dialog.open) { event.preventDefault(); event.stopImmediatePropagation(); }
  },true);
  window.addEventListener('blur',resetKeys);
  document.addEventListener('visibilitychange',() => {
    if (document.hidden) { stopFrames(); resetKeys(); } else requestFrame();
  });
  window.addEventListener('pagehide',() => { stopFrames(); resetKeys(); });
  window.addEventListener('pageshow',requestFrame);
})();
