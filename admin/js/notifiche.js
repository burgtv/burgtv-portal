// Centro notifiche: numero su "Oggi" e nel titolo della scheda del browser, elenco nuovo / visto / risolto, pulsante al punto giusto.
// Con il server nuovo elenco e segni "visto" arrivano da li' e valgono su tutti i dispositivi (rotte admin/notifiche*).
// Con il server di oggi si ricavano qui dagli stessi dati di "Oggi" (notifiche-locali.js) e i segni restano SU QUESTO dispositivo.
// Forma di una notifica: { chiave, tipo, gravita: grave|attenzione|info, titolo, testo, quando, stato: nuova|vista|risolta, vai: [pagina, dati] }
const NOT_ICONA = { grave: 'er', attenzione: 'av', info: 'info' };
const NOT_TIPI = { segnalazione: 'Segnalazione nuova', pagamento: 'Pagamento non riuscito', acquisto: 'Acquisto nuovo', cancellazione: 'Account cancellato dal cliente', email: 'E-mail vicine al limite', backup: 'Backup mancato o vecchio', sicurezza: 'Evento di sicurezza grave', scadenza: 'Licenza in scadenza', statistiche: 'Numeri che non si aggiornano', contratto: 'Recesso o disdetta' };
let notifiche = [], notErrore = null, notLocale = null, notFiltro = 'nuova', notTimer = null, notGiro = 0;
let notParziale = false;   // true = elenco fresco, ma con qualche fonte che non ha risposto
let notMancano = { tipi: [], ritardo: false, altre: 0, il: null };   // quello che il server NON e' riuscito a controllare
// Eventi non verificati: il server ne manda una riga al giorno. Possono essere inventati, quindi si mostrano in UNA riga sola e non fanno salire il numero su "Oggi".
// Quanti erano quando li hai guardati resta su questo dispositivo (solo giorno e numero): se poi crescono di molto la riga torna, anche lo stesso giorno.
const NOT_NV = 'sicurezza:non_verificati:', NOT_NV_TUTTI = NOT_NV + 'tutti', NOT_NV_MEMORIA = 'admin_non_verificati', notNonVerificata = n => n.chiave.startsWith(NOT_NV);
const notQuanti = n => Number(n.quanti || (/\d+$/.exec(n.titolo) || [1])[0]);
let nvGuardati = (() => { try { const m = JSON.parse(localStorage.getItem(NOT_NV_MEMORIA)); return m && typeof m === 'object' && !Array.isArray(m) ? m : {}; } catch (_) { return {}; } })();
function nvSalva(m) { nvGuardati = m; try { localStorage.setItem(NOT_NV_MEMORIA, JSON.stringify(m)); } catch (_) { /* memoria piena o vietata: vale fino alla chiusura */ } }
function nvRicorda() { nvSalva(Object.fromEntries(notifiche.filter(notNonVerificata).map(n => [n.chiave, notQuanti(n)]))); }
/** A ogni elenco intero: i giorni spariti si dimenticano, e se un giorno e' sceso (eventi chiusi) si riparte da li' */
function nvAllinea() { nvSalva(Object.fromEntries(notifiche.filter(n => notNonVerificata(n) && Number.isFinite(nvGuardati[n.chiave])).map(n => [n.chiave, Math.min(nvGuardati[n.chiave], notQuanti(n))]))); }
const nvPrima = n => Number.isFinite(nvGuardati[n.chiave]) ? nvGuardati[n.chiave] : 0, nvInPiu = n => Math.max(0, notQuanti(n) - nvPrima(n));
/** Le righe da mostrare. aperte: nuove e viste insieme, cosi' i non verificati fanno una riga sola con uno stato solo */
function notificheRighe(aperte) {
    const l = notifiche.filter(n => aperte === (n.stato !== 'risolta') && !notNonVerificata(n)), tutte = notifiche.filter(notNonVerificata), giaViste = tutte.filter(n => n.stato !== 'nuova' && Number.isFinite(nvGuardati[n.chiave]));
    const piu = giaViste.reduce((a, n) => a + nvInPiu(n), 0), prima = giaViste.reduce((a, n) => a + nvPrima(n), 0), cresciuti = piu >= 10 || piu >= 5 && piu >= prima;   // 10 in piu', o il doppio
    // una riga "vista" altrove, senza che qui si sappia quanti erano: si mostra, non si puo' dire che non sia cresciuta
    const apertaQui = n => n.stato !== 'risolta' || cresciuti && nvInPiu(n) > 0, nv = tutte.filter(n => aperte === apertaQui(n)); if (!nv.length) return l;
    const quanti = nv.reduce((a, n) => a + notQuanti(n), 0), nuovi = nv.reduce((a, n) => a + (n.stato === 'nuova' || Number.isFinite(nvGuardati[n.chiave]) ? nvInPiu(n) : 0), 0), dal = nv.map(n => n.chiave.slice(NOT_NV.length)).filter(g => /^\d{4}-\d\d-\d\d$/.test(g)).sort()[0];
    const nuova = cresciuti || nv.some(n => n.stato === 'nuova' || n.stato === 'vista' && !Number.isFinite(nvGuardati[n.chiave]));
    return [...l, { chiave: NOT_NV_TUTTI, tipo: 'sicurezza', gravita: 'info', titolo: `${pl(quanti, 'evento non verificato', 'eventi non verificati')}${dal ? ', dal ' + dataIt(dal) : ''}${aperte && nuova && nuovi && nuovi < quanti ? `, ${pl(nuovi, 'nuovo', 'nuovi')} da quando hai guardato` : ''}`, testo: 'Arrivati senza un accesso, possono essere inventati. Non serve aprirli uno per uno',
        quando: nv.map(n => n.quando).filter(Boolean).sort((a, b) => new Date(b) - new Date(a))[0] || null, stato: !aperte ? 'risolta' : nuova ? 'nuova' : 'vista', vai: ['sicurezza', notLocale ? null : { fonte: 'non_verificati' }] }];
}
const notificheCon = s => notificheRighe(s !== 'risolta').filter(n => n.stato === s);
/** Segna una riga dell'elenco; quella dei non verificati vale per tutti i suoi giorni */
function notificaSegna(k, s) {
    if (k !== NOT_NV_TUTTI) return notificheSegna([k], s);
    nvRicorda(); const r = notificheSegna(notifiche.filter(n => notNonVerificata(n) && (s === 'risolta' ? n.stato !== 'risolta' : n.stato === 'nuova')).map(n => n.chiave), s); notificheDisegna(); return r;
}
function notificheNuove() { return notifiche.filter(n => n.stato === 'nuova' && !notNonVerificata(n)).length; }
function notificheAvvia() { clearInterval(notTimer); if (paginaOra !== 'oggi') notificheLeggi();   // Oggi le ha gia' chieste
    notTimer = setInterval(() => { if (!document.hidden && session) notificheLeggi(); }, 120_000); }
