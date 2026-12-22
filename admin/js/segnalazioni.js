// Segnalazioni dalle app: elenco a sinistra, registro a destra (sul telefono una alla volta). La lettura del registro sta in registro-app.js.
const REP_PAGE = 25;
const REP_APP = { tv: 'TV', android: 'Telefono Android', ios: 'iPhone / iPad', appletv: 'Apple TV' };
const REP_CAT = { playback: 'Riproduzione', crash: 'Chiusura improvvisa', epg: 'Guida TV', playlist: 'Playlist', premium: 'Premium', ui: 'Schermate', other: 'Altro' };
let repCurrent = null, repOffset = 0, repGiro = 0, repDettaglio = 0, repVoci = [];
CARICA.segnalazioni = d => { if (d && d.codice) openReport(d.codice); else repMostraDettaglio(false); loadReports(repOffset); };
ACTIONS.riprovaSegnalazioni = () => loadReports(repOffset);
ACTIONS.riprovaRegistro = d => openReport(d.code || repChiesto);
ACTIONS.apriSegnalazione = d => { if (paginaOra === 'segnalazioni') { history.pushState({ p: 'segnalazioni', dati: { codice: d.code } }, '', '#segnalazioni'); openReport(d.code); } else vai('segnalazioni', { dati: { codice: d.code } }); };
ACTIONS.chiudiSegnalazione = () => { repChiudi(); vai('segnalazioni', { storia: 'sostituisci' }); };
ACTIONS.pagineSegnalazioni = d => { loadReports(Number(d.o)); el('rep-lista').scrollIntoView({ block: 'nearest' }); };
ACTIONS.azzeraSegnalazioni = () => { ['rep-q', 'rep-app', 'rep-cat'].forEach(id => { el(id).value = ''; }); loadReports(0); };
/** Avviso breve nell'elenco: il registro c'e' davvero? Righe dal server nuovo, altrimenti solo la dimensione. */
function repSegno(r) {
    if (!r.log_bytes) return stato('av', 'Registro mancante');
    if (r.log_bytes < 1500 && !(r.log_righe > 15)) return stato('av', 'Quasi vuoto');
    return r.log_bytes >= 235_000 ? stato('ne', 'Registro tagliato') : '';
}
async function loadReports(offset) {
    repOffset = offset; const mio = ++repGiro, box = el('rep-lista'), v = id => el(id).value.trim();
    box.innerHTML = `<div style="padding:12px">${caricando()}</div>`; el('rep-pages').innerHTML = '';
    const { ok, data } = await api('admin/reports-list', { session_token: session, q: v('rep-q'), app: v('rep-app'), category: v('rep-cat'), limit: REP_PAGE, offset });
    if (mio !== repGiro) return;
    if (!ok) { box.innerHTML = `<div style="padding:12px">${erroreHtml(data.error, 'riprovaSegnalazioni')}</div>`; return; }
    repVoci = data.items || []; const total = data.total || 0, filtri = v('rep-q') || v('rep-app') || v('rep-cat');
    if (!repVoci.length && offset > 0) return loadReports(0);
    box.innerHTML = repVoci.length ? `<ul class="lista">${repVoci.map(r => `<li><button type="button" data-act="apriSegnalazione" data-code="${esc(r.code)}"><span class="r1"><span>${esc(REP_APP[r.app] || r.app)} ${esc(r.app_version || '')} · ${esc(REP_CAT[r.category] || r.category)}</span><span class="num">${esc(quando(r.created_at))}</span></span><span class="nota">${r.note ? esc(r.note) : '<span class="m">Senza nota</span>'}</span><span class="r1"><span class="cod">${esc(r.code)}</span>${repSegno(r)}</span></button></li>`).join('')}</ul>`
        : vuoto(filtri ? 'Nessuna segnalazione trovata' : 'Nessuna segnalazione', filtri ? 'Nessuna corrisponde ai filtri scelti.' : 'Negli ultimi 30 giorni nessun cliente ha segnalato problemi.', filtri ? '<button type="button" class="b" data-act="azzeraSegnalazioni">Togli i filtri</button>' : '', 'segn');
    if (total > REP_PAGE) el('rep-pages').innerHTML = `<span class="m num">Da ${offset + 1} a ${Math.min(offset + REP_PAGE, total)} di ${total}</span><span class="azioni"><button type="button" class="b s" data-act="pagineSegnalazioni" data-o="${Math.max(0, offset - REP_PAGE)}"${offset ? '' : ' disabled'}>${ic('sx')}Indietro</button><button type="button" class="b s" data-act="pagineSegnalazioni" data-o="${offset + REP_PAGE}"${offset + REP_PAGE < total ? '' : ' disabled'}>Avanti${ic('dx')}</button></span>`;
    repSegnaScelta();
    if (!repCurrent && !repChiesto && window.innerWidth > 860 && repVoci.length) openReport(repVoci[0].code, false);   // sul computer il riquadro di destra non resta vuoto
}
function repSegnaScelta() { document.querySelectorAll('#rep-lista [data-code]').forEach(b => { if (b.dataset.code === repChiesto) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); }
function repMostraDettaglio(si) { el('rep-detail').hidden = !si; el('rep-niente').hidden = si; el('pag-segnalazioni').classList.toggle('aperta', si); }
function repChiudi() { repCurrent = null; repChiesto = null; repDettaglio++; el('rep-d-log').textContent = ''; repMostraDettaglio(false); repSegnaScelta(); }
let repChiesto = null;
/** scelta: true = l'ha aperta la persona (si segna come vista e, sul telefono, prende tutta la pagina) */
async function openReport(code, scelta = true) {
    const mio = ++repDettaglio; repChiesto = code; repSegnaScelta();
    el('rep-d-title').textContent = `Segnalazione ${code}`; el('rep-d-meta').innerHTML = `<div style="grid-column:1/-1">${caricando(3)}</div>`; el('rep-d-lettura').hidden = true; el('rep-d-warn').hidden = true; el('rep-d-coperte').hidden = true; repCurrent = null; repPulsanti(false);
    if (scelta) { repMostraDettaglio(true); if (window.innerWidth <= 860) window.scrollTo(0, 0); } else { el('rep-detail').hidden = false; el('rep-niente').hidden = true; }
    const { ok, data } = await api('admin/report-detail', { session_token: session, code });
    if (mio !== repDettaglio) return;
    if (!ok) { el('rep-d-meta').innerHTML = `<div style="grid-column:1/-1">${erroreHtml(data.error, 'riprovaRegistro')}</div>`; return; }
    const r = repCurrent = data.report, e = repEsame(r.log);
    el('rep-d-title').textContent = r.note || 'Segnalazione senza nota';
    el('rep-d-meta').innerHTML = voceDato('Ricevuta', esc(quando(r.created_at)), 'ora svizzera') + voceDato('App', esc(`${REP_APP[r.app] || r.app} ${r.app_version || ''}${r.build ? ' (' + r.build + ')' : ''}`)) + voceDato('Dispositivo', esc([r.device_model, r.os_version].filter(Boolean).join(', ')) || 'non indicato')
        + voceDato('Codice del cliente', `<span class="cod">${esc(r.code)}</span>`) + voceDato('Tipo e lingua', esc([REP_CAT[r.category] || r.category, r.lang].filter(Boolean).join(', '))) + voceDato('Si cancella il', esc(dataIt(r.expires_at)));
    el('rep-d-righe').textContent = `${e.righe} righe${e.prima ? `, dalle ${e.prima} alle ${e.ultima} (orologio del dispositivo)` : ''}`;
    const w = el('rep-d-warn'), t = REP_AVVISO[e.stato]; w.hidden = !t; w.querySelector('div').textContent = t || '';
    el('rep-d-coperte').hidden = !r.scrubbed; el('rep-d-coperte').querySelector('summary').textContent = `${pl(r.scrubbed || 0, 'parte tolta', 'parti tolte')} dal server per privacy`;
    el('rep-d-coperte').querySelector('p').textContent = `Il filtro copre tutto quello che somiglia a un dato personale. Se sono dati veri (indirizzi, e-mail, chiavi) va corretto il filtro dell'app, versione ${r.app_version || '?'}; a volte copre anche testi innocui come "login: ok".`;
    el('rep-d-lettura').hidden = !r.log; el('rep-d-cerca').value = ''; el('rep-d-errori').checked = false;
    repMostra(); repPulsanti(true); if (scelta) { notificaVista('segnalazione:' + r.code); if (window.innerWidth <= 860) el('rep-d-title').focus({ preventScroll: true }); }
}
function repPulsanti(si) { ['rep-d-copy', 'rep-d-dl', 'rep-d-del', 'rep-d-fondo'].forEach(id => { el(id).disabled = !si; }); }
function repTesta() { const r = repCurrent; return `BurgTV segnalazione ${r.code}\n${REP_APP[r.app] || r.app} ${r.platform || ''} · versione ${r.app_version || '?'}${r.build ? ' (' + r.build + ')' : ''} · ${r.device_model || '?'} · ${r.os_version || '?'} · lingua ${r.lang || '?'} · ${REP_CAT[r.category] || r.category}\nRicevuta il ${dataOra(r.created_at)} (ora svizzera)${r.note ? `\nNota del cliente: ${r.note}` : ''}`; }
function repTutto() { return `${repTesta()}\n\n${repCurrent.log || '(registro mancante)'}`; }
el('rep-d-copy').addEventListener('click', async () => {
    if (!repCurrent) return;
    try { await navigator.clipboard.writeText(repTutto()); fatto('Copiato: intestazione e registro.'); } catch (_) { fatto('Copia non riuscita: usa Scarica.', 'er'); }
});
el('rep-d-dl').addEventListener('click', () => { if (repCurrent) scaricaFile(new Blob([repTutto()], { type: 'text/plain;charset=utf-8' }), `burgtv-${repCurrent.code}.txt`); });
el('rep-d-fondo').addEventListener('click', () => { const l = el('rep-d-log'); l.scrollTop = l.scrollHeight; });
el('rep-d-del').addEventListener('click', async () => {
    const r = repCurrent; if (!r) return;
    if (!await azione({ titolo: 'Eliminare la segnalazione?', testo: `Codice ${r.code}. Il registro si perde: se serve, scaricalo prima.`, codice: false, ok: 'Elimina', pericolo: true, fai: () => api('admin/report-delete', { session_token: session, code: r.code }) })) return;
    repChiudi(); loadReports(repOffset); fatto('Segnalazione eliminata.');
});
let repTimer = null;
el('rep-q').addEventListener('input', () => { clearTimeout(repTimer); repTimer = setTimeout(() => loadReports(0), 300); });
['rep-app', 'rep-cat'].forEach(id => el(id).addEventListener('change', () => loadReports(0)));
