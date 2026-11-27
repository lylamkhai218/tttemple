import { validateEvent } from './contract.js';

const ERROR_CODES = Object.freeze({
  WEBGL2_UNAVAILABLE: 'WEBGL_ERROR',
  GAME_LOAD_FAILED: 'LOAD_ERROR',
});

let pageSessionId;

function createId() {
  const bytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

/** Emit only the approved, structured startup diagnostic to the local console. */
export function emitStartupError({ failureCode, referenceId }, sink = console.error) {
  try {
    const errorCode = ERROR_CODES[failureCode];
    if (!errorCode || !/^[a-f0-9]{12}$/.test(referenceId)) return false;

    pageSessionId ??= createId();
    const mode = import.meta.env.MODE;
    const environment = ['development', 'test', 'staging', 'production'].includes(mode) ? mode : 'production';
    const appVersion = import.meta.env.VITE_APP_VERSION || '0.1.0';
    const event = {
      event_id: createId(),
      event_name: 'client_error',
      schema_version: 1,
      occurred_at_utc: new Date().toISOString(),
      environment,
      app_version: appVersion,
      session_id: pageSessionId,
      correlation_id: referenceId,
      result: 'failure',
      properties: { error_code: errorCode, reference_id: referenceId },
    };
    if (!validateEvent(event)) return false;
    const body = JSON.stringify(event);
    sink('[TTTemple] client_error', body);
    if (import.meta.env.VITE_TELEMETRY_ENABLED === 'true') {
      void globalThis.fetch('/api/telemetry', {
        method: 'POST',
        mode: 'same-origin',
        credentials: 'omit',
        cache: 'no-store',
        keepalive: true,
        headers: { 'content-type': 'application/json' },
        body,
      }).catch(() => {});
    }
    return true;
  } catch {
    // Diagnostics must never prevent the startup fallback from being shown.
    return false;
  }
}
