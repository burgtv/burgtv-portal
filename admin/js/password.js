// ===== change password modal =====
function openChangePassword() {
    document.getElementById('cp-current').value = '';
    document.getElementById('cp-new').value = '';
    document.getElementById('cp-new2').value = '';
    document.getElementById('cp-totp').value = '';
    clearErr('cp-err'); document.getElementById('cp-ok').classList.remove('show');
    document.getElementById('cp-modal').classList.add('show');
    renderBioSettings();
    setTimeout(()=>document.getElementById('cp-current').focus(), 50);
}
function closeChangePassword(){ document.getElementById('cp-modal').classList.remove('show'); }
async function doChangePassword(ev) {
    ev.preventDefault();
    clearErr('cp-err'); document.getElementById('cp-ok').classList.remove('show');
    const cur = document.getElementById('cp-current').value;
    const n1  = document.getElementById('cp-new').value;
    const n2  = document.getElementById('cp-new2').value;
    const totp = document.getElementById('cp-totp').value.trim();
    if (n1.length < 8) { err('cp-err', 'La nuova password deve avere almeno 8 caratteri'); return false; }
    if (n1 !== n2)     { err('cp-err', 'Le due nuove password non coincidono'); return false; }
    if (cur === n1)    { err('cp-err', 'La nuova password deve essere diversa dall\'attuale'); return false; }
    if (!/^\d{6}$/.test(totp)) { err('cp-err', 'Inserisci il codice 2FA a 6 cifre'); return false; }
    const btn = document.getElementById('cp-btn'); btn.disabled = true; btn.textContent = '…';
    const { ok, data } = await api('admin/change-password', {
        session_token: session, current_password: cur, new_password: n1, totp_code: totp,
    });
    btn.disabled = false; btn.textContent = 'Aggiorna';
    if (!ok) { err('cp-err', data.error || 'Errore'); return false; }
    const o = document.getElementById('cp-ok'); o.textContent = 'Password aggiornata. Le altre sessioni admin sono state chiuse e le passkey tolte: aggiungi di nuovo questo dispositivo.'; o.classList.add('show');
    renderBioSettings();
    return false;
}
