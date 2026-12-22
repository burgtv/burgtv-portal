// ===== auth =====
function stopTimers() {
    if (sysRefreshTimer) { clearInterval(sysRefreshTimer); sysRefreshTimer = null; }
    if (anRefreshTimer) { clearInterval(anRefreshTimer); anRefreshTimer = null; }
}
// 31/10: prima il timer di Sistema (15 s) restava acceso dopo l'uscita: ogni 15 s un 401 riportava al login
// e cancellava l'accesso in corso. Ora si ferma all'uscita e quando la scheda del browser e' nascosta.
document.addEventListener('visibilitychange', () => {
    if (document.hidden) { stopTimers(); return; }
    if (!session) return;
    const tab = sessionStorage.getItem('admin_tab');
    if (tab === 'system' && !sysRefreshTimer) { loadSystemStats(); sysRefreshTimer = setInterval(loadSystemStats, 15000); }
    if (tab === 'analytics' && !anRefreshTimer) { loadAnalytics(); anRefreshTimer = setInterval(() => { if (!document.hidden) loadAnalytics(); }, 5 * 60_000); }
});
function resetSession() {
    stopTimers();
    session = null; myEmail = null; pendingLogin = null;
    sessionStorage.removeItem('admin_session');
    sessionStorage.removeItem('admin_email');
}
function err(id, msg){ const e=document.getElementById(id); e.textContent=msg; e.classList.add('show'); }
function clearErr(id){ document.getElementById(id).classList.remove('show'); }

async function doLogin(ev) {
    ev.preventDefault();
    clearErr('login-err');
    const email = document.getElementById('li-email').value.trim();
    const password = document.getElementById('li-password').value;
    const btn = document.getElementById('li-btn'); btn.disabled = true; btn.textContent = '…';
    const { ok, data } = await api('admin/login', { email, password });
    btn.disabled = false; btn.textContent = 'Accedi';
    // aperti2 (M8): primo accesso o 2FA azzerato -> serve il codice di attivazione (campo dedicato, non prompt)
    if (!ok && data && data.needs_enroll_code) { showEnroll(email, password); return false; }
    if (!ok) { err('login-err', data.error || 'Errore'); return false; }
    afterLogin(data, email);
    return false;
}
// Credenziali tenute solo in memoria mentre si chiede il codice di attivazione; azzerate con Indietro o a fine accesso.
let enrollCreds = null;
const ENROLL_CHARS = /[^ABCDEFGHJKLMNPQRSTUVWXYZ23456789]/g;   // stesso alfabeto del server (niente I, O, 0, 1)
function enrollRaw(v) { return String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
function showEnroll(email, password) {
    enrollCreds = { email, password };
    document.getElementById('enroll-email').textContent = email;
    const inp = document.getElementById('enroll-code'); inp.value = '';
    clearErr('enroll-err');
    show('screen-enroll'); inp.focus();
}
document.getElementById('enroll-code').addEventListener('input', e => {
    const raw = enrollRaw(e.target.value).slice(0, 10);
    e.target.value = raw.length > 5 ? raw.slice(0, 5) + '-' + raw.slice(5) : raw;
    clearErr('enroll-err');
});
document.getElementById('enroll-back').addEventListener('click', () => {
    enrollCreds = null; document.getElementById('enroll-code').value = '';
    document.getElementById('li-password').value = ''; clearErr('enroll-err'); showLogin();
});
async function doEnroll(ev) {
    ev.preventDefault();
    clearErr('enroll-err');
    if (!enrollCreds) { showLogin(); return false; }
    const raw = enrollRaw(document.getElementById('enroll-code').value);
    if (/^\d{6}$/.test(raw)) { err('enroll-err', 'Queste sono le 6 cifre dell\'app: qui serve il codice di attivazione (formato XXXXX-XXXXX).'); return false; }
    if (raw.length !== 10 || raw.replace(ENROLL_CHARS, '').length !== 10) {
        err('enroll-err', 'Il codice di attivazione ha 10 caratteri, nel formato XXXXX-XXXXX (lettere e numeri, senza I, O, 0 e 1).'); return false;
    }
    const btn = document.getElementById('enroll-btn'); btn.disabled = true; btn.textContent = '…';
    const { ok, data } = await api('admin/login', { email: enrollCreds.email, password: enrollCreds.password, enroll_code: raw.slice(0, 5) + '-' + raw.slice(5) });
    btn.disabled = false; btn.textContent = 'Continua';
    if (!ok) { err('enroll-err', (data && data.error) || 'Codice di attivazione non valido'); return false; }
    const email = enrollCreds.email; enrollCreds = null; document.getElementById('enroll-code').value = '';
    afterLogin(data, email);
    return false;
}
function afterLogin(data, email) {
    pendingLogin = data.login_token;
    myEmail = email;
    if (data.needs_setup) {
        // 29/10: QR generato nel browser. Prima l'indirizzo con il SEGRETO 2FA veniva mandato a
        // api.qrserver.com (servizio esterno) per disegnare l'immagine.
        try {
            const qr = qrcode(0, 'M'); qr.addData(data.totp_uri); qr.make();
            document.getElementById('setup-qr').src = qr.createDataURL(5, 10);
        } catch (e) { document.getElementById('setup-qr').alt = 'QR non disponibile: usa il codice qui sotto'; }
        document.getElementById('setup-secret').textContent = data.totp_secret.match(/.{1,4}/g).join(' ');
        showSetup();
    } else {
        document.getElementById('totp-email').textContent = email;
        showTotp();
    }
}
async function doSetup(ev) {
    ev.preventDefault();
    clearErr('setup-err');
    const code = document.getElementById('setup-code').value.trim();
    const btn = document.getElementById('setup-btn'); btn.disabled = true; btn.textContent = '…';
    const { ok, data } = await api('admin/setup-totp', { login_token: pendingLogin, code });
    btn.disabled = false; btn.textContent = 'Conferma e attiva';
    if (!ok) { err('setup-err', data.error || 'Codice non valido'); return false; }
    session = data.session_token; myEmail = data.email;
    sessionStorage.setItem('admin_session', session);
    sessionStorage.setItem('admin_email', myEmail);
    showPanel();
    return false;
}
async function doTotp(ev) {
    ev.preventDefault();
    clearErr('totp-err');
    const code = document.getElementById('totp-code').value.trim();
    const btn = document.getElementById('totp-btn'); btn.disabled = true; btn.textContent = '…';
    const { ok, data } = await api('admin/login-totp', { login_token: pendingLogin, code });
    btn.disabled = false; btn.textContent = 'Verifica';
    if (!ok) { err('totp-err', data.error || 'Codice non valido'); return false; }
    session = data.session_token; myEmail = data.email;
    sessionStorage.setItem('admin_session', session);
    sessionStorage.setItem('admin_email', myEmail);
    showPanel();
    return false;
}
async function doLogout() {
    await api('admin/logout', { session_token: session });
    resetSession();
    showLogin();
}
