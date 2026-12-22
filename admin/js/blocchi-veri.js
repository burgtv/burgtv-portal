// Dopo ogni blocco o sblocco lo stato si RILEGGE dal server, e si scrive quello che c'e' davvero (22/12/2026, seconda revisione): una
// risposta "fatto" non basta per dire "bloccato". Vale per clienti, acquisti Apple, dispositivi e reti, con tutti e due i server.
/** Rete come la scrive il server: per IPv6 conta la /64 */
function reteUguale(a, b) {
    const n = x => { const t = String(x || '').toLowerCase().replace(/\/\d+$/, ''); if (!t.includes(':')) return t; const [s, d] = t.split('::'), g = s ? s.split(':') : [], c = d === undefined ? [] : d ? d.split(':') : []; const tutti = d === undefined ? g : [...g, ...Array(Math.max(0, 8 - g.length - c.length)).fill('0'), ...c]; return tutti.slice(0, 4).map(y => parseInt(y, 16) || 0).join(':'); };
    return n(a) === n(b);
}
const BLOCCHI = { cliente: ['admin/premium-bans-list', d => d.accounts, (x, k) => x.email === String(k).toLowerCase()], apple: ['admin/premium-bans-list', d => d.apple, (x, k) => String(x.original_transaction_id) === String(k)],
    dispositivo: ['admin/security-blacklist-list', d => d.devices, (x, k) => x.device_id === k], rete: ['admin/security-blacklist-list', d => d.ips, (x, k) => reteUguale(x.ip, k)] };
/** true = bloccato adesso, false = no, null = non si riesce a leggere */
async function bloccoVero(tipo, chiave) {
    const [rotta, lista, uguale] = BLOCCHI[tipo], r = await api(rotta, { session_token: session }), l = r.ok ? lista(r.data) : null;
    return Array.isArray(l) ? l.some(x => !x.scaduto && uguale(x, chiave)) : null;
}
const COSA_BLOCCATA = { cliente: ['il cliente', 'bloccato'], apple: ['l\'acquisto', 'bloccato'], dispositivo: ['il dispositivo', 'bloccato'], rete: ['la rete', 'bloccata'] };
/** x = esito dell'azione. atteso: true dopo un blocco, false dopo uno sblocco. Se lo stato vero e' un altro, l'azione risulta non riuscita */
async function conRilettura(x, tipo, chiave, atteso) {
    if (!x.ok) return x;
    const vero = await bloccoVero(tipo, chiave), [chi, come] = COSA_BLOCCATA[tipo];
    if (vero === null) return { ...x, data: { ...x.data, da_controllare: ' Non si riesce a rileggere i blocchi per conferma: controlla in Sicurezza, Bloccati.' } };
    return vero === atteso ? x : senzaEsito(`Il server ha risposto di sì, ma rileggendo ${chi} ${atteso ? 'NON risulta ' + come : 'risulta ancora ' + come}. Premi di nuovo; se resta così chiedi a Claude.`);
}
const daControllare = r => r.da_controllare || '';
