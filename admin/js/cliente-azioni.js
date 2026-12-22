// Azioni della scheda cliente. Ognuna prende l'email del cliente MOSTRATO all'inizio e non la cambia piu' (A3).
let rlEmail = null;
const NON_FAI = NIENTE_RICHIESTA;   // il codice sbagliato lo mostra la finestra dell'azione
/** Dopo un'azione riuscita: rilegge la scheda se e' ancora quella, altrimenti lo dice con il nome del cliente */
function clienteFatto(chi, testo) { if (clienteMostrato() === chi || (paginaOra === 'cliente' && currentUserEmail === chi)) openUser(chi, testo); else avviso(testo, chi); }

ACTIONS.removeDevice = d => udRemoveDevice(d.id, d.name);
async function udRemoveDevice(deviceId, nome) {
    const chi = clienteMostrato(); if (!chi) return;
    const r = await azione({ titolo: 'Rimuovere questo dispositivo?', testo: `${nome}, di ${chi}`, succede: ['Perde il Premium al prossimo controllo dell\'app', 'Si libera un posto su 5'], resta: ['La licenza e gli altri dispositivi', 'Il cliente può ricollegarlo accedendo di nuovo'], ok: 'Rimuovi', pericolo: true,
        fai: v => api('admin/remove-device', { session_token: session, target_email: chi, device_id: deviceId, totp_code: v.totp_code }, NON_FAI) });
    if (r) clienteFatto(chi, `Dispositivo "${nome}" rimosso.`);
}
ACTIONS.renameDevice = async d => {
    const chi = clienteMostrato(); if (!chi) return; let nome = '';
    const r = await azione({ titolo: 'Rinomina dispositivo', campi: [{ nome: 'nome', etichetta: 'Nome', valore: d.name, segnaposto: 'es. Salotto', max: 40, valida: v => v.length >= 2 ? null : 'Almeno 2 caratteri' }], codice: false, ok: 'Salva',
        fai: v => { nome = v.nome; return api('admin/rename-device', { session_token: session, target_email: chi, device_id: d.id, new_name: v.nome }); } });
    if (r) clienteFatto(chi, `Nome cambiato in "${nome}".`);
};
ACTIONS.passwordAMano = () => udResetPassword();
async function udResetPassword() {
    const chi = clienteMostrato(); if (!chi) return;
    const r = await azione({ titolo: 'Impostare una password a mano?', testo: chi, attenzione: 'La password passa per le tue mani. Con "Invia link per la password" il cliente la sceglie da solo e tu non la vedi mai.', succede: ['Si chiudono tutti i suoi accessi', 'Riceve un\'e-mail: "la password è cambiata"'],
        campi: [{ nome: 'pw', etichetta: 'Password nuova, almeno 8 caratteri', tipo: 'password', completa: 'new-password', valida: v => v.length >= 8 ? null : 'Almeno 8 caratteri' }, { nome: 'lang', etichetta: 'Lingua dell\'avviso', opzioni: LINGUE }], ok: 'Imposta password', pericolo: true,
        fai: v => api('admin/password-reset', { session_token: session, target_email: chi, new_password: v.pw, totp_code: v.totp_code, ...(v.lang ? { lang: v.lang } : {}) }, NON_FAI) });
    if (r) clienteEsito(chi, 'Password aggiornata e accessi del cliente chiusi. Comunicagliela a voce o per telefono, non per e-mail.', true);
}
ACTIONS.annullaAbbonamento = () => udCancelSub();
async function udCancelSub() {
    const chi = clienteMostrato(); if (!chi) return;   // 29/10: predefinito "a fine periodo" (il cliente tiene cio' che ha pagato)
    const r = await azione({ titolo: 'Annullare l\'abbonamento?', testo: chi, succede: ['Stripe non incassa più il rinnovo'], resta: ['Nessun rimborso automatico: se serve si fa da Stripe'],
        campi: [{ nome: 'mode', etichetta: 'Quando finisce il Premium', opzioni: [['period_end', 'Alla fine del periodo già pagato'], ['now', 'Subito']] }], ok: 'Annulla abbonamento', pericolo: true,
        fai: v => api('admin/cancel-sub', { session_token: session, target_email: chi, mode: v.mode, totp_code: v.totp_code }, NON_FAI) });
    if (r) clienteFatto(chi, (r.message || 'Abbonamento aggiornato su Stripe') + (r.ends_at ? ` Fine: ${dataIt(r.ends_at)}.` : ''));   // A11: l'esito resta
}
ACTIONS.eliminaCliente = () => udCleanup();
async function udCleanup() {
    const chi = clienteMostrato(); if (!chi) return;
    if (SERVER_NUOVO === null) await numeriServer(30);   // il server nuovo cancella come il portale clienti: chiude anche Stripe e avvisa il cliente
    const stripe = SERVER_NUOVO === true ? ['Se c\'è un abbonamento Stripe si chiude subito, senza rimborso', 'Il cliente riceve la ricevuta della cancellazione per e-mail'] : ['Se c\'è un abbonamento Stripe attivo non si elimina niente: prima va annullato'];
    const r = await azione({ titolo: 'Eliminare questo account?', testo: chi, succede: ['Si cancellano account, licenze, dispositivi e accessi', 'Non si può tornare indietro', ...stripe],
        resta: ['Il registro delle azioni e i dati dei pagamenti in Stripe, per obbligo di legge'], campi: [{ nome: 'conferma', etichetta: 'Per confermare riscrivi l\'e-mail del cliente', segnaposto: chi, valida: v => v.toLowerCase() === chi.toLowerCase() ? null : 'Non è l\'e-mail di questo cliente' }], ok: 'Elimina per sempre', pericolo: true,
        fai: v => api('admin/cleanup-account', { session_token: session, target_email: chi, confirm_email: v.conferma, totp_code: v.totp_code }, NON_FAI) });
    if (!r) return;
    if (currentUserEmail === chi) vai('clienti', { storia: 'sostituisci' });
    if (r.in_sospeso) avviso('Account eliminato. La chiusura dell\'abbonamento Stripe non è ancora riuscita: il server ci riprova da solo e avvisa se non ce la fa.', chi); else fatto(`Account ${chi} eliminato.${r.abbonamento_chiuso ? ' Abbonamento Stripe chiuso.' : ''}`);
}
ACTIONS.bloccaCliente = () => udBanAccount();
async function udBanAccount() {
    const chi = clienteMostrato(); if (!chi) return;
    const r = await azione({ titolo: 'Bloccare questo cliente?', testo: chi, succede: ['Niente Premium su TV, telefoni e iPhone collegati', 'Non può accedere né pagare', 'Vede solo: "Il Premium non è disponibile per questo account"'], resta: ['I dati non si cancellano', 'L\'abbonamento Stripe continua a incassare: annullalo a parte'], campi: [MOTIVO('es. rivendita della licenza')], ok: 'Blocca cliente', pericolo: true,
        fai: v => api('admin/premium-ban-account', { session_token: session, email: chi, reason: v.reason, totp_code: v.totp_code }, NON_FAI) });
    if (r) clienteFatto(chi, 'Cliente bloccato: le app se ne accorgono entro un minuto. L\'abbonamento Stripe NON è stato annullato.');
}
ACTIONS.sbloccaCliente = async () => { const chi = clienteMostrato(); if (chi && await sbloccaAccount(chi)) clienteFatto(chi, 'Cliente sbloccato: il Premium torna al prossimo controllo delle app.'); };
function sbloccaAccount(email) {
    return azione({ titolo: 'Sbloccare questo cliente?', testo: email, succede: ['Il Premium torna su tutti i suoi dispositivi', 'Può di nuovo accedere e pagare'], ok: 'Sblocca', fai: v => api('admin/premium-unban-account', { session_token: session, email, totp_code: v.totp_code }, NON_FAI) });
}

