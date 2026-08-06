// 文件选择器拦截监听：启用拦截后挂起监听，捕获 fileChooserOpened 后设置文件
// 用法: node cdp_chooser_listen.js <ws-url> <file-path> [timeout-ms]
const [, , wsUrl, filePath, timeoutArg] = process.argv;
const timeoutMs = parseInt(timeoutArg || '30000', 10);
const ws = new WebSocket(wsUrl);
let msgId = 0;
const pending = new Map();
const started = Date.now();

function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++msgId;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
}

ws.onmessage = async (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const p = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) p.reject(new Error(JSON.stringify(msg.error)));
    else p.resolve(msg.result);
  } else if (msg.method === 'Page.fileChooserOpened') {
    try {
      await send('DOM.setFileInputFiles', {
        files: [filePath],
        backendNodeId: msg.params.backendNodeId,
      });
      console.log('CHOOSER_CAPTURED_AND_SET');
      process.exit(0);
    } catch (e) {
      console.error('SET_ERR:', e.message);
      process.exit(1);
    }
  }
};

ws.onopen = async () => {
  try {
    await send('Page.enable', {});
    await send('Page.setInterceptFileChooserDialog', { enabled: true });
    console.log('LISTENING');
  } catch (e) {
    console.error('SETUP_ERR:', e.message);
    process.exit(1);
  }
};

setTimeout(() => {
  console.error('TIMEOUT_NO_CHOOSER');
  process.exit(2);
}, timeoutMs);
