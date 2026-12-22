// Sincronizzazione cifrata: ricerca, scheda del gruppo e azioni. Il registro sta in sync-registro.js.
// Rotte admin/sync-* (SPEC_BTVSYNC1 12.5): sessione admin + codice 2FA a OGNI chiamata (anche la ricerca), motivo
// obbligatorio per le azioni, registro admin_log senza dati dei dispositivi. Dopo un'azione la scheda si aggiorna in
// locale (una nuova ricerca chiederebbe un altro codice 2FA): "Ricarica dal server" ripete l'ultima ricerca.
const SY_PLAT = { androidtv: 'Android TV', firetv: 'Fire TV', googletv: 'Google TV', android: 'Telefono/tablet Android', ios: 'iPhone', ipados: 'iPad', macos: 'Mac', tvos: 'Apple TV' };
const SY_ENT = { android: 'Licenza Android', android_gift: 'Regalo Android', apple: 'Acquisto Apple', apple_trial: 'Prova Apple' };
const SY_ACT = { sync_lookup: 'Ricerca', sync_revoke_pending: 'Dispositivo scollegato', sync_ban: 'Gruppo bloccato', sync_unban: 'Gruppo sbloccato', sync_delete: 'Gruppo cancellato',
    sync_delete_cancel: 'Cancellazione annullata', sync_seat_key_set: 'Chiave nuova registrata' };
