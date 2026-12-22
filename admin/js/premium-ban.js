// ===== 04/11 Premium e ban solidi =====
async function unbanAccount(email, after) {
    if (!await askConfirm({ title: 'Sblocca cliente', text: `Sbloccare ${email}? Il Premium torna su tutti i suoi dispositivi.`, ok: 'Sblocca' })) return;
    const totp = await askTotp('sbloccare ' + email); if (!totp) return;
    const { ok, data } = await api('admin/premium-unban-account', { session_token: session, email, totp_code: totp });
    if (!ok) { avviso(data.error || 'Errore'); return; }
    if (after) after();
}
async function banAppleTx() {
    const tx = await askInput({ title: 'Ban acquisto Apple', text: 'Numero dell\'acquisto originale (original transaction id, solo cifre: si trova nel resoconto Apple o nell\'evento di sicurezza). Tutti gli iPhone che usano questo acquisto perdono il Premium.',
        inputmode: 'numeric', validate: v => /^\d{6,40}$/.test(v) ? null : 'Solo cifre (da 6 a 40)' });
    if (!tx) return;
    const reason = await askInput({ title: 'Motivo', text: 'Resta nel registro, il cliente non lo vede', validate: v => v.length >= 5 ? null : 'Almeno 5 caratteri' });
    if (!reason) return;
    const totp = await askTotp('bannare l\'acquisto Apple ' + tx); if (!totp) return;
    const { ok, data } = await api('admin/premium-ban-apple', { session_token: session, original_transaction_id: tx, reason, totp_code: totp });
    if (!ok) { avviso(data.error || 'Errore'); return; }
    avviso(`Acquisto bannato: ${data.devices} iPhone collegati perdono il Premium al prossimo controllo.`);
    openPremiumBans();
}
async function unbanAppleTx(tx) {
    if (!await askConfirm({ title: 'Sblocca acquisto Apple', text: `Sbloccare l'acquisto Apple ${tx}?`, ok: 'Sblocca' })) return;
    const totp = await askTotp('sbloccare l\'acquisto Apple ' + tx); if (!totp) return;
    const { ok, data } = await api('admin/premium-unban-apple', { session_token: session, original_transaction_id: tx, totp_code: totp });
    if (!ok) { avviso(data.error || 'Errore'); return; }
    openPremiumBans();
}
async function grantTvBind(known) {
    const legacy = known || await askInput({ title: 'Consenti il collegamento di questa TV', text: 'Codice dispositivo della TV VECCHIA (quello nella scheda del cliente, prima dell\'aggiornamento). Per 24 ore, una volta sola, la TV aggiornata prende quel posto senza email e password. Usalo solo dopo aver verificato il cliente (es. clienti manuali senza password).',
        validate: v => v.length >= 4 && v.length <= 128 ? null : 'Codice non valido' });
    if (!legacy) return;
    const totp = await askTotp('consentire il collegamento della TV ' + legacy); if (!totp) return;
    const { ok, status, data } = await api('admin/premium-tv-grant', { session_token: session, legacy_device_id: legacy, totp_code: totp });
    // REVISIONE 2 04/11: TV vecchia gia' passata alla TV aggiornata -> si propone "Annulla migrazione"
    if (status === 409 && data.code === 'already_migrated') {
        if (await askConfirm({ title: 'TV gia\' aggiornata', text: `${data.error}.\n\nAggiornata il ${dataOra(data.migrated_at)} (licenza di ${data.email || '?'}, ${MIG_HOW[data.how] || data.how}). Annullare la migrazione?`, ok: 'Annulla la migrazione', cancel: 'Chiudi', danger: true })) await undoMigration(data.migration_id, data.email);
        return;
    }
    if (!ok) { avviso(data.error || 'Errore'); return; }
    avviso(`Permesso dato per 24 ore (licenza di ${data.email}). Ora il cliente apre la TV aggiornata.`);
    if (!known) openPremiumBans();
}
// REVISIONE 2 04/11: "Annulla migrazione": la TV vecchia torna nella licenza (stesso posto), la TV aggiornata viene
// scollegata e per 90 giorni quel codice non passa piu' alla TV aggiornata senza accesso. Con 2FA e motivo nel Log.
const MIG_HOW = { session: 'con la sessione salvata', grant: 'con il permesso dal pannello', device: 'senza accesso, dalla stessa rete' };
async function undoMigration(id, email) {
    const reason = await askInput({ title: 'Annulla migrazione', text: `La TV vecchia torna nella licenza${email ? ' di ' + email : ''} e ha di nuovo il Premium con l'app di prima; la TV aggiornata viene scollegata. Per 90 giorni quel codice non passa piu' alla TV aggiornata senza email e password. Motivo (resta nel registro):`,
        validate: v => v.length >= 5 ? null : 'Almeno 5 caratteri' });
    if (!reason) return;
    // 18/11: due scelte esplicite + Annulla (prima "Annulla" del confirm del browser voleva dire "senza permesso" e non si poteva lasciar perdere)
    const choice = await askConfirm({ title: 'Permesso di 24 ore', text: 'Dare anche il permesso di 24 ore? La TV aggiornata del cliente vero prende il posto senza email e password. Solo se hai verificato il cliente: per 24 ore lo puo\' usare chiunque conosca il codice della TV vecchia.',
        cancel: 'Lascia perdere', choices: [{ value: 'no', label: 'Annulla la migrazione senza permesso' }, { value: 'si', label: 'Annulla e dai il permesso', danger: true }] });
    if (!choice) return;
    const grant = choice === 'si';
    const totp = await askTotp('annullare la migrazione'); if (!totp) return;
    const { ok, data } = await api('admin/premium-tv-migration-undo', { session_token: session, migration_id: id, reason, grant, totp_code: totp });
    if (!ok) { avviso(data.error || 'Errore'); return; }
    avviso(`Migrazione annullata${data.email ? ' (licenza di ' + data.email + ')' : ''}.${data.grant ? ' Permesso di 24 ore dato.' : ''}`);
    openPremiumBans();
}
const PCFG = { legacy_tv_until: 'TV e Android vecchi (verify-license): dopo questa data niente Premium, serve l\'aggiornamento',
    ios_nonce_required_from: 'iPhone: dopo questa data le versioni senza nonce (fino alla 1.0.19) non hanno Premium' };
