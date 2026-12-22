// Azioni che cambiano qualcosa: se la rete cade a lavoro fatto, il pannello chiede al server com'e' andata, invece di indovinare
// (22/12/2026). Ogni azione porta un numero suo ("richiesta"): ripetuta con lo stesso numero, il server ridà la stessa risposta e
// NON la rifa'. Il numero vale SOLO finche' la finestra di quell'azione resta aperta: un'azione nuova ha sempre un numero nuovo (seconda
// revisione: blocca senza risposta, sblocca, blocca di nuovo diceva "bloccata" senza bloccare). Con il server di oggi, che non conosce
// i numeri, il messaggio dice la verita': non si sa, controlla. Se la sessione scade o la pagina si ricarica il numero resta (vedi sotto).
const AZIONI_RIPETIBILI = new Set(['activate', 'activate-no-code', 'rename-device', 'remove-device', 'password-reset', 'cleanup-account', 'cancel-sub', 'change-password', 'admin-create', 'admin-delete', 'admin-reset-totp',
    'send-reset-link', 'copy-reset-link', 'plan-change-apply', 'report-delete', 'security-event-resolve', 'security-events-resolve-bulk', 'security-action-ban-device', 'security-action-ban-ip', 'security-unban',
    'premium-ban-account', 'premium-unban-account', 'premium-ban-apple', 'premium-unban-apple', 'premium-tv-grant', 'premium-config-set', 'premium-tv-migration-undo', 'gift-ios-create', 'gift-ios-revoke',
    'gift-ios-seat-move', 'sync-revoke-pending', 'sync-ban', 'sync-unban', 'sync-delete', 'sync-delete-cancel', 'sync-seat-reset', 'avvisi-salva', 'avvisi-prova', 'pagamento-salva', 'pagamento-togli'].map(x => 'admin/' + x));
const ESITO_IGNOTO = 'Il collegamento è caduto e non si sa se l\'azione è stata fatta.';
/** Il server l'ha fatta, ma e' ripartito e non ha piu' la risposta: si dice, non si inventa un risultato */
const FATTA_SENZA_DETTAGLI = 'L\'azione è stata fatta, ma il server nel frattempo è ripartito e non ha più i dettagli. Chiudi, controlla il risultato e non ripeterla.';
const inVolo = new Map();     // partite, risposta non ancora arrivata: id -> { id, rotta, chiave, nome, chi, quando }
const sospese = new Map();   // finestra ancora aperta: azione senza risposta; chi ripreme lo stesso pulsante riusa il numero
let azioneAperta = '', azioneTitolo = '', chiarimento = null;   // che cosa si sta facendo: titolo con il soggetto (solo a schermo) e titolo solo, senza nomi; domanda al server gia' in corso
// Le azioni senza esito restano anche se la sessione scade o la pagina si ricarica (terza revisione: si perdevano, e lo stesso pagamento si
// poteva scrivere due volte). In sessionStorage, solo in questa scheda, senza dati dei clienti: numero, rotta, impronte e la prima frase del titolo, che e' fissa.
const SOSPESE_MEMORIA = 'admin_sospese', SOSPESE_DURATA = 6 * 864e5;   // il server ricorda i numeri 7 giorni
let incerte = azioniLeggi(), dopoAccesso = incerte.length > 0;   // finestra chiusa senza sapere com'e' andata: si chiede al server appena risponde, PRIMA di ogni altra azione
function azioniLeggi() { try { const l = JSON.parse(sessionStorage.getItem(SOSPESE_MEMORIA)); return Array.isArray(l) ? l.filter(s => s && s.id && s.rotta) : []; } catch (_) { return []; } }
function azioniSalva() {
    const l = [...inVolo.values(), ...sospese.values(), ...incerte];
    try { if (l.length) sessionStorage.setItem(SOSPESE_MEMORIA, JSON.stringify(l.map(({ id, rotta, chiave, chi, quando, titolo }) => ({ id, rotta, chiave, chi, quando, titolo, nome: titolo })))); else sessionStorage.removeItem(SOSPESE_MEMORIA); } catch (_) { /* memoria vietata: vale finche' la pagina resta aperta */ }
}
/** Impronta di un testo (53 bit): si confronta, non si rilegge */
function improntaTesto(t) { let a = 0xdeadbeef, b = 0x41c6ce57; for (const c of String(t)) { const n = c.codePointAt(0); a = Math.imul(a ^ n, 2654435761); b = Math.imul(b ^ n, 1597334677); } a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); }
function impronta(rotta, corpo) { const { session_token, totp_code, richiesta, ...resto } = corpo; return rotta + ' ' + improntaTesto(JSON.stringify(resto)); }
const chiSono = () => improntaTesto(String(myEmail || '').toLowerCase());
/** Solo quelle di chi e' entrato adesso: il server risponde solo a chi le ha fatte */
const incerteMie = () => session ? incerte.filter(s => s.chi === chiSono()) : [];
function conRichiesta(rotta, corpo) { if (corpo.richiesta) return corpo; const s = sospese.get(impronta(rotta, corpo)); return { ...corpo, richiesta: s ? s.id : crypto.randomUUID() }; }
function azioneParte(rotta, corpo) { const s = { id: corpo.richiesta, rotta, chiave: impronta(rotta, corpo), nome: azioneAperta, titolo: azioneTitolo, chi: chiSono(), quando: Date.now() }; inVolo.set(s.id, s); azioniSalva(); return s; }
/** Risposta vera del server: non c'e' piu' niente da chiedere. Sessione scaduta o troppe richieste (401, 429) non dicono com'e' andata la volta PRIMA */
function azioneTornata(s, status) { inVolo.delete(s.id); if (status !== 401 && status !== 429) sospese.delete(s.chiave); azioniSalva(); }
/** La finestra si e' chiusa, si e' cambiata pagina o si e' usciti: quel numero non si riusa piu' */
function azioniLasciate() { if (!sospese.size) return; incerte.push(...sospese.values()); sospese.clear(); azioniSalva(); }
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
async function comEAndata(s) {
    inVolo.delete(s.id); sospese.set(s.chiave, s); azioniSalva();
    for (const ms of window.API_ATTESE || [800, 2000, 4000, 8000]) {
        await new Promise(r => setTimeout(r, ms));
        const con = session; if (!con) return senzaEsito(ESITO_IGNOTO);
        const d = await chiediEsito(s); if (!d) continue;
        if (d.stato === 'fuori') { if (con === session) sessioneFinita(); return senzaEsito(ESITO_IGNOTO); }
        sospese.delete(s.chiave); azioniSalva(); if (d.stato === 'vecchio') break;
        if (d.stato === 'fatta') return d.risposta && d.risposta.senza_dettagli ? senzaEsito(FATTA_SENZA_DETTAGLI, { fatta: true }) : { ok: true, status: d.http, data: d.risposta || {} };
        if (d.stato === 'non_riuscita') return { ok: false, status: d.http, data: d.risposta && d.risposta.error ? d.risposta : { error: 'L\'azione non è riuscita.' } };
        if (d.stato === 'mai_arrivata') return senzaEsito('Il collegamento è caduto prima di arrivare al server: non è stato fatto niente. Riprova.');
        return senzaEsito(d.error || ESITO_IGNOTO + ' Controlla prima di ripetere.');
    }
    return senzaEsito(ESITO_IGNOTO + (SERVER_NUOVO === true ? ' Quando la rete torna premi di nuovo lo stesso pulsante in questa finestra: se era già stata fatta, il server la riconosce e non la ripete. Se la chiudi, il pannello controlla da solo e te lo dice.'
        : ' Prima di ripetere controlla se è già stata fatta: nella scheda del cliente, o in Accessi e registro.'), { incerto: true });
}
/** Sessione scaduta con qualcosa in sospeso: si esce, ma il numero resta; appena si rientra e' la prima cosa che si chiede */
function sessioneFinita() { resetSession(); showLogin(); err('login-err', 'Sessione scaduta: accedi di nuovo.' + (incerte.length ? ' C\'è un\'azione rimasta in sospeso: appena entri il pannello controlla com\'è andata e te lo dice.' : '')); }
/** Azioni lasciate a meta': com'e' andata davvero? chiave = quella che sta per partire. Se proprio quella era gia' riuscita, o non si sa, si ferma: la
 *  persona guarda com'e' adesso e, se vuole, ripreme (numero nuovo). Cosi' ne' un doppione ne' un "fatto" che non e' vero. */
