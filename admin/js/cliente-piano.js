// Cambio piano permanente <-> annuale (22/12/2026): la scadenza scelta e' la FINE di quel giorno in ora svizzera (A4).
// Prima si mandava 23:59:59 UTC = 00:59 del giorno dopo a Zurigo: scelto il 31.12, l'elenco mostrava l'1.1.
let pcPreview = null, pcTimer = null, pcEmail = null, pcGiro = 0;
function openPlanChange() {
    pcEmail = clienteMostrato(); if (!pcEmail) return;
    pcPreview = null;
    el('pc-email').textContent = pcEmail;
    const active = (currentUserDetail.licenses || []).find(l => ['active', 'past_due', 'expired'].includes(l.status));
    const cur = active ? (active.license_type === 'lifetime' ? 'permanent' : active.license_type === 'subscription' ? 'annual' : active.license_type) : 'annual';
    el('pc-to').value = cur === 'permanent' ? 'annual' : 'permanent';
    el('pc-date').value = unAnnoDopo(giorno());
    ['pc-reason', 'pc-note', 'pc-totp'].forEach(id => { el(id).value = ''; });
    el('pc-preview').innerHTML = caricando(2);
    clearErr('pc-err'); clearErr('pc-ok'); el('pc-no').textContent = 'Annulla';
    const chi = pcEmail; apriFinestra(el('pc-modal'), () => { pcGiro++; clearTimeout(pcTimer); if (el('pc-ok').classList.contains('show') && currentUserEmail === chi) clienteCarica(chi); });
    pcOptionsChanged();
}
ACTIONS.cambiaPiano = () => openPlanChange();
ACTIONS.chiudiPiano = () => chiudiFinestra(el('pc-modal'));
ACTIONS.applicaPiano = () => doApplyPlanChange();
['pc-to', 'pc-date', 'pc-stripe'].forEach(id => el(id).addEventListener('change', () => pcOptionsChanged()));
function pcBody() {
    const to = el('pc-to').value, g = el('pc-date').value;
    const b = { session_token: session, target_email: pcEmail, to_plan: to, stripe_mode: el('pc-stripe').value };
    if (to === 'annual' && g) b.expires_at = fineGiorno(g).toISOString();
    return b;
}
function pcOptionsChanged() {
    el('pc-date-wrap').hidden = el('pc-to').value !== 'annual';
    pcPreview = null; el('pc-btn').disabled = true;   // niente conferma su un riepilogo vecchio
    clearTimeout(pcTimer); pcTimer = setTimeout(loadPlanPreview, 200);
}
ACTIONS.riprovaPiano = () => pcOptionsChanged();
async function loadPlanPreview() {
    const mio = ++pcGiro, box = el('pc-preview');
    el('pc-btn').disabled = true;
    if (el('pc-to').value === 'annual' && !el('pc-date').value) { box.innerHTML = nota('av', 'Scegli la data di scadenza.'); return; }
    const { ok, data } = await api('admin/plan-change-preview', pcBody());
    if (mio !== pcGiro) return;
    if (!ok) { box.innerHTML = erroreHtml(data.error, 'riprovaPiano'); return; }
    renderPlanPreview(data.preview);
}
function renderPlanPreview(pv) {
    pcPreview = pv;
    el('pc-stripe-wrap').hidden = !(pv.before && pv.before.stripe_subscription_id && pv.to_plan === 'permanent');
    const day = v => v ? dataIt(v) : 'nessuna';
    const P = x => esc(PLAN_IT[x] || x || '-'), S = x => esc(STATUS_IT[x] || x || '-'), si = x => x ? 'sì' : 'no', dopo = pv.after || {};
    const table = pv.before ? `<table class="pc-table"><caption class="nas">Confronto prima e dopo</caption><thead><tr><th></th><th scope="col">Adesso</th><th scope="col">Dopo</th></tr></thead><tbody>
        <tr><td class="m">Piano</td><td>${P(pv.before.license_type)}</td><td><b>${P(dopo.license_type)}</b></td></tr><tr><td class="m">Stato</td><td>${S(pv.before.status)}</td><td>${S(dopo.status)}</td></tr>
        <tr><td class="m">Scadenza</td><td>${esc(day(pv.before.expires_at))}</td><td><b>${esc(pv.after ? day(dopo.expires_at) : '-')}</b></td></tr><tr><td class="m">Abbonamento Stripe</td><td>${si(pv.before.stripe_subscription_id)}</td><td>${si(dopo.stripe_subscription_id)}</td></tr>
        <tr><td class="m">Dispositivi</td><td>${esc(pv.devices)}</td><td>${esc(pv.devices)}, gli stessi</td></tr></tbody></table>` : '';
    const lista = (arr, tit) => (arr || []).length ? `<b>${tit}</b><ul class="pc-list">${arr.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '', box = (k, t) => t ? `<div style="margin-top:10px">${nota(k, t)}</div>` : '';
    el('pc-preview').innerHTML = table + (pv.effects && pv.effects.length ? `<div class="testo-f" style="margin-top:12px">${lista(pv.effects, 'Cosa succede')}</div>` : '') + box('av', lista(pv.warnings, 'Attenzione')) + box('er', lista(pv.blocking, 'Non si può applicare'));
    el('pc-btn').disabled = !pv.ok;
}
async function doApplyPlanChange() {
    clearErr('pc-err');
    if (!pcPreview || !pcPreview.ok) return;
    const reason = el('pc-reason').value.trim(), totp = el('pc-totp').value.trim();
    if (reason.length < 5) { err('pc-err', 'Scrivi il motivo (almeno 5 caratteri)'); return; }
    if (!/^\d{6}$/.test(totp)) { err('pc-err', 'Scrivi il codice di sicurezza a 6 cifre'); return; }
    const btn = el('pc-btn'); btn.disabled = true; btn.textContent = 'Attendi…';
    const { ok, data } = await api('admin/plan-change-apply', { ...pcBody(), state_hash: pcPreview.state_hash, reason, payment_note: el('pc-note').value.trim(), totp_code: totp }, NON_FAI);
    btn.textContent = 'Cambia piano'; el('pc-totp').value = '';
    if (!ok) {
        err('pc-err', data.code === 'step_up_failed' ? 'Codice non valido o già usato: scrivi le 6 cifre di adesso.' : data.error);
        if (data.preview) renderPlanPreview(data.preview); else btn.disabled = false;
        return;
    }
    const st = data.stripe && data.stripe.action !== 'none' ? data.stripe : null, bene = st && String(st.result).startsWith('ok');
    el('pc-no').textContent = 'Chiudi'; err('pc-ok', 'Piano cambiato, è scritto nella storia.' + (currentUserDetail && currentUserDetail.pagamenti ? ' Se il cliente ha pagato la differenza, scrivila in "Pagamenti a mano" nella scheda.' : '') + (!st ? '' : bene ? ' Abbonamento Stripe aggiornato.'
        : ` ATTENZIONE: Stripe non ha risposto (${st.result}). Annulla l'abbonamento a mano in Stripe, altrimenti il cliente potrebbe essere addebitato.`));
    if (st && !bene && /^https:\/\/dashboard\.stripe\.com\//.test(st.dashboard_url || '')) {
        el('pc-ok').insertAdjacentHTML('beforeend', ` <a href="${esc(st.dashboard_url)}" target="_blank" rel="noopener">Apri il cliente in Stripe</a>`);
    }
    el('pc-preview').innerHTML = ''; pcPreview = null;
}
