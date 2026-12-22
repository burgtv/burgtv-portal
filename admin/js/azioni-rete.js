// Azioni che cambiano qualcosa: se la rete cade a lavoro fatto, il pannello chiede al server com'e' andata, invece di indovinare
// (22/12/2026). Ogni azione porta un numero suo ("richiesta"): ripetuta con lo stesso numero, il server ridà la stessa risposta e
// NON la rifa'. Il numero vale SOLO finche' la finestra di quell'azione resta aperta: un'azione nuova ha sempre un numero nuovo (seconda
// revisione: blocca senza risposta, sblocca, blocca di nuovo diceva "bloccata" senza bloccare). Con il server di oggi, che non conosce
// i numeri, il messaggio dice la verita': non si sa, controlla.
const AZIONI_RIPETIBILI = new Set(['activate', 'activate-no-code', 'rename-device', 'remove-device', 'password-reset', 'cleanup-account', 'cancel-sub', 'change-password', 'admin-create', 'admin-delete', 'admin-reset-totp',
    'send-reset-link', 'copy-reset-link', 'plan-change-apply', 'report-delete', 'security-event-resolve', 'security-events-resolve-bulk', 'security-action-ban-device', 'security-action-ban-ip', 'security-unban',
    'premium-ban-account', 'premium-unban-account', 'premium-ban-apple', 'premium-unban-apple', 'premium-tv-grant', 'premium-config-set', 'premium-tv-migration-undo', 'gift-ios-create', 'gift-ios-revoke',
    'gift-ios-seat-move', 'sync-revoke-pending', 'sync-ban', 'sync-unban', 'sync-delete', 'sync-delete-cancel', 'sync-seat-reset', 'avvisi-salva', 'avvisi-prova', 'pagamento-salva', 'pagamento-togli'].map(x => 'admin/' + x));
