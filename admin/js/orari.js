// Orari del pannello (22/12/2026): UNICO posto dove si scrive una data. Sempre ora svizzera (Europe/Zurich, ora legale
// compresa), qualunque sia il fuso del computer di chi guarda. Il server ha lo stesso modulo (orari.ts) e le stesse prove.
// Restano in UTC solo tre cose, scritte a schermo: i contatori di Resend, i giorni della Sincronizzazione, l'avviso
// "password cambiata" al cliente.
const FUSO = 'Europe/Zurich';
const ORARI_PARTI = new Intl.DateTimeFormat('en-GB', { timeZone: FUSO, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit' });
function orariParti(v) {
    if (v === null || v === undefined || v === '') return null;
    const d = v instanceof Date ? v : new Date(v);
    return isNaN(d) ? null : Object.fromEntries(ORARI_PARTI.formatToParts(d).map(p => [p.type, p.value]));
}
/** 21.12.2026, 21:30 */
function dataOra(v) { const p = orariParti(v); return p ? `${p.day}.${p.month}.${p.year}, ${p.hour}:${p.minute}` : v ? String(v) : ''; }
/** 21.12.2026 ("2026-12-21" senza ora e' un giorno di calendario: non si sposta) */
function dataIt(v) {
    const g = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v ?? ''));
    if (g) return `${g[3]}.${g[2]}.${g[1]}`;
    const p = orariParti(v); return p ? `${p.day}.${p.month}.${p.year}` : v ? String(v) : '';
}
/** 21:30 (con i secondi per "aggiornato alle") */
function oraIt(v = new Date(), secondi = false) { const p = orariParti(v); return p ? `${p.hour}:${p.minute}${secondi ? ':' + p.second : ''}` : ''; }
/** 2026-12-21 a Zurigo: "oggi", nomi dei file, campi data */
function giorno(v = new Date()) { const p = orariParti(v); return p ? `${p.year}-${p.month}-${p.day}` : ''; }
/** Istanti in cui comincia e finisce un giorno svizzero (il cambio d'ora e' di notte alle 2 o alle 3: mai ambigui) */
function istanteZurigo(g, h, m, s) {
    const [Y, M, D] = g.split('-').map(Number), muro = Date.UTC(Y, M - 1, D, h, m, s);
    const scarto = t => { const p = orariParti(new Date(t)); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - t; };
    return new Date(muro - scarto(muro - scarto(muro)));
}
function inizioGiorno(g) { return istanteZurigo(g, 0, 0, 0); }
function fineGiorno(g) { return istanteZurigo(g, 23, 59, 59); }
/** Stesso giorno dell'anno dopo (29/02 -> 28/02) */
function unAnnoDopo(g) { const [Y, M, D] = g.split('-'); return `${Number(Y) + 1}-${M}-${M === '02' && D === '29' ? '28' : D}`; }
/** Nome usato dalle schede gia' esistenti: dataOra oppure, con false, solo il giorno */
function zh(v, conOra = true) { return conOra ? dataOra(v) : dataIt(v); }
const ORARI_CORTO = new Intl.DateTimeFormat('it-CH', { timeZone: 'UTC', day: 'numeric', month: 'short' });
const ORARI_ESTESO = new Intl.DateTimeFormat('it-CH', { timeZone: FUSO, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
/** "21 dic" da un giorno di calendario "2026-12-21" */
function giornoBreve(g) { return ORARI_CORTO.format(new Date(g + 'T12:00:00Z')); }
/** "Martedì, 22 dicembre 2026" */
function dataEstesa(v = new Date()) { const t = ORARI_ESTESO.format(new Date(v)); return t[0].toUpperCase() + t.slice(1); }
/** Gli ultimi N giorni svizzeri, in ordine: "2026-12-21" */
function ultimiGiorni(n) { const [Y, M, D] = giorno().split('-').map(Number); return Array.from({ length: n }, (_, i) => new Date(Date.UTC(Y, M - 1, D - (n - 1 - i))).toISOString().split('T')[0]); }
/** "oggi, 21:30", "ieri, 21:30" oppure la data intera: giorni svizzeri */
function quando(v) {
    if (!v) return '';
    const g = giorno(v);
    return g === giorno() ? 'oggi, ' + oraIt(v) : g === giorno(new Date(Date.now() - 864e5)) ? 'ieri, ' + oraIt(v) : dataOra(v);
}