function notificheFerma() { clearInterval(notTimer); notTimer = null; notGiro++; notifiche = []; notLocale = null; notErrore = null; notMancano = { tipi: [], ritardo: false, altre: 0, il: null }; }
const NOT_FONTI = { segnalazione: 'segnalazioni', pagamento: 'pagamenti non riusciti', scadenza: 'scadenze', acquisto: 'acquisti nuovi', cancellazione: 'account cancellati', sicurezza: 'eventi di sicurezza', email: 'e-mail', backup: 'backup', statistiche: 'freschezza dei numeri', contratto: 'recessi e disdette' };
/** Controlli non riusciti, detti sopra l'elenco. '' = guardato tutto: solo allora si puo' scrivere "Niente da fare" */
function notificheNonLette() {
    const { tipi, ritardo, altre, il } = notMancano, out = [];
    if (notErrore) out.push(erroreHtml((notifiche.length && !notParziale ? 'Elenco non aggiornato. ' : '') + notErrore, 'riprovaNotifiche'));
    if (ritardo) out.push(erroreHtml(`Il controllo non è riuscito: questo elenco è di ${il ? quando(il) : 'prima, non si sa di quando'}.`, 'riprovaNotifiche'));
    if (tipi.length) out.push(erroreHtml(`Non controllato adesso: ${tipi.map(t => NOT_FONTI[t] || t).join(', ')}. Può esserci qualcosa da guardare che qui non si vede.`, 'riprovaNotifiche'));
    if (altre) out.push(nota('av', `${pl(altre, 'altra notifica aperta non sta', 'altre notifiche aperte non stanno')} in questo elenco: segna risolte quelle già viste.`));
    return out.join('');
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && session && notTimer) notificheLeggi(); });
async function notificheLeggi() {
    const mio = ++notGiro, r = await chiediNuovo('admin/notifiche');
    if (mio !== notGiro || !session) return;
    if (r.ok) { const d = r.data; notLocale = false; notErrore = null; notMancano = { tipi: d.non_controllati || [], ritardo: d.ritardo === true, altre: d.altre || 0, il: d.controllato_il }; notifiche = (d.voci || []).map(notificaDalServer); if (!d.ritardo && !d.altre && !notMancano.tipi.includes('sicurezza')) nvAllinea(); }
    else if (r.manca) {
        const l = await notificheLocali(); if (mio !== notGiro || !session) return;
        notLocale = true; notErrore = l.errore; notParziale = true; notMancano = { tipi: [], ritardo: false, altre: 0, il: null }; notifiche = l.voci; if (!l.errore) nvAllinea();
    } else { notErrore = r.error; notParziale = false; }
    notificheDisegna();
}
/** Dove porta ogni tipo. Il server manda solo un riferimento, mai e-mail nel testo. */
const NOT_VAI = { segnalazione: r => ['segnalazioni', { codice: r }], pagamento: r => r ? ['cliente', { email: r }] : ['clienti', { gruppo: 'ritardo' }], acquisto: r => r ? ['cliente', { email: r }] : ['acquisti', null], cancellazione: () => ['accessi', null],
    email: () => ['server', null, 'sez-email'], backup: () => ['server', null, 'sez-backup'], sicurezza: (r, v) => ['sicurezza', r ? { evento: r } : /non_verificati/.test(v.chiave) ? { fonte: 'non_verificati' } : null], statistiche: () => ['numeri', null], contratto: (r, v) => ['contratto', r || v.chiave], scadenza: r => r ? ['cliente', { email: r }] : ['clienti', { gruppo: 'scadono' }] };