function chiarisciIncerte(chiave = null) { const prima = chiarimento || Promise.resolve(); const p = prima.then(() => chiarisci(chiave)).finally(() => { if (chiarimento === p) chiarimento = null; }); chiarimento = p; return p; }
async function chiarisci(chiave) {
    let gia = null; const con = session, dette = [], di = (s, t) => dette.push(`${s.nome ? `"${s.nome}"` : 'un\'azione'} ${t}`);
    const ferma = (perche, extra = {}) => { gia = senzaEsito(`${perche} Guarda com'è adesso: se vuoi rifarla premi di nuovo.`, { gia: true, ...extra }); };
    for (const s of incerteMie()) {   // una voce si toglie solo quando si sa com'e' andata: in mezzo la pagina puo' chiudersi
        const vecchia = !(Date.now() - s.quando < SOSPESE_DURATA), d = vecchia ? { stato: 'incerta' } : await chiediEsito(s), questa = s.chiave === chiave;
        if (!d) { if (questa) gia = senzaEsito(ESITO_IGNOTO + ' Il server non risponde ancora: questa non è partita, per non farla due volte.', { incerto: true }); continue; }
        if (d.stato === 'fuori') { if (con === session) sessioneFinita(); return senzaEsito('Sessione scaduta: questa non è partita.'); }
        incerte = incerte.filter(x => x !== s); azioniSalva();
        if (d.stato === 'fatta') { if (questa) ferma(`Questa stessa azione era già riuscita${alleOre(d.fatta_il)}, quindi non è ripartita.`, { fatta: true }); else di(s, `era riuscita${alleOre(d.fatta_il)}`); }
        else if (d.stato === 'mai_arrivata' || d.stato === 'non_riuscita') di(s, 'non era riuscita, non è cambiato niente');
        else if (questa) ferma('Non si sa se questa stessa azione, fatta prima, era riuscita: non è ripartita.'); else di(s, 'non si sa se è riuscita: controllala');
    }
    if (dette.length) { fatto(`Rimasto in sospeso: ${dette.join('; ')}.`, 'in', dopoAccesso ? 60_000 : 8000); dopoAccesso = false; }
    return gia;
}
