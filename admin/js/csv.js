// File CSV del pannello (22/12/2026): stesse regole del CSV clienti fatto dal server: separatore ";", BOM per Excel, celle che
// iniziano con = + - @ neutralizzate (una provenienza come "=HYPERLINK(...)" non deve diventare una formula), giorno svizzero nel nome.
function csvCella(v) {
    if (typeof v === 'number') return String(v);
    let t = v === null || v === undefined ? '' : String(v);
    if (/^[=+\-@\t\r]/.test(t)) t = "'" + t;
    return /[";\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
}
function csvTesto(righe) { return '﻿' + righe.map(r => r.map(csvCella).join(';')).join('\r\n'); }
function scaricaFile(blob, nome) {
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = nome; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
}
/** { android: { nuovi: 1 }, versioni: [{...}] } -> ["android / nuovi", 1], ["versioni / 1 / versione", "1.4.9"] ... */
function csvVoci(o, prima = '') {
    return Object.entries(o || {}).flatMap(([k, v]) => {
        const nome = prima ? `${prima} / ${Array.isArray(o) ? Number(k) + 1 : k}` : k;
        return v !== null && typeof v === 'object' ? csvVoci(v, nome) : [[nome, v]];
    });
}
function csvAnalytics(c) {
    const r = [['Sezione', 'Voce', 'Valore']], n = v => Number(v) || 0;
    (c.traffic.totals || []).forEach(x => r.push(['Traffico', x.hostname, n(x.requests)]));
    (c.traffic.by_day || []).forEach(x => r.push(['Traffico per giorno', `${x.date} ${x.hostname}`, n(x.requests)]));
    (c.traffic.by_country || []).forEach(x => r.push(['Paesi', `${x.hostname} ${x.country}`, n(x.requests)]));
    (c.traffic.referrers || []).forEach(x => r.push(['Provenienze', x.referrer_host, n(x.requests)]));
    (c.sales.by_day || []).forEach(x => {
        r.push(['Vendite Stripe', `${x.date} abbonamenti nuovi`, n(x.new_subscriptions)], ['Vendite Stripe', `${x.date} abbonamenti annullati`, n(x.canceled_subscriptions)],
            ['Vendite Stripe', `${x.date} pagamenti`, n(x.payments)], ['Vendite Stripe', `${x.date} incasso lordo (centesimi)`, n(x.gross_cents)], ['Vendite Stripe', `${x.date} rimborsi (centesimi)`, n(x.refunded_cents)]);
    });
    const rev = c.sales.revenue;
    if (rev) r.push(['Vendite Stripe', `periodo: incasso netto (centesimi ${rev.currency || 'CHF'})`, n(rev.net_cents)]);
    const { days, ...periodo } = c.funnel || {};
    csvVoci(periodo).forEach(([k, v]) => r.push(['Nel periodo', k, v]));
    if (c.numeri) csvVoci(c.numeri).forEach(([k, v]) => r.push(['Numeri per cliente e acquisto', k, v]));
    return csvTesto(r);
}
function exportAnalyticsCSV() {
    if (!anCache) { fatto('Aspetta che i numeri siano caricati.', 'av'); return; }
    scaricaFile(new Blob([csvAnalytics(anCache)], { type: 'text/csv;charset=utf-8' }), `burgtv-numeri-${anCache.days}gg-${giorno()}.csv`); fatto('File creato: si apre con Excel o Numbers.');
}
async function exportUsersCSV() {
    const totp = await askTotp('scaricare i clienti con i filtri scelti'); if (!totp) return;   // A15
    const { r, testo, errore } = await apiGrezza('admin/users-export', { session_token: session, search: el('users-search').value || '', ...usersFilters(),
        sort_by: usersSortBy, sort_dir: usersSortDir, totp_code: totp });
    if (errore) { avviso(errore); return; }
    if (!r.ok) {
        let m = ''; try { m = JSON.parse(testo).error; } catch (_) { /* non JSON */ }
        if (r.status === 401) { resetSession(); showLogin(); err('login-err', 'Sessione scaduta: accedi di nuovo.'); return; }
        avviso('Esportazione non riuscita: ' + (m || `errore del server (HTTP ${r.status})`)); return;
    }
    scaricaFile(new Blob(['﻿' + testo.replace(/^﻿/, '')], { type: 'text/csv;charset=utf-8' }), `burgtv-clienti-${giorno()}.csv`); fatto('File creato: si apre con Excel o Numbers.');
}
