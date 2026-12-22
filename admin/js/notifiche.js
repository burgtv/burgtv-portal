// Centro notifiche: numero su "Oggi" e nel titolo della scheda del browser, elenco nuovo / visto / risolto, pulsante al punto giusto.
// Con il server nuovo elenco e segni "visto" arrivano da li' e valgono su tutti i dispositivi (rotte admin/notifiche*).
// Con il server di oggi si ricavano qui dagli stessi dati di "Oggi" (notifiche-locali.js) e i segni restano SU QUESTO dispositivo.
// Forma di una notifica: { chiave, tipo, gravita: grave|attenzione|info, titolo, testo, quando, stato: nuova|vista|risolta, vai: [pagina, dati] }
const NOT_ICONA = { grave: 'er', attenzione: 'av', info: 'info' };
const NOT_TIPI = { segnalazione: 'Segnalazione nuova', pagamento: 'Pagamento non riuscito', acquisto: 'Acquisto nuovo', cancellazione: 'Account cancellato dal cliente', email: 'E-mail vicine al limite', backup: 'Backup mancato o vecchio', sicurezza: 'Evento di sicurezza grave', scadenza: 'Licenza in scadenza' };
let notifiche = [], notErrore = null, notLocale = null, notFiltro = 'nuova', notTimer = null, notGiro = 0;
function notificheNuove() { return notifiche.filter(n => n.stato === 'nuova').length; }
function notificheAvvia() { clearInterval(notTimer); if (paginaOra !== 'oggi') notificheLeggi();   // Oggi le ha gia' chieste
    notTimer = setInterval(() => { if (!document.hidden && session) notificheLeggi(); }, 120_000); }
function notificheFerma() { clearInterval(notTimer); notTimer = null; notGiro++; notifiche = []; }
document.addEventListener('visibilitychange', () => { if (!document.hidden && session && notTimer) notificheLeggi(); });
async function notificheLeggi() {
    const mio = ++notGiro, r = await chiediNuovo('admin/notifiche');
    if (mio !== notGiro || !session) return;
    if (r.ok) { notLocale = false; notErrore = null; notifiche = (r.data.voci || []).map(notificaDalServer); }
    else if (r.manca) {
        const l = await notificheLocali(); if (mio !== notGiro || !session) return;
        notLocale = true; notErrore = l.errore; notifiche = l.voci;
    } else notErrore = r.error;
    notificheDisegna();
}
/** Dove porta ogni tipo. Il server manda solo un riferimento, mai e-mail nel testo. */
const NOT_VAI = { segnalazione: r => ['segnalazioni', { codice: r }], pagamento: r => r ? ['cliente', { email: r }] : ['clienti', { gruppo: 'ritardo' }], acquisto: r => r ? ['cliente', { email: r }] : ['acquisti', null], cancellazione: () => ['accessi', null],
    email: () => ['server', null, 'sez-email'], backup: () => ['server', null, 'sez-backup'], sicurezza: r => ['sicurezza', r ? { evento: r } : null], scadenza: r => r ? ['cliente', { email: r }] : ['clienti', { gruppo: 'scadono' }] };
