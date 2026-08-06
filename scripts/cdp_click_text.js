// 真实点击包含指定文本的元素：定位 -> 滚动到可见 -> Input.dispatchMouseEvent 点击
// 用法: node cdp_click_text.js <ws-url> <文本> [点击次数] [匹配索引(0起)]
const [, , wsUrl, targetText, countArg, indexArg] = process.argv;
const count = parseInt(countArg || '1', 10);
const matchIndex = parseInt(indexArg || '0', 10);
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
  }
};

ws.onopen = async () => {
  try {
    for (let n = 0; n < count; n++) {
      const loc = `(() => {
        const el = Array.from(document.querySelectorAll('div,span,button,label')).filter(e => (e.innerText||'').trim() === ${JSON.stringify(targetText)} && (e.offsetWidth||e.offsetHeight) && e.childElementCount <= 4)[${matchIndex}];
        if (!el) return null;
        el.scrollIntoView({ block: 'center' });
        return true;
      })()`;
      await send('Runtime.evaluate', { expression: loc, returnByValue: true });
      await new Promise((r) => setTimeout(r, 600));
      const loc2 = `(() => {
        const el = Array.from(document.querySelectorAll('div,span,button,label')).filter(e => (e.innerText||'').trim() === ${JSON.stringify(targetText)} && (e.offsetWidth||e.offsetHeight) && e.childElementCount <= 4)[${matchIndex}];
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return {x: r.x + r.width / 2, y: r.y + r.height / 2};
      })()`;
      const r = await send('Runtime.evaluate', { expression: loc2, returnByValue: true });
      const pt = r.result.value;
      if (!pt) { console.error('NOT_FOUND: ' + targetText + ' (第 ' + (n + 1) + ' 次)'); process.exit(1); }
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
      console.log('CLICKED:' + (n + 1) + ' ' + targetText);
      await new Promise((r) => setTimeout(r, 1500));
    }
    console.log('DONE');
    ws.close();
    process.exit(0);
  } catch (e) {
    console.error('ERR:', e.message);
    ws.close();
    process.exit(1);
  }
};
