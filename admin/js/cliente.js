// Scheda del cliente: apertura e contenuto (22/12/2026).
// REGOLA: nessuna azione puo' partire su un cliente diverso da quello mostrato (A3). Prima, aprendo A (lento: il server chiede
// a Stripe) e poi B, la risposta di A arrivava dopo: titolo B, dati di A, pulsanti su B. Ora:
//  - ogni apertura ha un numero: si disegna solo la risposta dell'ultima, e solo se e' dell'email chiesta;
//  - i pulsanti restano spenti finche' i dati di QUEL cliente non sono a schermo (e se il caricamento non riesce);
//  - ogni azione prende l'email all'inizio (clienteMostrato) e la usa fino in fondo.
let currentUserEmail = null, currentUserDetail = null, clienteGiro = 0;
/** Email del cliente i cui dati sono a schermo; null se si sta ancora caricando. */
function clienteMostrato() { return currentUserDetail && document.getElementById('user-modal').classList.contains('show') ? currentUserEmail : null; }
function clientePulsanti(attivi) { document.querySelectorAll('#ud-azioni button, #ud-azioni select, #ud-devices button').forEach(b => { b.disabled = !attivi; }); }
/** Esito di un'azione: nella scheda se e' ancora di quel cliente, altrimenti in una finestra con il suo nome. */
function clienteEsito(email, testo, riuscito) {
    if (clienteMostrato() !== email) { avviso(testo, email); return; }
    clearErr('ud-err'); document.getElementById('ud-ok').classList.remove('show');
    err(riuscito ? 'ud-ok' : 'ud-err', testo);
    document.querySelector('#user-modal .modal').scrollTop = 0;
}
ACTIONS.openUser = d => openUser(d.email);
ACTIONS.riprovaCliente = () => openUser(currentUserEmail);
async function openUser(email, messaggio = '') {   // messaggio: esito dell'azione appena fatta, resta dopo il ricaricamento (A11)
    const mio = ++clienteGiro, stesso = email === currentUserEmail;
    currentUserEmail = email; currentUserDetail = null;
    document.getElementById('ud-email').textContent = email;
    document.getElementById('ud-info').innerHTML = '<p>Caricamento…</p>';
    ['ud-licenses', 'ud-devices', 'ud-history'].forEach(id => { document.getElementById(id).innerHTML = ''; });
    clearErr('ud-err'); document.getElementById('ud-ok').classList.remove('show');
    if (messaggio) err('ud-ok', messaggio);
    udBanPulsante(null); clientePulsanti(false);
    document.getElementById('user-modal').classList.add('show');
    if (!stesso) document.querySelector('#user-modal .modal').scrollTop = 0;
    const { ok, data } = await api('admin/user-detail', { session_token: session, email });
    if (mio !== clienteGiro) return;   // nel frattempo e' stata aperta un'altra scheda (o chiusa questa)
    const sua = String(data.email || (data.user && data.user.email) || email).toLowerCase() === String(email).toLowerCase();
    if (!ok || !sua) {
        document.getElementById('ud-info').innerHTML = erroreHtml(ok ? 'Il server ha risposto con i dati di un altro cliente: non li mostro.' : data.error, 'riprovaCliente');
        return;
    }
    currentUserDetail = data;
    clienteDisegna(data);
    clientePulsanti(true);
    udShowBan(email, mio);
}
function clienteDisegna(data) {
    const u = data.user || {};
    document.getElementById('ud-info').innerHTML = `
      <div class="row"><div class="k">ID</div><div>${esc(u.id || '-')}</div></div>
      <div class="row"><div class="k">Password</div><div>${u.has_password ? 'impostata' : 'non impostata (usa "Invia link per nuova password")'}</div></div>
      <div class="row"><div class="k">Creato</div><div>${esc(dataOra(u.created_at) || '-')}</div></div>`;
    document.getElementById('ud-licenses').innerHTML = (data.licenses || []).map(l => `<div class="row">
        <div class="k">${esc(PLAN_IT[l.license_type] || l.license_type)}</div>
        <div><span class="tag ${l.status === 'active' ? 'success' : 'err'}">${esc(STATUS_IT[l.status] || l.status)}</span> · attivata il ${esc(dataIt(l.activated_at) || '?')}${l.expires_at ? ' · scade il ' + esc(dataIt(l.expires_at)) : ''}${clienteStripe(l)}</div>
      </div>`).join('') || '<p>Nessuna licenza</p>';
    document.getElementById('ud-devices').innerHTML = (data.devices || []).map(d => `
      <div class="device">
        <div class="info"><div class="name">${esc(d.device_name || '')} <span style="color:var(--muted);font-weight:400">#${esc((d.device_id || '').slice(-6))}</span></div><div class="code">${esc(d.device_code || '')} · ${esc(d.device_model || '')} · ultimo uso ${esc(dataIt(d.last_active) || '?')}</div></div>
        <div class="actions">
          <button class="secondary small" data-act="renameDevice" data-id="${esc(d.device_id)}" data-name="${esc(d.device_name || '')}">Rinomina</button>
          ${/^(t1-|m1-)/.test(d.device_id || '') ? '' : `<button class="secondary small" data-act="grantTv" data-id="${esc(d.device_id)}" title="La TV aggiornata prende questo posto senza email e password (24 ore, una volta)">Consenti TV aggiornata</button>`}
          <button class="danger small" data-act="removeDevice" data-id="${esc(d.device_id)}" data-name="${esc(d.device_name || '')}">Rimuovi</button>
        </div>
      </div>`).join('') || '<p>Nessun dispositivo</p>';
    const links = (data.reset_links || []).map(r => {
        const st = r.used_at ? `usato ${dataOra(r.used_at)}` : r.invalidated_at ? 'annullato' : (new Date(r.expires_at) < new Date() ? 'scaduto' : `valido fino al ${dataOra(r.expires_at)}`);
        return `<div>Link password ${esc(dataOra(r.created_at))} · ${r.initiated_by === 'admin' ? 'da ' + esc(r.admin_email || 'admin') : 'chiesto dal cliente'} · ${esc(st)} · ${r.email_status === 'copied' ? 'copiato dal pannello (senza e-mail)' : 'e-mail ' + esc(r.email_status || '?')}</div>`;
    });
    const plans = (data.plan_changes || []).map(c => `<div>Piano ${esc(dataOra(c.created_at))}: ${esc(c.from_type)} -> ${esc(c.to_type)}${c.to_expires_at ? ' (scade il ' + esc(dataIt(c.to_expires_at)) + ')' : ''} · ${esc(c.admin_email || '')} · "${esc(c.reason)}"${c.payment_note ? ' · pagamento: ' + esc(c.payment_note) : ''}${c.stripe_action && c.stripe_action !== 'none' ? ' · Stripe ' + esc(c.stripe_action) + ': ' + esc(c.stripe_result || '') : ''}</div>`);
    document.getElementById('ud-history').innerHTML = plans.concat(links).join('') || 'Nessun cambio piano o link password registrato.';
}
function clienteStripe(l) {
    const s = l.stripe;
    if (!s) return !l.stripe_subscription_id ? '' : `<div style="margin-top:4px;font-size:12px;color:var(--warn)">${l.stripe_muto ? 'Stripe non risponde: rinnovo e importo non disponibili, riapri la scheda tra poco.' : 'Abbonamento Stripe presente ma non leggibile (chiave o abbonamento non valido)'}</div>`;
    const amt = (s.amount != null && s.currency) ? esc(`${Number(s.amount).toFixed(2)} ${String(s.currency).toUpperCase()}/${s.interval || '?'}`) : '';
    const dash = s.customer_dashboard_url && /^https:\/\/dashboard\.stripe\.com\//.test(s.customer_dashboard_url) ? ` · <a href="${esc(s.customer_dashboard_url)}" target="_blank" rel="noopener">Apri in Stripe</a>` : '';
    return `<div style="margin-top:4px;padding:8px 10px;background:var(--bg3);border-radius:6px;font-size:12px;color:var(--muted);line-height:1.6">
        <strong style="color:var(--text)">Stripe</strong> · ${amt} · prossimo rinnovo ${esc(dataIt(s.current_period_end) || '—')} · stato <code>${esc(s.status)}</code> ${s.cancel_at_period_end ? '<span class="tag warn">Si cancella a fine periodo</span>' : ''}${dash}</div>`;
}
// 04/11: il cliente e' bannato? (riga nella scheda e pulsante Ban/Sblocca)
function udBanPulsante(ban) {
    const btn = document.getElementById('ud-ban-btn'), old = document.getElementById('ud-ban-row');
    btn.textContent = ban ? 'Sblocca cliente' : 'Ban cliente (niente Premium)';
    btn.className = ban ? 'secondary' : 'danger';
    btn.onclick = ban ? () => { const chi = clienteMostrato(); if (chi) unbanAccount(chi, () => openUser(chi, 'Cliente sbloccato: il Premium torna al prossimo controllo delle app.')); } : udBanAccount;
    if (old) old.remove();
}
async function udShowBan(email, giro) {
    const { ok, data } = await api('admin/premium-bans-list', { session_token: session });
    if (!ok || giro !== clienteGiro) return;
    const b = (data.accounts || []).find(a => a.email === String(email).toLowerCase() && !a.scaduto);
    udBanPulsante(b);
    if (b) document.getElementById('ud-info').insertAdjacentHTML('afterbegin', `<div class="row" id="ud-ban-row"><div class="k">Premium</div><div><span class="tag err">Bannato</span> dal ${esc(dataOra(b.banned_at))} da ${esc(b.banned_by || '')} · motivo: "${esc(b.reason || '')}"${b.expires_at ? ' · fino al ' + esc(dataOra(b.expires_at)) : ''}</div></div>`);
}
function closeUserModal() { clienteGiro++; currentUserDetail = null; document.getElementById('user-modal').classList.remove('show'); }
document.getElementById('user-modal').addEventListener('click', e => { if (e.target.id === 'user-modal') closeUserModal(); });   // A18: tocco fuori
