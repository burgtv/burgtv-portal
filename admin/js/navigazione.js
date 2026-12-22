// Menu a 8 voci, indirizzo di ogni pagina (#clienti) e tasto indietro. L'e-mail del cliente aperto NON finisce nell'indirizzo:
// resta nello stato della cronologia, cosi' non compare nella cronologia del browser ne' in quella sincronizzata.
const VOCI = [['oggi', 'Oggi', 'oggi'], ['clienti', 'Clienti', 'clienti'], ['segnalazioni', 'Segnalazioni', 'segn'], ['assistenza', 'Assistenza', 'cerca'], ['numeri', 'Numeri', 'numeri'],
    ['sicurezza', 'Sicurezza', 'scudo'], ['server', 'Server e backup', 'server'], ['accessi', 'Accessi e registro', 'chiavi']];
const IN_BASSO = ['oggi', 'clienti', 'segnalazioni', 'numeri'];
/** Pagine senza voce propria: sotto quale voce stanno e come si chiamano */
const FIGLIE = { notifiche: ['oggi', 'Notifiche'], avvisi: ['oggi', 'Avvisi'], cliente: ['clienti', 'Cliente'], acquisti: ['clienti', 'Acquisti Apple'] };
/** I nomi delle 12 schede di prima portano nel posto nuovo: [pagina, riquadro] */
const PRIMA = { dashboard: ['oggi'], users: ['clienti'], activate: ['clienti', null, 'licenza'], analytics: ['numeri'], security: ['sicurezza'], system: ['server', 'sez-sistema'], email: ['server', 'sez-email'], backup: ['server', 'sez-backup'],
    admins: ['accessi'], log: ['accessi', 'sez-registro'], sync: ['assistenza', 'sez-sync'], reports: ['segnalazioni'] };
const CARICA = {};      // pagina -> funzione che la riempie (la scrive il modulo della pagina)
let paginaOra = null;
const sezione = p => el(p === 'cliente' ? 'user-modal' : 'pag-' + p);
function nomePagina(p) { const v = VOCI.find(x => x[0] === p); return v ? v[1] : FIGLIE[p][1]; }

/** Mostra una pagina. storia: 'nuova' (predefinito), 'sostituisci', 'ferma' (si arriva dal tasto indietro) */
function vai(p, { storia = 'nuova', dati = null, riquadro = null } = {}) {
    if (!sezione(p)) p = 'oggi';
    const uguale = p === paginaOra; if (!uguale) azioniLasciate();
    if (paginaOra === 'cliente' && p !== 'cliente') clienteLascia();
    document.querySelectorAll('.pagina').forEach(s => { s.hidden = s !== sezione(p); });
    paginaOra = p; sessionStorage.setItem('admin_tab', p);
    const url = '#' + p, st = { p, dati };
    if (storia === 'nuova' && !(uguale && !dati)) history.pushState(st, '', url); else if (storia !== 'ferma') history.replaceState(st, '', url);
    menu(); titoloScheda();
    if (CARICA[p]) CARICA[p](dati);
    if (riquadro && el(riquadro)) { el(riquadro).scrollIntoView({ block: 'start' }); return; }
    if (!uguale) { window.scrollTo(0, 0); const h = sezione(p).querySelector('h1'); if (h) h.focus({ preventScroll: true }); }
}
/** Nomi di prima (pulsanti di Telegram, prove, abitudini): vanno nel posto nuovo */
function showTab(nome) {
    const [p, r, extra] = PRIMA[nome] || [nome]; vai(p, { riquadro: r });
    if (extra === 'licenza') nuovaLicenza();
}
function menu() {
    const sotto = FIGLIE[paginaOra] ? FIGLIE[paginaOra][0] : paginaOra;
    const conta = v => { const n = v[0] === 'oggi' ? notificheNuove() : 0; return n ? `<span class="conta" aria-label="${pl(n, 'notifica nuova', 'notifiche nuove')}">${n > 99 ? '99+' : n}</span>` : ''; };
    const a = v => `<a href="#${v[0]}" data-vai="${v[0]}"${sotto === v[0] ? ' aria-current="page"' : ''}>${ic(v[2])}${v[1]}${conta(v)}</a>`;
    el('nav').innerHTML = VOCI.map(v => (v[0] === 'sicurezza' ? '<div class="gr">Servizio</div>' : '') + a(v)).join('');
    el('basso').innerHTML = VOCI.filter(v => IN_BASSO.includes(v[0])).map(a).join('') + `<button type="button" data-act="altrePagine"${IN_BASSO.includes(sotto) ? '' : ' aria-current="page"'}>${ic('altro')}Altro</button>`;
}
/** Titolo della scheda del browser: "(3) Clienti · BurgTV" */
function titoloScheda() {
    const n = session ? notificheNuove() : 0;
    document.title = (n ? `(${n > 99 ? '99+' : n}) ` : '') + (session && paginaOra ? nomePagina(paginaOra) + ' · ' : '') + 'BurgTV';
}
ACTIONS.altrePagine = () => openModal(`<h2>Altre pagine</h2>${VOCI.filter(v => !IN_BASSO.includes(v[0])).map(v => `<a class="b" style="width:100%;justify-content:flex-start" href="#${v[0]}" data-vai="${v[0]}">${ic(v[2])}${v[1]}</a>`).join('')}`);
document.addEventListener('click', ev => {
    const a = ev.target.closest('[data-vai]'); if (!a || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
    ev.preventDefault(); closeModal(); vai(a.dataset.vai);
});
el('salta').addEventListener('click', ev => { ev.preventDefault(); el('contenuto').focus(); });
/** Pagina scritta nell'indirizzo; il cliente senza dati in memoria torna all'elenco */
function daIndirizzo(st) {
    let p = decodeURIComponent(location.hash.slice(1));
    if (!st || st.p !== p) st = { p, dati: null };
    if (!sezione(p) || (p === 'cliente' && !st.dati)) return null;
    return st;
}
window.addEventListener('popstate', ev => { if (!session) return; chiudiTutte(); const st = daIndirizzo(ev.state) || { p: 'oggi' }; vai(st.p, { storia: 'ferma', dati: st.dati }); });
window.addEventListener('hashchange', () => { if (session && !history.state) { const st = daIndirizzo(null); if (st) vai(st.p, { storia: 'sostituisci' }); } });

// ===== aggiornamento da solo delle pagine che cambiano, fermo quando la scheda del browser e' nascosta =====
const DA_SOLE = { server: [15_000, () => serverDaSolo()], numeri: [300_000, () => loadAnalytics(true)] };
let daSolaUltima = 0;
setInterval(() => {
    if (document.hidden || !session || !DA_SOLE[paginaOra]) return;
    const [ogni, f] = DA_SOLE[paginaOra];
    if (Date.now() - daSolaUltima >= ogni) { daSolaUltima = Date.now(); f(); }
}, 5000);
