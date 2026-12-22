// Acquisti Apple: uno per riga, senza e-mail (Apple non la da'). Serve il server nuovo (rotta admin/apple-acquisti).
let aaGruppo = 'pagante', aaPagina = 0, aaGiro = 0;
const AA = [['pagante', 'Pagano'], ['prova', 'In prova'], ['regalo', 'Regali'], ['finito', 'Finiti'], ['tutti', 'Tutti']];
CARICA.acquisti = () => aaCarica();
ACTIONS.riprovaAcquisti = () => aaCarica();
ACTIONS.gruppoAcquisti = d => { aaGruppo = d.g; aaPagina = 0; aaCarica(); };
ACTIONS.paginaAcquisti = d => { aaPagina = Number(d.p); aaCarica(); };
function aaScelte(n) { el('aa-scelte').innerHTML = AA.map(([k, t]) => `<button type="button" data-act="gruppoAcquisti" data-g="${k}" aria-pressed="${aaGruppo === k}">${t}${n && n[k] !== undefined ? ` <span class="num">${fmtNum(n[k])}</span>` : ''}</button>`).join(''); }
async function aaCarica() {
    const mio = ++aaGiro, box = el('aa-elenco'); aaScelte(null); box.innerHTML = caricando();
    const r = await chiediNuovo('admin/apple-acquisti', { gruppo: aaGruppo, page: aaPagina });
    if (mio !== aaGiro) return;
    if (r.manca) { el('aa-scelte').innerHTML = ''; box.innerHTML = vuoto('Elenco non ancora disponibile', `L'elenco degli acquisti Apple si vede ${SERVE_SERVER}. Intanto un singolo cliente si trova in Assistenza, con il codice che legge nell'app.`, '<a class="b" href="#assistenza" data-vai="assistenza">Vai ad Assistenza</a>', 'info'); return; }
    if (!r.ok) { box.innerHTML = erroreHtml(r.error, 'riprovaAcquisti'); return; }
    const d = r.data, tot = d.total, a = Math.min(tot, (aaPagina + 1) * d.page_size); aaScelte(d.conti);
    const st = x => x.bloccato ? stato('er', 'Bloccato') : x.gruppo === 'pagante' ? stato('ok', 'Paga') : x.gruppo === 'prova' ? stato('ok', 'In prova') : x.gruppo === 'regalo' ? stato('ok', 'Regalo') : stato('ne', x.rimborsato ? 'Rimborsato' : 'Finito');
    box.innerHTML = !d.rows.length ? vuoto('Nessun acquisto', 'Nessun acquisto Apple in questo gruppo.') : `<table class="sc"><caption class="nas">Acquisti Apple</caption><thead><tr><th scope="col">Codice nell'app</th><th scope="col">Stato</th><th scope="col">Piano</th><th scope="col">Scade o si rinnova</th><th scope="col">Dispositivi</th><th scope="col">Primo acquisto</th><th scope="col">Numero dell'acquisto Apple</th></tr></thead><tbody>${d.rows.map(x => `<tr>
        <td><b class="cod">${esc(x.codici.join(', ') || 'non noto')}</b></td><td>${st(x)}</td><td data-l="Piano">${esc(PLAN_IT[x.piano] || x.piano)}</td><td data-l="Scade" class="num">${x.scade ? esc(dataIt(x.scade)) : 'mai'}${x.disdetto ? '<br><small>non si rinnova</small>' : ''}</td><td data-l="Dispositivi" class="num">${esc(x.dispositivi)}</td><td data-l="Dal" class="num">${esc(dataIt(x.primo))}</td><td data-l="Numero" class="cod">${esc(x.numero || '')}</td></tr>`).join('')}</tbody></table>
        <div class="pag"><span class="m num">Da ${aaPagina * d.page_size + 1} a ${a} di ${tot}</span><div class="azioni"><button type="button" class="b s" data-act="paginaAcquisti" data-p="${aaPagina - 1}"${aaPagina ? '' : ' disabled'}>${ic('sx')}Indietro</button><button type="button" class="b s" data-act="paginaAcquisti" data-p="${aaPagina + 1}"${a < tot ? '' : ' disabled'}>Avanti${ic('dx')}</button></div></div>
        <p class="m">Per bloccarne uno: copia il numero dell'acquisto e vai in Sicurezza, Bloccati.</p>`;
}
