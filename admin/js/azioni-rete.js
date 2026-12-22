// Azioni che cambiano qualcosa: se la rete cade a lavoro fatto, il pannello chiede al server com'e' andata, invece di indovinare
// (22/12/2026). Ogni azione porta un numero suo ("richiesta"): ripetuta con lo stesso numero, il server ridà la stessa risposta e
// NON la rifa'. Con il server di oggi, che non conosce i numeri, il messaggio dice la verita': non si sa, controlla.
const AZIONI_RIPETIBILI = new Set(['activate', 'activate-no-code', 'rename-device', 'remove-device', 'password-reset', 'cleanup-account', 'cancel-sub', 'change-password', 'admin-create', 'admin-delete', 'admin-reset-totp',
    'send-reset-link', 'copy-reset-link', 'plan-change-apply', 'report-delete', 'security-event-resolve', 'security-events-resolve-bulk', 'security-action-ban-device', 'security-action-ban-ip', 'security-unban',
    'premium-ban-account', 'premium-unban-account', 'premium-ban-apple', 'premium-unban-apple', 'premium-tv-grant', 'premium-config-set', 'premium-tv-migration-undo', 'gift-ios-create', 'gift-ios-revoke',
    'gift-ios-seat-move', 'sync-revoke-pending', 'sync-ban', 'sync-unban', 'sync-delete', 'sync-delete-cancel', 'sync-seat-reset', 'avvisi-salva', 'avvisi-prova', 'pagamento-salva', 'pagamento-togli'].map(x => 'admin/' + x));
const ESITO_IGNOTO = 'Il collegamento è caduto e non si sa se l\'azione è stata fatta.';
const sospese = new Map();   // azione rimasta senza risposta -> il suo numero: chi ripreme lo stesso pulsante riusa quello
function impronta(rotta, corpo) { const { session_token, totp_code, richiesta, ...resto } = corpo; return rotta + JSON.stringify(resto); }
/** Aggiunge il numero alla richiesta: quello di prima se la stessa azione e' rimasta senza risposta */
function conRichiesta(rotta, corpo) { return corpo.richiesta ? corpo : { ...corpo, richiesta: sospese.get(impronta(rotta, corpo)) || crypto.randomUUID() }; }
/** Domanda al server prima di aprire una finestra: il pulsante aspetta, poi riprende il fuoco (cosi' torna li' quando si chiude) */
async function primaChiedi(btn, f) { if (!btn) return f(); const r = await attendi(btn, f); btn.focus({ preventScroll: true }); return r; }
const senzaEsito = (error, extra = {}) => ({ ok: false, status: 0, data: { error, ...extra } });
/** Il server l'ha fatta, ma e' ripartito e non ha piu' la risposta: si dice, non si inventa un risultato */
const FATTA_SENZA_DETTAGLI = 'L\'azione è stata fatta, ma il server nel frattempo è ripartito e non ha più i dettagli. Chiudi, controlla il risultato e non ripeterla.';
async function comEAndata(rotta, corpo) {
    const chiave = impronta(rotta, corpo); sospese.set(chiave, corpo.richiesta);
    for (const ms of window.API_ATTESE || [800, 2000, 4000, 8000]) {
        await new Promise(r => setTimeout(r, ms));
        if (!session) return senzaEsito(ESITO_IGNOTO);
        const { r, testo } = await apiGrezza('admin/richiesta', { session_token: session, id: corpo.richiesta, rotta }, 8000);
        let d = null; try { d = JSON.parse(testo); } catch (_) { /* non e' JSON: si riprova */ }
        if (!r || !d) continue;
        if (r.status === 404) { SERVER_NUOVO = false; break; }
        if (r.status === 401) { resetSession(); showLogin(); err('login-err', 'Sessione scaduta: accedi di nuovo. ' + ESITO_IGNOTO + ' Controllalo prima di ripetere.'); return senzaEsito(ESITO_IGNOTO); }
        if (!r.ok || d.stato === 'in_corso') continue;
        sospese.delete(chiave);
        if (d.stato === 'fatta') return d.risposta && d.risposta.senza_dettagli ? senzaEsito(FATTA_SENZA_DETTAGLI, { fatta: true }) : { ok: true, status: d.http, data: d.risposta || {} };
        if (d.stato === 'non_riuscita') return { ok: false, status: d.http, data: d.risposta && d.risposta.error ? d.risposta : { error: 'L\'azione non è riuscita.' } };
        if (d.stato === 'mai_arrivata') return senzaEsito('Il collegamento è caduto prima di arrivare al server: non è stato fatto niente. Riprova.');
        return senzaEsito(d.error || ESITO_IGNOTO + ' Controlla prima di ripetere.');
    }
    return senzaEsito(ESITO_IGNOTO + (SERVER_NUOVO === true ? ' Quando la rete torna premi di nuovo lo stesso pulsante, senza cambiare niente: se era già stata fatta, il server la riconosce e non la ripete.'
        : ' Prima di ripetere controlla se è già stata fatta: nella scheda del cliente, o in Accessi e registro.'), { incerto: true });
}
