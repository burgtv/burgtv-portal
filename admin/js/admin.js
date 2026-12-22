// ===== admin management =====
let adminsCache = [];
let myAdminId = null;
ACTIONS.riprovaAdmin = () => loadAdmins();
function adminFalliti(righe) {   // A27: accessi al pannello non riusciti (server nuovo)
    document.getElementById('admins-falliti').innerHTML = !righe ? '' : `<h3 style="margin-top:24px">Accessi non riusciti (30 giorni)</h3>` + (righe.length ? righe.map(x => `<div class="hist">${esc(dataOra(x.attempted_at))} · ${esc(x.email_tried || '?')} · ${esc(String(x.ip || '').replace(/\/\d+$/, ''))}</div>`).join('') : '<p>Nessuno.</p>');
}
async function loadAdmins() {
    document.getElementById('admins-tbody').innerHTML = '<tr><td colspan="6">…</td></tr>';
    clearErr('adm-err'); document.getElementById('adm-ok').classList.remove('show');
    const { ok, data } = await api('admin/admins-list', { session_token: session });
    if (!ok) { document.getElementById('admins-tbody').innerHTML = erroreHtml(data.error, 'riprovaAdmin', 6); return; }
    adminFalliti(data.falliti);
    adminsCache = data.rows || [];
    myAdminId = data.me?.admin_id;
    if (adminsCache.length === 0) {
        document.getElementById('admins-tbody').innerHTML = '<tr><td colspan="6">Nessun admin</td></tr>';
        return;
    }
    document.getElementById('admins-tbody').innerHTML = adminsCache.map(a => {
        const isMe = a.id === myAdminId;
        const totp = a.totp_enabled ? '<span class="tag success">attivo</span>' : '<span class="tag warn">non config.</span>';
        const last = dataOra(a.last_login) || '—';
        const actions = isMe
            ? `<button class="secondary small" data-act="resetAdminTotp" data-id="${esc(a.id)}" data-email="${esc(a.email)}" title="Nuovo QR 2FA: ti mostra un codice di attivazione, poi rifai l'accesso">Rifai il mio 2FA</button>`
            : `<button class="secondary small" data-act="resetAdminTotp" data-id="${esc(a.id)}" data-email="${esc(a.email)}">Reset 2FA</button>
               <button class="danger small" data-act="deleteAdmin" data-id="${esc(a.id)}" data-email="${esc(a.email)}">Rimuovi</button>`;
        return `<tr>
            <td>${esc(a.email)}${isMe?' <span class="tag" style="font-size:10px">tu</span>':''}</td>
            <td style="font-size:12px">${esc(dataIt(a.created_at))}</td>
            <td style="font-size:12px">${esc(last)}</td>
            <td>${totp}</td>
            <td>${esc(a.active_sessions||0)}</td>
            <td style="display:flex;gap:6px;flex-wrap:wrap">${actions}</td>
        </tr>`;
    }).join('');
}
async function doCreateAdmin(ev) {
    ev.preventDefault();
    clearErr('adm-err'); document.getElementById('adm-ok').classList.remove('show');
    const email = document.getElementById('adm-email').value.trim().toLowerCase();
    const password = document.getElementById('adm-password').value;
    if (password.length < 8) { err('adm-err','Min 8 caratteri'); return false; }
    const totp = await askTotp('creare l\'admin ' + email); if (!totp) return false;
    const btn = document.getElementById('adm-btn'); btn.disabled = true; btn.textContent = '…';
    const { ok, data } = await api('admin/admin-create', { session_token: session, email, password, totp_code: totp });
    btn.disabled = false; btn.textContent = 'Crea admin';
    if (!ok) { err('adm-err', data.error || 'Errore'); return false; }
    const o = document.getElementById('adm-ok'); o.textContent = `Admin ${email} creato.`; o.classList.add('show');
    showEnrollCode('Admin creato', `Codice di attivazione per ${email}: comunicaglielo insieme alla password. Al primo accesso servirà per configurare il 2FA.`, data.enroll_code);
    document.getElementById('adm-email').value = '';
    document.getElementById('adm-password').value = '';
    loadAdmins();
    return false;
}
ACTIONS.deleteAdmin = d => doDeleteAdmin(d.id, d.email);
ACTIONS.resetAdminTotp = d => doResetAdminTotp(d.id, d.email);
async function doDeleteAdmin(adminId, email) {
    if (!await askConfirm({ title: 'Rimuovi admin', text: `Rimuovere definitivamente l'admin ${email}? Le sue sessioni saranno terminate.`, ok: 'Rimuovi', danger: true })) return;
    const totp = await askTotp('rimuovere l\'admin ' + email); if (!totp) return;
    const { ok, data } = await api('admin/admin-delete', { session_token: session, admin_id: adminId, totp_code: totp });
    if (!ok) { avviso(data.error || 'Errore'); return; }
    loadAdmins();
}
async function doResetAdminTotp(adminId, email) {
    if (!await askConfirm({ title: 'Reset 2FA', text: `Reset 2FA per ${email}? Dovrà ri-configurare l'authenticator al prossimo accesso e le sue sessioni verranno terminate.`, ok: 'Azzera il 2FA', danger: true })) return;
    const totp = await askTotp('azzerare il 2FA di ' + email); if (!totp) return;
    const { ok, data } = await api('admin/admin-reset-totp', { session_token: session, admin_id: adminId, totp_code: totp });
    if (!ok) { avviso(data.error || 'Errore'); return; }
    showEnrollCode('2FA azzerato', `Codice di attivazione per ${email}: gli servirà al prossimo accesso, prima di configurare l'app di autenticazione.`, data.enroll_code);
    loadAdmins();
}
