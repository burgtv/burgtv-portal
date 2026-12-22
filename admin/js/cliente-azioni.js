// Azioni della scheda cliente (22/12/2026). Ognuna prende l'email del cliente MOSTRATO all'inizio e non la cambia piu' (A3).
let renameDeviceId = null, rnEmail = null, rlEmail = null;
ACTIONS.renameDevice = d => openRn(d.id, d.name);
ACTIONS.removeDevice = d => udRemoveDevice(d.id, d.name);

async function udRemoveDevice(deviceId, name) {
    const chi = clienteMostrato(); if (!chi) return;
    if (!await askConfirm({ title: 'Rimuovi dispositivo', text: `Rimuovere "${name}" dall'account di ${chi}? Perde il Premium al prossimo controllo dell'app e libera un posto.`, ok: 'Rimuovi', danger: true })) return;
    const totp = await askTotp(`rimuovere "${name}" da ${chi}`); if (!totp) return;
    const { ok, data } = await api('admin/remove-device', { session_token: session, target_email: chi, device_id: deviceId, totp_code: totp });
    if (!ok) { clienteEsito(chi, data.error, false); return; }
    if (clienteMostrato() === chi) openUser(chi, `Dispositivo "${name}" rimosso.`); else avviso(`Dispositivo "${name}" rimosso.`, chi);
}
function openRn(deviceId, currentName) {
    rnEmail = clienteMostrato(); if (!rnEmail) return;
    renameDeviceId = deviceId;
    document.getElementById('rn-current').textContent = currentName || '(senza nome)';
    document.getElementById('rn-name').value = currentName || '';
    clearErr('rn-err');
    document.getElementById('rn-modal').classList.add('show');
    setTimeout(() => document.getElementById('rn-name').focus(), 50);
}
function closeRn() { document.getElementById('rn-modal').classList.remove('show'); }
async function doRename() {
    const chi = rnEmail, newName = document.getElementById('rn-name').value.trim();
    if (newName.length < 2) { err('rn-err', 'Min 2 caratteri'); return; }
    const { ok, data } = await api('admin/rename-device', { session_token: session, target_email: chi, device_id: renameDeviceId, new_name: newName });
    if (!ok) { err('rn-err', data.error); return; }
    closeRn(); openUser(chi, `Nome cambiato in "${newName}".`);
}
async function udResetPassword() {
    const chi = clienteMostrato(); if (!chi) return;
    if (!await askConfirm({ title: 'Imposta password a mano', text: 'Sconsigliato: con "Invia link per nuova password" il cliente sceglie la password da solo e tu non la vedi mai. Continuare comunque?', ok: 'Continua comunque', danger: true })) return;
    const lang = document.getElementById('ud-pw-lang').value;
    const pwd = await askInput({ title: 'Nuova password', text: `Per ${chi} (almeno 8 caratteri)`, type: 'password', autocomplete: 'new-password',
        validate: v => v.length >= 8 ? null : 'Almeno 8 caratteri' });
    if (!pwd) return;
    const totp = await askTotp('scegliere la password di ' + chi); if (!totp) return;
    const { ok, data } = await api('admin/password-reset', { session_token: session, target_email: chi, new_password: pwd, totp_code: totp, ...(lang ? { lang } : {}) });
    clienteEsito(chi, ok ? 'Password aggiornata e sessioni del cliente chiuse. Comunicagliela a voce o per telefono, non per e-mail.' : data.error, ok);
}
async function udCancelSub() {
    // 29/10: predefinito "a fine periodo" (il cliente tiene cio' che ha pagato); "subito" con 2FA. 18/11: tre pulsanti espliciti
    const chi = clienteMostrato(); if (!chi) return;
    const mode = await askConfirm({ title: 'Abbonamento Stripe', text: `Abbonamento Stripe di ${chi}.\n\nSUBITO: la licenza si spegne ora, nessun rimborso, serve il 2FA.\nA FINE PERIODO: nessun rinnovo, licenza attiva fino alla scadenza.`,
        cancel: 'Lascia com\'e\'', choices: [{ value: 'now', label: 'Annulla SUBITO', danger: true }, { value: 'period_end', label: 'Chiudi a fine periodo' }] });
    if (!mode) return;
    const body = { session_token: session, target_email: chi, mode };
    if (mode === 'now') { const t = await askTotp('annullare SUBITO l\'abbonamento di ' + chi); if (!t) return; body.totp_code = t; }
    const { ok, data } = await api('admin/cancel-sub', body);
    if (!ok) { clienteEsito(chi, data.error, false); return; }
    const testo = (data.message || 'Abbonamento aggiornato su Stripe') + (data.ends_at ? ` Fine: ${dataIt(data.ends_at)}.` : '');
    if (clienteMostrato() === chi) openUser(chi, testo); else avviso(testo, chi);   // A11: l'esito resta dopo il ricaricamento
}
async function udCleanup() {
    const chi = clienteMostrato(); if (!chi) return;
    const conf = await askInput({ title: 'Elimina account', text: `PERMANENTE: account, licenze e dispositivi di ${chi} vengono cancellati. Per confermare riscrivi l'email del cliente.`, placeholder: chi,
        validate: v => v.toLowerCase() === chi.toLowerCase() ? null : 'Non e\' l\'email di questo cliente' });
    if (!conf) return;
    const totp = await askTotp('eliminare l\'account ' + chi); if (!totp) return;
    const { ok, data } = await api('admin/cleanup-account', { session_token: session, target_email: chi, confirm_email: conf, totp_code: totp });
    if (!ok) { clienteEsito(chi, data.error, false); return; }
    if (currentUserEmail === chi) closeUserModal();
    avviso('Account eliminato.', chi);
    loadUsers(document.getElementById('users-search').value);
}
// 04/11: niente Premium su TV, telefoni Android e iPhone collegati all'email; non cancella dati e non annulla Stripe
async function udBanAccount() {
    const chi = clienteMostrato(); if (!chi) return;
    const reason = await askInput({ title: 'Ban cliente', text: `${chi}: niente Premium su TV, telefoni e iPhone collegati; non puo' accedere ne' pagare. Il cliente vede solo "Il Premium non e' disponibile per questo account". Motivo (resta nel registro, il cliente non lo vede):`,
        validate: v => v.length >= 5 ? null : 'Scrivi il motivo (almeno 5 caratteri)' });
    if (!reason) return;
    const totp = await askTotp('bannare ' + chi); if (!totp) return;
    const { ok, data } = await api('admin/premium-ban-account', { session_token: session, email: chi, reason, totp_code: totp });
    clienteEsito(chi, ok ? 'Cliente bannato: le app lo vedono al prossimo controllo (entro un minuto). L\'abbonamento Stripe NON e\' stato annullato.' : data.error, ok);
    if (ok && clienteMostrato() === chi) udShowBan(chi, clienteGiro);
}

