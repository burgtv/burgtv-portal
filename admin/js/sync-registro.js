// Registro della sincronizzazione: ricerche e azioni fatte dal pannello (admin/log, solo le voci sync_*).
let syLogGiro = 0, syLogGruppo = null;
ACTIONS.syGroupLog = d => { syLoadLog(d.g); el('sez-sync').scrollIntoView({ block: 'start' }); };
ACTIONS.syTuttoLog = () => syLoadLog();
ACTIONS.riprovaSyLog = () => syLoadLog(syLogGruppo);
async function syLoadLog(group) {
    const box = el('sy-log'), mio = ++syLogGiro; syLogGruppo = group || null;
    el('sy-log-filter').textContent = group ? 'solo il gruppo ' + syShort(group) : '';
    box.innerHTML = caricando(3);
    let rows = [];
    const calls = group ? [api('admin/log', { session_token: session, q: group, limit: 100 })]
        : Object.keys(SY_ACT).map(a => api('admin/log', { session_token: session, action: a, limit: 50 }));
    const res = await Promise.all(calls);
    const bad = res.find(r => !r.ok);
    if (mio !== syLogGiro) return;
    if (bad) { box.innerHTML = erroreHtml(bad.data.error, 'riprovaSyLog'); return; }
    for (const r of res) rows.push(...(r.data.rows || []));
    rows = rows.filter(r => SY_ACT[r.action]).sort((a, b) => String(b.created_at).localeCompare(String(a.created_at))).slice(0, 60);
    if (!rows.length) { box.innerHTML = '<p class="m">Nessuna azione registrata.</p>'; return; }
    box.innerHTML = `<table class="sc"><caption class="nas">Registro della sincronizzazione</caption><thead><tr><th scope="col">Quando</th><th scope="col">Cosa</th><th scope="col">Su cosa</th><th scope="col">Motivo</th><th scope="col">Esito</th></tr></thead><tbody>${rows.map(r => {
        const d = (typeof r.details === 'string' ? logJson(r.details) : r.details) || {};
        const obj = r.action === 'sync_lookup' ? 'per ' + (SY_BY[d.by] || d.by || '?') + (d.support_code ? ' ' + d.support_code : r.target_email ? ' ' + r.target_email : '')
            : d.group ? 'gruppo ' + syShort(d.group) + (d.key_id ? ', dispositivo ' + syShort(d.key_id) : '') : d.support_code ? 'posto ' + d.support_code + (d.key_code ? ', chiave ' + d.key_code : '') : r.target_email || '';
        const esito = r.action === 'sync_lookup' ? pl(d.results ?? 0, 'gruppo', 'gruppi') : d.ok ? stato('ok', 'fatto') : stato('ne', 'non trovato');
        return `<tr><td class="num m">${esc(quando(r.created_at))}<br><small>${esc(r.admin_email || '')}</small></td><td><b>${esc(SY_ACT[r.action])}</b></td><td data-l="Su cosa" class="lu">${esc(obj)}</td><td data-l="Motivo"${d.reason ? '' : ' class="vn"'}>${esc(d.reason || '')}</td><td data-l="Esito">${esito}</td></tr>`;
    }).join('')}</tbody></table>`;
}
