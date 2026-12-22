// ===== dashboard =====
ACTIONS.riprovaDashboard = () => loadStats();
async function loadStats() {
    document.getElementById('stats-grid').innerHTML = '<div class="stat">…</div>';
    const { ok, data } = await api('admin/stats', { session_token: session });
    if (!ok) { document.getElementById('stats-grid').innerHTML = erroreHtml(data.error, 'riprovaDashboard'); document.getElementById('licenses-breakdown').innerHTML = ''; return; }
    const u = data.users || {};
    document.getElementById('stats-grid').innerHTML = `
      <div class="stat"><div class="lbl">Utenti</div><div class="val">${u.n||0}</div><div class="sub">${u.with_pwd||0} con password</div></div>
      <div class="stat"><div class="lbl">Accessi clienti validi</div><div class="val">${data.active_sessions||0}</div><div class="sub">sito 24 ore, app fino a 10 anni</div></div>
      <div class="stat"><div class="lbl">Dispositivi</div><div class="val">${data.devices?.total||0}</div><div class="sub">${data.devices?.unique_id||0} univoci</div></div>
      <div class="stat"><div class="lbl">Codici TV creati 24h</div><div class="val">${(data.activations_last_24h||[]).reduce((s,r)=>s+r.n,0)}</div><div class="sub">${esc((data.activations_last_24h||[]).map(r=>r.status+':'+r.n).join(', ')||'-')}</div></div>
    `;
    const a = data.apple || {}, an = data.android || {}, it = data.ios_trials || {}, due = data.due || {};
    document.getElementById('stats-grid').insertAdjacentHTML('beforeend', `
      <div class="stat"><div class="lbl">iPhone/iPad Premium</div><div class="val">${esc(a.premium_attivi ?? 0)}</div><div class="sub">${esc(a.vendite ?? 0)} vendite vere · ${esc(a.regali ?? 0)} regali · ${esc(a.sandbox ?? 0)} Sandbox · ${esc(a.rimborsate ?? 0)} rimborsate</div></div>
      <div class="stat"><div class="lbl">Prove iOS</div><div class="val">${esc(it.totale ?? '—')}</div><div class="sub">${esc(it.ultimi_30g ?? 0)} negli ultimi 30 giorni</div></div>
      <div class="stat"><div class="lbl">Telefoni Android</div><div class="val">${esc(an.dispositivi ?? '—')}</div><div class="sub">${esc(an.attivi_30g ?? 0)} attivi in 30 giorni · ${esc(an.regalo_attivo ?? 0)} con regalo</div></div>
      <div class="stat"><div class="lbl">Da seguire</div><div class="val">${esc(due.da_seguire ?? '—')}</div><div class="sub">${esc(due.in_ritardo ?? 0)} in ritardo di pagamento · ${esc(due.scadono_30g ?? 0)} scadono entro 30 giorni${due.in_ritardo && due.scadono_30g ? ' (chi e\' in tutti e due si conta una volta)' : ''}</div></div>
    `);
    const bySrc = data.licenses_by_source || [];
    document.getElementById('licenses-breakdown').innerHTML = `<div class="table-wrap"><table><thead><tr><th>Stato</th><th>Fonte</th><th>Licenze TV</th></tr></thead><tbody>${
      bySrc.map(r=>`<tr class="clickable" data-act="filterUsers" data-plan="" data-status="${esc(r.status||'')}" data-source="${esc(r.source||'')}"><td>${esc(STATUS_IT[r.status] || r.status)}</td><td>${esc(sourceIt(r.source))}</td><td>${esc(r.n)}</td></tr>`).join('')
    }</tbody></table></div><p style="font-size:12px;color:var(--muted);margin-top:6px">Aggiornato alle ${esc(zh(new Date()))}. Le licenze "manuali" senza motivo sono quelle create prima del 31/10.</p>`;

}

ACTIONS.filterUsers = d => goUsersFiltered(d.plan, d.status, d.source);
// Click su riga della breakdown → switch a tab Utenti con i filtri pre-impostati.
function goUsersFiltered(planType, status, source) {
    const planSel = document.getElementById('users-plan-filter');
    const statSel = document.getElementById('users-status-filter');
    const srcSel = document.getElementById('users-source-filter');
    if (planSel) planSel.value = planType || '';
    if (statSel) statSel.value = status || '';
    if (srcSel) { srcSel.value = source || ''; if (source && srcSel.value !== source) srcSel.value = source.startsWith('manuale') ? 'manuale' : ''; }
    document.getElementById('users-search').value = '';
    showTab('users');   // carica una volta sola, con i filtri gia' impostati
}