function notificaDalServer(v) { return { ...v, vai: (NOT_VAI[v.tipo] || (() => ['oggi']))(v.rif || null) }; }
/** Segna viste o risolte. Subito a schermo, poi sul server; se il server dice di no lo si scrive. */
async function notificheSegna(chiavi, nuovo) {
    const vecchie = new Map(); notifiche.forEach(n => { if (chiavi.includes(n.chiave) && n.stato !== nuovo) { vecchie.set(n.chiave, n.stato); n.stato = nuovo; } });
    if (!vecchie.size) return;
    notificheDisegna();
    if (notLocale) { notLocaliSalva([...vecchie.keys()], nuovo); return; }
    const r = await api('admin/notifiche-segna', { session_token: session, chiavi: [...vecchie.keys()], stato: nuovo });
    if (!r.ok && session) { notifiche.forEach(n => { if (vecchie.has(n.chiave)) n.stato = vecchie.get(n.chiave); }); notificheDisegna(); fatto('Segno non salvato: ' + r.data.error, 'er'); }
}
function notificaVista(chiave) { const n = notifiche.find(x => x.chiave === chiave); if (n && n.stato === 'nuova') notificheSegna([chiave], 'vista'); }
ACTIONS.apriNotifica = d => { const n = notifiche.find(x => x.chiave === d.k); if (!n) return; if (n.stato === 'nuova') notificheSegna([d.k], 'vista'); const [p, dati, riquadro] = n.vai; vai(p, { dati, riquadro }); };
ACTIONS.notificaStato = d => notificheSegna([d.k], d.s);
ACTIONS.notificheTutteViste = () => { const k = notifiche.filter(n => n.stato === 'nuova').map(n => n.chiave); if (k.length) { notificheSegna(k, 'vista'); fatto('Tutte segnate come viste.'); } else fatto('Non ci sono notifiche nuove.', 'in'); };
ACTIONS.filtroNotifiche = d => { notFiltro = d.f; notificheDisegna(); el('not-filtri').querySelector(`[data-f="${d.f}"]`).focus({ preventScroll: true }); };
ACTIONS.riprovaNotifiche = () => notificheLeggi();
function notificaHtml(n, conStato) {
    const altro = n.stato === 'risolta' ? '' : `<button type="button" class="link" data-act="notificaStato" data-k="${esc(n.chiave)}" data-s="${n.stato === 'nuova' ? 'vista' : 'risolta'}">${n.stato === 'nuova' ? 'Segna come vista' : 'Segna risolta'}</button>`;
    return `<li class="az"><span class="st-i ${n.gravita === 'grave' ? 'er-t' : n.gravita === 'attenzione' ? 'av-t' : 'ne-t'}">${ic(NOT_ICONA[n.gravita] || 'info')}</span><div class="corpo"><b>${esc(n.titolo)}</b>${n.stato === 'nuova' ? ' <span class="tag">nuova</span>' : ''}<small>${esc([n.testo, n.quando && quando(n.quando)].filter(Boolean).join(' · '))}</small>${conStato ? altro : ''}</div><button type="button" class="b s" data-act="apriNotifica" data-k="${esc(n.chiave)}">${{ segnalazione: 'Leggi', sicurezza: 'Controlla', backup: 'Dettagli', email: 'Dettagli', cancellazione: 'Registro', acquisto: 'Vedi' }[n.tipo] || 'Apri cliente'}</button></li>`;
}
const NOT_PESO = { grave: 0, attenzione: 1, info: 2 };
function notificheDisegna() {
    menu(); titoloScheda();
    if (paginaOra === 'oggi') oggiGuardare();
    if (paginaOra !== 'notifiche') return;
    const n = s => notifiche.filter(x => x.stato === s).length;
    el('not-info').textContent = notLocale === null ? '' : notLocale ? 'Per ora i segni "vista" valgono solo su questo dispositivo: con l\'aggiornamento del server varranno anche sugli altri, e arriveranno gli acquisti Apple e gli account cancellati dai clienti.' : 'I segni "vista" e "risolta" valgono su tutti i tuoi dispositivi.';
    el('not-filtri').innerHTML = [['nuova', 'Nuove'], ['vista', 'Viste'], ['risolta', 'Risolte']].map(([k, t]) => `<button type="button" data-act="filtroNotifiche" data-f="${k}" aria-pressed="${notFiltro === k}">${t} <span class="num">${n(k)}</span></button>`).join('');
    const l = notifiche.filter(x => x.stato === notFiltro).sort((a, b) => NOT_PESO[a.gravita] - NOT_PESO[b.gravita] || new Date(b.quando || 0) - new Date(a.quando || 0));
    el('not-elenco').innerHTML = (notErrore ? erroreHtml(notErrore, 'riprovaNotifiche') : '') + (l.length ? `<ul class="voci">${l.map(x => notificaHtml(x, true)).join('')}</ul>` : notErrore ? '' : notLocale === null ? caricando() : vuoto({ nuova: 'Niente di nuovo', vista: 'Nessuna in sospeso', risolta: 'Nessuna risolta' }[notFiltro], { nuova: 'Quando succede qualcosa compare qui e nel numero accanto a Oggi.', vista: 'Le notifiche viste ma non ancora risolte stanno qui.', risolta: 'Le notifiche risolte restano qui 30 giorni.' }[notFiltro]));
}
CARICA.notifiche = () => { notificheDisegna(); notificheLeggi(); };
