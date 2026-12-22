// ===== log =====
let logOffset = 0, logGiro = 0;
ACTIONS.riprovaLog = () => loadLog();
const LOG_PAGE = 100;
function logDettagli(t) { return t.length <= 240 ? esc(t) : `<details><summary>${esc(t.slice(0, 200))}…</summary>${esc(t)}</details>`; }
async function loadLog() {
    const tbody = document.getElementById('log-tbody');
    tbody.innerHTML = '<tr><td colspan="6">Caricamento…</td></tr>';
    const v = id => (document.getElementById(id) || {}).value || '';
    const body = { session_token: session, limit: LOG_PAGE, offset: logOffset, action: v('log-action') || undefined, q: v('log-q') || undefined,
                   admin_email: v('log-admin') || undefined, from: v('log-from') || undefined, to: v('log-to') || undefined,
                   include_views: !!(document.getElementById('log-views') || {}).checked };
    const mio = ++logGiro, { ok, data } = await api('admin/log', body);
    if (mio !== logGiro) return;
    if (!ok) { tbody.innerHTML = erroreHtml(data.error, 'riprovaLog', 6); return; }
    const sel = document.getElementById('log-action');
    if (sel && sel.options.length <= 1 && Array.isArray(data.actions)) {
        for (const a of data.actions) { const o = document.createElement('option'); o.value = a.action; o.textContent = `${a.action} (${a.n})`; sel.appendChild(o); }
    }
    const rows = data.rows || [];
    const total = data.total || 0;
    document.getElementById('log-info').textContent = total ? `${logOffset + 1}–${logOffset + rows.length} di ${total} · ora svizzera` : '';
    if (!rows.length) { tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:20px;color:var(--muted)">Nessuna azione con questi filtri</td></tr>'; return; }
    tbody.innerHTML = rows.map(r=>`
      <tr>
        <td style="font-family:monospace;font-size:12px;white-space:nowrap">${esc(zh(r.created_at))}</td>
        <td>${r.admin_email ? esc(r.admin_email) : '<span style="color:var(--muted)">(cliente / sistema)</span>'}</td>
        <td><span class="tag">${esc(r.action)}</span></td>
        <td>${r.target_email ? esc(r.target_email) : '<span style="color:var(--muted)">—</span>'}</td>
        <td style="font-size:11px;color:var(--muted);max-width:320px;word-break:break-word">${r.details ? logDettagli(JSON.stringify(r.details)) : ''}</td>
        <td style="font-family:monospace;font-size:12px">${esc(r.ip||'')}</td>
      </tr>`).join('') + (total > LOG_PAGE ? `<tr><td colspan="6" style="text-align:center">
        <button type="button" class="secondary small" style="width:auto" ${logOffset === 0 ? 'disabled' : ''} onclick="logOffset=Math.max(0,logOffset-LOG_PAGE);loadLog()">‹ Precedenti</button>
        <button type="button" class="secondary small" style="width:auto" ${logOffset + LOG_PAGE >= total ? 'disabled' : ''} onclick="logOffset+=LOG_PAGE;loadLog()">Successive ›</button></td></tr>` : '');
}
