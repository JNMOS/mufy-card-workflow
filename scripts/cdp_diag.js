const [, , wsUrl, selector] = process.argv;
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
    const doc = await send('DOM.getDocument', { depth: 1 });
    console.log('root nodeId:', doc.root.nodeId, 'docURL:', doc.root.documentURL);
    const node = await send('DOM.querySelector', { nodeId: doc.root.nodeId, selector });
    console.log('queried nodeId:', node.nodeId);
    const desc = await send('DOM.describeNode', { nodeId: node.nodeId });
    console.log('node:', JSON.stringify(desc.node));
    const frameTree = await send('Page.getFrameTree');
    console.log('frames:', frameTree.frameTree.frame.url);
  } catch (e) {
    console.error('ERR:', e.message);
  } finally {
    ws.close();
    process.exit(0);
  }
};
