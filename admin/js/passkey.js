// ===== Face ID / Passkey (FULL WebAuthn) =====
// Real WebAuthn flow: device generates a key pair, private key stays in
// Secure Enclave / TPM, server stores public key and counter. Login is
// passwordless and cryptographically verified — not a "trust the client"
// pattern. Falls back gracefully to password+TOTP when bio is not enrolled
// on the current device.

const BIO_HINT_KEY = 'admin_passkey_hint';  // tiny hint to know if any passkey has been enrolled from this device (email only)

function isBioSupported() {
    return typeof window !== 'undefined'
        && 'PublicKeyCredential' in window
        && typeof navigator.credentials?.create === 'function';
}

// Base64URL <-> Uint8Array helpers (WebAuthn uses URL-safe base64 without padding)
function b64urlToU8(b64url) {
    const b64 = b64url.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - b64url.length % 4) % 4);
    const bin = atob(b64);
    const u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return u;
}
function u8ToB64url(u) {
    let s = '';
    for (const b of u) s += String.fromCharCode(b);
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// At boot, show the "Login with Passkey" row if bio is supported AND
// either: there's a hint of prior enrollment, or we're on iOS/macOS where
// passkeys may be synced via iCloud Keychain.
function maybeShowPasskeyRow() {
    const row = document.getElementById('li-bio-row');
    if (!isBioSupported()) { row.style.display = 'none'; return; }
    row.style.display = '';
    // Pre-fill email from hint if available
    const hint = localStorage.getItem(BIO_HINT_KEY);
    if (hint) document.getElementById('li-bio-email').value = hint;
}

// Triggers passwordless login. Pre-fills the bio email field, calls server
// for challenge, prompts platform biometric, submits signed assertion.
async function loginWithPasskey() {
    const emailEl = document.getElementById('li-bio-email');
    const email = emailEl.value.trim().toLowerCase();
    clearErr('login-err');
    if (!email) { err('login-err', 'Inserisci la tua email admin'); emailEl.focus(); return; }
    if (!isBioSupported()) { err('login-err', 'Face ID / Passkey non supportato su questo browser'); return; }

    const btn = document.getElementById('li-bio-btn');
    const orig = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span>Attendere…</span>';

    try {
        const beginResp = await api('admin/webauthn-login-begin', { email });
        if (!beginResp.ok) {
            err('login-err', beginResp.data?.error || 'Errore avvio passkey');
            return;
        }
        if (!beginResp.data?.enrolled) {
            err('login-err', 'Nessuna passkey registrata per questa email. Accedi con password + TOTP e attiva Face ID dalle impostazioni.');
            return;
        }
        const opts = beginResp.data.options;
        // Convert base64url challenge/credIds into ArrayBuffers for navigator API
        const publicKey = {
            challenge: b64urlToU8(opts.challenge),
            rpId: opts.rpId,
            userVerification: opts.userVerification || 'required',
            timeout: opts.timeout || 60000,
            allowCredentials: (opts.allowCredentials || []).map(c => ({
                id: b64urlToU8(c.id),
                type: 'public-key',
                transports: c.transports,
            })),
        };
        const cred = await navigator.credentials.get({ publicKey });
        const assertion = {
            id: cred.id,
            rawId: u8ToB64url(new Uint8Array(cred.rawId)),
            type: cred.type,
            response: {
                clientDataJSON:    u8ToB64url(new Uint8Array(cred.response.clientDataJSON)),
                authenticatorData: u8ToB64url(new Uint8Array(cred.response.authenticatorData)),
                signature:         u8ToB64url(new Uint8Array(cred.response.signature)),
                userHandle:        cred.response.userHandle ? u8ToB64url(new Uint8Array(cred.response.userHandle)) : null,
            },
            clientExtensionResults: cred.getClientExtensionResults ? cred.getClientExtensionResults() : {},
        };
        const completeResp = await api('admin/webauthn-login-complete', { email, assertion });
        if (!completeResp.ok) {
            err('login-err', completeResp.data?.error || 'Verifica passkey fallita');
            return;
        }
        // Login OK
        session = completeResp.data.session_token;
        myEmail = completeResp.data.email;
        sessionStorage.setItem('admin_session', session);
        sessionStorage.setItem('admin_email', myEmail);
        localStorage.setItem(BIO_HINT_KEY, myEmail);
        showPanel();
    } catch (e) {
        if (e?.name === 'NotAllowedError') {
            err('login-err', 'Nessuna passkey usata. Se non ne hai ancora una, o se hai cambiato la password (il cambio toglie le passkey), entra con e-mail e password.');
        } else {
            err('login-err', 'Passkey non disponibile: ' + (e?.message || e?.name || 'errore'));
        }
    } finally {
        btn.disabled = false;
        btn.innerHTML = orig;
    }
}

// Settings — enroll a new passkey on THIS device (must be authenticated)
async function enrollPasskey() {
    const elBox = document.getElementById('bio-settings');
    if (!isBioSupported()) { elBox.innerHTML = '<p style="font-size:13px;color:var(--warn)">Questo browser non supporta Face ID/Passkey.</p>'; return; }
    if (!session) { elBox.innerHTML = '<p style="font-size:13px;color:var(--error)">Sessione admin scaduta.</p>'; return; }

    try {
        const totpPk = await askTotp('aggiungere una passkey (Face ID / impronta) a questo account');
        if (!totpPk) { elBox.innerHTML = '<p style="font-size:13px;color:var(--muted)">Aggiunta annullata.</p>'; return; }
        const beginResp = await api('admin/webauthn-register-begin', { session_token: session, totp_code: totpPk });
        if (!beginResp.ok) {
            elBox.innerHTML = `<p style="font-size:13px;color:var(--error)">Errore: ${esc(beginResp.data?.error || 'impossibile avviare')}</p>`;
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
            elBox.innerHTML = `<p style="font-size:13px;color:var(--error)">Errore registrazione: ${esc(completeResp.data?.error || 'verifica fallita')}</p>`;
            return;
        }
        localStorage.setItem(BIO_HINT_KEY, myEmail);
        renderBioSettings('Passkey aggiunta');
    } catch (e) {
        if (e?.name === 'NotAllowedError') {
            renderBioSettings('Operazione annullata o tempo scaduto.');
        } else if (e?.name === 'InvalidStateError') {
            renderBioSettings('Una passkey è già registrata su questo dispositivo per questo dominio.');
        } else {
            renderBioSettings('Errore: ' + (e?.message || e?.name || 'sconosciuto'));
        }
    }
}

ACTIONS.deletePasskey = d => deletePasskey(d.id, d.name);
async function deletePasskey(id, label) {
    if (!await askConfirm({ title: 'Rimuovi passkey', text: `Rimuovere la passkey "${label}"? Da quel dispositivo dovrai accedere con password + TOTP.`, ok: 'Rimuovi', danger: true })) return;
    const totp = await askTotp('togliere la passkey "' + label + '"'); if (!totp) return;
    const { ok, data } = await api('admin/webauthn-delete', { session_token: session, id, totp_code: totp });
    if (!ok) { avviso('Errore: ' + (data?.error || 'impossibile rimuovere')); return; }
    renderBioSettings('Passkey rimossa');
}

function deviceIcon(name) {
    return /iphone|ipad|android/i.test(name || '')
        ? '<svg class="icona" viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/></svg>'
        : '<svg class="icona" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>';
}

async function renderBioSettings(extraMsg) {
    const el = document.getElementById('bio-settings');
    if (!isBioSupported()) {
        el.innerHTML = '<p style="font-size:13px;color:var(--muted)">Questo browser non supporta Face ID/Passkey. Funzionalità disponibile su Safari iOS 14+, Chrome 67+, Firefox 60+.</p>';
        return;
    }
    const { ok, data } = await api('admin/webauthn-list', { session_token: session });
    if (!ok) {
        el.innerHTML = '<p style="font-size:13px;color:var(--error)">Errore caricamento passkey</p>';
        return;
    }
    const creds = data.credentials || [];
    let html = '';
    if (extraMsg) html += `<p style="font-size:12px;color:var(--success);margin-bottom:10px">${esc(extraMsg)}</p>`;

    if (creds.length === 0) {
        html += `<p style="font-size:13px;color:var(--muted);margin-bottom:10px">Nessuna passkey registrata. Aggiungi questo dispositivo per accedere senza password.</p>`;
    } else {
        html += `<p style="font-size:13px;color:var(--muted);margin-bottom:10px">${creds.length} passkey attiv${creds.length===1?'a':'e'}:</p>`;
        html += creds.map(c => {
            const created = esc(dataIt(c.created_at));
            const lastUsed = c.last_used_at ? esc(dataIt(c.last_used_at)) : 'mai usata';
            const name = esc(c.device_name || 'Dispositivo');
            const icon = deviceIcon(c.device_name);
            return `<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px;background:var(--bg2);border-radius:6px;margin-bottom:6px;flex-wrap:wrap">
                <div style="display:flex;align-items:center;gap:12px;flex:1;min-width:140px">
                    <div style="font-size:24px;line-height:1">${icon}</div>
                    <div style="flex:1;min-width:0">
                        <div style="font-size:13px;font-weight:600">${name}</div>
                        <div style="font-size:11px;color:var(--muted)">Aggiunta ${created} · Ultimo accesso: ${lastUsed}</div>
                    </div>
                </div>
                <button class="danger small" data-act="deletePasskey" data-id="${esc(c.id)}" data-name="${esc(c.device_name || 'Dispositivo')}" style="width:auto">Rimuovi</button>
            </div>`;
        }).join('');
    }
    html += `<button class="small" onclick="enrollPasskey()" style="width:auto;background:var(--accent);margin-top:8px">Aggiungi questo dispositivo</button>`;
    el.innerHTML = html;
}