// ===== link per la password =====
el('rl-lang').innerHTML = LINGUE.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
ACTIONS.linkPassword = () => openResetLink();
ACTIONS.chiudiLink = () => chiudiFinestra(el('rl-modal'));
ACTIONS.inviaLink = () => doSendResetLink();
ACTIONS.copiaLink = () => doCopyResetLink();
ACTIONS.ricopiaLink = async () => { const v = el('rl-link').value; if (v) err('rl-cok', await copyText(v) ? 'Copiato di nuovo.' : 'Copia non riuscita: seleziona il testo e copialo a mano.'); };
function openResetLink() {
    rlEmail = clienteMostrato(); if (!rlEmail) return;
    const chi = rlEmail; let usato = false; clearCopiedLink();
    el('rl-email').textContent = chi; clearErr('rl-err'); clearErr('rl-ok'); el('rl-btn').disabled = false; el('rl-copia').open = false;
    apriFinestra(el('rl-modal'), () => { usato = el('rl-ok').classList.contains('show') || !el('rl-copybox').hidden; clearCopiedLink(); if (usato && currentUserEmail === chi) clienteCarica(chi); });
}
function clearCopiedLink() {   // il link si vede una sola volta: tolto dal campo e dalla pagina alla chiusura/riapertura
    ['rl-link', 'rl-reason', 'rl-totp'].forEach(id => { el(id).value = ''; }); el('rl-copybox').hidden = true; el('rl-cbtn2').hidden = true; clearErr('rl-cok'); clearErr('rl-cerr'); el('rl-cbtn').disabled = false;
}
async function copyText(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch (e) {
        const i = el('rl-link'); i.focus(); i.select();
        try { return document.execCommand('copy'); } catch (e2) { return false; }
    }
}
async function doCopyResetLink() {
    const chi = rlEmail, reason = el('rl-reason').value.trim(), totp = el('rl-totp').value.trim(); clearErr('rl-cerr');
    if (reason.length < 5) { err('rl-cerr', 'Scrivi il motivo (almeno 5 caratteri)'); return; }
    if (!/^\d{6}$/.test(totp)) { err('rl-cerr', 'Scrivi il codice di sicurezza a 6 cifre'); return; }
    const btn = el('rl-cbtn'); btn.disabled = true;
    const { ok, data } = await api('admin/copy-reset-link', { session_token: session, target_email: chi, reason, totp_code: totp }, NON_FAI);
    el('rl-totp').value = '';
    if (!ok) { btn.disabled = false; err('rl-cerr', data.code === 'step_up_failed' ? 'Codice non valido o già usato: scrivi le 6 cifre di adesso.' : data.error); return; }
    el('rl-link').value = String(data.link || ''); el('rl-copybox').hidden = false; el('rl-cbtn2').hidden = false;
    const copiato = await copyText(el('rl-link').value);
    err('rl-cok', (copiato ? 'Link copiato. ' : 'Copia automatica non riuscita: copialo dal campo. ') + `Per ${chi}: vale fino alle ${oraIt(data.expires_at)} (ora svizzera), una sola volta. I link di prima non valgono più.`);
}
async function doSendResetLink() {
    const chi = rlEmail, btn = el('rl-btn'), lang = el('rl-lang').value; clearErr('rl-err'); clearErr('rl-ok');   // lingua vuota = quella del cliente (A26)
    const { ok, data } = await attendi(btn, () => api('admin/send-reset-link', { session_token: session, target_email: chi, ...(lang ? { lang } : {}) }));
    if (!ok) { err('rl-err', data.error); return; }
    btn.disabled = true; err('rl-ok', `E-mail inviata a ${chi}. Il link vale fino alle ${oraIt(data.expires_at)} (ora svizzera). Se il cliente non la trova, controlli la posta indesiderata.`);
}
