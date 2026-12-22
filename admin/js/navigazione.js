// ===== screen routing =====
function show(id) {
    ['screen-login','screen-setup','screen-totp','screen-enroll','screen-panel'].forEach(s=>{
        document.getElementById(s).style.display = (s===id) ? '' : 'none';
    });
}
function showLogin(){ closeUserModal(); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); if (window.closeModal) closeModal(); show('screen-login'); maybeShowPasskeyRow(); }
function showSetup(){ show('screen-setup'); }
function showTotp(){ show('screen-totp'); document.getElementById('totp-code').focus(); }
function showPanel(){
    show('screen-panel');
    document.getElementById('me-email').textContent = myEmail;
    // Restore last-viewed tab so a page reload doesn't bounce the admin back
    // to Dashboard. sessionStorage clears on logout, so a fresh login still
    // starts at Dashboard naturally.
    const validTabs = ['dashboard','users','activate','admins','log','reports','analytics','security','system','email','sync','backup'];
    const saved = sessionStorage.getItem('admin_tab');
    showTab(validTabs.includes(saved) ? saved : 'dashboard');
}

let sysRefreshTimer = null;
let anRefreshTimer = null;   // 31/10: Analytics si aggiorna da sola ogni 5 minuti quando e' visibile
function showTab(name) {
    // 17/12: scheda assente (email-tab.js non caricato): si apre la Dashboard
    if (!document.getElementById('panel-'+name)) name = 'dashboard';
    ['dashboard','users','activate','admins','log','reports','analytics','security','system','email','sync','backup'].forEach(t=>{
        const pn = document.getElementById('panel-'+t);
        const tb = document.getElementById('tab-'+t);
        if (!pn || !tb) return;   // saltata, le altre funzionano
        pn.style.display = (t===name) ? '' : 'none';
        tb.classList.toggle('active', t===name);
    });
    sessionStorage.setItem('admin_tab', name); menuTelefono(name);
    // Stop the system auto-refresh whenever we leave that tab
    if (sysRefreshTimer && name !== 'system') { clearInterval(sysRefreshTimer); sysRefreshTimer = null; }
    if (anRefreshTimer && name !== 'analytics') { clearInterval(anRefreshTimer); anRefreshTimer = null; }
    if (name==='dashboard') loadStats();
    if (name==='users') loadUsers('');
    if (name==='admins') loadAdmins();
    if (name==='log') loadLog();
    if (name==='sync') syLoadLog();
    if (name==='backup') brLoad();
    else if (name==='email' && window.emLoad) emLoad();   // 17/12: scheda E-mail (email-tab.js)
    if (name==='reports') loadReports(0);
    if (name==='analytics') {
        loadAnalytics();
        if (!anRefreshTimer) anRefreshTimer = setInterval(() => { if (!document.hidden && session) loadAnalytics(); }, 5 * 60_000);
    }
    if (name==='security') loadSecurity();
    if (name==='system') {
        loadSystemStats();
        if (!sysRefreshTimer) sysRefreshTimer = setInterval(loadSystemStats, 15000);
    }
}
