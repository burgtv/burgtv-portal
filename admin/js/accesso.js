// Accesso al pannello: password e codice, primo accesso, uscita. Sessione solo in sessionStorage (sparisce chiudendo la scheda).
let session = sessionStorage.getItem('admin_session'), myEmail = sessionStorage.getItem('admin_email'), pendingLogin = null;
const SCHERMI = ['screen-login', 'screen-setup', 'screen-totp', 'screen-enroll', 'screen-panel'];
function show(id) { SCHERMI.forEach(s => { el(s).hidden = s !== id; }); }
function showLogin() { azioniLasciate(); dopoAccesso = incerte.length > 0; chiudiTutte(); clienteLascia(); show('screen-login'); maybeShowPasskeyRow(); titoloScheda(); }
function showTotp() { show('screen-totp'); el('totp-code').value = ''; el('totp-code').focus(); }
/** Dentro: si torna alla pagina dell'indirizzo, altrimenti all'ultima aperta in questa scheda del browser */
function showPanel() {
    show('screen-panel'); el('me-email').textContent = myEmail;
    const st = daIndirizzo(history.state), prima = sessionStorage.getItem('admin_tab');
    if (st) vai(st.p, { storia: 'sostituisci', dati: st.dati });
    else { const [p, r] = PRIMA[prima] || [prima && prima !== 'cliente' && sezione(prima) ? prima : 'oggi']; vai(p, { storia: 'sostituisci', riquadro: r }); }
    notificheAvvia(); daTelegram();
}
/** Pulsante "Apri pannello" di Telegram: /admin/?tab=security#evt-123 */
function daTelegram() {
    const m = /^#evt-(\d+)$/.exec(window.INDIRIZZO_INIZIALE || ''); window.INDIRIZZO_INIZIALE = '';
    if (m) { vai('sicurezza', { storia: 'sostituisci' }); openSecurityEvent(Number(m[1])); }
}
function resetSession() {
    session = null; myEmail = null; pendingLogin = null; notificheFerma();
    sessionStorage.removeItem('admin_session'); sessionStorage.removeItem('admin_email');
}
/** Pulsante spento e "Attendi…" mentre il server risponde */
async function attendi(btn, f) { const t = btn.textContent; btn.disabled = true; btn.textContent = 'Attendi…'; try { return await f(); } finally { btn.disabled = false; btn.textContent = t; } }
function dentro(data) {
    session = data.session_token; myEmail = data.email;
    sessionStorage.setItem('admin_session', session); sessionStorage.setItem('admin_email', myEmail);
    ['li-password', 'totp-code', 'setup-code'].forEach(id => { el(id).value = ''; }); el('setup-secret').textContent = ''; el('setup-qr').removeAttribute('src');
    azioniLasciate(); showPanel(); if (incerteMie().length && !chiarimento) chiarisciIncerte();
}
async function doLogin(ev) {
    ev.preventDefault(); clearErr('login-err');
    const email = el('li-email').value.trim(), password = el('li-password').value;
    const { ok, data } = await attendi(el('li-btn'), () => api('admin/login', { email, password }));
    if (!ok && data.needs_enroll_code) { showEnroll(email, password); return; }   // primo accesso o codici rifatti
    if (!ok) { err('login-err', data.error); return; }
    afterLogin(data, email);
}
// Credenziali tenute solo in memoria mentre si chiede il codice di attivazione; azzerate con Indietro o a fine accesso.
let enrollCreds = null;
const ENROLL_CHARS = /[^ABCDEFGHJKLMNPQRSTUVWXYZ23456789]/g;   // stesso alfabeto del server (niente I, O, 0, 1)
function enrollRaw(v) { return String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
function showEnroll(email, password) {
    enrollCreds = { email, password }; el('enroll-email').textContent = email; el('enroll-code').value = '';
    clearErr('enroll-err'); show('screen-enroll'); el('enroll-code').focus();
}
el('enroll-code').addEventListener('input', e => {
    const raw = enrollRaw(e.target.value).slice(0, 10);
    e.target.value = raw.length > 5 ? raw.slice(0, 5) + '-' + raw.slice(5) : raw; clearErr('enroll-err');
});
el('enroll-back').addEventListener('click', () => { enrollCreds = null; el('enroll-code').value = ''; el('li-password').value = ''; clearErr('enroll-err'); showLogin(); });
async function doEnroll(ev) {
    ev.preventDefault(); clearErr('enroll-err');
    if (!enrollCreds) { showLogin(); return; }
    const raw = enrollRaw(el('enroll-code').value);
    if (/^\d{6}$/.test(raw)) { err('enroll-err', 'Queste sono le 6 cifre dell\'app: qui serve il codice di attivazione (formato XXXXX-XXXXX).'); return; }
    if (raw.length !== 10 || raw.replace(ENROLL_CHARS, '').length !== 10) { err('enroll-err', 'Il codice di attivazione ha 10 caratteri, nel formato XXXXX-XXXXX (lettere e numeri, senza I, O, 0 e 1).'); return; }
    const { ok, data } = await attendi(el('enroll-btn'), () => api('admin/login', { ...enrollCreds, enroll_code: raw.slice(0, 5) + '-' + raw.slice(5) }));
    if (!ok) { err('enroll-err', data.error); return; }
    const email = enrollCreds.email; enrollCreds = null; el('enroll-code').value = '';
    afterLogin(data, email);
}
function afterLogin(data, email) {
    pendingLogin = data.login_token; myEmail = email;
    if (!data.needs_setup) { el('totp-email').textContent = email; showTotp(); return; }
    // 29/10: il disegno si fa nel browser. Prima l'indirizzo con il SEGRETO andava a un sito esterno.
    try { const qr = qrcode(0, 'M'); qr.addData(data.totp_uri); qr.make(); el('setup-qr').src = qr.createDataURL(5, 10); }
    catch (e) { el('setup-qr').alt = 'Disegno non disponibile: usa la chiave qui sotto'; }
    el('setup-secret').textContent = data.totp_secret.match(/.{1,4}/g).join(' ');
    show('screen-setup'); el('setup-code').focus();
}
async function verificaCodice(ev, campo, btn, errore, rotta) {
    ev.preventDefault(); clearErr(errore);
    const { ok, data } = await attendi(el(btn), () => api(rotta, { login_token: pendingLogin, code: el(campo).value.trim() }));
    if (!ok) { err(errore, data.error); el(campo).select(); return; }
    dentro(data);
}
el('li-form').addEventListener('submit', doLogin);
el('enroll-form').addEventListener('submit', doEnroll);
el('totp-form').addEventListener('submit', ev => verificaCodice(ev, 'totp-code', 'totp-btn', 'totp-err', 'admin/login-totp'));
el('setup-form').addEventListener('submit', ev => verificaCodice(ev, 'setup-code', 'setup-btn', 'setup-err', 'admin/setup-totp'));
el('totp-no').addEventListener('click', () => { resetSession(); showLogin(); });
ACTIONS.esci = async () => { const s = session; resetSession(); showLogin(); await api('admin/logout', { session_token: s }); };
