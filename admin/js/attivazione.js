// ===== activate =====
// v1.1.33 — Dual mode:
//   - Con TV-XXXX → endpoint /admin/activate (legacy, consume activation_sessions)
//   - Senza TV-XXXX → endpoint /admin/activate-no-code (crea solo user+license,
//     device_id NULL: si riempie automaticamente al primo login email+pass dall'app)
async function doActivate(ev, force, totpCode) {
    if (ev && ev.preventDefault) ev.preventDefault();
    clearErr('act-err'); document.getElementById('act-ok').classList.remove('show');
    const code = document.getElementById('act-code').value.trim().toUpperCase();
    const email = document.getElementById('act-email').value.trim().toLowerCase();
    const plan = document.getElementById('act-plan').value;
    const reason = document.getElementById('act-reason').value;
    const reset = document.getElementById('act-reset').checked;
    if (!email) { err('act-err','Email obbligatoria'); return false; }
    if (!reason) { err('act-err','Scegli il motivo della licenza (regalo, TWINT, contanti, bonifico, prova, altro)'); return false; }
    let totp = totpCode || null;
    if (!totp) { totp = await askTotp((reset ? 'attivare la licenza e mandare il link per una nuova password a ' : 'attivare la licenza di ') + email); if (!totp) return false; }
    const btn = document.getElementById('act-btn'); btn.disabled = true; btn.textContent = '…';
    const hasCode = code && code.length > 0;
    const endpoint = hasCode ? 'admin/activate' : 'admin/activate-no-code';
    const body = { session_token: session, email, plan, reason, reset_password: reset };
    const lang = document.getElementById('act-lang').value; if (lang) body.lang = lang;
    if (totp) body.totp_code = totp;
    if (hasCode) body.code = code;
    if (force) body.confirm = true;
    const { ok, data } = await api(endpoint, body);
    btn.disabled = false; btn.textContent = 'Attiva';
    if (!ok) { err('act-err', data.error || 'Errore'); return false; }
    if (data.require_confirm) {
        if (!await askConfirm({ title: 'Forzare l\'attivazione?', text: data.message + '\n\nVuoi forzare comunque?', ok: 'Forza comunque', danger: true })) return false;
        return doActivate(null, true, totp);
    }
    const o = document.getElementById('act-ok');
    const hint = hasCode ? "L'app TV si attiva da sola entro pochi secondi." : "Il cliente accede dall'app con email e password; il suo dispositivo si aggancia da solo.";
    o.textContent = `${data.message || 'Attivato'} — ${email}. ${data.old_password_disabled ? 'La vecchia password non vale piu\'. ' : ''}${data.link_message || ''} ${hint}`;
    o.classList.add('show');
    document.getElementById('act-code').value = '';
    document.getElementById('act-email').value = '';
    document.getElementById('act-reason').value = '';
    document.getElementById('act-reset').checked = false;
    return false;
}
