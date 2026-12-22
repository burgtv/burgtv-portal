// Cambio piano permanente <-> annuale (22/12/2026): la scadenza scelta e' la FINE di quel giorno in ora svizzera (A4).
// Prima si mandava 23:59:59 UTC = 00:59 del giorno dopo a Zurigo: scelto il 31.12, l'elenco mostrava l'1.1.
let pcPreview = null, pcTimer = null, pcEmail = null, pcGiro = 0;
function openPlanChange() {
    pcEmail = clienteMostrato(); if (!pcEmail) return;
    pcPreview = null;
    document.getElementById('pc-email').textContent = pcEmail;
    const active = (currentUserDetail.licenses || []).find(l => ['active', 'past_due', 'expired'].includes(l.status));
    const cur = active ? (active.license_type === 'lifetime' ? 'permanent' : active.license_type === 'subscription' ? 'annual' : active.license_type) : 'annual';
    document.getElementById('pc-to').value = cur === 'permanent' ? 'annual' : 'permanent';
    document.getElementById('pc-date').value = unAnnoDopo(giorno());
    ['pc-reason', 'pc-note', 'pc-totp'].forEach(id => { document.getElementById(id).value = ''; });
    document.getElementById('pc-preview').innerHTML = '<p style="color:var(--muted);font-size:13px">Caricamento riepilogo...</p>';
    clearErr('pc-err'); document.getElementById('pc-ok').classList.remove('show');
    document.getElementById('pc-modal').classList.add('show');
    pcOptionsChanged();
}
function closePlanChange() { pcGiro++; clearTimeout(pcTimer); document.getElementById('pc-modal').classList.remove('show'); openUser(pcEmail); }
function pcBody() {
    const to = document.getElementById('pc-to').value, g = document.getElementById('pc-date').value;
    const b = { session_token: session, target_email: pcEmail, to_plan: to, stripe_mode: document.getElementById('pc-stripe').value };
    if (to === 'annual' && g) b.expires_at = fineGiorno(g).toISOString();
    return b;
}
function pcOptionsChanged() {
    document.getElementById('pc-date-wrap').style.display = document.getElementById('pc-to').value === 'annual' ? '' : 'none';
    pcPreview = null; document.getElementById('pc-btn').disabled = true;   // niente conferma su un riepilogo vecchio
    clearTimeout(pcTimer); pcTimer = setTimeout(loadPlanPreview, 200);
}
ACTIONS.riprovaPiano = () => pcOptionsChanged();
async function loadPlanPreview() {
    const mio = ++pcGiro, box = document.getElementById('pc-preview');
    document.getElementById('pc-btn').disabled = true;
    if (document.getElementById('pc-to').value === 'annual' && !document.getElementById('pc-date').value) { box.innerHTML = '<p class="err show">Scegli la data di scadenza.</p>'; return; }
    const { ok, data } = await api('admin/plan-change-preview', pcBody());
    if (mio !== pcGiro) return;
    if (!ok) { box.innerHTML = erroreHtml(data.error, 'riprovaPiano'); return; }
    renderPlanPreview(data.preview);
}
function renderPlanPreview(pv) {
    pcPreview = pv;
    document.getElementById('pc-stripe-wrap').style.display = (pv.before && pv.before.stripe_subscription_id && pv.to_plan === 'permanent') ? '' : 'none';
    const day = v => v ? dataIt(v) : 'nessuna';
    const table = pv.before ? `<table class="pc-table"><tr><th></th><th>Prima</th><th>Dopo</th></tr>
        <tr><td>Piano</td><td>${esc(pv.before.license_type)}</td><td><strong>${esc(pv.after ? pv.after.license_type : '-')}</strong></td></tr>
        <tr><td>Stato</td><td>${esc(pv.before.status)}</td><td>${esc(pv.after ? pv.after.status : '-')}</td></tr>
        <tr><td>Scadenza</td><td>${esc(day(pv.before.expires_at))}</td><td><strong>${esc(pv.after ? day(pv.after.expires_at) : '-')}</strong></td></tr>
        <tr><td>Abbonamento Stripe</td><td>${esc(pv.before.stripe_subscription_id || 'nessuno')}</td><td>${esc(pv.after ? (pv.after.stripe_subscription_id || 'nessuno') : '-')}</td></tr>
        <tr><td>Dispositivi</td><td>${esc(pv.devices)}</td><td>${esc(pv.devices)} (invariati)</td></tr></table>` : '';
    const list = (arr, cls, tit, col) => (arr || []).length ? `<strong style="font-size:13px${col ? ';color:var(' + col + ')' : ''}">${tit}</strong><ul class="pc-list ${cls}">${arr.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
    document.getElementById('pc-preview').innerHTML = table + list(pv.effects, '', 'Cosa succede') + list(pv.warnings, 'warn', 'Attenzione', '--warn') + list(pv.blocking, 'block', 'Non si può applicare', '--error');
    document.getElementById('pc-btn').disabled = !pv.ok;
}
async function doApplyPlanChange() {
    clearErr('pc-err');
    if (!pcPreview || !pcPreview.ok) return;
    const reason = document.getElementById('pc-reason').value.trim(), totp = document.getElementById('pc-totp').value.trim();
    if (reason.length < 5) { err('pc-err', 'Scrivi il motivo (almeno 5 caratteri)'); return; }
    if (!/^\d{6}$/.test(totp)) { err('pc-err', 'Inserisci il codice 2FA a 6 cifre'); return; }
    const btn = document.getElementById('pc-btn'); btn.disabled = true; btn.textContent = 'Applico...';
    const { ok, data } = await api('admin/plan-change-apply', { ...pcBody(), state_hash: pcPreview.state_hash, reason, payment_note: document.getElementById('pc-note').value.trim(), totp_code: totp });
    btn.textContent = 'Conferma e applica';
    if (!ok) {
        err('pc-err', data.error);
        if (data.preview) renderPlanPreview(data.preview); else btn.disabled = false;
        return;
    }
    const st = data.stripe && data.stripe.action !== 'none' ? data.stripe : null, bene = st && String(st.result).startsWith('ok');
    err('pc-ok', 'Piano cambiato e registrato nello storico.' + (!st ? '' : bene ? ' Abbonamento Stripe aggiornato.'
        : ` ATTENZIONE: Stripe non ha risposto (${st.result}). Annulla l'abbonamento a mano nel Dashboard Stripe, altrimenti il cliente potrebbe essere addebitato.`));
    if (st && !bene && /^https:\/\/dashboard\.stripe\.com\//.test(st.dashboard_url || '')) {
        document.getElementById('pc-ok').insertAdjacentHTML('beforeend', ` <a href="${esc(st.dashboard_url)}" target="_blank" rel="noopener">Apri il cliente in Stripe</a>`);
    }
    document.getElementById('pc-preview').innerHTML = ''; pcPreview = null;
}
