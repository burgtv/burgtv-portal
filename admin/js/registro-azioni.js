// Registro delle azioni: frasi in italiano, dettagli completi apribili, filtri e pagine (rotta admin/log).
let logOffset = 0, logGiro = 0; const LOG_PAGE = 100;
const LOG_CAMPI = { reason: 'motivo', device_name: 'dispositivo', new_name: 'nome nuovo', plan: 'piano', to_plan: 'piano nuovo', from: 'da', to: 'a', rows: 'righe', code: 'codice', support_code: 'codice', results: 'risultati', count: 'quanti', hours: 'ore', key: 'voce', value: 'valore', days: 'giorni', message: 'esito' };
ACTIONS.riprovaLog = () => loadLog();
ACTIONS.paginaLog = d => { logOffset = Number(d.o); loadLog(); el('sez-registro').scrollIntoView({ block: 'start' }); };
/** Riga breve con le voci che si capiscono, e tutto il resto apribile */
function logDettagli(d) {
    if (!d || typeof d !== 'object' || !Object.keys(d).length) return '';
    const breve = Object.entries(d).filter(([k, v]) => LOG_CAMPI[k] && v !== null && v !== '' && typeof v !== 'object').map(([k, v]) => `${LOG_CAMPI[k]}: ${v}`).join(' · ');
    return `${breve ? `<br><span class="m">${esc(truncate(breve, 160))}</span>` : ''}<details><summary>Tutti i dettagli</summary><span class="cod">${esc(JSON.stringify(d))}</span></details>`;
}
async function loadLog() {
    const tb = el('log-tbody'), v = id => el(id).value.trim(), mio = ++logGiro; tb.innerHTML = caricandoRighe(4); el('log-pag').innerHTML = ''; tb.dataset.pronto = '1';
    const { ok, data } = await api('admin/log', { session_token: session, limit: LOG_PAGE, offset: logOffset, action: v('log-action') || undefined, q: v('log-q') || undefined, admin_email: v('log-admin') || undefined, from: v('log-from') || undefined, to: v('log-to') || undefined, include_views: el('log-views').checked });
    if (mio !== logGiro) return;
    if (!ok) { tb.innerHTML = erroreHtml(data.error, 'riprovaLog', 4); return; }
    const sel = el('log-action'), rows = data.rows || [], total = data.total || 0;
    if (sel.options.length <= 1 && Array.isArray(data.actions)) sel.insertAdjacentHTML('beforeend', data.actions.map(a => `<option value="${esc(a.action)}">${esc(azioneIt(a.action))} (${esc(a.n)})</option>`).join(''));
    if (!rows.length) { tb.innerHTML = `<tr><td colspan="4">${vuoto('Nessuna azione', 'Niente con questi filtri.', '', 'cerca')}</td></tr>`; return; }
    tb.innerHTML = rows.map(r => `<tr><td class="num m">${esc(quando(r.created_at))}</td><td><div><b>${esc(azioneIt(r.action))}</b>${logDettagli(typeof r.details === 'string' ? logJson(r.details) : r.details)}</div></td><td data-l="Cliente" class="lu${r.target_email ? '' : ' vn'}">${r.target_email ? esc(r.target_email) : '<span class="m">nessuno</span>'}</td><td data-l="Chi"><div>${r.admin_email ? esc(r.admin_email) : 'Cliente o sistema'}${r.ip ? `<br><small class="cod">${esc(r.ip)}</small>` : ''}</div></td></tr>`).join('');
    el('log-pag').innerHTML = `<span class="m num">Da ${logOffset + 1} a ${logOffset + rows.length} di ${total}, ora svizzera</span>${total > LOG_PAGE ? `<span class="azioni"><button type="button" class="b s" data-act="paginaLog" data-o="${Math.max(0, logOffset - LOG_PAGE)}"${logOffset ? '' : ' disabled'}>${ic('sx')}Indietro</button><button type="button" class="b s" data-act="paginaLog" data-o="${logOffset + LOG_PAGE}"${logOffset + LOG_PAGE < total ? '' : ' disabled'}>Avanti${ic('dx')}</button></span>` : ''}`;
}
function logJson(t) { try { return JSON.parse(t); } catch (_) { return { testo: t }; } }
el('log-form').addEventListener('submit', ev => { ev.preventDefault(); logOffset = 0; loadLog(); });
['log-action', 'log-from', 'log-to', 'log-views'].forEach(id => el(id).addEventListener('change', () => { logOffset = 0; loadLog(); }));
