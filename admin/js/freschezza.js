// Quanto sono freschi i numeri. Ogni fonte si aggiorna per conto suo: con Stripe fermo da 12 giorni e il sito aggiornato oggi il pannello
// diceva "Aggiornate" (22/12/2026, seconda revisione). Il server nuovo manda le date di ogni fonte; quello di oggi solo Stripe e sito.
const FONTI_IT = { stripe: 'Stripe', sito: 'traffico del sito', file: 'file scaricati', visite: 'visite', apple: 'Apple' };
const giorniDa = g => g ? Math.max(0, Math.round((Date.parse(giorno()) - Date.parse(g)) / 864e5)) : null;
/** [{ fonte, al: 'aaaa-mm-gg' | null, giorni, ferma }] */
function fontiNumeri(n, vendite, traffico) {
    if (n && Array.isArray(n.fonti)) return n.fonti;
    const f = (fonte, q) => { const al = q ? giorno(q) : null, g = giorniDa(al); return { fonte, al, giorni: g, ferma: g === null || g > 2 }; };
    return [...(vendite ? [f('stripe', vendite.latest && vendite.latest.updated_at)] : []), ...(traffico ? [f('sito', traffico.last_update)] : [])];
}
const fonteDi = (lista, k) => lista.find(x => x.fonte === k) || null;
/** Frase per una fonte indietro; '' se manca al massimo ieri (il giro notturno e' alle 04:00) */
function finoAl(f, nome = 'dati') { return !f || f.giorni !== null && f.giorni <= 1 ? '' : f.al ? `${nome} fino al ${dataIt(f.al)}: i giorni dopo mancano, non sono a zero` : `${nome} mai arrivati`; }
function fontiFerme(lista) { return lista.filter(f => f.ferma).map(f => `${FONTI_IT[f.fonte] || f.fonte} ${f.al ? `ferm${/visite|file/.test(f.fonte) ? 'i' : 'o'} al ${dataIt(f.al)}` : 'mai arrivato'}`); }
