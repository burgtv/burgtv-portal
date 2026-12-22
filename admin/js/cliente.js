// Scheda del cliente: una pagina, con tasto indietro (rifatta il 22/12/2026).
// REGOLA: nessuna azione puo' partire su un cliente diverso da quello mostrato (A3):
//  - ogni apertura ha un numero: si disegna solo la risposta dell'ultima, e solo se e' dell'email chiesta;
//  - i pulsanti restano spenti finche' i dati di QUEL cliente non sono a schermo (e se il caricamento non riesce);
//  - ogni azione prende l'email all'inizio (clienteMostrato) e la usa fino in fondo.
// clienteBan: undefined = non ancora letto, false = non si e' potuto leggere, null = non bloccato, oggetto = il blocco.
let currentUserEmail = null, currentUserDetail = null, clienteGiro = 0, clienteBan;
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
    clienteGiro++; currentUserDetail = null; currentUserEmail = null; clienteBan = undefined;
    ['ud-email', 'ud-stato', 'ud-info', 'ud-licenses', 'ud-devices', 'ud-history', 'ud-stripe', 'ud-pagamenti'].forEach(id => { el(id).textContent = ''; }); clearErr('ud-err'); clearErr('ud-ok');
}
function closeUserModal() { if (paginaOra === 'cliente') vai('clienti'); }
async function clienteCarica(email, messaggio = '') {
    const mio = ++clienteGiro;
    currentUserEmail = email; currentUserDetail = null; clienteBan = undefined;
    el('ud-email').textContent = email; el('ud-stato').innerHTML = ''; el('ud-stripe').innerHTML = ''; el('ud-info').innerHTML = caricando(2); el('ud-disp-titolo').textContent = 'Dispositivi';
    ['ud-licenses', 'ud-devices', 'ud-history', 'ud-pagamenti'].forEach(id => { el(id).innerHTML = ''; });
    clearErr('ud-err'); clearErr('ud-ok'); if (messaggio) err('ud-ok', messaggio);
    udBanPulsante(undefined); clientePulsanti(false);
    const { ok, data } = await api('admin/user-detail', { session_token: session, email });
    if (mio !== clienteGiro) return;   // nel frattempo e' stata aperta un'altra scheda (o chiusa questa)
    const sua = String(data.email || (data.user && data.user.email) || email).toLowerCase() === String(email).toLowerCase();
    if (!ok || !sua) { el('ud-info').innerHTML = erroreHtml(ok ? 'Il server ha risposto con i dati di un altro cliente: non li mostro.' : data.error, 'riprovaCliente'); return; }
    currentUserDetail = data; clienteDisegna(data); clientePulsanti(true); udBanPulsante(undefined);
    udShowBan(email, mio);
}
ACTIONS.riprovaBlocco = () => { const chi = clienteMostrato(); if (chi) clienteCarica(chi); };
/** Una licenza col periodo finito non vale piu', anche se nel database e' ancora "attiva" o "in ritardo". Stessa regola delle app nuove. */
const licenzaScaduta = l => l.scaduta !== undefined ? l.scaduta : ['active', 'past_due'].includes(l.status) && !!l.expires_at && new Date(l.expires_at) <= new Date();
const licenzaVale = l => l.vale !== undefined ? l.vale : ['active', 'past_due'].includes(l.status) && !licenzaScaduta(l);
/** La licenza che vale adesso, scelta come nell'elenco clienti: prima quella attiva, poi quella in ritardo, poi la piu' recente */
function licenzaAdesso(data) {
    return (data.licenses || []).filter(licenzaVale).sort((a, b) => (b.status === 'active') - (a.status === 'active') || new Date(b.activated_at || 0) - new Date(a.activated_at || 0))[0] || null;
}
function clienteDisegna(data) {
    const u = data.user || {}, l = licenzaAdesso(data), s = l && l.stripe;
    const altre = (data.licenses || []).filter(x => x !== l && licenzaVale(x)), scaduta = !l && (data.licenses || []).find(licenzaScaduta), mano = (data.pagamenti || []).find(p => l && p.license_id === l.id);
    clienteStatoTesta(l);
    const prezzo = s && s.amount != null && s.currency ? `${String(s.currency).toUpperCase()} ${Number(s.amount).toFixed(2)} ${OGNI_IT[s.interval] || ''}` : mano ? `${soldi(mano.importo_cents, mano.valuta)}, ${MANO_IT[mano.metodo] || mano.metodo}` : l && gruppoFonte(l.source) === 'regalo' ? 'gratis' : null;
    const rinnovo = s && s.current_period_end ? s.current_period_end : l && l.expires_at;
    el('ud-info').innerHTML = (l && l.status === 'past_due' ? nota('av', 'Stripe non è riuscito a incassare il rinnovo. Il Premium resta attivo mentre Stripe riprova.') + '<br>' : '')
        + (altre.some(x => x.status === 'past_due') ? nota('av', 'Questo cliente ha anche un altro abbonamento con un pagamento non riuscito: è in "Tutte le licenze", in fondo.') + '<br>' : altre.length ? nota('in', `Questo cliente ha ${altre.length + 1} licenze valide insieme: sono in "Tutte le licenze", in fondo.`) + '<br>' : '')
        + (scaduta && scaduta.status === 'past_due' ? nota('av', `Pagamento non riuscito e periodo finito il ${esc(dataIt(scaduta.expires_at))}: le app nuove non danno più il Premium, una TV con l'app vecchia può averlo ancora. Torna tutto appena Stripe incassa.`) + '<br>'
            : scaduta ? nota('av', `La licenza ${esc(PLAN_IT[scaduta.license_type] || scaduta.license_type)} è scaduta il ${esc(dataIt(scaduta.expires_at || scaduta.trial_ends_at) || 'periodo di prova')}. ${scaduta.stripe_subscription_id ? 'Se è appena passata, il rinnovo di Stripe arriva di solito entro un\'ora, al massimo in tre giorni.' : 'Si chiude da sola questa notte.'}`) + '<br>' : '') + (l ? clienteStripeAvviso(l) : '') + `<dl class="dati">
        ${voceDato('Piano', l ? esc(PLAN_IT[l.license_type] || l.license_type) : 'Nessuno')}
        ${voceDato('Come lo ha', l ? esc(sourceIt(l.source)) || 'non indicato' : 'nessun acquisto')}
        ${voceDato(s && !s.cancel_at_period_end ? 'Prossimo rinnovo' : 'Scade', rinnovo ? esc(dataIt(rinnovo)) : l ? 'mai' : 'niente in corso', s && s.cancel_at_period_end ? 'non si rinnova: disdetto' : '')}
        ${prezzo ? voceDato('Prezzo', esc(prezzo)) : ''}
        ${voceDato('Registrato', esc(dataOra(u.created_at)) || 'senza account', u.created_at ? '' : 'cliente storico')}
        ${voceDato('Password', u.has_password ? 'impostata' : 'non ancora scelta', u.has_password ? '' : 'usa "Invia link per la password"')}</dl>`;
    const dash = s && /^https:\/\/dashboard\.stripe\.com\//.test(s.customer_dashboard_url || '') ? s.customer_dashboard_url : '';
    el('ud-stripe').innerHTML = dash ? `<a class="b" href="${esc(dash)}" target="_blank" rel="noopener">Apri in Stripe</a>` : '';
    // suoi finche' la licenza non e' chiusa: anche in ritardo con il periodo finito si devono poter togliere e rinominare (le app vecchie possono avere ancora il Premium)
    const vivo = x => x.vale === true || ['active', 'past_due'].includes(x.license_status || 'active'), unici = l2 => l2.filter((x, i) => l2.findIndex(y => y.device_id === x.device_id) === i);
    const d = unici((data.devices || []).filter(vivo)), vecchi = unici((data.devices || []).filter(x => !vivo(x) && !d.some(y => y.device_id === x.device_id))), valide = (data.licenses || []).filter(licenzaVale).length;
    el('ud-disp-titolo').textContent = `Dispositivi: ${d.length} ${valide > 1 ? `su ${valide} licenze` : 'di 5'}`;
    el('ud-devices').innerHTML = d.map(x => { const nome = x.device_name || x.device_model || 'Senza nome', dopo = !/^(t1-|m1-)/.test(x.device_id || '');
        return `<li>${ic(/^m1-/.test(x.device_id || '') ? 'tel' : 'disp')}<div class="corpo"><b>${esc(x.device_name || 'Senza nome')}</b><small>${esc([x.device_model, x.device_code].filter(Boolean).join(' · '))}${x.device_model || x.device_code ? ' · ' : ''}usato ${x.last_active ? esc(quando(x.last_active)) : 'non si sa quando'} · <span class="cod">…${esc(String(x.device_id || '').slice(-6))}</span>${x.vale === false ? `<br>Premium fermo: ${x.license_status === 'past_due' ? 'pagamento in ritardo' : 'licenza scaduta'}` : ''}</small>
            <div class="azioni" style="gap:4px 16px"><button type="button" class="link" data-act="renameDevice" data-id="${esc(x.device_id)}" data-name="${esc(x.device_name || '')}">Rinomina</button>${dopo ? `<button type="button" class="link" data-act="grantTv" data-id="${esc(x.device_id)}">Permetti la TV aggiornata</button>` : ''}<button type="button" class="link d" data-act="removeDevice" data-id="${esc(x.device_id)}" data-name="${esc(nome)}">Rimuovi</button></div></div></li>`; }).join('');
    el('ud-devices').innerHTML = d.length ? `<ul class="voci">${el('ud-devices').innerHTML}</ul>` : '<p class="m">Nessun dispositivo. Si aggiunge da solo quando il cliente accede dall\'app.</p>';
    if (vecchi.length) el('ud-devices').innerHTML += `<details style="margin-top:12px"><summary>Di licenze finite: ${vecchi.length}</summary><p class="m">Adesso non hanno il Premium: ${esc(vecchi.map(x => x.device_name || x.device_model || 'senza nome').join(', '))}.</p></details>`;
    const persi = (data.non_letti || []).map(x => ({ link: 'i link per la password', piani: 'i cambi di piano' }[x])).filter(Boolean);
    el('ud-history').innerHTML = (persi.length ? nota('av', `Non letti: ${persi.join(' e ')}. Riapri la scheda tra poco.`) + '<br>' : '') + clienteStoria(data);
    el('ud-pagamenti').innerHTML = pagamentiHtml(data);
    el('ud-licenses').innerHTML = `<p>Numero cliente: <span class="cod">${esc(u.id || 'nessuno')}</span></p>` + ((data.licenses || []).map(x => `<p>${esc(PLAN_IT[x.license_type] || x.license_type)} · ${esc(licenzaScaduta(x) ? (x.status === 'past_due' ? 'Pagamento in ritardo, periodo finito' : 'Scaduta, si chiude da sola') : STATUS_IT[x.status] || x.status)} · ${esc(sourceIt(x.source) || 'fonte non indicata')} · dal ${esc(dataIt(x.activated_at) || '?')}${x.expires_at ? ' · scade il ' + esc(dataIt(x.expires_at)) : ''}${x.stripe ? ` · Stripe: ${esc(STRIPE_IT[x.stripe.status] || x.stripe.status)}` : ''}</p>`).join('') || '<p>Nessuna licenza.</p>');
    el('ud-annulla-riga').hidden = !(data.licenses || []).some(x => x.stripe_subscription_id || x.stripe);
}
function clienteStatoTesta(l) {
    if (clienteBan === false) { el('ud-stato').innerHTML = stato('av', 'Non si sa se è bloccato') + (l ? '' : ' ' + stato('ne', 'Senza Premium')); return; }
    if (clienteBan === undefined) { el('ud-stato').innerHTML = '<span class="m">Sto controllando se è bloccato…</span>'; return; }
    el('ud-stato').innerHTML = clienteBan ? stato('er', 'Bloccato') : !l ? stato('ne', (currentUserDetail.licenses || []).some(x => licenzaScaduta(x) && x.status === 'past_due') ? 'Pagamento in ritardo, periodo finito' : (currentUserDetail.licenses || []).some(licenzaScaduta) ? 'Scaduta' : 'Senza Premium') : l.status === 'past_due' ? stato('av', 'Pagamento in ritardo')
        : stato('ok', gruppoFonte(l.source) === 'prova' || l.is_trial ? 'In prova' : 'Premium attivo') + ((currentUserDetail.licenses || []).some(x => x.status === 'past_due') ? ' ' + stato('av', 'Altro pagamento in ritardo') : '');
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
// 04/11: il cliente e' bloccato? (riquadro rosso in alto e pulsante Blocca/Sblocca). 22/12: se non si riesce a leggerlo lo si scrive,
// e il pulsante resta spento: prima un cliente bloccato poteva sembrare "Premium attivo".
function udBanPulsante(ban) {
    clienteBan = ban; const btn = el('ud-ban-btn'), noto = ban !== undefined && ban !== false;
    btn.textContent = ban ? 'Sblocca' : 'Blocca'; btn.className = ban ? 'b' : 'b d'; btn.dataset.act = ban ? 'sbloccaCliente' : 'bloccaCliente'; btn.disabled = !noto;
    el('ud-ban-titolo').textContent = ban ? 'Sblocca il cliente' : 'Blocca il cliente';
    el('ud-ban-testo').textContent = ban === false ? 'Il server non ha detto se il cliente è già bloccato: premi Riprova in alto.' : ban ? 'Il Premium torna su tutti i suoi dispositivi.' : 'Niente Premium e niente accesso. Si può sbloccare.';
}
/** null = non bloccato, false = non si sa. Il server nuovo lo manda con la scheda; quello di oggi va chiesto a parte */
async function leggiBlocco(email, data) {
    if (data.blocco !== undefined) return (data.non_letti || []).includes('blocco') ? false : data.blocco;
    const r = await api('admin/premium-bans-list', { session_token: session });
    return !r.ok || !Array.isArray(r.data.accounts) ? false : r.data.accounts.find(a => a.email === String(email).toLowerCase() && !a.scaduto) || null;
}
async function udShowBan(email, giro) {
    const b = await leggiBlocco(email, currentUserDetail); if (giro !== clienteGiro) return;
    udBanPulsante(b); clienteStatoTesta(licenzaAdesso(currentUserDetail));
    if (b === false) el('ud-info').insertAdjacentHTML('afterbegin', `<div id="ud-ban-row" style="margin-bottom:14px">${erroreHtml('Non si sa se questo cliente è bloccato: il server non ha risposto su questa parte. Se lo è, i dati qui sotto valgono solo dopo lo sblocco.', 'riprovaBlocco')}</div>`);
    if (b) el('ud-info').insertAdjacentHTML('afterbegin', `<div id="ud-ban-row" style="margin-bottom:14px">${nota('er', `Bloccato dal ${esc(dataOra(b.banned_at))}, da ${esc(b.banned_by || '')}${b.expires_at ? ', fino al ' + esc(dataOra(b.expires_at)) : ''}. Motivo: ${esc(b.reason || 'non indicato')}`)}</div>`);
}
