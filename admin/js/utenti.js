// ===== users list =====
let searchTimer = null;
let usersPage = 0, usersPageSize = 25, usersSortBy = 'created_at', usersSortDir = 'desc';
function searchUsers() {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => loadUsers(document.getElementById('users-search').value), 250);
}
function clearUserFilters() {
    document.getElementById('users-plan-filter').value = '';
    document.getElementById('users-status-filter').value = '';
    document.getElementById('users-source-filter').value = ''; document.getElementById('users-expiring').checked = false;
    document.getElementById('users-search').value = '';
    loadUsers('');
}
ACTIONS.riprovaUtenti = () => loadUsers(document.getElementById('users-search').value, true);
let usersReq = 0;   // 31/10: solo l'ultima ricerca aggiorna la tabella (prima risposte in ordine sbagliato)
function usersFilters() {
    return {
        plan_filter: (document.getElementById('users-plan-filter')||{}).value || null,
        status_filter: (document.getElementById('users-status-filter')||{}).value || null,
        source_filter: (document.getElementById('users-source-filter')||{}).value || null,
        expiring_days: (document.getElementById('users-expiring')||{}).checked ? 30 : null,
    };
}
async function loadUsers(q, keepPage=false) {
    if (!keepPage) usersPage = 0;
    const my = ++usersReq;
    document.getElementById('users-tbody').innerHTML = '<tr><td colspan="7">…</td></tr>';
    const { ok, data } = await api('admin/users-list', { session_token: session, search: q, page: usersPage, page_size: usersPageSize, ...usersFilters(), sort_by: usersSortBy, sort_dir: usersSortDir });
    if (my !== usersReq) return;
    if (!ok) { document.getElementById('users-tbody').innerHTML = erroreHtml(data.error, 'riprovaUtenti', 7); document.getElementById('users-count').textContent = ''; document.getElementById('users-pagination').innerHTML = ''; return; }
    document.getElementById('users-count').textContent = `${data.total} clienti`;
    renderUsersSortArrows();
    if (!data.rows || data.rows.length === 0) {
        if (usersPage > 0 && data.total > 0) { usersPage = 0; return loadUsers(q, true); }
        document.getElementById('users-tbody').innerHTML = '<tr><td colspan="7">Nessun risultato</td></tr>';
        renderUsersPagination(data.total || 0);
        return;
    }
    document.getElementById('users-tbody').innerHTML = data.rows.map(r=>{
        const st = r.plan_status;
        const cls = st === 'active' ? 'success' : st === 'past_due' ? 'warn' : 'err';
        const plan = r.plan ? `<span class="tag ${cls}">${esc(PLAN_IT[r.plan] || r.plan)}</span>${st && st !== 'active' ? ` <span class="tag warn">${esc(STATUS_IT[st] || st)}</span>` : ''}`
                            : `<span class="tag err">Nessuna licenza attiva</span>`;
        const account = r.has_account ? '' : ' <span class="tag" title="Ha una licenza ma non un account (cliente storico): si gestisce lo stesso">senza account</span>';
        return `<tr class="clickable" data-act="openUser" data-email="${esc(r.email)}"><td>${esc(r.email)}${account}</td><td>${plan}</td><td style="font-size:12px">${esc(sourceIt(r.source))}</td><td style="font-size:12px">${esc(zh(r.expires_at, false) || '—')}</td><td>${esc(r.licenses_active)}/${esc(r.licenses)}</td><td>${esc(r.devices)}</td><td style="font-size:12px">${esc(zh(r.created_at, false))}</td></tr>`;
    }).join('');
    renderUsersPagination(data.total || 0);
}

// Ordinamento colonne: clic sull'intestazione → alterna ▲/▼ (server-side, whitelisted)
function sortUsers(col){
    if (usersSortBy === col) usersSortDir = (usersSortDir === 'asc') ? 'desc' : 'asc';
    else { usersSortBy = col; usersSortDir = (col === 'email') ? 'asc' : 'desc'; }
    loadUsers(document.getElementById('users-search').value); // torna a pagina 0
}
function renderUsersSortArrows(){
    ['email','licenses','devices','created_at','expires_at'].forEach(c=>{
        const sp = document.getElementById('sa-'+c);
        if (sp) sp.textContent = (usersSortBy === c) ? (usersSortDir === 'asc' ? '▲' : '▼') : '';
    });
}
function gotoUsersPage(p){ usersPage = p; loadUsers(document.getElementById('users-search').value, true); }
function renderUsersPagination(total){
    const el = document.getElementById('users-pagination');
    if (!el) return;
    const totalPages = Math.max(1, Math.ceil(total / usersPageSize));
    if (usersPage >= totalPages) usersPage = totalPages - 1;
    const cur = usersPage + 1;
    const from = total === 0 ? 0 : usersPage * usersPageSize + 1;
    const to = Math.min(total, (usersPage + 1) * usersPageSize);
    el.innerHTML = `
        <button class="secondary small" ${usersPage<=0?'disabled':''} onclick="gotoUsersPage(${usersPage-1})">← Prec</button>
        <span style="color:var(--muted)">${from}–${to} di ${total} · pag. ${cur}/${totalPages}</span>
        <button class="secondary small" ${cur>=totalPages?'disabled':''} onclick="gotoUsersPage(${usersPage+1})">Succ →</button>`;
}
