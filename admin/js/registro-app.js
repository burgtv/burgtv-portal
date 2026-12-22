// Lettura del registro di una segnalazione: righe numerate, ricerca con precedente e successiva, solo errori e avvisi.
// Il registro arriva dalle app: e' testo non fidato, si scrive SOLO con textContent.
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
    mancante: 'REGISTRO MANCANTE. L\'app ha mandato la segnalazione senza nessuna riga: qui non c\'è niente da leggere. Chiedi al cliente di riaprire l\'app, rifare il problema e mandarne un\'altra. Se con questa versione succede sempre, è un difetto dell\'app.',
    intestazione: 'SOLO INTESTAZIONE. Ci sono versione e impostazioni, ma nessuna riga di quello che è successo. Chiedi al cliente di rifare il problema e mandarne un\'altra. Se con questa versione succede sempre, è un difetto dell\'app.',
    tagliato: 'REGISTRO TAGLIATO. È arrivato alla dimensione massima: le righe più vecchie probabilmente mancano.',
};
let repTrovate = [], repDove = 0;
const REP_ERR = /\b(error|errore|exception|fatal|fail(ed|ure)?|crash|timeout|denied|HTTP [45]\d\d)\b|\bE\//i, REP_WARN = /\b(warn(ing)?|avviso)\b|\bW\//i;
function repMostra() {
    const pre = el('rep-d-log'), cerca = el('rep-d-cerca').value.trim().toLowerCase(), solo = el('rep-d-errori').checked;
    pre.textContent = ''; repTrovate = []; repDove = 0;
    if (!repCurrent || !repCurrent.log) { repConta(); return; }
    const pezzo = document.createDocumentFragment(); let errori = 0, avvisi = 0;
    String(repCurrent.log).split('\n').forEach((t, i) => {
        const er = REP_ERR.test(t), av = !er && REP_WARN.test(t); if (er) errori++; if (av) avvisi++;
        if (solo && !er && !av) return;
        const d = document.createElement('div'); d.className = 'rep-riga' + (er ? ' rep-errore' : av ? ' rep-avviso' : ''); d.dataset.n = i + 1;
        const k = cerca ? t.toLowerCase().indexOf(cerca) : -1;
        if (k < 0) d.textContent = t || ' ';
        else { const m = document.createElement('mark'); m.textContent = t.slice(k, k + cerca.length); d.append(t.slice(0, k), m, t.slice(k + cerca.length)); repTrovate.push(d); }
        pezzo.append(d);
    });
    pre.append(pezzo); if (!pre.childNodes.length) pre.textContent = 'Nessuna riga con errori o avvisi.';
    el('rep-d-conto').textContent = `${pl(errori, 'errore', 'errori')}, ${pl(avvisi, 'avviso', 'avvisi')}`;
    repConta(); repVai(0);
}
function repConta() { el('rep-d-conta').textContent = el('rep-d-cerca').value.trim() ? (repTrovate.length ? `${repDove + 1} di ${repTrovate.length}` : 'Nessun risultato') : ''; }
function repVai(passo) {
    if (!repTrovate.length) return;
    repTrovate[repDove].classList.remove('rep-qui');
    repDove = (repDove + passo + repTrovate.length) % repTrovate.length;
    const r = repTrovate[repDove], pre = el('rep-d-log'); r.classList.add('rep-qui'); pre.scrollTop = r.offsetTop - pre.clientHeight / 2; repConta();
}
let repCercaT = null;
el('rep-d-cerca').addEventListener('input', () => { clearTimeout(repCercaT); repCercaT = setTimeout(repMostra, 250); });
el('rep-d-cerca').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); repVai(e.shiftKey ? -1 : 1); } });
el('rep-d-prec').addEventListener('click', () => repVai(-1)); el('rep-d-succ').addEventListener('click', () => repVai(1));
el('rep-d-errori').addEventListener('change', repMostra);
