import { browserSupportsWebAuthn, startAuthentication, startRegistration } from '@simplewebauthn/browser';

const state = { sessionToken: '', registration: null, authentication: null };
const status = document.querySelector('#status');
const accountState = document.querySelector('#account-state');
const adminCode = document.querySelector('#admin-code');
const enrollmentToken = document.querySelector('#enrollment-token');
const issueInviteButton = document.querySelector('#issue-invite');
const prepareRegisterButton = document.querySelector('#prepare-register');
const registerButton = document.querySelector('#register');
const prepareLoginButton = document.querySelector('#prepare-login');
const loginButton = document.querySelector('#login');
const recoveryButton = document.querySelector('#issue-recovery');

function show(message) { status.textContent = message; }

async function api(path, { method = 'GET', body } = {}) {
  const headers = {};
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (state.sessionToken) headers.authorization = `Bearer ${state.sessionToken}`;
  const response = await fetch(path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), cache: 'no-store' });
  const result = await response.json().catch(() => ({ ok: false, error: 'invalid_server_response' }));
  if (!response.ok) throw new Error(result.error || `request_${response.status}`);
  return result;
}

async function refreshState() {
  try {
    const data = await api('/api/state');
    accountState.textContent = `Tài khoản: ${data.account}; passkey: ${data.credentialCount} thiết bị; khóa: ${data.locked ? 'đã khóa' : 'chưa khóa'}; phiên trong tab: ${data.sessionValid ? 'hợp lệ' : 'không hợp lệ'}.`;
  } catch {
    accountState.textContent = 'Chưa kết nối Worker cục bộ.';
  }
}

if (!browserSupportsWebAuthn()) {
  show('Trình duyệt hiện tại không hỗ trợ WebAuthn.');
  prepareRegisterButton.disabled = true;
  prepareLoginButton.disabled = true;
}

issueInviteButton.addEventListener('click', async () => {
  try {
    const account = await api('/api/state');
    const endpoint = account.enrolled ? '/__smoke/enrollment/issue-backup' : '/__smoke/enrollment/issue';
    const result = await api(endpoint, {
      method: 'POST',
      body: { adminCode: adminCode.value },
    });
    enrollmentToken.value = result.enrollmentToken;
    show('Mã passkey tổng hợp chỉ dùng một lần, hết hạn sau 24 giờ. Có thể dùng mã mới để đăng ký thêm thiết bị.');
  } catch (error) {
    enrollmentToken.value = '';
    show(`Không phát hành được mã đăng ký: ${error.message}`);
  }
});

prepareRegisterButton.addEventListener('click', async () => {
  try {
    const result = await api('/api/webauthn/register/options', {
      method: 'POST',
      body: { enrollmentToken: enrollmentToken.value },
    });
    state.registration = result;
    registerButton.disabled = false;
    show('Đã chuẩn bị. Trong vòng 2 phút, bấm “Tạo passkey trên thiết bị”.');
  } catch (error) {
    state.registration = null;
    registerButton.disabled = true;
    show(`Không chuẩn bị được đăng ký: ${error.message}`);
  }
});

registerButton.addEventListener('click', async () => {
  const pending = state.registration;
  if (!pending) return;
  registerButton.disabled = true;
  try {
    const response = await startRegistration({ optionsJSON: pending.options });
    await api('/api/webauthn/register/verify', {
      method: 'POST',
      body: { enrollmentToken: enrollmentToken.value, challenge: pending.challenge, response },
    });
    state.registration = null;
    enrollmentToken.value = '';
    show('Passkey tổng hợp đã đăng ký trên thiết bị này.');
  } catch (error) {
    state.registration = null;
    show(`Đăng ký bị từ chối hoặc đã hủy: ${error.message}`);
  }
  await refreshState();
});

prepareLoginButton.addEventListener('click', async () => {
  try {
    const result = await api('/api/webauthn/authenticate/options', { method: 'POST', body: {} });
    state.authentication = result;
    loginButton.disabled = false;
    show('Đã chuẩn bị. Trong vòng 2 phút, bấm “Đăng nhập bằng passkey”.');
  } catch (error) {
    state.authentication = null;
    loginButton.disabled = true;
    show(`Không chuẩn bị được đăng nhập: ${error.message}`);
  }
});

loginButton.addEventListener('click', async () => {
  const pending = state.authentication;
  if (!pending) return;
  loginButton.disabled = true;
  try {
    const response = await startAuthentication({ optionsJSON: pending.options });
    const result = await api('/api/webauthn/authenticate/verify', {
      method: 'POST',
      body: { challenge: pending.challenge, response },
    });
    state.sessionToken = result.sessionToken;
    state.authentication = null;
    show('Đăng nhập passkey thành công. Token thử chỉ được giữ trong bộ nhớ tab.');
  } catch (error) {
    state.authentication = null;
    show(`Đăng nhập bị từ chối hoặc đã hủy: ${error.message}`);
  }
  await refreshState();
});

document.querySelector('#check-session').addEventListener('click', async () => {
  try {
    const result = await api('/api/session');
    show(`Phiên hợp lệ cho ${result.account}; company và role đều là dữ liệu giả.`);
  } catch (error) {
    show(`Phiên không hợp lệ: ${error.message}`);
  }
  await refreshState();
});

document.querySelector('#logout').addEventListener('click', async () => {
  try {
    await api('/api/session/logout', { method: 'POST', body: {} });
    state.sessionToken = '';
    show('Đã thu hồi phiên thử của tài khoản.');
  } catch (error) {
    show(`Không thu hồi được phiên: ${error.message}`);
  }
  await refreshState();
});

document.querySelector('#lock-account').addEventListener('click', async () => {
  try {
    await api('/api/synthetic-admin/lock', { method: 'POST', body: { adminCode: adminCode.value } });
    show('Đã khóa tài khoản tổng hợp và thu hồi phiên. Khởi động lại Worker để đặt lại POC.');
  } catch (error) {
    show(`Không khóa được tài khoản thử: ${error.message}`);
  }
  await refreshState();
});

recoveryButton.addEventListener('click', async () => {
  const confirmed = window.confirm('Khôi phục sẽ thu hồi mọi passkey, phiên đăng nhập và challenge hiện có. Tiếp tục trên tài khoản giả local?');
  if (!confirmed) return;
  try {
    const result = await api('/__smoke/enrollment/issue-recovery', {
      method: 'POST',
      body: { adminCode: adminCode.value },
    });
    state.sessionToken = '';
    state.authentication = null;
    state.registration = null;
    loginButton.disabled = true;
    registerButton.disabled = true;
    enrollmentToken.value = result.enrollmentToken;
    show('Thiết bị cũ và phiên đã bị thu hồi. Dùng mã khôi phục một lần để đăng ký passkey mới.');
  } catch (error) {
    enrollmentToken.value = '';
    show(`Không phát hành được mã khôi phục: ${error.message}`);
  }
  await refreshState();
});

await refreshState();
