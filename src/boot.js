import { detectEmbeddedBrowser, showBrowserGate } from './browser-gate.js';
import { emitStartupError } from './telemetry/client-error.js';
import './browser-gate.css';

function canCreateWebGL2Context() {
  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2');
    if (!context) return false;
    context.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function createSupportReference() {
  const bytes = new Uint8Array(6);
  try {
    globalThis.crypto.getRandomValues(bytes);
    return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  } catch {
    return 'unavailable';
  }
}

const embedded = detectEmbeddedBrowser(navigator.userAgent);
if (embedded) {
  showBrowserGate(embedded, { document, navigator, location });
} else {
  import('./main.js').catch(() => {
    const status = document.querySelector('#intro-status');
    const webgl2Ready = canCreateWebGL2Context();
    const failureCode = webgl2Ready ? 'GAME_LOAD_FAILED' : 'WEBGL2_UNAVAILABLE';
    const referenceId = createSupportReference();
    status.dataset.failureCode = failureCode;
    status.dataset.referenceId = referenceId;
    status.textContent = webgl2Ready
      ? `Không tải được tệp game hoặc khởi tạo đồ họa. Hãy kiểm tra kết nối rồi tải lại. Mã: ${failureCode}. Mã hỗ trợ: ${referenceId}.`
      : `Trình duyệt chưa khởi tạo được đồ họa WebGL 2. Hãy thử trình duyệt mới nhất rồi tải lại. Mã: ${failureCode}. Mã hỗ trợ: ${referenceId}.`;
    if (!emitStartupError({ failureCode, referenceId })) {
      console.error('[TTTemple] Game startup failed', { code: failureCode, referenceId });
    }
    document.querySelector('#intro-retry').hidden = false;
  });
}
