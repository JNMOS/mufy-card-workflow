// CDP 文件上传工具：通过 Chrome DevTools Protocol 给指定 input[type=file] 设置文件
// 模式1（直接设置）: node cdp_upload_file.js <ws-url> --input <css-selector> <file-path>
// 模式2（拦截文件选择框）: node cdp_upload_file.js <ws-url> --click "<点击按钮的JS>" <file-path>
// 模式3（页面内 DataTransfer 赋值）: node cdp_upload_file.js <ws-url> --data <css-selector> <file-path>
// 例: node cdp_upload_file.js "ws://127.0.0.1:9223/devtools/page/XXX" --input "#mufy-file-1" "C:\\path\\a.png"
//      node cdp_upload_file.js "ws://127.0.0.1:9223/devtools/page/XXX" --click "Array.from(document.querySelectorAll('div,span,button')).find(e=>e.innerText&&e.innerText.includes('点击选择图片')&&e.innerText.length<25).click()" "C:\\path\\a.png"

const [, , wsUrl, mode, target, filePath] = process.argv;
if (!wsUrl || !mode || !target || !filePath) {
  console.error('用法: node cdp_upload_file.js <ws-url> --input <css-selector> <file> | --click <js> <file>');
  process.exit(1);
}

const ws = new WebSocket(wsUrl);
const fs = require('fs');
const path = require('path');
let msgId = 0;
const pending = new Map();
let chooserBackendNodeId = null;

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
    chooserBackendNodeId = msg.params.backendNodeId;
  }
};

ws.onerror = (e) => {
  console.error('WS ERROR:', e.message || 'unknown');
  process.exit(1);
};

ws.onopen = async () => {
  try {
    if (mode === '--input') {
      const doc = await send('DOM.getDocument', { depth: -1 });
      const node = await send('DOM.querySelector', {
        nodeId: doc.root.nodeId,
        selector: target,
      });
      if (!node.nodeId) throw new Error('selector not found: ' + target);
      const desc = await send('DOM.describeNode', { nodeId: node.nodeId });
      const backendNodeId = desc.node.backendNodeId;
      let setErr = null;
      try {
        await send('DOM.setFileInputFiles', { nodeId: node.nodeId, files: [filePath] });
      } catch (e) {
        setErr = 'nodeId方式: ' + e.message;
        try {
          await send('DOM.setFileInputFiles', { backendNodeId, files: [filePath] });
          setErr += ' | backendNodeId方式成功';
        } catch (e2) {
          setErr += ' | backendNodeId方式: ' + e2.message;
        }
      }
      const check = await send('Runtime.evaluate', {
        expression: `(() => {
          const el = document.querySelector(${JSON.stringify(target)});
          return el && el.files ? 'files=' + el.files.length + ' name=' + (el.files[0] ? el.files[0].name : '') : 'no-el';
        })()`,
        returnByValue: true,
      });
      console.log('FILE_SET_OK, setErr:', setErr, '| check:', JSON.stringify(check && check.result && check.result.value));
    } else if (mode === '--click') {
      await send('Page.enable', {});
      await send('Page.setInterceptFileChooserDialog', { enabled: true });
      await send('Runtime.evaluate', { expression: target, returnByValue: true });
      const deadline = Date.now() + 10000;
      while (!chooserBackendNodeId && Date.now() < deadline) {
        await new Promise((r) => setTimeout(r, 100));
      }
      if (!chooserBackendNodeId) throw new Error('fileChooserOpened 事件未捕获');
      await send('DOM.setFileInputFiles', {
        files: [filePath],
        backendNodeId: chooserBackendNodeId,
      });
      console.log('FILE_SET_OK (chooser mode, backendNodeId=' + chooserBackendNodeId + ')');
    } else if (mode === '--data') {
      const b64 = fs.readFileSync(filePath).toString('base64');
      const expr = `(() => {
        const el = document.querySelector(${JSON.stringify(target)});
        if (!el) return 'no-el';
        const binary = atob(${JSON.stringify(b64)});
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        let file, dt;
        try { file = new File([bytes], ${JSON.stringify(path.basename(filePath))}, { type: 'image/png' }); } catch (e) { return 'file-err:' + e.message; }
        try { dt = new DataTransfer(); dt.items.add(file); } catch (e) { return 'dt-err:' + e.message; }
        try { el.files = dt.files; } catch (e) { return 'assign-err:' + e.message; }
        const beforeDispatch = 'before-dispatch elfiles=' + el.files.length + ' dtfiles=' + dt.files.length;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        const afterDispatch = 'after-dispatch elfiles=' + el.files.length + ' dtfiles=' + dt.files.length;
        return 'ok ' + beforeDispatch + ' | ' + afterDispatch + ' | fsize=' + file.size;
      })()`;
      const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true });
      console.log('DATA_SET, result:', JSON.stringify(r && r.result && r.result.value));
    } else {
      throw new Error('未知模式: ' + mode);
    }
    ws.close();
    process.exit(0);
  } catch (e) {
    console.error('ERR:', e.message);
    ws.close();
    process.exit(1);
  }
};
