// Scheda del cliente: una pagina, con tasto indietro (rifatta il 22/12/2026).
// REGOLA: nessuna azione puo' partire su un cliente diverso da quello mostrato (A3):
//  - ogni apertura ha un numero: si disegna solo la risposta dell'ultima, e solo se e' dell'email chiesta;
//  - i pulsanti restano spenti finche' i dati di QUEL cliente non sono a schermo (e se il caricamento non riesce);
//  - ogni azione prende l'email all'inizio (clienteMostrato) e la usa fino in fondo.
let currentUserEmail = null, currentUserDetail = null, clienteGiro = 0, clienteBan = null;
/** Email del cliente i cui dati sono a schermo; null se si sta ancora caricando. */
function clienteMostrato() { return currentUserDetail && paginaOra === 'cliente' ? currentUserEmail : null; }
function clientePulsanti(attivi) { document.querySelectorAll('.ud-azioni button, #ud-devices button').forEach(b => { b.disabled = !attivi; }); }
/** Esito di un'azione: nella scheda se e' ancora di quel cliente, altrimenti in una finestra con il suo nome. */
function clienteEsito(email, testo, riuscito) {
    if (clienteMostrato() !== email) { avviso(testo, email); return; }
    clearErr('ud-err'); clearErr('ud-ok'); err(riuscito ? 'ud-ok' : 'ud-err', testo); window.scrollTo(0, 0);
}
ACTIONS.openUser = d => openUser(d.email);
ACTIONS.riprovaCliente = () => clienteCarica(currentUserEmail);
/** Apre la pagina del cliente; se e' gia' aperta la rilegge. messaggio: esito dell'azione appena fatta, resta a schermo (A11) */
function openUser(email, messaggio = '') {
    if (paginaOra === 'cliente' && currentUserEmail === email) return clienteCarica(email, messaggio);
    clienteMessaggio = messaggio; vai('cliente', { dati: { email }, storia: paginaOra === 'cliente' ? 'sostituisci' : 'nuova' }); return clienteAttesa;
}
let clienteMessaggio = '', clienteAttesa = Promise.resolve();
CARICA.cliente = d => { const m = clienteMessaggio; clienteMessaggio = ''; clienteAttesa = clienteCarica(d.email, m); };
/** Si esce dalla scheda: le risposte in arrivo non disegnano piu' e i dati personali spariscono dalla pagina */
function clienteLascia() {
    clienteGiro++; currentUserDetail = null; currentUserEmail = null; clienteBan = null;
    ['ud-email', 'ud-stato', 'ud-info', 'ud-licenses', 'ud-devices', 'ud-history', 'ud-stripe'].forEach(id => { el(id).textContent = ''; }); clearErr('ud-err'); clearErr('ud-ok');
}
function closeUserModal() { if (paginaOra === 'cliente') vai('clienti'); }
async function clienteCarica(email, messaggio = '') {
    const mio = ++clienteGiro;
    currentUserEmail = email; currentUserDetail = null; clienteBan = null;
    el('ud-email').textContent = email; el('ud-stato').innerHTML = ''; el('ud-stripe').innerHTML = ''; el('ud-info').innerHTML = caricando(2); el('ud-disp-titolo').textContent = 'Dispositivi';
    ['ud-licenses', 'ud-devices', 'ud-history'].forEach(id => { el(id).innerHTML = ''; });
    clearErr('ud-err'); clearErr('ud-ok'); if (messaggio) err('ud-ok', messaggio);
    udBanPulsante(null); clientePulsanti(false);
    const { ok, data } = await api('admin/user-detail', { session_token: session, email });
    if (mio !== clienteGiro) return;   // nel frattempo e' stata aperta un'altra scheda (o chiusa questa)
    const sua = String(data.email || (data.user && data.user.email) || email).toLowerCase() === String(email).toLowerCase();
    if (!ok || !sua) { el('ud-info').innerHTML = erroreHtml(ok ? 'Il server ha risposto con i dati di un altro cliente: non li mostro.' : data.error, 'riprovaCliente'); return; }
    currentUserDetail = data; clienteDisegna(data); clientePulsanti(true);
    udShowBan(email, mio);
}
/** La licenza che vale adesso (la prima attiva o in ritardo), se c'e' */
function licenzaAdesso(data) { return (data.licenses || []).find(l => ['active', 'past_due'].includes(l.status)) || null; }
function clienteDisegna(data) {
    const u = data.user || {}, l = licenzaAdesso(data), s = l && l.stripe;
    clienteStatoTesta(l);
    const prezzo = s && s.amount != null && s.currency ? `${String(s.currency).toUpperCase()} ${Number(s.amount).toFixed(2)} ${OGNI_IT[s.interval] || ''}` : l && l.importo_cents != null ? soldi(l.importo_cents, l.importo_valuta) + ', una volta' : l && gruppoFonte(l.source) === 'regalo' ? 'gratis' : null;
    const rinnovo = s && s.current_period_end ? s.current_period_end : l && l.expires_at;
    el('ud-info').innerHTML = (l && l.status === 'past_due' ? nota('av', 'Stripe non è riuscito a incassare il rinnovo. Il Premium resta attivo mentre Stripe riprova.') + '<br>' : '') + (l ? clienteStripeAvviso(l) : '') + `<dl class="dati">
        ${voceDato('Piano', l ? esc(PLAN_IT[l.license_type] || l.license_type) : 'Nessuno')}
        ${voceDato('Come lo ha', l ? esc(sourceIt(l.source)) || 'non indicato' : 'nessun acquisto')}
        ${voceDato(s && !s.cancel_at_period_end ? 'Prossimo rinnovo' : 'Scade', rinnovo ? esc(dataIt(rinnovo)) : l ? 'mai' : 'niente in corso', s && s.cancel_at_period_end ? 'non si rinnova: disdetto' : '')}
        ${prezzo ? voceDato('Prezzo', esc(prezzo)) : ''}
        ${voceDato('Registrato', esc(dataOra(u.created_at)) || 'senza account', u.created_at ? '' : 'cliente storico')}
        ${voceDato('Password', u.has_password ? 'impostata' : 'non ancora scelta', u.has_password ? '' : 'usa "Invia link per la password"')}</dl>`;
    const dash = s && /^https:\/\/dashboard\.stripe\.com\//.test(s.customer_dashboard_url || '') ? s.customer_dashboard_url : '';
    el('ud-stripe').innerHTML = dash ? `<a class="b" href="${esc(dash)}" target="_blank" rel="noopener">Apri in Stripe</a>` : '';
    const d = data.devices || [];
    el('ud-disp-titolo').textContent = `Dispositivi: ${d.length} di 5`;
    el('ud-devices').innerHTML = d.map(x => { const nome = x.device_name || x.device_model || 'Senza nome', dopo = !/^(t1-|m1-)/.test(x.device_id || '');
        return `<li>${ic(/^m1-/.test(x.device_id || '') ? 'tel' : 'disp')}<div class="corpo"><b>${esc(x.device_name || 'Senza nome')}</b><small>${esc([x.device_model, x.device_code].filter(Boolean).join(' · '))}${x.device_model || x.device_code ? ' · ' : ''}usato ${x.last_active ? esc(quando(x.last_active)) : 'non si sa quando'} · <span class="cod">…${esc(String(x.device_id || '').slice(-6))}</span></small>
            <div class="azioni" style="gap:4px 16px"><button type="button" class="link" data-act="renameDevice" data-id="${esc(x.device_id)}" data-name="${esc(x.device_name || '')}">Rinomina</button>${dopo ? `<button type="button" class="link" data-act="grantTv" data-id="${esc(x.device_id)}">Permetti la TV aggiornata</button>` : ''}<button type="button" class="link d" data-act="removeDevice" data-id="${esc(x.device_id)}" data-name="${esc(nome)}">Rimuovi</button></div></div></li>`; }).join('');
    el('ud-devices').innerHTML = d.length ? `<ul class="voci">${el('ud-devices').innerHTML}</ul>` : '<p class="m">Nessun dispositivo. Si aggiunge da solo quando il cliente accede dall\'app.</p>';
    el('ud-history').innerHTML = clienteStoria(data);
    el('ud-licenses').innerHTML = `<p>Numero cliente: <span class="cod">${esc(u.id || 'nessuno')}</span></p>` + ((data.licenses || []).map(x => `<p>${esc(PLAN_IT[x.license_type] || x.license_type)} · ${esc(STATUS_IT[x.status] || x.status)} · ${esc(sourceIt(x.source) || 'fonte non indicata')} · dal ${esc(dataIt(x.activated_at) || '?')}${x.expires_at ? ' · scade il ' + esc(dataIt(x.expires_at)) : ''}${x.stripe ? ` · Stripe: ${esc(STRIPE_IT[x.stripe.status] || x.stripe.status)}` : ''}</p>`).join('') || '<p>Nessuna licenza.</p>');
    el('ud-annulla-riga').hidden = !(data.licenses || []).some(x => x.stripe_subscription_id || x.stripe);
}
function clienteStatoTesta(l) {
    el('ud-stato').innerHTML = clienteBan ? stato('er', 'Bloccato') : !l ? stato('ne', 'Senza Premium') : l.status === 'past_due' ? stato('av', 'Pagamento in ritardo') : stato('ok', gruppoFonte(l.source) === 'prova' || l.is_trial ? 'In prova' : 'Premium attivo');
}
function clienteStripeAvviso(l) {
    if (l.stripe || !l.stripe_subscription_id) return '';
    return nota('av', l.stripe_muto ? 'Stripe non risponde: rinnovo e importo non disponibili, riapri la scheda tra poco.' : 'C\'è un abbonamento Stripe ma non si riesce a leggerlo.') + '<br>';
}
/** Una sola linea del tempo: piani, link, licenze, registrazione. Dal piu' recente. */
function clienteStoria(data) {
    const v = [], u = data.user || {};
    (data.plan_changes || []).forEach(c => v.push([c.created_at, `Piano: da ${PLAN_IT[c.from_type] || c.from_type || '?'} a ${PLAN_IT[c.to_type] || c.to_type}`, [c.to_expires_at && 'scade il ' + dataIt(c.to_expires_at), c.reason && `"${c.reason}"`, c.payment_note && 'pagamento: ' + c.payment_note, c.stripe_action && c.stripe_action !== 'none' && `Stripe ${c.stripe_action}: ${c.stripe_result || ''}`, c.admin_email]]));
    (data.reset_links || []).forEach(r => v.push([r.created_at, r.email_status === 'copied' ? 'Link per la password creato e copiato' : 'Link per la password', [r.used_at ? 'usato ' + quando(r.used_at) : r.invalidated_at ? 'annullato' : new Date(r.expires_at) < new Date() ? 'scaduto senza essere usato' : `vale fino al ${dataOra(r.expires_at)}`,
        r.initiated_by === 'admin' ? 'da ' + (r.admin_email || 'pannello') : 'chiesto dal cliente', { sent: 'e-mail partita', failed: 'e-mail NON partita', copied: '' }[r.email_status] ?? 'e-mail: ' + r.email_status]]));
    (data.licenses || []).forEach(l => { if (l.activated_at) v.push([l.activated_at, `Licenza: ${PLAN_IT[l.license_type] || l.license_type}`, [sourceIt(l.source), STATUS_IT[l.status]]]); });
    if (u.created_at) v.push([u.created_at, 'Registrazione', []]);
    v.sort((a, b) => new Date(b[0]) - new Date(a[0]));
    return v.length ? `<ol class="linea">${v.map(([q, t, d]) => `<li><b>${esc(t)}</b><small>${esc([dataOra(q), ...d.filter(Boolean)].join(' · '))}</small></li>`).join('')}</ol>` : '<p class="m">Niente di registrato.</p>';
}
// 04/11: il cliente e' bloccato? (riquadro rosso in alto e pulsante Blocca/Sblocca)
function udBanPulsante(ban) {
    clienteBan = ban || null; const btn = el('ud-ban-btn');
    btn.textContent = ban ? 'Sblocca' : 'Blocca'; btn.className = ban ? 'b' : 'b d'; btn.dataset.act = ban ? 'sbloccaCliente' : 'bloccaCliente';
    el('ud-ban-titolo').textContent = ban ? 'Sblocca il cliente' : 'Blocca il cliente';
    el('ud-ban-testo').textContent = ban ? 'Il Premium torna su tutti i suoi dispositivi.' : 'Niente Premium e niente accesso. Si può sbloccare.';
}
async function udShowBan(email, giro) {
    const { ok, data } = await api('admin/premium-bans-list', { session_token: session });
    if (!ok || giro !== clienteGiro) return;
    const b = (data.accounts || []).find(a => a.email === String(email).toLowerCase() && !a.scaduto);
    udBanPulsante(b); clienteStatoTesta(licenzaAdesso(currentUserDetail));
    if (b) el('ud-info').insertAdjacentHTML('afterbegin', `<div id="ud-ban-row" style="margin-bottom:14px">${nota('er', `Bloccato dal ${esc(dataOra(b.banned_at))}, da ${esc(b.banned_by || '')}${b.expires_at ? ', fino al ' + esc(dataOra(b.expires_at)) : ''}. Motivo: ${esc(b.reason || 'non indicato')}`)}</div>`);
}
