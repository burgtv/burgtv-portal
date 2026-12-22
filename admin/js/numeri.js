// Pagina Numeri: soldi, clienti, visite. Ogni numero ha il nome di quello che conta davvero e, sotto, cosa comprende.
// Con il server nuovo (admin/numeri) i conti sono giusti e c'e' il confronto col periodo prima; con quello di oggi si mostrano solo i
// dati affidabili, gli altri si dichiarano mancanti. Niente percentuali fra visite, file scaricati e pagamenti: non sono le stesse persone.
let anCache = null, anGiro = 0;
CARICA.numeri = () => { daSolaUltima = Date.now(); loadAnalytics(); };
ACTIONS.riprovaAnalytics = () => loadAnalytics();
ACTIONS.csvNumeri = () => exportAnalyticsCSV();
ACTIONS.aggiornaNumeri = (_, b) => refreshAnalytics(b);
el('an-period').addEventListener('change', () => loadAnalytics());
function getPeriod() { return parseInt(el('an-period').value, 10) || 30; }
async function loadAnalytics(piano) {
    const days = getPeriod(), mio = ++anGiro, box = el('an-corpo'); clearErr('an-err');
    if (piano && box.querySelector('details[open]')) return;   // si stanno leggendo i dettagli: niente ridisegno
    if (!piano) { box.innerHTML = `<section class="riq">${caricando(6)}</section>`; el('an-status').textContent = ''; }
    const c = { session_token: session, days };
    const [t, s, f, n] = await Promise.all([api('admin/analytics-traffic', c), api('admin/analytics-sales', c), api('admin/analytics-funnel', c), numeriServer(days, true)]);
    if (mio !== anGiro || !session) return;
    if (!t.ok && !s.ok && !f.ok) { anCache = null; box.innerHTML = erroreHtml(t.data.error, 'riprovaAnalytics'); return; }
    anCache = { traffic: t.ok ? t.data : {}, sales: s.ok ? s.data : {}, funnel: f.ok ? f.data : {}, numeri: n.ok ? n.data : null, days };
    const persi = (f.ok && f.data.non_letti) || [], ko = [t, s, f, n.manca || n.ok ? { ok: true } : { ok: false, data: { error: n.error } }].filter(x => !x.ok);
    el('an-status').textContent = `Ultimi ${days} giorni, oggi compreso, ora svizzera. ${t.ok && t.data.last_update ? 'Dati del sito aggiornati ' + quando(t.data.last_update) + '.' : ''} La pagina si aggiorna da sola ogni 5 minuti.`; const ferme = fontiFerme(fontiNumeri(anCache.numeri, s.ok ? s.data : null, t.ok ? t.data : null));
    grafici = []; box.innerHTML = (ferme.length ? nota('av', `<b>Dati non aggiornati: ${esc(ferme.join(', '))}.</b> I giorni dopo mancano, non sono a zero. Premi Aggiorna; se resta così chiedi a Claude.`) : '') + (ko.length ? erroreHtml(`Una parte dei numeri manca: ${ko[0].data.error}`, 'riprovaAnalytics') : '') + (n.manca ? nota('in', 'Alcuni numeri arrivano con l\'aggiornamento del server: dove mancano è scritto, non è uno zero.') : '') + (persi.length ? nota('av', `Non letti adesso: ${esc(persi.join(', '))}. Dove mancano c'è scritto "non disponibile".`) : '') + numeriCorpo(anCache);
    disegnaGrafici();
}
const NV = SERVE_SERVER;
/** Confronto con lo stesso numero di giorni appena prima. prima null = l'archivio non copre tutto quel periodo: niente percentuale inventata */
function confronto(ora, prima, f = fmtNum, dal = null, indietro = '') {
    if (prima === null || prima === undefined) return `nessun confronto: ${indietro ? 'mancano gli ultimi giorni' : dal && dal > (anCache.numeri?.periodo?.prima_dal || '') ? `i dati cominciano il ${dataIt(dal)}` : 'il periodo prima non è completo'}`;
    if (!prima) return ora ? 'nel periodo prima: nessuno' : 'come nel periodo prima';
    const p = Math.round((ora - prima) / prima * 100); return `${p > 0 ? '+' : ''}${p}% rispetto ai ${anCache.days} giorni prima (${f(prima)})`;
}
function perGiorno(righe, giorni, campo, chiave = 'date') { const m = {}; (righe || []).forEach(r => { m[r[chiave]] = (m[r[chiave]] || 0) + (Number(r[campo]) || 0); }); return giorni.map(g => m[g] || 0); }
function numeriCorpo({ traffic: t, sales: s, funnel: f, numeri: n, days }) {
    const G = ultimiGiorni(days), chf = (v, c = 'CHF') => esc(soldi(v, c)), manca = x => `<p class="m">${x}: ${NV}.</p>`;
    const val = n ? n.stripe.per_valuta : [], princ = val[0] ? val[0].valuta : (s.revenue && s.revenue.currency) || 'CHF', inc = incassoStripe(n ? { ok: true, data: n } : null, s), fonti = fontiNumeri(n, s, t), ind = k => finoAl(fonteDi(fonti, k), k === 'stripe' ? 'dati Stripe' : 'dati');
    const muto = t.beacon_last_day && Date.now() - inizioGiorno(t.beacon_last_day) > 4 * 864e5;
    const tessere = `<div class="gr4">${tile('Incasso Stripe, tolti i rimborsi', inc.valore, (val.length === 1 ? confronto(val[0].netto, val[0].netto_prima, v => soldi(v, princ), n.stripe.dati_dal, ind('stripe')) : inc.sotto) + ritardoStripe(n, s) + (n ? incassoAMano(n) : ''))}
        ${n ? tile('Acquisti Apple nuovi', fmtNum(n.apple.nuovi), confronto(n.apple.nuovi, n.apple.nuovi_prima, fmtNum, null, 'x') + (fonteDi(fonti, 'apple')?.ferma ? `<br><b>nessun messaggio da Apple dal ${esc(dataIt(fonteDi(fonti, 'apple').al))}</b>` : '')) : tile('Acquisti Apple nuovi', null, 'oggi il server ci mette dentro anche rinnovi e cambi di piano', NV)}
        ${n ? tile('Clienti nuovi', fmtNum(n.clienti.nuovi), confronto(n.clienti.nuovi, n.clienti.nuovi_prima)) : tile('Account nuovi', f.registrations ?? null, 'registrazioni sul sito e nelle app')}
        ${tile('Visite al sito', t.real_visits !== undefined ? fmtNum(t.real_visits) : null, muto ? `ultimo dato ${dataIt(t.beacon_last_day)}: il sito non le manda più?` : n ? confronto(n.visite.totale, n.visite.prima, fmtNum, n.visite.dati_dal, ind('visite')) : 'una per ogni scheda aperta')}</div>`;
    const graInc = n && val.length ? val.map((v, i) => `${val.length > 1 ? `<h3${i ? ' style="margin-top:14px"' : ''}>${esc(v.valuta)}</h3>` : ''}${grafico('g-inc-' + v.valuta, { nome: `Incasso Stripe in ${v.valuta}`, giorni: G, serie: [{ nome: v.valuta, colore: '--s-a', valori: perGiorno(n.stripe.per_giorno.filter(x => x.valuta === v.valuta), G, 'lordo') }], formato: x => soldi(x, v.valuta), asse: x => fmtNum(x / 100) })}`).join('')
        : (s.by_day || []).length ? grafico('g-inc', { nome: 'Incasso Stripe', giorni: G, serie: [{ nome: 'Incasso', colore: '--s-a', valori: perGiorno(s.by_day, G, 'gross_cents') }], formato: x => soldi(x, princ), asse: x => fmtNum(x / 100) }) : '<p class="m">Nessun pagamento Stripe nel periodo.</p>';
    const pag = perGiorno(n ? n.stripe.per_giorno : s.by_day, G, n ? 'pagamenti' : 'payments');
    const r = [riq('Incasso Stripe', graInc + `<p class="m">Prima dei rimborsi. Rinnovi compresi. ${n && n.stripe.senza_valuta ? 'I giorni più vecchi hanno una valuta sola. ' : n ? '' : 'Se ci sono più valute, qui sono sommate insieme. '}${n && n.stripe.dati_dal && n.periodo && n.stripe.dati_dal > n.periodo.dal ? `<b>I dati cominciano il ${esc(dataIt(n.stripe.dati_dal))}</b>: i giorni prima mancano, non sono a zero. ` : ''}Le commissioni di Stripe non sono tolte, e un pagamento contestato resta contato finché non diventa un rimborso. Apple non è qui: il suo incasso si legge su App Store Connect.</p>`),
        riq('Pagamenti e acquisti', grafico('g-pag', { nome: 'Pagamenti Stripe e acquisti Apple', giorni: G, serie: [{ nome: 'Pagamenti Stripe', colore: '--s-a', valori: pag }, ...(n ? [{ nome: 'Acquisti Apple nuovi', colore: '--s-b', valori: perGiorno(n.apple.per_giorno, G, 'n') }] : [])] }) + `<p class="m">Stripe conta ogni pagamento, anche i rinnovi. ${n ? 'Apple conta ogni acquisto una volta sola, nel giorno del primo acquisto.' : `Gli acquisti Apple giorno per giorno: ${NV}.`}</p>`),
        riq('Visite al sito', (n ? grafico('g-vis', { nome: 'Visite al sito', giorni: G, linea: true, serie: [{ nome: 'Visite', colore: '--s-a', valori: perGiorno(n.visite.per_giorno, G, 'n') }] }) : manca('Il grafico giorno per giorno')) + '<p class="m">Una visita per ogni scheda aperta nel browser, senza i robot conosciuti. La stessa persona può contare più volte.</p><h3 style="margin-top:14px">Da dove arrivano</h3>' + barreLista((t.referrers || []).filter(x => x.hostname === 'burgtv.com').slice(0, 8).map(x => [x.referrer_host === '(direct)' ? 'Diretto o dalle app' : x.referrer_host, x.requests]))),
        riq('File scaricati', (n ? grafico('g-file', { nome: 'File scaricati da GitHub', giorni: G, serie: [{ nome: 'App TV', colore: '--s-a', valori: perGiorno(n.file.per_giorno, G, 'tv') }, { nome: 'App telefono Android', colore: '--s-b', valori: perGiorno(n.file.per_giorno, G, 'android') }] }) : '') + (ind('file') ? `<p><b>${esc(ind('file'))}.</b></p>` : '') + numeriFile(t, n) + '<p class="m">Comprende gli aggiornamenti di chi ha già l\'app: non sono clienti nuovi. App Store e Google Play non sono compresi.</p>')];
    return tessere + `<div class="gr2">${r.join('')}</div><div class="gr2">${numeriDettagli(anCache)}</div>${numeriTecnici(t, s)}`;
}
/** Con il server nuovo il totale e' la somma del grafico: prima, con un file sostituito su GitHub, i due numeri erano diversi */
function numeriFile(t, n) {
    const f = n && n.file.totale, p = f ? { total: f.tv + f.android, tv: f.tv, mobile: f.android } : t.github_period || {}, d = t.github_downloads;
    return `<dl class="dati" style="margin:10px 0">${voceDato('Nel periodo', p.total == null ? 'non disponibili' : fmtNum(p.total), p.total == null ? 'arrivano al prossimo aggiornamento' : `TV ${fmtNum(p.tv)}, telefono ${fmtNum(p.mobile)}${p.since ? ', dal ' + esc(dataIt(p.since)) : ''}`)}${voceDato('Da sempre', d && d.total ? fmtNum(d.total) : 'non disponibili', d && d.total ? `TV ${fmtNum(d.tv)}, telefono ${fmtNum(d.mobile)}` : '')}</dl>`;
}
async function refreshAnalytics(b) {
    const r = await attendi(b, () => api('admin/analytics-refresh', { session_token: session, days_back: getPeriod() }));
    if (!r.ok) { err('an-err', 'Aggiornamento non riuscito: ' + r.data.error); return; }
    // che cosa e' arrivato davvero, fonte per fonte. GitHub lo dice solo il server nuovo
    const d = r.data, giu = x => !x || !!x.error || x.rows === 0, bene = [], male = [];
    (giu(d.cloudflare) ? male : bene).push('Cloudflare'); (!d.stripe || d.stripe.error ? male : bene).push('Stripe'); if (d.github) (d.github.error ? male : bene).push('GitHub');
    fatto((bene.length ? `Aggiornati: ${bene.join(', ')}.` : 'Non si è aggiornato niente.') + (male.length ? ` Non riusciti: ${male.join(', ')}. Per questi i numeri sono quelli di prima.` : ''), male.length ? 'av' : 'ok');
    numeriMemoria = {}; loadAnalytics();
}
