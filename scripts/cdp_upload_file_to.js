// 通用上传：定位含指定文本的容器内的虚线卡片按钮 -> 真实点击 -> 拦截文件选择器 -> 设置文件
// 用法: node cdp_upload_file_to.js <ws-url> <容器文本> <file-path>
const [, , wsUrl, containerText, filePath] = process.argv;
const ws = new WebSocket(wsUrl);
let msgId = 0;
const pending = new Map();

function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++msgId;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
}

ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const p = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) p.reject(new Error(JSON.stringify(msg.error)));
    else p.resolve(msg.result);
  } else if (msg.method === 'Page.fileChooserOpened') {
    (async () => {
      try {
        await send('DOM.setFileInputFiles', { files: [filePath], backendNodeId: msg.params.backendNodeId });
        console.log('UPLOADED');
        process.exit(0);
      } catch (e) {
        console.error('SET_ERR:', e.message);
        process.exit(1);
      }
    })();
  }
};

ws.onopen = async () => {
  try {
    await send('Page.enable', {});
    await send('Page.setInterceptFileChooserDialog', { enabled: true });
    const loc = `(() => {
      const head = Array.from(document.querySelectorAll('*')).find(e => (e.innerText||'').includes(${JSON.stringify(containerText)}) && (e.innerText||'').length < 50 && (e.offsetWidth||e.offsetHeight));
      if (!head) return null;
      let cur = head;
      for (let i = 0; i < 8 && cur; i++) {
        cur = cur.parentElement;
        if (!cur) continue;
        const card = Array.from(cur.querySelectorAll('div,button')).find(e => (e.className||'').toString().includes('dashed') && (e.offsetWidth||e.offsetHeight));
        if (card) { card.scrollIntoView({ block: 'center' }); return true; }
      }
      return null;
    })()`;
    await send('Runtime.evaluate', { expression: loc, returnByValue: true });
    await new Promise((r) => setTimeout(r, 800));
    const loc2 = `(() => {
      const head = Array.from(document.querySelectorAll('*')).find(e => (e.innerText||'').includes(${JSON.stringify(containerText)}) && (e.innerText||'').length < 50 && (e.offsetWidth||e.offsetHeight));
      if (!head) return null;
      let cur = head;
      for (let i = 0; i < 8 && cur; i++) {
        cur = cur.parentElement;
        if (!cur) continue;
        const card = Array.from(cur.querySelectorAll('div,button')).find(e => (e.className||'').toString().includes('dashed') && (e.offsetWidth||e.offsetHeight));
        if (card) {
          const r = card.getBoundingClientRect();
          return {x: r.x + r.width / 2, y: r.y + r.height / 2};
        }
      }
      return null;
    })()`;
    const r = await send('Runtime.evaluate', { expression: loc2, returnByValue: true });
    const pt = r.result.value;
    if (!pt) { console.error('NOT_FOUND'); process.exit(1); }
    console.log('target:', JSON.stringify(pt));
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
    const deadline = Date.now() + 15000;
    const tick = setInterval(() => {
      if (Date.now() > deadline) {
        clearInterval(tick);
        console.error('TIMEOUT_NO_CHOOSER');
        process.exit(2);
      }
    }, 1000);
  } catch (e) {
    console.error('ERR:', e.message);
    process.exit(1);
  }
};
