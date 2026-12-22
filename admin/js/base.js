// Base comune del pannello: testo sicuro, azioni dei pulsanti, chiamate al server con esito SEMPRE leggibile (22/12/2026).
const API = 'https://api.burgtv.com';
const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVnc3BtcWZkdWFiZm1mc294cW9jIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDQ1NTMyMDEsImV4cCI6MjA2MDEyOTIwMX0.1Xj4sa51Wi8U1Ebm4B3DE5JxCR3eTx2TQUxfV0TaA-I';

// 29/10: TUTTO cio' che arriva dal server (email, nomi dispositivo, modelli, eventi) passa da esc()
// prima di finire in innerHTML. I pulsanti usano data-act + data-* invece di JSON dentro onclick.
function esc(v) { if (v === null || v === undefined) return ''; return String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
const el = id => document.getElementById(id);
function truncate(s, n) { if (!s) return '—'; return s.length <= n ? s : s.slice(0, n) + '…'; }
const ACTIONS = {};
document.addEventListener('click', ev => {
    const el = ev.target.closest('[data-act]');
    if (!el || !ACTIONS[el.dataset.act]) return;
    ev.preventDefault();
    ACTIONS[el.dataset.act](el.dataset, el);
});

/** Riga di errore con "Riprova" (dentro una tabella: colonne = numero di colonne). */
function erroreHtml(testo, act, colonne) {
    const t = `<div class="avv er riga-errore" role="alert">${ic('er')}<div>${esc(testo)}<div style="margin-top:8px"><button type="button" class="b s" data-act="${esc(act)}">Riprova</button></div></div></div>`;
    return colonne ? `<tr><td colspan="${colonne}">${t}</td></tr>` : t;
}

// ===== chiamate al server =====
// 31/10: 401 = sessione scaduta (si esce). Un codice 2FA sbagliato e' 403 "step_up_failed": il pannello NON esce, richiede il
// codice con l'errore sotto il campo e ripete la stessa operazione (max 3 volte). Il cambio password ha i suoi campi, e le
// finestre delle azioni (azione() in finestre.js) mostrano l'errore da sole: passano NIENTE_RICHIESTA.
// 22/12 (A8): rete assente, tempo scaduto o risposta illeggibile danno un esito normale { ok:false, status:0, data.error }:
// prima fetch() lanciava un errore e pulsanti e tabelle restavano su "..." per sempre.
const STEP_UP_NO_RETRY = new Set(['admin/change-password']);
const NIENTE_RICHIESTA = 3;
const SENZA_USCITA = new Set(['admin/login', 'admin/login-totp', 'admin/setup-totp']);
const TEMPO_MASSIMO = { 'admin/analytics-refresh': 180_000 };
async function apiGrezza(path, body, tempo = 0) {
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), window.API_TEMPO_MASSIMO || tempo || TEMPO_MASSIMO[path] || 30_000);
    try {
        const r = await fetch(`${API}/${path}`, { method: 'POST', signal: stop.signal,
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${ANON}` }, body: JSON.stringify(body || {}) });
        return { r, testo: await r.text() };
    } catch (e) {
        return { errore: stop.signal.aborted ? 'Il server non risponde: tempo scaduto. Riprova.'
            : 'Nessuna connessione con il server: controlla la rete e riprova.' };
    } finally { clearTimeout(t); }
}
const SERVE_CAMPO = { 'admin/users-list': 'rows', 'admin/user-detail': 'licenses', 'admin/premium-bans-list': 'accounts', 'admin/security-blacklist-list': 'ips', 'admin/security-events-list': 'rows', 'admin/security-overview': 'cards', 'admin/gift-ios-list': 'gifts', 'admin/admins-list': 'rows',
    'admin/webauthn-list': 'credentials', 'admin/reports-list': 'items', 'admin/log': 'rows', 'admin/email-stats': 'servizi', 'admin/backup-status': 'stato' };
async function api(path, body, _retry = 0) {
    const con = session, cambia = AZIONI_RIPETIBILI.has(path);
    let voce = null; if (cambia) { if (incerteMie().length || chiarimento) { const gia = await chiarisciIncerte(impronta(path, body)); if (gia) return gia; } body = conRichiesta(path, body); voce = azioneParte(path, body); }
    const { r, testo, errore } = await apiGrezza(path, body);
    let data = null; try { data = JSON.parse(testo); } catch (_) { /* non e' JSON */ }
    // un'azione senza una risposta vera del server (rete caduta, tempo scaduto, pagina d'errore di nginx): si chiede com'e' andata
    if (cambia && (errore || data === null && (r.ok || r.status >= 500))) return comEAndata(voce);
    if (errore) return { ok: false, status: 0, data: { error: errore } };
    if (cambia) azioneTornata(voce, r.status);
    if (!cambia && r.ok && con === session && !chiarimento && incerteMie().length) chiarisciIncerte();   // la rete e' tornata
    if (data && data.senza_dettagli) return senzaEsito(FATTA_SENZA_DETTAGLI, { fatta: true });
    if (data === null || typeof data !== 'object') data = r.ok ? null : {};
    if (data === null) return { ok: false, status: r.status, data: { error: 'Risposta del server non leggibile: riprova.' } };
    // un elenco che manca nella risposta non e' un elenco vuoto: "Nessun regalo" quando non si sa sarebbe falso
    if (r.ok && SERVE_CAMPO[path] && data[SERVE_CAMPO[path]] === undefined) return { ok: false, status: r.status, data: { error: 'Risposta del server incompleta: riprova.' } };
    if (!r.ok && !data.error) data.error = `Errore del server (HTTP ${r.status}): riprova tra poco.`;
    if (r.status === 401 && !SENZA_USCITA.has(path) && con === session) { if (con) sessioneFinita(); else { resetSession(); showLogin(); } }
    if (r.status === 403 && data.code === 'step_up_failed' && body && 'totp_code' in body && !STEP_UP_NO_RETRY.has(path) && _retry < 3) {
        const t = await askTotp('ripetere l\'operazione', 'Codice 2FA non valido o già usato: scrivi le 6 cifre attuali dell\'app.');
        if (t) return api(path, { ...body, totp_code: t }, _retry + 1);
    }
    return { ok: r.ok, status: r.status, data };
}