const SY_BY = { support: 'codice', email: 'e-mail', apple: 'acquisto Apple', group: 'gruppo' };
let syLast = null;          // { body, label } dell'ultima ricerca
let syGroups = [];
let syAmb = false, sySeats = 0;   // A13: il server conta TUTTI i posti con quel codice, anche quelli senza gruppo
let syMatches = null;       // ricerca per codice supporto: posti trovati [{source, groups}] (server pacchetto 8)
const SY_SRC = { apple_trial: 'Prova Apple (iPhone, iPad, Apple TV)', android_tv: 'TV Android', android_phone: 'Telefono/tablet Android' };
// solo lettura quando la ricerca e' per codice supporto (regola del revisore 12/11)
function syReadOnly() { return !!(syLast && syLast.support_code); }
function syAmbiguous() {
    if (!syReadOnly()) return false;
    if (syAmb) return true;
    if (Array.isArray(syMatches)) return syMatches.length > 1;
    return syGroups.length > 1;            // server senza "matches": piu' di un gruppo = da trattare come ambiguo
}
function syDay(d) { return d == null ? '—' : dataIt(new Date(d * 86400000).toISOString().split('T')[0]); }   // numero del giorno UTC: calendario, non istante
function syShort(id) { return id ? '…' + String(id).slice(-6) : '—'; }
function syKB(n) { return n < 1048576 ? Math.max(1, Math.round((n || 0) / 1024)) + ' KB' : (n / 1048576).toFixed(1) + ' MB'; }
function syMsg(okText, errText) {
    const o = el('sy-ok'), e = el('sy-err');
    o.textContent = okText || ''; o.classList.toggle('show', !!okText);
    e.textContent = errText || ''; e.classList.toggle('show', !!errText);
}
function syParseSupport(v) { const p = parseSupportInput(v); return p && p.code ? p.code : null; }
function syDetect(by, v) {
    const t = String(v || '').trim();
    if (!t) return null;
    if (by === 'email' || (by === 'auto' && t.includes('@'))) return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(t) && t.length <= 320 ? { email: t, label: 'e-mail ' + t } : null;
    if (by === 'tx' || (by === 'auto' && /^\d{9,32}$/.test(t))) return /^\d{1,32}$/.test(t) ? { transaction_id: t, label: 'acquisto Apple ' + t } : null;
    if (by === 'support' || (by === 'auto' && syParseSupport(t))) { const c = syParseSupport(t); return c ? { support_code: c, label: 'codice ' + c } : null; }
    if (by === 'group' || by === 'auto') return /^[A-Za-z0-9_-]{22}$/.test(t) ? { group_id: t, label: 'gruppo ' + syShort(t) } : null;
    return null;
}
async function syLookup(_, again) {
    let q = again ? syLast : syDetect(el('sy-by').value, el('sy-q').value);
    if (!q) { syMsg('', 'Non riconosco quello che hai scritto: serve un codice XXXX-XXXX, un\'e-mail, un numero di acquisto Apple (solo cifre) o un codice di gruppo (22 caratteri).'); return false; }
    const totp = await askTotp('cercare per ' + q.label); if (!totp) return false;
    const body = { ...q }; delete body.label;
    const btn = el('sy-go'); btn.disabled = true; syMsg('', ''); el('sy-results').innerHTML = caricando(3);
    const { ok, status, data } = await api('admin/sync-lookup', { session_token: session, ...body, totp_code: totp });
    btn.disabled = false;
    if (!ok) { el('sy-results').innerHTML = ''; syMsg('', status === 404 && data.error === 'Not found' ? 'Il server non sa ancora cercare la sincronizzazione.' : data.error); return false; }
    syLast = q; syGroups = Array.isArray(data.groups) ? data.groups : [];
    syMatches = Array.isArray(data.matches) ? data.matches : null;
    syAmb = data.ambiguous === true; sySeats = Number(data.seats_found) || 0;
    syMsg(`${syGroups.length} grupp${syGroups.length === 1 ? 'o' : 'i'} per ${q.label}.`, '');
    syRender(); syLoadLog();
    return false;
}
function syRender() {
    const box = el('sy-results'), email = syLast && syLast.email ? `<p style="margin-top:12px"><a class="b s" href="#cliente" data-act="openUser" data-email="${esc(syLast.email)}">Apri la scheda di ${esc(syLast.email)}</a></p>` : '';
    if (!syLast) { box.innerHTML = ''; return; }
    if (!syGroups.length) { box.innerHTML = email + vuoto('Nessun gruppo di sincronizzazione', 'Con l\'e-mail e con l\'acquisto si vedono solo i gruppi con un dispositivo attivo e Premium negli ultimi 90 giorni. Con il codice anche quelli dove il dispositivo è uscito.', '', 'cerca'); return; }
    let head = '';
    if (syReadOnly()) {
        const n = Math.max(sySeats, Array.isArray(syMatches) ? syMatches.length : syGroups.length), senza = Array.isArray(syMatches) ? n - syMatches.length : 0;
        head = syAmbiguous() ? nota('er', `<b>Codice ambiguo.</b> ${esc(syLast.support_code)} corrisponde a ${esc(n)} ${Array.isArray(syMatches) ? 'posti' : 'gruppi'} diversi${Array.isArray(syMatches) && syMatches.length ? ' (' + syMatches.map(m => esc(SY_SRC[m.source] || m.source)).join(', ') + ')' : ''}. ${senza > 0 ? `${senza === 1 ? 'Uno non ha' : senza + ' non hanno'} nessun gruppo: il gruppo qui sotto può essere di un ESTRANEO. ` : ''}Non si sa quale sia il cliente: nessuna azione da qui. Cerca con l'e-mail della licenza, l'acquisto Apple o il codice del gruppo confermato dal cliente.`)
            : nota('in', 'Con il solo codice si guarda e basta. Per agire cerca con l\'e-mail della licenza, l\'acquisto Apple o il codice del gruppo.');
    }
    box.innerHTML = `<div style="margin-top:12px">${head}</div>${email}${syGroups.map(syGroupHtml).join('')}<p style="margin-top:10px"><button type="button" class="link" data-act="syAgain">Rileggi dal server (altro codice di sicurezza)</button></p>`;
}
function syGroupHtml(g) {
    const devs = g.devices || [], byKey = Object.fromEntries(devs.map(d => [d.key_id, d])), gid = esc(g.group_id), agisce = !syReadOnly(), nome = d => `${SY_PLAT[d.platform] || d.platform} ${syShort(d.key_id)}`, st = [];
    if (g.banned) st.push(stato('er', 'Bloccato' + (g.ban_reason ? ': ' + esc(g.ban_reason) : '')));
    if (g.delete_after) st.push(stato('er', 'Si cancella il ' + esc(dataOra(g.delete_after))));
    if (g.revoke_requested_day != null) st.push(stato('av', 'Scollegamento in attesa dal ' + esc(syDay(g.revoke_requested_day))));
    if (g.no_premium_since != null) st.push(stato('ne', 'Senza Premium dal ' + esc(syDay(g.no_premium_since))));
    const riga = d => {
        const s = d.revoked ? 'scollegato' : d.left ? 'uscito' : d.revoke_pending ? 'scollegamento in attesa' : '', vivo = !d.revoked && !d.left;
        const da = d.added_by === undefined ? '' : d.added_by === null ? 'ha creato il gruppo' : 'aggiunto da ' + (byKey[d.added_by] ? nome(byKey[d.added_by]) : syShort(d.added_by));
        const dir = d.ent_kind ? (SY_ENT[d.ent_kind] || d.ent_kind) + (vivo ? (d.premium ? ', Premium' : ', scaduto') : '') : vivo ? 'nessun diritto' : '';
        return `<li class="az">${ic(/android$|^ios$|ipados/.test(d.platform || '') ? 'tel' : 'disp')}<div class="corpo"><b>${esc(SY_PLAT[d.platform] || d.platform)}</b> <span class="cod m">${esc(syShort(d.key_id))}</span>${s ? ` <span class="tag">${s}</span>` : ''}<small>${esc([d.app_version && 'versione ' + d.app_version, 'usato il ' + syDay(d.last_seen_day), 'dal ' + syDay(d.added_day), da, dir].filter(Boolean).join(' · '))}</small></div>${agisce && vivo && !d.revoke_pending ? `<button type="button" class="b s d" data-act="syRevoke" data-g="${gid}" data-k="${esc(d.key_id)}" data-n="${esc(nome(d))}">Scollega</button>` : ''}</li>`;
    };
    return `<div class="gruppo-s" data-group="${gid}"><h3>Gruppo di sincronizzazione</h3><p>${st.join(' ') || stato('ok', 'Attivo')}</p>${agisce ? '' : `<p>Trovato come: ${(g.sources || []).map(x => esc(SY_SRC[x] || x)).join(', ') || 'non indicato dal server'}</p>`}
        ${devs.length ? `<ul class="voci">${devs.map(riga).join('')}</ul>` : '<p class="m">Nessun dispositivo.</p>'}
        <small>Creato il ${esc(syDay(g.created_day))} · ultima attività ${esc(syDay(g.last_activity_day))} · ${esc(syKB(g.bytes_used))} di 3 MB · ${esc(g.records)} voci · chiave numero ${esc(g.epoch)} · codice del gruppo <span class="cod" style="user-select:all">${gid}</span></small>
        <div class="azioni">${agisce ? `${g.banned ? `<button type="button" class="b s" data-act="syUnban" data-g="${gid}">Sblocca gruppo</button>` : `<button type="button" class="b s d" data-act="syBan" data-g="${gid}">Blocca gruppo</button>`}${g.delete_after ? `<button type="button" class="b s" data-act="syDelCancel" data-g="${gid}">Annulla la cancellazione</button>` : ''}<button type="button" class="b s d" data-act="syDelete" data-g="${gid}">Cancella subito</button>` : ''}<button type="button" class="b s" data-act="syGroupLog" data-g="${gid}">Registro del gruppo</button></div></div>`;
}
/** Azione sul gruppo: spiegazione, motivo e codice in una finestra; poi la scheda si aggiorna in locale (rileggere chiederebbe un altro codice) */
async function syAction(route, g, spiega, fatto_, apply, extra = {}) {
    if (syReadOnly()) { syMsg('', 'Con il solo codice si guarda e basta: cerca con l\'e-mail, l\'acquisto Apple o il codice del gruppo.'); return; }
    const r = await azione({ testo: 'Gruppo ' + syShort(g), ...spiega, campi: [MOTIVO('senza dati personali', 3)], fai: v => api(route, { session_token: session, group_id: g, ...extra, reason: v.reason, totp_code: v.totp_code }, NIENTE_RICHIESTA) });
    if (!r) return;
    const grp = syGroups.find(x => x.group_id === g); if (grp) apply(grp);
    syRender(); syMsg(fatto_, ''); syLoadLog();
}
ACTIONS.syAgain = () => syLookup(null, true);
ACTIONS.syRevoke = d => syAction('admin/sync-revoke-pending', d.g, { titolo: 'Scollegare questo dispositivo?', testo: d.n, succede: ['Viene bloccato subito', 'Nessuno può entrare nel gruppo finché un altro dispositivo non conferma "Cambia chiave"'], resta: ['I dati già salvati sul dispositivo'], ok: 'Scollega', pericolo: true }, 'Dispositivo scollegato. Ora un altro dispositivo del cliente deve confermare "Cambia chiave".',
    grp => { const x = (grp.devices || []).find(v => v.key_id === d.k); if (x) x.revoke_pending = true; if (grp.revoke_requested_day == null) grp.revoke_requested_day = Math.floor(Date.now() / 86400000); }, { key_id: d.k });
