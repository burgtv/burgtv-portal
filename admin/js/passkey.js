// Face ID o impronta (WebAuthn), entrata. L'aggiunta e l'elenco stanno in passkey-elenco.js.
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

// Pulsante Face ID visibile se il browser lo sa fare; l'ultima e-mail usata con Face ID si ripropone da sola.
function maybeShowPasskeyRow() {
    el('li-bio-row').hidden = !isBioSupported();
    const hint = localStorage.getItem(BIO_HINT_KEY); if (hint && !el('li-email').value) el('li-email').value = hint;
}

// Triggers passwordless login. Pre-fills the bio email field, calls server
// for challenge, prompts platform biometric, submits signed assertion.
async function loginWithPasskey() {
    const emailEl = el('li-email'), email = emailEl.value.trim().toLowerCase();
    clearErr('login-err');
    if (!email) { err('login-err', 'Scrivi la tua e-mail'); emailEl.focus(); return; }
    if (!isBioSupported()) { err('login-err', 'Questo browser non sa usare Face ID o impronta.'); return; }

    const btn = document.getElementById('li-bio-btn');
    const orig = btn.textContent; btn.disabled = true; btn.textContent = 'Attendi…';

    try {
        const beginResp = await api('admin/webauthn-login-begin', { email });
        if (!beginResp.ok) {
            err('login-err', beginResp.data?.error || 'Face ID non è partito.');
            return;
        }
        if (!beginResp.data?.enrolled) {
            err('login-err', 'Face ID non è ancora attivo per questa e-mail. Entra con la password, poi aggiungilo in Accessi e registro.');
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
            err('login-err', completeResp.data?.error || 'Face ID non riconosciuto.');
            return;
        }
        localStorage.setItem(BIO_HINT_KEY, completeResp.data.email);
        dentro(completeResp.data);
    } catch (e) {
        if (e?.name === 'NotAllowedError') {
            err('login-err', 'Face ID non usato. Se non l\'hai ancora attivato, o se hai cambiato la password (il cambio lo toglie), entra con la password.');
        } else {
            err('login-err', 'Face ID non disponibile: ' + (e?.message || e?.name || 'errore'));
        }
    } finally {
        btn.disabled = false; btn.textContent = orig;
    }
}

el('li-bio-btn').addEventListener('click', loginWithPasskey);
