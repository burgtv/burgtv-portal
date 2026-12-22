// ===== boot =====
(function () {
    if (session && myEmail) {
        // Validate session is still alive; otherwise back to login.
        api('admin/me', { session_token: session }).then(({ok, status}) => {
            if (ok || status !== 401) showPanel();   // server muto: la sessione resta, ogni scheda ha il suo "Riprova"
            else { resetSession(); showLogin(); maybeShowPasskeyRow(); }
        });
    } else {
        showLogin();
        maybeShowPasskeyRow();
    }
})();
