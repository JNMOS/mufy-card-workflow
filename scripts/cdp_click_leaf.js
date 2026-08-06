const [, , wsUrl] = process.argv;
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
    const loc = `(() => {
      const leaves = Array.from(document.querySelectorAll('div,span,button,a')).filter(e => (e.innerText||'').trim() === '角色导出' && e.childElementCount === 0 && (e.offsetWidth||e.offsetHeight));
      const el = leaves[0];
      if (!el) return null;
      el.scrollIntoView({ block: 'center' });
      return true;
    })()`;
    await send('Runtime.evaluate', { expression: loc, returnByValue: true });
    await new Promise((r) => setTimeout(r, 800));
    const loc2 = `(() => {
      const leaves = Array.from(document.querySelectorAll('div,span,button,a')).filter(e => (e.innerText||'').trim() === '角色导出' && e.childElementCount === 0 && (e.offsetWidth||e.offsetHeight));
      const el = leaves[0];
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return {x: r.x + r.width / 2, y: r.y + r.height / 2};
    })()`;
    const r = await send('Runtime.evaluate', { expression: loc2, returnByValue: true });
    const pt = r.result.value;
    if (!pt) { console.error('NOT_FOUND'); process.exit(1); }
    console.log('target:', JSON.stringify(pt));
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
    console.log('CLICKED');
    setTimeout(() => { ws.close(); process.exit(0); }, 2000);
  } catch (e) { console.error('ERR:', e.message); ws.close(); process.exit(1); }
};
