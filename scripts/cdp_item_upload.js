// 物品图片一键上传：定位第 N 个物品图片按钮 -> 真实鼠标点击 -> 拦截文件选择器 -> 设置文件
// 用法: node cdp_item_upload.js <ws-url> <item-index(0起)> <file-path>
const [, , wsUrl, itemIdxArg, filePath] = process.argv;
const itemIdx = parseInt(itemIdxArg || '0', 10);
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
        console.log('ITEM_UPLOADED');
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
    const locate = `(() => {
      const nameInputs = Array.from(document.querySelectorAll('input')).filter(i => i.type === 'text' && (i.placeholder||'').includes('物品名称'));
      const input = nameInputs[${itemIdx}];
      if (!input) return null;
      let card = input;
      for (let i = 0; i < 8 && card; i++) {
        card = card.parentElement;
        if (card && (card.innerText||'').includes('物品图片')) break;
      }
      if (!card) return null;
      const target = card.querySelector('img') || Array.from(card.querySelectorAll('div,span,label')).find(e => (e.innerText||'').includes('点击选择图片') && (e.offsetWidth||e.offsetHeight));
      if (!target) return null;
      target.scrollIntoView({ block: 'center' });
      return true;
    })()`;
    await send('Runtime.evaluate', { expression: locate, returnByValue: true });
    await new Promise((r) => setTimeout(r, 800));
    const locate2 = `(() => {
      const nameInputs = Array.from(document.querySelectorAll('input')).filter(i => i.type === 'text' && (i.placeholder||'').includes('物品名称'));
      const input = nameInputs[${itemIdx}];
      if (!input) return null;
      let card = input;
      for (let i = 0; i < 8 && card; i++) {
        card = card.parentElement;
        if (card && (card.innerText||'').includes('物品图片')) break;
      }
      if (!card) return null;
      const target = card.querySelector('img') || Array.from(card.querySelectorAll('div,span,label')).find(e => (e.innerText||'').includes('点击选择图片') && (e.offsetWidth||e.offsetHeight));
      if (!target) return null;
      const r = target.getBoundingClientRect();
      return {x: r.x + r.width / 2, y: r.y + r.height / 2, name: input.value};
    })()`;
    const r = await send('Runtime.evaluate', { expression: locate2, returnByValue: true });
    const pt = r.result.value;
    if (!pt) {
      console.error('LOCATE_FAIL: 找不到第 ' + itemIdx + ' 个物品图片按钮');
      process.exit(1);
    }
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
