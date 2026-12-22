// Accessi e registro: chi puo' entrare, la propria password, accessi non riusciti, date per le app vecchie.
let myAdminId = null;
CARICA.accessi = () => { renderBioSettings(); loadAdmins(); if (!el('log-tbody').dataset.pronto) logOffset = 0; loadLog(); dateCarica(); };
ACTIONS.riprovaAdmin = () => loadAdmins();
function adminFalliti(righe) {   // A27: accessi al pannello non riusciti
    el('admins-falliti').innerHTML = !righe ? '<p class="m" style="margin-top:12px">Accessi non riusciti: non disponibili.</p>' : `<details style="margin-top:12px"${righe.length ? ' open' : ''}><summary>Accessi non riusciti, ultimi 30 giorni: ${righe.length}</summary>${righe.length ? `<ul class="voci">${righe.map(x => `<li><div class="corpo">${esc(x.email_tried || 'e-mail non indicata')}<small>${esc(quando(x.attempted_at))} · ${esc(String(x.ip || '').replace(/\/\d+$/, ''))}</small></div></li>`).join('')}</ul>` : ''}</details>`;
}
async function loadAdmins() {
    const box = el('admins-tbody'); box.innerHTML = caricando(2);
    const { ok, data } = await api('admin/admins-list', { session_token: session });
    if (!ok) { box.innerHTML = erroreHtml(data.error, 'riprovaAdmin'); return; }
    adminFalliti(data.falliti); myAdminId = data.me && data.me.admin_id;
    box.innerHTML = `<ul class="voci">${(data.rows || []).map(a => { const io = a.id === myAdminId, d = `data-id="${esc(a.id)}" data-email="${esc(a.email)}"`;
        return `<li class="az"><div class="corpo"><b>${esc(a.email)}</b><small>${[io ? 'Tu' : '', a.last_login ? 'ultimo accesso ' + esc(quando(a.last_login)) : 'mai entrato', a.totp_enabled ? 'codice attivo' : 'codice da configurare', pl(a.active_sessions || 0, 'accesso aperto', 'accessi aperti'), 'dal ' + esc(dataIt(a.created_at))].filter(Boolean).join(' · ')}</small></div>
            <div class="azioni"><button type="button" class="b s" data-act="resetAdminTotp" ${d} data-io="${io ? 1 : ''}">Rifai i codici</button>${io ? '' : `<button type="button" class="b s d" data-act="deleteAdmin" ${d}>Togli</button>`}</div></li>`; }).join('') || '<li>Nessuno.</li>'}</ul>`;
}
ACTIONS.nuovoAdmin = async () => {
    let email = '';
    const r = await azione({ titolo: 'Aggiungi una persona', testo: 'Potrà vedere e cambiare tutto, come te.', campi: [{ nome: 'email', etichetta: 'E-mail', tipo: 'email', valida: v => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) ? null : 'Scrivi un\'e-mail' }, { nome: 'pw', etichetta: 'Password iniziale, almeno 8 caratteri', tipo: 'password', completa: 'new-password', valida: v => v.length >= 8 ? null : 'Almeno 8 caratteri' }], ok: 'Aggiungi',
        fai: v => { email = v.email.toLowerCase(); return api('admin/admin-create', { session_token: session, email, password: v.pw, totp_code: v.totp_code }, NIENTE_RICHIESTA); } });
    if (!r) return;
    showEnrollCode('Persona aggiunta', `Codice di attivazione per ${email}: daglielo insieme alla password. Gli serve al primo accesso, per collegare l'app dei codici.`, r.enroll_code); loadAdmins();
};
ACTIONS.deleteAdmin = async d => {
    if (await azione({ titolo: 'Togliere questa persona?', testo: d.email, succede: ['Non può più entrare, da subito', 'I suoi accessi aperti si chiudono'], resta: ['Le sue azioni restano nel registro'], ok: 'Togli', pericolo: true, fai: v => api('admin/admin-delete', { session_token: session, admin_id: d.id, totp_code: v.totp_code }, NIENTE_RICHIESTA) })) { fatto(`${d.email} non può più entrare.`); loadAdmins(); }
};
ACTIONS.resetAdminTotp = async d => {
    const r = await azione({ titolo: 'Rifare i codici di sicurezza?', testo: d.email, succede: ['Si vede una volta sola un codice di attivazione', d.io ? 'Esci da tutti i dispositivi e devi ricollegare l\'app dei codici' : 'I suoi accessi si chiudono e deve ricollegare l\'app dei codici'], ok: 'Rifai i codici', pericolo: true, fai: v => api('admin/admin-reset-totp', { session_token: session, admin_id: d.id, totp_code: v.totp_code }, NIENTE_RICHIESTA) });
    if (!r) return;
    showEnrollCode('Codici da rifare', `Codice di attivazione per ${d.email}: serve al prossimo accesso, prima di ricollegare l'app dei codici.`, r.enroll_code); if (!d.io) loadAdmins();
};
ACTIONS.cambiaPassword = () => openChangePassword();
async function openChangePassword() {
    const r = await azione({ titolo: 'Cambia la tua password', succede: ['Si chiudono gli altri accessi', 'Face ID va aggiunto di nuovo'], campi: [{ nome: 'cur', etichetta: 'Password di adesso', tipo: 'password', completa: 'current-password', valida: v => v ? null : 'Scrivi la password di adesso' },
        { nome: 'n1', etichetta: 'Password nuova, almeno 8 caratteri', tipo: 'password', completa: 'new-password', valida: (v, t) => v.length < 8 ? 'Almeno 8 caratteri' : v === t.cur ? 'Deve essere diversa da quella di adesso' : null }, { nome: 'n2', etichetta: 'Ripeti la password nuova', tipo: 'password', completa: 'new-password', valida: (v, t) => v === t.n1 ? null : 'Le due password nuove non sono uguali' }], ok: 'Cambia password',
        fai: v => api('admin/change-password', { session_token: session, current_password: v.cur, new_password: v.n1, totp_code: v.totp_code }, NIENTE_RICHIESTA) });
    if (r) { fatto('Password cambiata. Aggiungi di nuovo Face ID su questo dispositivo.'); if (paginaOra === 'accessi') renderBioSettings(); }
}
// ===== date per le app vecchie =====
const PCFG = { legacy_tv_until: ['TV e Android vecchi', 'Dopo la data non hanno più il Premium e devono aggiornare.'], ios_nonce_required_from: ['iPhone fino alla versione 1.0.19', 'Dopo la data non hanno più il Premium.'] };
ACTIONS.riprovaDate = () => dateCarica();
async function dateCarica() {
    const box = el('date-lista'); box.innerHTML = caricando(2);
    const { ok, data } = await api('admin/premium-bans-list', { session_token: session });
    if (!ok) { box.innerHTML = erroreHtml(data.error, 'riprovaDate'); return; }
    const c = Object.fromEntries((data.config || []).map(x => [x.key, x.value]));
    box.innerHTML = `<ul class="voci">${Object.entries(PCFG).map(([k, [t, s]]) => `<li class="az"><div class="corpo"><b>${t}</b><small>${s} Adesso: ${c[k] ? 'dal ' + esc(dataOra(c[k])) : 'nessuna data'}.</small></div><button type="button" class="b s" data-act="cambiaData" data-k="${k}" data-v="${c[k] ? esc(giorno(c[k])) : ''}">Imposta</button></li>`).join('')}</ul>`;
}
ACTIONS.cambiaData = async d => {
    let value = '';
    const manda = (v, extra = {}) => api('admin/premium-config-set', { session_token: session, key: d.k, value, totp_code: v.totp_code, ...extra }, NIENTE_RICHIESTA);
    let r = await azione({ titolo: 'Data per le app vecchie', testo: `${PCFG[d.k][0]}. ${PCFG[d.k][1]}`, campi: [{ nome: 'data', etichetta: 'Dalla mezzanotte svizzera del', tipo: 'date', valore: d.v, aiuto: 'Lascia vuoto per togliere la data.' }], ok: 'Salva', pericolo: true,
        fai: async v => { value = v.data ? inizioGiorno(v.data).toISOString() : ''; const x = await manda(v); return x.status === 409 && x.data.code === 'confirm_soon' ? { ok: true, data: { presto: true, codice: v.totp_code } } : x; } });
    if (r && r.presto) r = await azione({ titolo: 'La data è entro 24 ore', attenzione: 'Da quel momento le app vecchie perdono il Premium.', codice: false, pericolo: true, ok: 'Confermo la data', fai: () => manda({ totp_code: r.codice }, { confirm_soon: true }) });
    if (r) { fatto(value ? 'Data salvata.' : 'Data tolta.'); dateCarica(); }
};
