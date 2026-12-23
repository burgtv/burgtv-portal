// Pagina "Oggi": prima cosa guardare, poi se il servizio funziona, poi soldi e clienti. Ogni riquadro si riempie da solo: se una
// fonte non risponde lo dice nel suo riquadro e le altre si vedono lo stesso.
let oggiGiro = 0;
CARICA.oggi = () => oggiCarica();
ACTIONS.aggiornaOggi = () => { numeriMemoria = {}; oggiCarica(); };
ACTIONS.riprovaOggi = () => ACTIONS.aggiornaOggi();
function oggiCarica() {
    const mio = ++oggiGiro, vivo = () => mio === oggiGiro && session;
    el('oggi-data').textContent = `${dataEstesa()}, ore ${oraIt()} (ora svizzera)`;
    oggiGuardare(); notificheLeggi(); oggiServizi(vivo); oggiNumeri(vivo); oggiClienti(vivo); oggiSegnalazioni(vivo);
}
/** Da guardare = notifiche nuove e viste non ancora risolte, le piu' gravi in alto; le uguali (es. 5 segnalazioni) in una riga sola */
function oggiGuardare() {
    const box = el('oggi-guardare');
    if (notLocale === null && !notErrore) { box.innerHTML = caricando(3); return; }
    const aperte = notificheUnite(notifiche.filter(n => n.stato !== 'risolta')).filter(n => !(n.stato === 'vista' && n.gravita === 'info')), gruppi = new Map();
    aperte.forEach(n => { const k = n.tipo + n.gravita; gruppi.set(k, [...(gruppi.get(k) || []), n]); });
    const TANTI = { segnalazione: 'segnalazioni nuove', pagamento: 'pagamenti non riusciti', acquisto: 'avvisi di acquisto', sicurezza: 'eventi di sicurezza gravi da vedere', scadenza: 'licenze in scadenza che non si rinnovano da sole', cancellazione: 'account cancellati dai clienti' };
    const DOVE = { segnalazione: ['segnalazioni'], pagamento: ['clienti', { gruppo: 'ritardo' }], sicurezza: ['sicurezza'], scadenza: ['clienti', { gruppo: 'scadono' }], acquisto: ['notifiche'], cancellazione: ['notifiche'] };
    const righe = [...gruppi.values()].sort((a, b) => NOT_PESO[a[0].gravita] - NOT_PESO[b[0].gravita] || (b[0].tipo === 'contratto') - (a[0].tipo === 'contratto')).map(g => {
        if (g[0].tipo === 'contratto') g.sort((a, b) => new Date(a.scadenza || '9999') - new Date(b.scadenza || '9999'));   // prima quello che scade prima
        if (g.length === 1 || !TANTI[g[0].tipo] || g[0].tipo === 'sicurezza' && g[0].gravita !== 'grave') return g.map(n => notificaHtml(n, false)).join('');
        const n = g[0], quanti = g.reduce((a, x) => a + (x.quanti || 1), 0), mancanti = n.tipo === 'segnalazione' && n.gravita === 'attenzione', [p, d] = DOVE[n.tipo];
        return `<li class="az"><span class="st-i ${n.gravita === 'grave' ? 'er-t' : n.gravita === 'attenzione' ? 'av-t' : 'ne-t'}">${ic(NOT_ICONA[n.gravita])}</span><div class="corpo"><b>${quanti} ${TANTI[n.tipo]}${mancanti ? ', senza registro' : ''}</b><small>${mancanti ? 'Serve chiedere al cliente di rimandarle' : n.tipo === 'pagamento' ? 'Stripe ha provato a incassare e non ci è riuscito' : n.tipo === 'scadenza' ? 'Entro 30 giorni: vanno rinnovate a mano' : n.tipo === 'acquisto' && !n.quando ? 'Negli ultimi 7 giorni, rinnovi compresi' : esc(n.quando ? 'Più recente: ' + quando(g.map(x => x.quando).sort().pop()) : n.testo)}</small></div><button type="button" class="b s" data-act="oggiVai" data-p="${p}" data-g="${d ? d.gruppo : ''}">Vedi tutte</button></li>`;
    });
    const manca = notificheNonLette();
    box.innerHTML = manca + (righe.length ? `<ul class="voci">${righe.join('')}</ul>` : manca ? '' : vuoto('Niente da fare', 'Nessun problema aperto, nessun pagamento in ritardo, nessuna segnalazione da leggere.'));
}
ACTIONS.oggiVai = d => vai(d.p, { dati: d.g ? { gruppo: d.g } : null });

