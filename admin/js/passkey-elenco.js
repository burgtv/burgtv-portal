// Dispositivi che entrano con Face ID o impronta: elenco, aggiunta, rimozione (pagina Accessi e registro).
// Settings — enroll a new passkey on THIS device (must be authenticated)
async function enrollPasskey() {
    if (!isBioSupported()) { renderBioSettings(); return; }
    try {
        const totpPk = await askTotp('aggiungere Face ID o impronta di questo dispositivo');
        if (!totpPk) return;
        const beginResp = await api('admin/webauthn-register-begin', { session_token: session, totp_code: totpPk });
        if (!beginResp.ok) {
            renderBioSettings(beginResp.data.error, 'er');
            return;
        }
        const opts = beginResp.data.options;
        const publicKey = {
            challenge: b64urlToU8(opts.challenge),
            rp: opts.rp,
            user: {
                id: b64urlToU8(opts.user.id),
                name: opts.user.name,
                displayName: opts.user.displayName,
            },
            pubKeyCredParams: opts.pubKeyCredParams,
            timeout: opts.timeout || 60000,
            attestation: opts.attestation || 'none',
            excludeCredentials: (opts.excludeCredentials || []).map(c => ({
                id: b64urlToU8(c.id),
                type: 'public-key',
                transports: c.transports,
            })),
            authenticatorSelection: opts.authenticatorSelection || { residentKey: 'preferred', userVerification: 'required', authenticatorAttachment: 'platform' },
        };
        const cred = await navigator.credentials.create({ publicKey });
        const attestation = {
            id: cred.id,
            rawId: u8ToB64url(new Uint8Array(cred.rawId)),
            type: cred.type,
            response: {
                clientDataJSON:    u8ToB64url(new Uint8Array(cred.response.clientDataJSON)),
                attestationObject: u8ToB64url(new Uint8Array(cred.response.attestationObject)),
                transports: cred.response.getTransports ? cred.response.getTransports() : [],
            },
            clientExtensionResults: cred.getClientExtensionResults ? cred.getClientExtensionResults() : {},
        };
        // Try to give the credential a human-readable device name from the UA
        const ua = navigator.userAgent;
        let deviceName = 'Browser';
        if (/iPhone/i.test(ua)) deviceName = 'iPhone';
        else if (/iPad/i.test(ua)) deviceName = 'iPad';
        else if (/Mac/i.test(ua)) deviceName = 'Mac';
        else if (/Android/i.test(ua)) deviceName = 'Android';
        else if (/Windows/i.test(ua)) deviceName = 'Windows';

        const completeResp = await api('admin/webauthn-register-complete', { session_token: session, attestation, device_name: deviceName });
        if (!completeResp.ok) {
            renderBioSettings(completeResp.data.error, 'er');
            return;
        }
        localStorage.setItem(BIO_HINT_KEY, myEmail);
        renderBioSettings('Aggiunto: dalla prossima volta entri senza password.', 'ok');
    } catch (e) {
        if (e?.name === 'NotAllowedError') {
            renderBioSettings('Annullato, oppure il tempo è scaduto.', 'av');
        } else if (e?.name === 'InvalidStateError') {
            renderBioSettings('Questo dispositivo è già nell\'elenco.', 'av');
        } else {
            renderBioSettings('Non riuscito: ' + (e?.message || e?.name || 'errore'), 'er');
        }
    }
}

ACTIONS.aggiungiPasskey = () => enrollPasskey();
ACTIONS.riprovaPasskey = () => renderBioSettings();
ACTIONS.deletePasskey = async d => {
    const r = await azione({ titolo: 'Togliere questo dispositivo?', testo: d.name, succede: ['Da lì non si entra più con Face ID o impronta'], resta: ['Si entra ancora con password e codice'], ok: 'Togli', pericolo: true,
        fai: v => api('admin/webauthn-delete', { session_token: session, id: d.id, totp_code: v.totp_code }, NIENTE_RICHIESTA) });
    if (r) renderBioSettings('Tolto.', 'ok');
};
async function renderBioSettings(messaggio, tipo = 'in') {
    const box = el('bio-settings'), testa = messaggio ? nota(tipo, esc(messaggio)) : '';
    if (!isBioSupported()) { box.innerHTML = '<small>Questo browser non lo sa fare: usa Safari, Chrome o Firefox aggiornati.</small>'; return; }
    const { ok, data } = await api('admin/webauthn-list', { session_token: session });
    if (!ok) { box.innerHTML = erroreHtml(data.error, 'riprovaPasskey'); return; }
    const c = data.credentials || [];
    box.innerHTML = testa + (c.length ? `<ul class="voci" style="margin:8px 0">${c.map(x => `<li>${ic(/iphone|ipad|android/i.test(x.device_name || '') ? 'tel' : 'disp')}<div class="corpo"><b>${esc(x.device_name || 'Dispositivo')}</b><small>aggiunto il ${esc(dataIt(x.created_at))}, ${x.last_used_at ? 'usato il ' + esc(dataIt(x.last_used_at)) : 'mai usato'}</small></div><button type="button" class="b s d" data-act="deletePasskey" data-id="${esc(x.id)}" data-name="${esc(x.device_name || 'Dispositivo')}">Togli</button></li>`).join('')}</ul>`
        : '<small>Nessun dispositivo: per ora si entra con password e codice.</small>') + '<button type="button" class="b s" style="margin-top:8px" data-act="aggiungiPasskey">Aggiungi questo dispositivo</button>';
}