ACTIONS.syBan = d => syAction('admin/sync-ban', d.g, { titolo: 'Bloccare questo gruppo?', succede: ['Non sincronizza più, da subito', 'Senza sblocco i dati sul server si cancellano dopo 30 giorni'], resta: ['I dati sui dispositivi', 'Il cliente può ancora uscire dal gruppo o cancellarlo'], ok: 'Blocca gruppo', pericolo: true }, 'Gruppo bloccato.', grp => { grp.banned = true; });
ACTIONS.syUnban = d => syAction('admin/sync-unban', d.g, { titolo: 'Sbloccare questo gruppo?', succede: ['Torna a sincronizzare subito'], ok: 'Sblocca gruppo' }, 'Gruppo sbloccato.', grp => { grp.banned = false; grp.ban_reason = null; });
ACTIONS.syDelCancel = d => syAction('admin/sync-delete-cancel', d.g, { titolo: 'Annullare la cancellazione?', succede: ['Il gruppo resta: la cancellazione programmata (7 giorni) non parte più'], ok: 'Annulla la cancellazione' }, 'Cancellazione annullata: il gruppo resta.', grp => { grp.delete_after = null; });
ACTIONS.syDelete = d => syAction('admin/sync-delete', d.g, { titolo: 'Cancellare subito questo gruppo?', succede: ['Tutti i dati del gruppo spariscono dal server, adesso', 'Non si può tornare indietro'], resta: ['I dati salvati sui dispositivi'], ok: 'Cancella subito', pericolo: true }, 'Gruppo cancellato dal server.', () => { syGroups = syGroups.filter(x => x.group_id !== d.g); });
// P2 (SPEC 14, v1.6 C4): mai un azzeramento. Si registra la chiave NUOVA del cliente, quella col codice che legge nell'app.
ACTIONS.registraChiave = () => sySeatKey();
async function sySeatKey() {
    let posto = '', chiave = '';
    const r = await azione({ titolo: 'Registra la chiave nuova', testo: 'Quando il cliente ha cambiato iPhone o reinstallato l\'app. Chiedigli di aprire ADESSO la schermata di aiuto e di leggerti i due codici.',
        campi: [{ nome: 'sc', etichetta: 'Codice per il supporto', segnaposto: 'XXXX-XXXX', valida: v => syParseSupport(v) ? null : 'Il codice per il supporto ha 8 lettere o cifre, come XXXX-XXXX' },
            { nome: 'kc', etichetta: 'Codice della chiave', segnaposto: 'XXXXX-XXXXX', valida: v => normKeyCode(v) ? null : 'Il codice della chiave ha 10 caratteri, come XXXXX-XXXXX, con il trattino. Le lettere I, L, O, U non esistono: rileggi con il cliente' }, MOTIVO('senza dati personali', 3)], ok: 'Registra',
        fai: v => { posto = syParseSupport(v.sc); chiave = normKeyCode(v.kc); return api('admin/sync-seat-reset', { session_token: session, support_code: posto, key_code: chiave, reason: v.reason, totp_code: v.totp_code }, NIENTE_RICHIESTA); } });
    if (r) { fatto(`Chiave ${chiave} registrata per ${posto}. Il cliente può riprovare dall'app.`); syLoadLog(); }
}