function oggiServizi(vivo) {
    const nomi = [['sistema', 'Server', 'server', 'sez-sistema'], ['backup', 'Backup', 'server', 'sez-backup'], ['email', 'E-mail ai clienti', 'server', 'sez-email'], ['numeri', 'Statistiche', 'numeri', '']];
    el('oggi-servizi').innerHTML = nomi.map(([k, t, p, r]) => `<a class="riq tile" href="#${p}" data-act="oggiServizio" data-p="${p}" data-r="${r}"><div class="et">${t}</div><div id="ogs-${k}" style="margin:4px 0"><span class="m">Sto controllando…</span></div></a>`).join('');
    const metti = (k, st, sotto) => { if (vivo() && el('ogs-' + k)) el('ogs-' + k).innerHTML = `${st}<div class="sot" style="margin-top:4px">${esc(sotto)}</div>`; };
    const muto = (k, r) => metti(k, stato('av', 'Non si sa'), r.data.error);
    const s = session, chiedi = (rotta, corpo = {}) => api(rotta, { session_token: s, ...corpo });
    chiedi('admin/system-stats').then(r => {
        if (!r.ok) return muto('sistema', r);
        const v = r.data.vps || {}, misure = [v.ram, discoFresco(v.disk), v.load, r.data.db && r.data.db.connections], peggio = ['red', 'yellow'].find(c => misure.some(x => x && x.status === c));
        if (r.data.db && r.data.db.risponde === false) return metti('sistema', stato('er', 'Database muto'), 'non ha risposto alla misura');
        metti('sistema', peggio === 'red' ? stato('er', 'Sotto sforzo') : peggio ? stato('av', 'Da tenere d\'occhio') : misure.every(Boolean) ? stato('ok', 'Funziona') : stato('av', v.disk && !discoFresco(v.disk) ? 'Misura vecchia' : 'Misura incompleta'), v.uptime_seconds ? 'acceso da ' + durata(v.uptime_seconds) : 'non si sa da quando è acceso');
    });
    chiedi('admin/backup-status').then(r => { if (!r.ok) return muto('backup', r); const b = backupGiudizio(r.data); metti('backup', stato(b.k, b.breve), r.data.ultimo_ok ? quando(r.data.ultimo_ok.quando) : 'nessuno riuscito'); });
    chiedi('admin/email-stats').then(r => { if (!r.ok) return muto('email', r); const e = emailGiudizio(r.data), x = (r.data.servizi || [])[0]; metti('email', stato(e.k, e.breve), x ? `${x.oggi} su ${x.limite_giorno} oggi` : ''); });
    // tutte le fonti, non solo il sito: si dice quale e' ferma
    Promise.all([chiedi('admin/analytics-traffic', { days: 7 }), numeriServer(30)]).then(async ([r, n]) => {
        if (!r.ok) return muto('numeri', r); if (!n.ok && !n.manca) return muto('numeri', { data: { error: n.error } });
        const v = n.ok ? null : await chiedi('admin/analytics-sales', { days: 7 }); if (v && !v.ok) return muto('numeri', v);
        const u = r.data.last_update, ferme = fontiFerme(fontiNumeri(n.ok ? n.data : null, v && v.data, r.data)), vecchie = !u || Date.now() - new Date(u) > 26 * 36e5;
        metti('numeri', ferme.length || vecchie ? stato('av', 'Non aggiornate') : stato('ok', 'Aggiornate'), ferme.length ? ferme.join(', ') : u ? quando(u) : 'mai');
    });
}
ACTIONS.oggiServizio = d => vai(d.p, { riquadro: d.r || null });