// ===== link per nuova password =====
function openResetLink() {
    rlEmail = clienteMostrato(); if (!rlEmail) return;
    clearCopiedLink();
    document.getElementById('rl-email').textContent = rlEmail;
    clearErr('rl-err'); document.getElementById('rl-ok').classList.remove('show');
    document.getElementById('rl-btn').disabled = false;
    document.getElementById('rl-modal').classList.add('show');
}
function clearCopiedLink() {   // il link si vede una sola volta: tolto dal campo e dalla pagina alla chiusura/riapertura
    document.getElementById('rl-link').value = '';
    document.getElementById('rl-copybox').style.display = 'none';
    document.getElementById('rl-cbtn2').style.display = 'none';
    document.getElementById('rl-cok').classList.remove('show');
    ['rl-reason', 'rl-totp'].forEach(id => { document.getElementById(id).value = ''; });
    clearErr('rl-cerr');
    document.getElementById('rl-cbtn').disabled = false;
}
function closeResetLink() { clearCopiedLink(); document.getElementById('rl-modal').classList.remove('show'); openUser(rlEmail); }
async function copyText(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch (e) {
        const i = document.getElementById('rl-link'); i.focus(); i.select();
        try { return document.execCommand('copy'); } catch (e2) { return false; }
    }
}
async function copyResetLinkAgain() {
    const v = document.getElementById('rl-link').value; if (!v) return;
    err('rl-cok', await copyText(v) ? 'Copiato di nuovo.' : 'Copia non riuscita: seleziona il testo e copialo a mano.');
}
async function doCopyResetLink() {
    const chi = rlEmail; clearErr('rl-cerr');
    const reason = document.getElementById('rl-reason').value.trim(), totp = document.getElementById('rl-totp').value.trim();
    if (reason.length < 5) { err('rl-cerr', 'Scrivi il motivo (almeno 5 caratteri)'); return; }
    if (!/^\d{6}$/.test(totp)) { err('rl-cerr', 'Inserisci il codice 2FA a 6 cifre'); return; }
    if (!await askConfirm({ title: 'Copia link', text: `Creare un link per ${chi} da mandare a mano? Il link precedente (anche quello via e-mail) smette di valere.`, ok: 'Crea il link' })) return;
    const btn = document.getElementById('rl-cbtn'); btn.disabled = true;
    const { ok, data } = await api('admin/copy-reset-link', { session_token: session, target_email: chi, reason, totp_code: totp });
    document.getElementById('rl-totp').value = '';
    if (!ok) { btn.disabled = false; err('rl-cerr', data.error); return; }
    const link = String(data.link || '');
    document.getElementById('rl-link').value = link;
    document.getElementById('rl-copybox').style.display = '';
    document.getElementById('rl-cbtn2').style.display = '';
    const copied = await copyText(link);
    err('rl-cok', (copied ? 'Link copiato. ' : 'Copia automatica non riuscita: copialo dal campo. ') + `Per ${chi}: vale fino alle ${oraIt(data.expires_at)} (ora svizzera), una sola volta. Mandalo solo a un contatto verificato del cliente.`);
}
async function doSendResetLink() {
    const chi = rlEmail; clearErr('rl-err'); document.getElementById('rl-ok').classList.remove('show');
    const btn = document.getElementById('rl-btn'); btn.disabled = true; btn.textContent = 'Invio...';
    const lang = document.getElementById('rl-lang').value;   // vuota = lingua del cliente (A26)
    const { ok, data } = await api('admin/send-reset-link', { session_token: session, target_email: chi, ...(lang ? { lang } : {}) });
    btn.textContent = 'Invia link';
    if (!ok) { btn.disabled = false; err('rl-err', data.error); return; }
    err('rl-ok', `E-mail inviata a ${chi}. Il link vale fino alle ${oraIt(data.expires_at)} (ora svizzera). Se il cliente non la trova, controlli la cartella spam.`);
}