const ESITO_IGNOTO = 'Il collegamento è caduto e non si sa se l\'azione è stata fatta.';
/** Il server l'ha fatta, ma e' ripartito e non ha piu' la risposta: si dice, non si inventa un risultato */
const FATTA_SENZA_DETTAGLI = 'L\'azione è stata fatta, ma il server nel frattempo è ripartito e non ha più i dettagli. Chiudi, controlla il risultato e non ripeterla.';
const sospese = new Map();   // finestra ancora aperta: azione senza risposta -> { id, rotta, chiave }; chi ripreme lo stesso pulsante riusa il numero
let azioneAperta = '', chiarimento = null;   // che cosa si sta facendo (titolo della finestra); domanda al server gia' in corso
let incerte = [];            // finestra chiusa senza sapere com'e' andata: si chiede al server appena risponde, PRIMA di ogni altra azione
function impronta(rotta, corpo) { const { session_token, totp_code, richiesta, ...resto } = corpo; return rotta + JSON.stringify(resto); }
function conRichiesta(rotta, corpo) { if (corpo.richiesta) return corpo; const s = sospese.get(impronta(rotta, corpo)); return { ...corpo, richiesta: s ? s.id : crypto.randomUUID() }; }
/** La finestra si e' chiusa, o si e' cambiata pagina: quel numero non si riusa piu' */
function azioniLasciate() { incerte.push(...sospese.values()); sospese.clear(); }
/** Domanda al server prima di aprire una finestra: il pulsante aspetta, poi riprende il fuoco (cosi' torna li' quando si chiude) */
async function primaChiedi(btn, f) { if (!btn) return f(); const r = await attendi(btn, f); btn.focus({ preventScroll: true }); return r; }
const senzaEsito = (error, extra = {}) => ({ ok: false, status: 0, data: { error, ...extra } });
const alleOre = q => q ? ` alle ${oraIt(q)}` : '';
/** Che fine ha fatto una richiesta: { stato, http, risposta, fatta_il } come dal server; 'vecchio' = server senza numeri; 'fuori' = sessione scaduta; null = nessuna risposta */
async function chiediEsito(s) {
    const { r, testo } = await apiGrezza('admin/richiesta', { session_token: session, id: s.id, rotta: s.rotta }, 8000);
    let d = null; try { d = JSON.parse(testo); } catch (_) { /* non e' JSON: si riprova */ }
    if (!r || !d) return null;
    if (r.status === 404) { SERVER_NUOVO = false; return { stato: 'vecchio' }; }
    if (r.status === 401) return { stato: 'fuori' };
    return r.ok && d.stato !== 'in_corso' ? d : null;
}
async function comEAndata(rotta, corpo) {
    const chiave = impronta(rotta, corpo), s = { id: corpo.richiesta, rotta, chiave, nome: azioneAperta }; sospese.set(chiave, s);
    for (const ms of window.API_ATTESE || [800, 2000, 4000, 8000]) {
        await new Promise(r => setTimeout(r, ms));
        if (!session) return senzaEsito(ESITO_IGNOTO);
        const d = await chiediEsito(s); if (!d) continue;
        if (d.stato === 'fuori') { resetSession(); showLogin(); err('login-err', 'Sessione scaduta: accedi di nuovo. ' + ESITO_IGNOTO + ' Controllalo prima di ripetere.'); return senzaEsito(ESITO_IGNOTO); }
        sospese.delete(chiave); if (d.stato === 'vecchio') break;
        if (d.stato === 'fatta') return d.risposta && d.risposta.senza_dettagli ? senzaEsito(FATTA_SENZA_DETTAGLI, { fatta: true }) : { ok: true, status: d.http, data: d.risposta || {} };
        if (d.stato === 'non_riuscita') return { ok: false, status: d.http, data: d.risposta && d.risposta.error ? d.risposta : { error: 'L\'azione non è riuscita.' } };
        if (d.stato === 'mai_arrivata') return senzaEsito('Il collegamento è caduto prima di arrivare al server: non è stato fatto niente. Riprova.');
        return senzaEsito(d.error || ESITO_IGNOTO + ' Controlla prima di ripetere.');
    }
    return senzaEsito(ESITO_IGNOTO + (SERVER_NUOVO === true ? ' Quando la rete torna premi di nuovo lo stesso pulsante in questa finestra: se era già stata fatta, il server la riconosce e non la ripete. Se la chiudi, il pannello controlla da solo e te lo dice.'
        : ' Prima di ripetere controlla se è già stata fatta: nella scheda del cliente, o in Accessi e registro.'), { incerto: true });
}
/** Azioni lasciate a meta': com'e' andata davvero? chiave = quella che sta per partire. Se proprio quella era gia' riuscita, si ferma: la
 *  persona guarda com'e' adesso e, se vuole, ripreme (numero nuovo). Cosi' ne' un doppione ne' un "fatto" che non e' vero. */
function chiarisciIncerte(chiave = null) { const prima = chiarimento || Promise.resolve(); const p = prima.then(() => chiarisci(chiave)).finally(() => { if (chiarimento === p) chiarimento = null; }); chiarimento = p; return p; }
async function chiarisci(chiave) {
    let gia = null; const lista = incerte, dette = [], di = (s, t) => dette.push(`${s.nome ? `"${s.nome}"` : 'un\'azione'} ${t}`); incerte = [];
    for (const s of lista) {
        const d = await chiediEsito(s);
        if (!d) { incerte.push(s); if (s.chiave === chiave) gia = senzaEsito(ESITO_IGNOTO + ' Il server non risponde ancora: questa non è partita, per non farla due volte.', { incerto: true }); continue; }
        if (d.stato === 'fatta' && s.chiave === chiave) gia = senzaEsito(`Questa stessa azione era già riuscita${alleOre(d.fatta_il)}, quindi non è ripartita. Guarda com'è adesso: se vuoi rifarla premi di nuovo.`, { fatta: true });
        else if (d.stato === 'fatta') di(s, `era riuscita${alleOre(d.fatta_il)}`); else if (d.stato === 'mai_arrivata' || d.stato === 'non_riuscita') di(s, 'non era riuscita, non è cambiato niente'); else if (d.stato === 'incerta') di(s, 'non si sa se è riuscita: controllala');
    }
    if (dette.length) fatto(`Rimasto in sospeso: ${dette.join('; ')}.`, 'in');
    return gia;
}