async function oggiNumeri(vivo) {
    const box = el('stats-grid'); box.innerHTML = caricando(2);
    const [n, s, v] = await Promise.all([numeriServer(30), api('admin/stats', { session_token: session }), api('admin/analytics-sales', { session_token: session, days: 30 })]);
    if (!vivo()) return;
    if (!s.ok && !v.ok && !n.ok) { box.innerHTML = erroreHtml(s.data.error, 'riprovaOggi'); return; }
    const inc = incassoStripe(n, v.ok ? v.data : null), ap = n.ok ? n.data.apple : null, prove = s.ok && s.data.ios_trials;
    box.innerHTML = `<div class="gr4" style="gap:18px 24px">${[
        tileDentro('Incasso Stripe, tolti i rimborsi', inc.valore, inc.sotto + ritardoStripe(n.ok ? n.data : null, v.ok ? v.data : null) + (n.ok ? incassoAMano(n.data) : ''), 'non disponibile'),
        ap ? tileDentro('Acquisti Apple nuovi', fmtNum(ap.nuovi), 'l\'incasso si legge su App Store Connect') : tileDentro('Acquisti Apple nuovi', null, 'rinnovi esclusi', SERVE_SERVER),
        n.ok ? tileDentro('Clienti nuovi', fmtNum(n.data.clienti.nuovi), `${fmtNum(n.data.clienti.nuovi_7)} negli ultimi 7 giorni`) : tileDentro('Clienti nuovi', null, '', SERVE_SERVER),
        tileDentro('Prove Apple iniziate', prove ? fmtNum(prove.ultimi_30g) : null, 'su iPhone, iPad e Apple TV')].map(x => `<div class="tile">${x}</div>`).join('')}</div>${s.ok ? '' : erroreHtml(s.data.error, 'riprovaOggi')}`;
}
/** Incasso del periodo, una somma per valuta. Con il server di oggi c'e' un totale solo: lo si dice. */
function incassoStripe(n, vendite) {
    if (n && n.ok) {
        const p = n.data.stripe.per_valuta; if (!p.length) return { valore: soldi(0), sotto: 'nessun pagamento' };
        return { valore: p.map(x => esc(soldi(x.netto, x.valuta))).join('<br>'), sotto: `${pl(p.reduce((a, x) => a + x.pagamenti, 0), 'pagamento', 'pagamenti')}, rinnovi compresi` };
    }
    const r = vendite && vendite.revenue; if (!r) return { valore: null, sotto: '' };
    return { valore: esc(soldi(r.net_cents, r.currency)), sotto: `${pl(r.payments || 0, 'pagamento', 'pagamenti')}, rinnovi compresi. Se ci sono altre valute sono sommate insieme` };
}
/** "dati Stripe fino al..." quando mancano dei giorni */
function ritardoStripe(n, vendite) { const t = finoAl(fonteDi(fontiNumeri(n, vendite, null), 'stripe'), 'dati Stripe'); return t ? `<br><b>${esc(t)}</b>` : ''; }
/** TWINT, contanti e bonifico stanno vicino a Stripe: insieme rispondono a "quanto ho incassato?" (Apple si legge da Apple) */
function incassoAMano(d) {
    const m = {}; d.a_mano.per_valuta.forEach(x => { m[x.valuta] = (m[x.valuta] || 0) + Number(x.importo); });
    const t = Object.entries(m).map(([v, c]) => esc(soldi(c, v))), senza = d.a_mano.senza_importo;
    return `<br>A mano: ${t.length ? t.join(', ') : 'niente'}${senza ? `, più ${pl(senza, 'licenza', 'licenze')} senza importo` : ''}`;
}
async function oggiClienti(vivo) {
    const box = el('oggi-clienti'); box.innerHTML = caricando(3);
    const { ok, data } = await api('admin/users-list', { session_token: session, page: 0, page_size: 5, sort_by: 'created_at', sort_dir: 'desc' }); if (!vivo()) return;
    box.innerHTML = !ok ? erroreHtml(data.error, 'riprovaOggi') : (data.rows || []).length ? `<ul class="voci">${data.rows.slice(0, 5).map(c => `<li><div class="corpo"><a href="#cliente" data-act="openUser" data-email="${esc(c.email)}">${esc(c.email)}</a><small>${esc([quando(c.created_at), sourceIt(c.source) || 'senza Premium'].filter(Boolean).join(' · '))}</small></div></li>`).join('')}</ul>` : '<p class="m">Ancora nessun cliente.</p>';
}
async function oggiSegnalazioni(vivo) {
    const box = el('oggi-segnalazioni'); box.innerHTML = caricando(3);
    const { ok, data } = await api('admin/reports-list', { session_token: session, limit: 5, offset: 0 }); if (!vivo()) return;
    box.innerHTML = !ok ? erroreHtml(data.error, 'riprovaOggi') : (data.items || []).length ? `<ul class="voci">${data.items.slice(0, 5).map(r => `<li><div class="corpo"><a href="#segnalazioni" data-act="apriSegnalazione" data-code="${esc(r.code)}">${esc(r.note || 'Senza nota')}</a><small>${esc(REP_APP[r.app] || r.app)} · ${esc(quando(r.created_at))} ${repSegno(r)}</small></div></li>`).join('')}</ul>` : '<p class="m">Nessuna segnalazione negli ultimi 30 giorni.</p>';
}
function durata(sec) { const g = Math.floor(sec / 86400), h = Math.floor(sec % 86400 / 3600); return g ? pl(g, 'giorno', 'giorni') : pl(h, 'ora', 'ore'); }
