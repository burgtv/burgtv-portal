// Avvio, per ultimo: tutti i moduli sono pronti. Se la sessione c'e' ancora si entra, altrimenti si chiede l'accesso.
window.INDIRIZZO_INIZIALE = location.hash;
(function () {
    if (!session || !myEmail) { showLogin(); return; }
    api('admin/me', { session_token: session }).then(({ ok, status }) => {
        if (ok || status !== 401) showPanel();   // server muto: la sessione resta, ogni riquadro ha il suo "Riprova"
        else { resetSession(); showLogin(); }
    });
})();
