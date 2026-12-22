// Elenco dei clienti: ricerca, scelte rapide, altri filtri, ordine e pagine. Tutto si calcola sul server.
let searchTimer = null, usersPage = 0, usersPageSize = 25, usersSortBy = 'created_at', usersSortDir = 'desc', usersReq = 0, usersGruppo = 'tutti';
/** Scelte rapide. "server": come si chiedono al server di oggi; senza, serve quello nuovo (filtro "gruppo", sullo stato di ADESSO). */
const GRUPPI = [['tutti', 'Tutti', {}], ['pagata', 'Pagati', null], ['regalo', 'Regalati', { source: 'manuale_regalo' }], ['prova', 'In prova', { source: 'prova' }], ['ritardo', 'Pagamento in ritardo', { status: 'past_due' }],
    ['scadono', 'Scadono entro 30 giorni', { expiring: true }], ['altro', 'Dati a mano, altro motivo o nessuno', null], ['nessuna', 'Senza Premium', null], ['bloccati', 'Bloccati', null]];
const COLONNE = [['email', 'Cliente'], [null, 'Stato'], [null, 'Come lo ha'], ['expires_at', 'Scade o si rinnova'], ['devices', 'Dispositivi'], ['licenses', 'Licenze attive'], ['created_at', 'Registrato']];
CARICA.clienti = d => {
    if (d && d.gruppo) scegliGruppo(d.gruppo, false);
    usersScelte(); loadUsers(el('users-search').value, true);
};
function searchUsers() { clearTimeout(searchTimer); searchTimer = setTimeout(() => loadUsers(el('users-search').value), 250); }
function clearUserFilters() {
    usersGruppo = 'tutti'; usersAzzeraScelte(); el('users-search').value = ''; usersScelte(); loadUsers('');
}
function usersAzzeraScelte() { ['users-plan-filter', 'users-status-filter', 'users-source-filter'].forEach(id => { el(id).value = ''; }); el('users-expiring').checked = false; }
function scegliGruppo(g, carica = true) {
    usersGruppo = g; usersAzzeraScelte();
    const s = (GRUPPI.find(x => x[0] === g) || [])[2];
    if (SERVER_NUOVO !== true && s) { el('users-source-filter').value = s.source || ''; el('users-status-filter').value = s.status || ''; el('users-expiring').checked = !!s.expiring; }
    if (carica) { usersScelte(); loadUsers(el('users-search').value); }
}
async function usersScelte() {
    const disegna = n => {
        const attivo = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.g : null;
        const visibili = GRUPPI.filter(g => (SERVER_NUOVO === true || g[2]) && (g[0] !== 'altro' || usersGruppo === 'altro' || n && n.altro > 0));   // "altro" solo se c'e' qualcuno: con lui la somma dei pulsanti torna
        el('users-scelte').innerHTML = visibili.map(([k, t]) => `<button type="button" data-act="gruppoClienti" data-g="${k}" aria-pressed="${usersGruppo === k}">${t}${n && n[k] !== undefined ? ` <span class="num">${fmtNum(n[k])}</span>` : ''}</button>`).join('') + (SERVER_NUOVO === false ? `<small style="align-self:center">Pagati, Senza Premium e Bloccati: ${SERVE_SERVER}.</small>` : '');
        if (attivo) { const b = el('users-scelte').querySelector(`[data-g="${attivo}"]`); if (b) b.focus({ preventScroll: true }); }
    };
    disegna(null);
    const r = await numeriServer(30); if (r.ok) disegna(r.data.clienti.gruppi); else disegna(null);
}
ACTIONS.gruppoClienti = d => scegliGruppo(d.g);
ACTIONS.azzeraFiltri = clearUserFilters;
ACTIONS.riprovaUtenti = () => loadUsers(el('users-search').value, true);
function usersFilters() {
    return { plan_filter: el('users-plan-filter').value || null, status_filter: el('users-status-filter').value || null, source_filter: el('users-source-filter').value || null,
        expiring_days: el('users-expiring').checked ? 30 : null, ...(SERVER_NUOVO === true && usersGruppo !== 'tutti' ? { gruppo: usersGruppo } : {}) };
}
function usersFiltrato() { const f = usersFilters(); return !!(el('users-search').value.trim() || usersGruppo !== 'tutti' || Object.values(f).some(Boolean)); }
/** Stato di ADESSO del cliente, sempre con la parola */
function clienteStato(r) {
    if (r.bloccato) return stato('er', 'Bloccato');
    const finita = r.scaduta || (['active', 'past_due'].includes(r.plan_status) && r.expires_at && new Date(r.expires_at) <= new Date() ? r.expires_at : null);   // scaduta, in attesa del lavoro notturno
    if (finita && r.ritardo && !r.plan) return stato('av', 'Pagamento in ritardo') + `<br><small>periodo finito il ${esc(dataIt(finita))}</small>`;
    if (finita && (!r.plan || r.scaduta === undefined)) return stato('ne', 'Scaduta il ' + esc(dataIt(finita)));
    if (!r.plan) return stato('ne', 'Senza Premium');
    if (r.plan_status === 'past_due') return stato('av', 'Pagamento in ritardo');
    return (gruppoFonte(r.source) === 'prova' ? stato('ok', 'In prova') : stato('ok', 'Premium attivo')) + (r.ritardo ? '<br>' + stato('av', 'Altro pagamento in ritardo') : '') + (r.bloccato === undefined ? '<br><small>blocco non controllato</small>' : '');
}
async function loadUsers(q, keepPage = false) {
    if (!keepPage) usersPage = 0;
    const my = ++usersReq, tb = el('users-tbody'), pag = el('users-pag');
    usersTesta(); tb.innerHTML = caricandoRighe(7); pag.hidden = true;
    if (SERVER_NUOVO === null) await serverCapace();   // serve sapere quali filtri capisce il server
    if (my !== usersReq) return;
    if (SERVER_NUOVO === null && usersGruppo !== 'tutti' && !(GRUPPI.find(g => g[0] === usersGruppo) || [])[2]) { tb.innerHTML = erroreHtml('Non si sa quale server risponde, quindi questo filtro non si può usare adesso.', 'riprovaUtenti', 7); return; }
    // il server di oggi non dice chi e' bloccato: si legge a parte, e se non risponde lo si scrive riga per riga
    const blocchi = SERVER_NUOVO === true ? null : api('admin/premium-bans-list', { session_token: session });
    const { ok, data } = await api('admin/users-list', { session_token: session, search: q, page: usersPage, page_size: usersPageSize, ...usersFilters(), sort_by: usersSortBy, sort_dir: usersSortDir });
    if (my !== usersReq) return;   // solo l'ultima ricerca aggiorna la tabella
    if (!ok) { tb.innerHTML = erroreHtml(data.error, 'riprovaUtenti', 7); return; }
    const rows = data.rows || [], total = data.total || 0;
    if (blocchi) { const b = await blocchi; if (my !== usersReq) return; if (b.ok && Array.isArray(b.data.accounts)) { const s = new Set(b.data.accounts.filter(a => !a.scaduto).map(a => a.email)); rows.forEach(r => { if (r.bloccato === undefined) r.bloccato = s.has(String(r.email).toLowerCase()); }); } }
    if (!rows.length && usersPage > 0) { usersPage = 0; return loadUsers(q, true); }
    if (!rows.length) {
        const f = usersFiltrato();
        tb.innerHTML = `<tr><td colspan="7">${vuoto(f ? 'Nessun cliente trovato' : 'Ancora nessun cliente', f ? 'Nessun cliente corrisponde alla ricerca e ai filtri.' : 'Il primo comparirà qui dopo la registrazione.', f ? '<button type="button" class="b" data-act="azzeraFiltri">Togli ricerca e filtri</button>' : '', 'cerca')}</td></tr>`;
        return;
    }
    tb.innerHTML = rows.map(r => `<tr class="cl"><td class="lu"><a class="em" href="#cliente" data-act="openUser" data-email="${esc(r.email)}">${esc(r.email)}</a>${r.has_account ? '' : ' <span class="tag" title="Ha una licenza ma non un account: cliente storico, si gestisce lo stesso">senza account</span>'}</td>
        <td>${clienteStato(r)}</td><td data-l="Come lo ha"${r.source ? '' : ' class="vn"'}>${r.source ? esc(sourceIt(r.source)) : '<span class="m">nessuno</span>'}</td>
        <td data-l="Scade" class="num${r.expires_at ? '' : ' vn'}">${r.expires_at ? esc(dataIt(r.expires_at)) : r.plan ? '<span class="m">mai</span>' : ''}</td><td data-l="Dispositivi" class="num">${esc(r.devices)} ${r.licenses_active > 1 ? `su ${esc(r.licenses_active)} licenze` : 'di 5'}</td>
        <td data-l="Licenze" class="num">${esc(r.licenses_active)} su ${esc(r.licenses)}</td><td data-l="Registrato" class="num">${esc(dataIt(r.created_at)) || '<span class="m">non noto</span>'}</td></tr>`).join('');
    usersPagine(total);
}
function usersTesta() {
    el('users-testa').innerHTML = COLONNE.map(([k, t]) => !k ? `<th scope="col">${t}</th>` : `<th scope="col" aria-sort="${usersSortBy === k ? (usersSortDir === 'asc' ? 'ascending' : 'descending') : 'none'}"><button type="button" data-act="ordinaClienti" data-k="${k}">${t}${usersSortBy === k ? ic(usersSortDir === 'asc' ? 'su' : 'giu') : ''}</button></th>`).join('');
    el('users-ordina').value = usersSortBy;
}
ACTIONS.ordinaClienti = d => {
    if (usersSortBy === d.k) usersSortDir = usersSortDir === 'asc' ? 'desc' : 'asc';
    else { usersSortBy = d.k; usersSortDir = d.k === 'email' || d.k === 'expires_at' ? 'asc' : 'desc'; }
    loadUsers(el('users-search').value); const b = el('users-testa').querySelector(`[data-k="${d.k}"]`); if (b) b.focus();
};
function usersPagine(total) {
    const da = usersPage * usersPageSize + 1, a = Math.min(total, (usersPage + 1) * usersPageSize);
    el('users-pag').hidden = false; el('users-count').textContent = `Da ${da} a ${a} di ${total}`;
    el('users-pagination').innerHTML = `<button type="button" class="b s" data-act="paginaClienti" data-p="${usersPage - 1}"${usersPage ? '' : ' disabled'}>${ic('sx')}Indietro</button><button type="button" class="b s" data-act="paginaClienti" data-p="${usersPage + 1}"${a < total ? '' : ' disabled'}>Avanti${ic('dx')}</button>`;
}
ACTIONS.paginaClienti = d => { usersPage = Number(d.p); loadUsers(el('users-search').value, true); el('users-tbody').closest('.riq').scrollIntoView({ block: 'start' }); };
ACTIONS.esportaClienti = () => exportUsersCSV();
el('users-search').addEventListener('input', searchUsers);
el('users-pagesize').addEventListener('change', e => { usersPageSize = Number(e.target.value); loadUsers(el('users-search').value); });
el('users-ordina').addEventListener('change', e => { usersSortBy = e.target.value; usersSortDir = /email|expires/.test(usersSortBy) ? 'asc' : 'desc'; loadUsers(el('users-search').value); });
['users-plan-filter', 'users-status-filter', 'users-source-filter', 'users-expiring'].forEach(id => el(id).addEventListener('change', () => { usersGruppo = 'tutti'; usersScelte(); loadUsers(el('users-search').value); }));