function notificaDalServer(v) { return { ...v, vai: (NOT_VAI[v.tipo] || (() => ['oggi']))(v.rif || null, v) }; }
/** Segna viste o risolte (un recesso no: si chiude solo quando rimborso o chiusura risultano davvero). Subito a schermo, poi sul server; se il server dice di no lo si scrive. */
async function notificheSegna(chiavi, nuovo) {
    const vecchie = new Map(); notifiche.forEach(n => { if (nuovo === 'risolta' && n.tipo === 'contratto') return; if (chiavi.includes(n.chiave) && n.stato !== nuovo) { vecchie.set(n.chiave, n.stato); n.stato = nuovo; } });
    if (!vecchie.size) return;
    notificheDisegna();
    if (notLocale) { notLocaliSalva([...vecchie.keys()], nuovo); return; }
    const r = await api('admin/notifiche-segna', { session_token: session, chiavi: [...vecchie.keys()], stato: nuovo });
    if (!r.ok && session) { notifiche.forEach(n => { if (vecchie.has(n.chiave)) n.stato = vecchie.get(n.chiave); }); notificheDisegna(); fatto('Segno non salvato: ' + r.data.error, 'er'); }
}
function notificaVista(chiave) { const n = notifiche.find(x => x.chiave === chiave); if (n && n.stato === 'nuova') notificheSegna([chiave], 'vista'); }
ACTIONS.apriNotifica = d => { const n = [...notificheRighe(true), ...notificheRighe(false)].find(x => x.chiave === d.k); if (!n) return; if (n.stato === 'nuova') notificaSegna(d.k, 'vista'); const [p, dati, riquadro] = n.vai; if (p === 'contratto') { contrattoApri(dati); return; } vai(p, { dati, riquadro }); };
ACTIONS.notificaStato = d => notificaSegna(d.k, d.s);
ACTIONS.notificheTutteViste = () => { if (notificheCon('nuova').length) { nvRicorda(); notificheSegna(notifiche.filter(n => n.stato === 'nuova').map(n => n.chiave), 'vista'); notificheDisegna(); fatto('Tutte segnate come viste.'); } else fatto('Non ci sono notifiche nuove.', 'in'); };
ACTIONS.filtroNotifiche = d => { notFiltro = d.f; notificheDisegna(); el('not-filtri').querySelector(`[data-f="${d.f}"]`).focus({ preventScroll: true }); };
ACTIONS.riprovaNotifiche = () => notificheLeggi();
function notificaHtml(n, conStato) {
    const altro = n.stato === 'risolta' ? '' : n.stato === 'vista' && n.tipo === 'contratto' ? '<small>Si chiude da sola quando il rimborso, o la chiusura, risulta fatto.</small>' : `<button type="button" class="link" data-act="notificaStato" data-k="${esc(n.chiave)}" data-s="${n.stato === 'nuova' ? 'vista' : 'risolta'}">${n.stato === 'nuova' ? 'Segna come vista' : 'Segna risolta'}</button>`;
    return `<li class="az"><span class="st-i ${n.gravita === 'grave' ? 'er-t' : n.gravita === 'attenzione' ? 'av-t' : 'ne-t'}">${ic(NOT_ICONA[n.gravita] || 'info')}</span><div class="corpo"><b>${esc(n.titolo)}</b>${n.stato === 'nuova' ? ' <span class="tag">nuova</span>' : ''}<small>${esc([n.testo, n.quando && quando(n.quando)].filter(Boolean).join(' · '))}</small>${conStato ? altro : ''}</div><button type="button" class="b s" data-act="apriNotifica" data-k="${esc(n.chiave)}">${{ segnalazione: 'Leggi', sicurezza: 'Controlla', backup: 'Dettagli', email: 'Dettagli', cancellazione: 'Registro', acquisto: 'Vedi', statistiche: 'Vedi i numeri', contratto: 'Dettagli' }[n.tipo] || 'Apri cliente'}</button></li>`;
}
const NOT_PESO = { grave: 0, attenzione: 1, info: 2 };
function notificheDisegna() {
    menu(); titoloScheda();
    if (paginaOra === 'oggi') oggiGuardare();
    if (paginaOra !== 'notifiche') return;
    const n = s => notificheCon(s).length;
    el('not-info').textContent = notLocale === null ? '' : notLocale ? 'Per ora i segni "vista" valgono solo su questo dispositivo: con l\'aggiornamento del server varranno anche sugli altri, e arriveranno gli acquisti Apple e gli account cancellati dai clienti.' : 'I segni "vista" e "risolta" valgono su tutti i tuoi dispositivi.';
    el('not-filtri').innerHTML = [['nuova', 'Nuove'], ['vista', 'Viste'], ['risolta', 'Risolte']].map(([k, t]) => `<button type="button" data-act="filtroNotifiche" data-f="${k}" aria-pressed="${notFiltro === k}">${t} <span class="num">${n(k)}</span></button>`).join('');
    const l = notificheCon(notFiltro).sort((a, b) => NOT_PESO[a.gravita] - NOT_PESO[b.gravita] || new Date(b.quando || 0) - new Date(a.quando || 0));
    const manca = notificheNonLette();
    el('not-elenco').innerHTML = manca + (l.length ? `<ul class="voci">${l.map(x => notificaHtml(x, true)).join('')}</ul>` : manca ? '' : notLocale === null ? caricando() : vuoto({ nuova: 'Niente di nuovo', vista: 'Nessuna in sospeso', risolta: 'Nessuna risolta' }[notFiltro], { nuova: 'Quando succede qualcosa compare qui e nel numero accanto a Oggi.', vista: 'Le notifiche viste ma non ancora risolte stanno qui.', risolta: 'Le notifiche risolte restano qui 30 giorni.' }[notFiltro]));
}
CARICA.notifiche = () => { notificheDisegna(); notificheLeggi(); };