async function setPremiumDate(key) {
    const v = await askInput({ title: 'Data', text: PCFG[key] + '. Lascia vuoto per togliere la data.', type: 'date',
        validate: x => !x || /^\d{4}-\d{2}-\d{2}$/.test(x) ? null : 'Data non valida' });
    if (v === null) return;
    const value = v ? inizioGiorno(v).toISOString() : '';
    const totp = await askTotp(v ? 'impostare la data ' + v : 'togliere la data'); if (!totp) return;
    let r = await api('admin/premium-config-set', { session_token: session, key, value, totp_code: totp });
    if (r.status === 409 && r.data.code === 'confirm_soon') {
        if (!await askConfirm({ title: 'Data entro 24 ore', text: 'La data e\' entro 24 ore: da quel momento le app vecchie perdono il Premium. Confermi?', ok: 'Confermo la data', danger: true })) return;
        r = await api('admin/premium-config-set', { session_token: session, key, value, totp_code: totp, confirm_soon: true });
    }
    if (!r.ok) { avviso(r.data.error || 'Errore'); return; }
    openPremiumBans();
}
// 05/11: stile delle tabelle della finestra Premium e ban (una volta). Desktop: tabella; telefono (<= 640px): schede.
function pbStyle() {
    if (document.getElementById('pbt-style')) return;
    const st = document.createElement('style'); st.id = 'pbt-style';
    st.textContent = `.pbt{width:100%;font-size:13px;border-collapse:collapse}
.pbt th{text-align:left;padding:6px;background:var(--bg3);font-weight:600}
.pbt td{padding:6px;vertical-align:middle;overflow-wrap:break-word;word-break:normal}
.pbt td.pbt-nw{white-space:nowrap}
.pbt td.pbt-act{text-align:right}
.pbt td.pbt-act .tag{white-space:nowrap}
@media (max-width:640px){
  #sec-modal-overlay{padding:8px!important}
  #sec-modal-overlay>div{padding:16px!important}
  .pbt,.pbt tbody,.pbt tr,.pbt td{display:block;width:100%;box-sizing:border-box}
  .pbt{background:none!important;border:0!important}
  .pbt td{border:0!important;white-space:normal!important;overflow-wrap:anywhere}
  .pbt tr.pbt-h{display:none}
  .pbt tr{background:var(--bg2);border:1px solid var(--border);border-radius:10px;padding:8px 10px;margin:0 0 8px}
  .pbt td{display:flex;gap:10px;align-items:baseline;padding:3px 0;text-align:left}
  .pbt td[data-l]::before{content:attr(data-l);flex:0 0 84px;color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:.03em}
  .pbt td.pbt-act{white-space:normal;flex-wrap:wrap;justify-content:flex-start;padding-top:8px}
  .pbt td.pbt-act button{min-height:36px}
}`;
    document.head.appendChild(st);
}
async function openPremiumBans() {
    const { ok, data } = await api('admin/premium-bans-list', { session_token: session });
    if (!ok) { avviso(data?.error || 'Errore'); return; }
    pbStyle();
    // 05/11: tabelle "pbt": su schermo stretto (telefono) ogni riga diventa una scheda con l'etichetta accanto al valore
    const th = t => `<th>${t}</th>`, td = (t, st = '', l = '') => `<td${l ? ` data-l="${esc(l)}"` : ' class="pbt-act"'} style="${st}">${t}</td>`;
    const small = 'width:auto;margin:0;padding:4px 10px;font-size:11px';
    const acc = (data.accounts || []).length ? `<table class="pbt"><tr class="pbt-h">${th('Email')}${th('Motivo')}${th('Quando')}<th></th></tr>
        ${data.accounts.map(a => `<tr>${td(esc(a.email) + (a.scaduto ? ' <span class="tag">scaduto</span>' : ''), 'overflow-wrap:anywhere', 'Email')}${td(esc(a.reason || ''), '', 'Motivo')}${td(esc(dataOra(a.banned_at)), 'color:var(--muted);font-size:11px;white-space:nowrap', 'Quando')}${td(`<button type="button" class="secondary" style="${small}" data-act="unbanAccount" data-email="${esc(a.email)}">Sblocca</button>`)}</tr>`).join('')}</table>`
        : '<p style="color:var(--muted);font-size:13px">Nessun cliente bannato. Per bannare: scheda del cliente, "Ban cliente".</p>';
    const apple = (data.apple || []).length ? `<table class="pbt"><tr class="pbt-h">${th('Acquisto')}${th('Motivo')}${th('iPhone')}<th></th></tr>
        ${data.apple.map(a => `<tr>${td(esc(a.original_transaction_id), 'font-family:monospace;font-size:12px', 'Acquisto')}${td(esc(a.reason || ''), '', 'Motivo')}${td(esc(a.iphone), '', 'iPhone')}${td(`<button type="button" class="secondary" style="${small}" data-act="unbanApple" data-tx="${esc(a.original_transaction_id)}">Sblocca</button>`)}</tr>`).join('')}</table>`
        : '<p style="color:var(--muted);font-size:13px">Nessun acquisto Apple bannato.</p>';
    const grants = (data.grants || []).length ? data.grants.map(g => `<div style="font-size:12px;overflow-wrap:anywhere;margin:2px 0">${esc(g.legacy_device_id)} · ${esc(g.email || '')} · ${g.used_at ? 'usato ' + esc(dataOra(g.used_at)) : (new Date(g.expires_at) < new Date() ? 'scaduto' : 'valido fino ' + esc(dataOra(g.expires_at)))} · da ${esc(g.granted_by || '')}</div>`).join('') : '<p style="color:var(--muted);font-size:13px">Nessun permesso.</p>';
    const migs = (data.migrations || []).length ? `<table class="pbt"><tr class="pbt-h">${th('TV vecchia')}${th('Cliente')}${th('Come')}${th('Quando')}<th></th></tr>
        ${data.migrations.map(m => `<tr>${td('…' + esc(String(m.legacy_device_id || '').slice(-6)), 'font-family:monospace;font-size:12px;white-space:nowrap', 'TV vecchia')}${td(esc(m.email || ''), 'overflow-wrap:anywhere', 'Cliente')}${td(esc(MIG_HOW[m.how] || m.how), 'font-size:11px', 'Come')}${td(esc(dataOra(m.migrated_at)), 'color:var(--muted);font-size:11px;white-space:nowrap', 'Quando')}${td((m.conflict_at && !m.undone_at ? `<span class="tag err" title="Dopo la migrazione senza accesso la TV vecchia era ancora attiva, o un'altra TV ha riprovato con lo stesso codice (${esc(dataOra(m.conflict_at))}): forse non e' stato il cliente" style="display:inline-block;margin:0 6px 4px 0">TV vecchia ancora attiva</span>` : '') + (m.undone_at ? `<span class="tag">annullata</span>` : `<button type="button" class="danger" style="${small}" data-act="undoMigration" data-id="${esc(m.id)}" data-email="${esc(m.email || '')}">Annulla migrazione</button>`))}</tr>`).join('')}</table>`
        : '<p style="color:var(--muted);font-size:13px">Nessuna TV aggiornata finora.</p>';
    // REVISIONE 2b 04/11: e-mail ai clienti (solo eventi sospetti) di oggi e tetto giornaliero del piano Resend
    const nt = data.notices || {};
    const notices = `<div id="pb-notices" style="font-size:13px;margin:6px 0">${nt.disabled ? 'E-mail ai clienti <strong>spente</strong> (NOTIFY_DEVICE_CHANGES=0).' : `E-mail ai clienti oggi (solo eventi sospetti): <strong>${esc(nt.tried ?? 0)}</strong> su ${esc(nt.cap ?? 40)}`}${nt.capped ? ` · <span class="tag err">tetto raggiunto: ${esc(nt.capped)} non inviate</span> <span style="color:var(--muted);font-size:11px">(ultima ${esc(dataOra(nt.last_capped_at))}): se succede spesso serve il piano Resend a pagamento</span>` : ''}</div>`;
    const cfg = Object.fromEntries((data.config || []).map(c => [c.key, c]));
    const dates = Object.keys(PCFG).map(k => `<div style="display:flex;gap:8px;align-items:center;margin:6px 0;font-size:13px"><div style="flex:1">${esc(PCFG[k])}: <strong>${cfg[k] && cfg[k].value ? esc(dataOra(cfg[k].value)) : 'nessuna data'}</strong></div><button type="button" class="secondary" style="${small}" onclick="setPremiumDate('${k}')">Cambia</button></div>`).join('');
    openModal(`<h3 style="margin-top:0">Premium e ban</h3>
        <h4 style="margin-top:16px;font-size:14px">Clienti bannati (${(data.accounts || []).length})</h4>${acc}
        <h4 style="margin-top:20px;font-size:14px">Acquisti Apple bannati (${(data.apple || []).length})</h4>${apple}
        <button type="button" class="danger" style="width:auto;margin:8px 0 0" onclick="banAppleTx()">Ban acquisto Apple…</button>
        <h4 style="margin-top:20px;font-size:14px">Collegamento TV vecchie</h4>${grants}
        <button type="button" class="secondary" style="width:auto;margin:8px 0 0" onclick="grantTvBind()">Consenti il collegamento di questa TV…</button>
        <h4 style="margin-top:20px;font-size:14px">TV aggiornate (vecchio codice passato alla TV nuova)</h4>${migs}
        <h4 style="margin-top:20px;font-size:14px">E-mail ai clienti</h4>${notices}
        <h4 style="margin-top:20px;font-size:14px">Date per le app vecchie</h4>${dates}
        <p style="color:var(--muted);font-size:12px">Ogni azione chiede il codice 2FA e finisce nel Log.</p>
        <div style="margin-top:16px;text-align:right"><button type="button" class="secondary" style="width:auto;margin:0" onclick="closeModal()">Chiudi</button></div>`);
}
