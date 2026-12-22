// Segnalazioni dalle app (30/10/2026, rifatte il 22/12): orari svizzeri (A2), avviso quando il registro manca o e' tagliato (A5),
// ricerca dentro il registro, copia con esito. Il registro si mostra SOLO con textContent: arriva dalle app, e' testo non fidato.
const REP_PAGE = 25;
const REP_APP = { tv: 'TV', android: 'Android', ios: 'iPhone/iPad', appletv: 'Apple TV' };
const REP_CAT = { playback: 'Riproduzione', crash: 'Chiusura improvvisa', epg: 'Guida TV', playlist: 'Playlist', premium: 'Premium', ui: 'Schermate', other: 'Altro' };
let repCurrent = null, repOffset = 0, repGiro = 0;

/** Cosa c'e' davvero nel registro. Intestazione = righe con versione, playlist e impostazioni, prima di "---" (iPhone, Apple TV, TV).
 *  Le app tengono al massimo 200'000 caratteri o 256 KB togliendo le righe piu' vecchie: vicino al limite si avvisa. */
function repEsame(log) {
    const righe = String(log || '').split('\n'), sep = righe.slice(0, 200).map((r, i) => /^-{3,4}$/.test(r.trim()) ? i : -1).filter(i => i >= 0).pop();
    const intest = /^(BURGTV REPORT|SETTING |app=|playlists=|network=)/;
    const vere = righe.slice(sep === undefined ? 0 : sep + 1).filter(r => r.trim() && !intest.test(r) && !/^-{3,4}$/.test(r.trim()));
    const ore = vere.map(r => (r.match(/(?:\d{4}-\d{2}-\d{2}[T ])?\b\d{2}:\d{2}:\d{2}\b/) || [])[0]).filter(Boolean);
    const stato = !String(log || '').trim() ? 'mancante' : !vere.length ? 'intestazione' : (log.length >= 190_000 || new Blob([log]).size >= 235_000) ? 'tagliato' : 'ok';
    return { stato, righe: vere.length, prima: ore[0] || '', ultima: ore[ore.length - 1] || '' };
}
const REP_AVVISO = {
    mancante: 'REGISTRO MANCANTE: l\'app ha mandato la segnalazione senza nessuna riga. Il problema non si puo\' leggere da qui: serve una nuova segnalazione o chiedere al cliente.',
    intestazione: 'SOLO INTESTAZIONE: ci sono versione e impostazioni ma nessuna riga di quello che e\' successo nell\'app.',
    tagliato: 'REGISTRO TAGLIATO: e\' arrivato alla dimensione massima, le righe piu\' vecchie probabilmente mancano.',
};
function repRiassunto(r) {   // nell'elenco: righe dal server nuovo, altrimenti solo la dimensione
    if (!r.log_bytes) return '<span class="tag err">registro mancante</span>';
    const kb = r.log_bytes < 1024 ? `${r.log_bytes} byte` : `${Math.ceil(r.log_bytes / 1024)} KB`;
    const righe = r.log_righe != null ? ` · ${r.log_righe} righe` : '';
    return esc(kb + righe) + (r.log_bytes < 1500 && !(r.log_righe > 15) ? ' <span class="tag warn">quasi vuoto</span>' : '') + (r.log_bytes >= 235_000 ? ' <span class="tag warn">tagliato</span>' : '');
}
ACTIONS.riprovaSegnalazioni = () => loadReports(repOffset);
ACTIONS.apriSegnalazione = d => openReport(d.code);
async function loadReports(offset) {
    repOffset = offset;
    const mio = ++repGiro, tbody = document.getElementById('rep-tbody'), v = id => document.getElementById(id).value.trim();
    clearErr('rep-err');
    tbody.innerHTML = '<tr><td colspan="8">Caricamento…</td></tr>'; document.getElementById('rep-pages').innerHTML = '';
    const { ok, data } = await api('admin/reports-list', { session_token: session, q: v('rep-q'), app: v('rep-app'), category: v('rep-cat'), limit: REP_PAGE, offset });
    if (mio !== repGiro) return;
    if (!ok) { tbody.innerHTML = erroreHtml(data.error, 'riprovaSegnalazioni', 8); return; }
    tbody.innerHTML = (data.items || []).map(r => `
      <tr>
        <td><a href="#" data-act="apriSegnalazione" data-code="${esc(r.code)}" style="font-family:monospace">${esc(r.code)}</a></td>
        <td style="font-size:12px;white-space:nowrap">${esc(dataOra(r.created_at))}</td>
        <td>${esc(REP_APP[r.app] || r.app)}${r.platform ? ' <span style="color:var(--muted)">' + esc(r.platform) + '</span>' : ''}</td>
        <td style="font-size:12px">${esc(r.app_version || '')}${r.build ? ' (' + esc(r.build) + ')' : ''}</td>
        <td style="font-size:12px">${esc(r.device_model || '')}<br><span style="color:var(--muted)">${esc(r.os_version || '')}</span></td>
        <td><span class="tag">${esc(REP_CAT[r.category] || r.category)}</span></td>
        <td style="font-size:12px;max-width:260px;word-break:break-word">${esc((r.note || '').slice(0, 160))}</td>
        <td style="font-size:12px">${repRiassunto(r)}${r.scrubbed ? ` <span class="tag" title="Parti che il filtro del server ha coperto: dati personali o testi che ci somigliano (es. "login: ok")">coperte ${esc(r.scrubbed)}</span>` : ''}</td>
      </tr>`).join('') || '<tr><td colspan="8" style="text-align:center;padding:20px;color:var(--muted)">Nessuna segnalazione</td></tr>';
    const total = data.total || 0, info = document.createElement('span');
    info.textContent = total ? `${offset + 1}–${Math.min(offset + REP_PAGE, total)} di ${total} · ora svizzera` : ''; info.style.alignSelf = 'center';
    const mk = (label, off, dis) => { const b = document.createElement('button'); b.className = 'secondary small'; b.textContent = label; b.disabled = dis; b.addEventListener('click', () => loadReports(off)); return b; };
    document.getElementById('rep-pages').append(mk('‹ Precedenti', Math.max(0, offset - REP_PAGE), offset === 0), info, mk('Successive ›', offset + REP_PAGE, offset + REP_PAGE >= total));
}
let repDettaglio = 0;
async function openReport(code) {
    const mio = ++repDettaglio, { ok, data } = await api('admin/report-detail', { session_token: session, code });
    if (mio !== repDettaglio) return;
    if (!ok) { avviso(data.error); return; }
    const r = repCurrent = data.report, e = repEsame(r.log);
    document.getElementById('rep-d-title').textContent = `Segnalazione ${r.code}`;
    document.getElementById('rep-d-meta').textContent =
        `${REP_APP[r.app] || r.app} ${r.platform || ''} · versione ${r.app_version || '?'}${r.build ? ' (' + r.build + ')' : ''} · ${r.device_model || '?'} · ${r.os_version || '?'} · lingua ${r.lang || '?'} · ${REP_CAT[r.category] || r.category}` +
        `\nRicevuta il ${dataOra(r.created_at)} (ora svizzera) · si cancella il ${dataIt(r.expires_at)}` +
        `\nRegistro: ${e.righe} righe${e.prima ? `, dalle ${e.prima} alle ${e.ultima} (orologio del dispositivo)` : ''}` + (r.note ? `\nNota dell'utente: ${r.note}` : '');
    const box = document.getElementById('rep-d-warn'), testi = [];
    if (REP_AVVISO[e.stato]) testi.push(REP_AVVISO[e.stato]);
    if (r.scrubbed) testi.push(`Il server ha coperto ${r.scrubbed} parti che sembravano dati personali: se sono dati veri (indirizzi, email, chiavi) va corretto il filtro dell'app (versione ${r.app_version || '?'}); possono essere anche testi innocui come "login: ok".`);
    box.textContent = testi.join('\n'); box.style.whiteSpace = 'pre-line'; box.classList.toggle('show', testi.length > 0);
    document.getElementById('rep-d-cerca').value = ''; document.getElementById('rep-d-errori').checked = false; document.getElementById('rep-d-esito').textContent = '';
    repMostra();
    const d = document.getElementById('rep-detail'); d.style.display = ''; d.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
// ----- lettura del registro: righe numerate, ricerca con precedente/successiva, solo errori
let repTrovate = [], repDove = 0;
const REP_ERR = /\b(error|errore|exception|fatal|fail(ed|ure)?|crash|timeout|denied|HTTP [45]\d\d)\b|\bE\//i;
function repMostra() {
    const pre = document.getElementById('rep-d-log'), cerca = document.getElementById('rep-d-cerca').value.trim().toLowerCase(), soloErr = document.getElementById('rep-d-errori').checked;
    pre.textContent = ''; repTrovate = []; repDove = 0;
    const righe = String((repCurrent && repCurrent.log) || '').split('\n'), pezzo = document.createDocumentFragment();
    if (!repCurrent || !repCurrent.log) { pre.textContent = '(nessuna riga)'; repConta(); return; }
    righe.forEach((t, i) => {
        const errore = REP_ERR.test(t); if (soloErr && !errore) return;
        const d = document.createElement('div'); d.className = 'rep-riga' + (errore ? ' rep-errore' : ''); d.dataset.n = i + 1; d.textContent = t || ' ';
        if (cerca && t.toLowerCase().includes(cerca)) { d.classList.add('rep-trovata'); repTrovate.push(d); }
        pezzo.append(d);
    });
    pre.append(pezzo); if (!pre.childNodes.length) pre.textContent = '(nessuna riga con errori)';
    repConta(); repVai(0);
}
function repConta() { document.getElementById('rep-d-conta').textContent = document.getElementById('rep-d-cerca').value.trim() ? (repTrovate.length ? `${repDove + 1} di ${repTrovate.length}` : 'nessuna riga') : ''; }
function repVai(passo) {
    if (!repTrovate.length) return;
    repTrovate[repDove].classList.remove('rep-qui');
    repDove = (repDove + passo + repTrovate.length) % repTrovate.length;
    const el = repTrovate[repDove], pre = document.getElementById('rep-d-log');
    el.classList.add('rep-qui'); pre.scrollTop = el.offsetTop - pre.clientHeight / 2; repConta();
}
function repTutto() { return `BurgTV segnalazione ${repCurrent.code}\n${document.getElementById('rep-d-meta').textContent}\n\n${repCurrent.log || '(registro mancante)'}`; }
(function () {
    const $ = id => document.getElementById(id);
    let t = null;
    $('rep-search').addEventListener('click', () => loadReports(0));
    $('rep-q').addEventListener('keydown', e => { if (e.key === 'Enter') loadReports(0); });
    ['rep-app', 'rep-cat'].forEach(id => $(id).addEventListener('change', () => loadReports(0)));
    $('rep-d-cerca').addEventListener('input', () => { clearTimeout(t); t = setTimeout(repMostra, 250); });
    $('rep-d-cerca').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); repVai(e.shiftKey ? -1 : 1); } });
    $('rep-d-prec').addEventListener('click', () => repVai(-1)); $('rep-d-succ').addEventListener('click', () => repVai(1));
    $('rep-d-errori').addEventListener('change', repMostra);
    $('rep-d-close').addEventListener('click', () => { $('rep-detail').style.display = 'none'; $('rep-d-log').textContent = ''; repCurrent = null; repDettaglio++; });
    $('rep-d-copy').addEventListener('click', async () => {
        if (!repCurrent) return;
        try { await navigator.clipboard.writeText(repTutto()); $('rep-d-esito').textContent = 'Copiato, con l\'intestazione.'; }
        catch (_) { $('rep-d-esito').textContent = 'Copia non riuscita: usa "Scarica .txt".'; }
    });
    $('rep-d-dl').addEventListener('click', () => { if (repCurrent) scaricaFile(new Blob([repTutto()], { type: 'text/plain;charset=utf-8' }), `burgtv-${repCurrent.code}.txt`); });
    $('rep-d-del').addEventListener('click', async () => {
        const r = repCurrent; if (!r || !await askConfirm({ title: 'Elimina segnalazione', text: `Eliminare subito la segnalazione ${r.code}?`, ok: 'Elimina', danger: true })) return;
        const { ok, data } = await api('admin/report-delete', { session_token: session, code: r.code });
        if (!ok) { avviso(data.error); return; }
        $('rep-d-close').click(); loadReports(0);
    });
})();
