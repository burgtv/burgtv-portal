// ===== analytics =====
let anCache = null;
const anCharts = {};

const COUNTRY_NAMES = {
    IT:'Italia', CH:'Svizzera', DE:'Germania', FR:'Francia', ES:'Spagna', GB:'Regno Unito',
    US:'Stati Uniti', CA:'Canada', BR:'Brasile', AR:'Argentina', PT:'Portogallo', NL:'Olanda',
    BE:'Belgio', AT:'Austria', PL:'Polonia', RO:'Romania', GR:'Grecia', TR:'Turchia',
    RU:'Russia', UA:'Ucraina', CN:'Cina', JP:'Giappone', KR:'Corea del Sud', IN:'India',
    AU:'Australia', MX:'Messico', ZA:'Sudafrica', SE:'Svezia', NO:'Norvegia', DK:'Danimarca',
    FI:'Finlandia', IE:'Irlanda', IL:'Israele', AE:'Emirati Arabi', SA:'Arabia Saudita',
    XX:'Sconosciuto',
};
function countryName(code) { return COUNTRY_NAMES[(code||'').toUpperCase()] || code || '?'; }

// Money formatter (CHF for now; switch on currency from server when needed).
function fmtMoney(cents, currency='CHF') {
    const v = (Number(cents) || 0) / 100;
    try { return v.toLocaleString('it-CH', { style:'currency', currency: currency.toUpperCase() }); }
    catch { return v.toFixed(2) + ' ' + currency.toUpperCase(); }
}
function fmtNum(n) { return (Number(n) || 0).toLocaleString('it-CH'); }

// Renders a horizontal country bar list into `el`. `rows` is [{country, requests|count}].
function renderCountryList(el, rows, valueKey='requests') {
    if (!rows || rows.length === 0) { el.innerHTML = '<p style="font-size:13px;color:var(--muted)">Nessun dato</p>'; return; }
    const max = Math.max(...rows.map(r => Number(r[valueKey]) || 0));
    el.innerHTML = rows.slice(0, 12).map(r => {
        const n = Number(r[valueKey]) || 0;
        const pct = max > 0 ? (n/max*100) : 0;
        return `<div class="country-row">
            <span class="paese">${esc(String(r.country || '??').slice(0, 2).toUpperCase())}</span>
            <span style="min-width:110px">${esc(countryName(r.country))}</span>
            <span class="bar"><span class="bar-fill" style="width:${pct.toFixed(1)}%"></span></span>
            <span class="num">${fmtNum(n)}</span>
        </div>`;
    }).join('');
}

// Builds/updates a Chart.js line chart; reuses canvas if already created.
function lineChart(canvasId, labels, datasets) {
    if (typeof Chart === 'undefined') return; // CDN not loaded yet
    if (anCharts[canvasId]) { anCharts[canvasId].destroy(); delete anCharts[canvasId]; }
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;
    anCharts[canvasId] = new Chart(ctx, {
        type:'line',
        data:{ labels, datasets: datasets.map(d => ({ tension:0.3, borderWidth:2, fill:true, pointRadius:2, ...d })) },
        options:{
            responsive:true, maintainAspectRatio:false,
            plugins:{ legend:{ labels:{ color:'#a0a0a8', font:{size:11} } } },
            scales:{
                x:{ ticks:{ color:'#a0a0a8', font:{size:10} }, grid:{ color:'rgba(255,255,255,0.05)' } },
                y:{ beginAtZero:true, ticks:{ color:'#a0a0a8', font:{size:10} }, grid:{ color:'rgba(255,255,255,0.05)' } },
            },
        },
    });
}

function getPeriod() { return parseInt(document.getElementById('an-period').value, 10) || 30; }

ACTIONS.riprovaAnalytics = () => loadAnalytics();
async function loadAnalytics() {
    const days = getPeriod();
    document.getElementById('an-status').textContent = 'Caricamento dati…';
    clearErr('an-err');
    try {
        const [t, s, f] = await Promise.all([
            api('admin/analytics-traffic', { session_token: session, days }),
            api('admin/analytics-sales',   { session_token: session, days }),
            api('admin/analytics-funnel',  { session_token: session, days }),
        ]);
        const ko = [t, s, f].find(x => !x.ok);
        if (ko) { document.getElementById('an-status').innerHTML = erroreHtml(ko.data.error, 'riprovaAnalytics'); return; }
        anCache = { traffic: t.data, sales: s.data, funnel: f.data, days };
        const ts = anCache.traffic.last_update;
        document.getElementById('an-status').textContent = ts
            ? `Ultimo aggiornamento Cloudflare: ${zh(ts)} · periodo: ${days} giorni (oggi compreso, ora svizzera) · la pagina si aggiorna da sola ogni 5 minuti${anCache.traffic.note ? ' · ' + anCache.traffic.note : ''}`
            : `Periodo: ${days} giorni`;
        renderTraffic(anCache.traffic);
        renderDownloads(anCache.traffic);
        renderSales(anCache.sales);
        renderFunnel(anCache.funnel);
    } catch (e) {
        err('an-err', 'Errore JS: ' + e.message);
        console.error('loadAnalytics:', e);
    }
}

function renderTraffic(t) {
    const sito = (t.totals || []).find(r => r.hostname === 'burgtv.com') || { requests:0, bytes:0 };
    const totReq = (t.totals || []).reduce((a,r) => a + Number(r.requests || 0), 0);
    document.getElementById('an-traf-kpi').innerHTML = `
      <div class="stat"><div class="lbl">Visite reali (persone)</div><div class="val">${fmtNum(t.real_visits||0)}</div><div class="sub">${t.beacon_last_day && (Date.now() - new Date(t.beacon_last_day)) > 3*86400000 ? '<span style=\"color:var(--error)\">ultimo dato: ' + esc(zh(t.beacon_last_day, false)) + ' (il sito non manda piu\' le visite?)</span>' : 'conteggio dal sito, bot esclusi, senza cookie'}</div></div>
      <div class="stat"><div class="lbl">Richieste sito (bot incl.)</div><div class="val">${fmtNum(sito.requests)}</div><div class="sub">burgtv.com · Nginx grezzo</div></div>
      <div class="stat"><div class="lbl">Banda servita</div><div class="val">${(Number(sito.bytes)/1024/1024).toFixed(1)} MB</div><div class="sub">burgtv.com</div></div>
      <div class="stat"><div class="lbl">Domini attivi</div><div class="val">${(t.totals||[]).length}</div><div class="sub">sottodomini distinti</div></div>
    `;

    // Daily line — site only
    const days = [...new Set((t.by_day || []).map(d => d.date))].sort();
    const siteSeries = days.map(d => {
        const row = (t.by_day || []).find(r => r.date === d && r.hostname === 'burgtv.com');
        return Number(row?.requests || 0);
    });
    lineChart('an-chart-traffic', days.map(d => d.slice(5)), [
        { label:'Richieste burgtv.com (bot incl.)', data:siteSeries, borderColor:'#B94A8E', backgroundColor:'rgba(185,74,142,0.15)' },
    ]);

    // Countries — site only
    const siteCountries = (t.by_country || []).filter(r => r.hostname === 'burgtv.com').slice(0, 15);
    renderCountryList(document.getElementById('an-traf-countries'), siteCountries);

    // Referrers — only those for burgtv.com host (rest is admin/api noise)
    const refs = (t.referrers || []).filter(r => r.hostname === 'burgtv.com');
    if (refs.length === 0) {
        document.getElementById('an-traf-referrers').innerHTML = '<p style="font-size:13px;color:var(--muted)">Nessuna sorgente registrata in questo periodo.</p>';
    } else {
        const max = Math.max(...refs.map(r => Number(r.requests) || 0));
        document.getElementById('an-traf-referrers').innerHTML = refs.slice(0, 12).map(r => {
            const n = Number(r.requests) || 0;
            const pct = max > 0 ? (n/max*100) : 0;
            const label = r.referrer_host === '(direct)' ? 'Diretto / app' : esc(r.referrer_host);
            return `<div class="country-row">
                <span style="min-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${label}</span>
                <span class="bar"><span class="bar-fill" style="width:${pct.toFixed(1)}%"></span></span>
                <span class="num">${fmtNum(n)}</span>
            </div>`;
        }).join('');
    }
}

function renderDownloads(t) {
    const dl = (t.totals || []).find(r => r.hostname === 'download.burgtv.com') || { requests:0, bytes:0 };
    document.getElementById('an-dl-kpi').innerHTML = `
      <div class="stat"><div class="lbl">Download nel periodo (GitHub)</div><div class="val">${t.github_period?.total ?? '—'}</div><div class="sub">${t.github_period?.total == null ? 'dati dal prossimo aggiornamento' : 'TV ' + (t.github_period.tv ?? 0) + ' · Android ' + (t.github_period.mobile ?? 0) + (t.github_period.since ? ' · dal ' + esc(zh(t.github_period.since, false)) : '') + ' · aggiornamenti compresi'}</div></div>
      <div class="stat"><div class="lbl">Download da sempre (GitHub)</div><div class="val">${fmtNum(t.github_downloads?.total||0)}</div><div class="sub">TV ${fmtNum(t.github_downloads?.tv||0)} + Android ${fmtNum(t.github_downloads?.mobile||0)} · Play Store e App Store non compresi</div></div>
      <div class="stat"><div class="lbl">Richieste check-update</div><div class="val">${fmtNum(dl.requests)}</div><div class="sub">download.burgtv.com · non download</div></div>
      <div class="stat"><div class="lbl">Media/giorno</div><div class="val">${(Number(dl.requests)/Math.max(1,t.days)).toFixed(0)}</div><div class="sub">${t.days} giorni</div></div>
      <div class="stat"><div class="lbl">Paesi raggiunti</div><div class="val">${(t.by_country||[]).filter(r=>r.hostname==='download.burgtv.com').length}</div><div class="sub">distinti</div></div>
    `;

    const days = [...new Set((t.by_day || []).map(d => d.date))].sort();
    const dlSeries = days.map(d => {
        const row = (t.by_day || []).find(r => r.date === d && r.hostname === 'download.burgtv.com');
        return Number(row?.requests || 0);
    });
    lineChart('an-chart-downloads', days.map(d => d.slice(5)), [
        { label:'Richieste check-update (bot incl.)', data:dlSeries, borderColor:'#7B4397', backgroundColor:'rgba(123,67,151,0.15)' },
    ]);

    const dlCountries = (t.by_country || []).filter(r => r.hostname === 'download.burgtv.com').slice(0, 15);
    renderCountryList(document.getElementById('an-dl-countries'), dlCountries);
}

function renderSales(s) {
    const mrr = s.latest?.mrr_cents || 0;
    const ad = s.apple_detail || {};
    const rev = s.revenue || {};
    const newSubs = (s.by_day || []).reduce((a,r) => a + Number(r.new_subscriptions || 0), 0);
    const appleBreak = esc((s.apple || []).map(a => `${a.n} ${PLAN_IT[a.license_type] || a.license_type}`).join(' + ') || '—');
    document.getElementById('an-sales-kpi').innerHTML = `
      <div class="stat"><div class="lbl">Vendite Apple (vere)</div><div class="val">${fmtNum(s.apple_total || 0)}</div><div class="sub">${appleBreak}${ad.vendite_periodo != null ? ' · ' + esc(ad.vendite_periodo) + ' nel periodo' : ''}<br>esclusi: ${esc(ad.regali ?? 0)} regali, ${esc(ad.sandbox ?? 0)} Sandbox, ${esc(ad.rimborsate ?? 0)} rimborsate</div></div>
      <div class="stat"><div class="lbl">Incasso Stripe nel periodo</div><div class="val">${fmtMoney(rev.net_cents || 0)}</div><div class="sub">${esc(rev.payments || 0)} pagamenti · rimborsi ${fmtMoney(rev.refunded_cents || 0)} · ${esc(rev.currency || 'CHF')}</div></div>
      <div class="stat"><div class="lbl">Ricorrente mensile Stripe</div><div class="val">${fmtMoney(mrr)}</div><div class="sub">${esc(s.latest?.active_subs ?? 0)} abbonamenti paganti · ${esc(s.latest?.trialing_subs ?? 0)} in prova${s.latest?.updated_at ? ' · ' + esc(zh(s.latest.updated_at)) : ' · nessuna sincronizzazione ancora'}</div></div>
      <div class="stat"><div class="lbl">Nuovi abbonamenti Stripe</div><div class="val">+${fmtNum(newSubs)}</div><div class="sub">${s.days} giorni</div></div>
    `;
    const days = (s.by_day || []).map(r => r.date);
    const canvasEl = document.getElementById('an-chart-sales');
    const emptyEl  = document.getElementById('an-chart-sales-empty');
    if (days.length === 0) {
        if (anCharts['an-chart-sales']) { anCharts['an-chart-sales'].destroy(); delete anCharts['an-chart-sales']; }
        canvasEl.style.display = 'none'; emptyEl.style.display = 'flex';
    } else {
        canvasEl.style.display = ''; emptyEl.style.display = 'none';
        lineChart('an-chart-sales', days.map(d => d.slice(5)), [
            { label:'Nuovi', data:(s.by_day || []).map(r => Number(r.new_subscriptions || 0)), borderColor:'#10b981', backgroundColor:'rgba(16,185,129,0.15)' },
            { label:'Annullati', data:(s.by_day || []).map(r => Number(r.canceled_subscriptions || 0)), borderColor:'#ef4444', backgroundColor:'rgba(239,68,68,0.10)' },
        ]);
    }
    renderCountryList(document.getElementById('an-sales-countries'), s.countries || [], 'count');
}

function renderFunnel(f) {
    const steps = [
        { label:'Visite al sito',            value: f.visits,        color:'#B94A8E' },
        { label:'Download (GitHub)',         value: f.downloads ?? 0, color:'#7B4397' },
        { label:'Registrazioni',             value: f.registrations, color:'#fbbf24' },
        { label:'Attivazioni TV',            value: f.activations,   color:'#10b981' },
        { label:'Pagamenti (Stripe con i rinnovi + Apple)', value: f.paying, color:'#ef4444' },
    ];
    const max = Math.max(1, ...steps.map(s => s.value));
    document.getElementById('an-funnel').innerHTML = steps.map((s, i) => {
        const pct = (s.value / max * 100).toFixed(1);
        const prev = i > 0 ? steps[i-1].value : null;
        const dropoff = (prev && prev > 0) ? `${((s.value/prev)*100).toFixed(1)}%` : '—';
        return `<div class="funnel-step">
            <div class="label">${s.label}</div>
            <div class="bar"><div class="bar-fill" style="width:${Math.max(2, pct)}%;background:linear-gradient(90deg, ${s.color}, ${s.color}aa)">${fmtNum(s.value)} ${i>0?'· '+dropoff:''}</div></div>
        </div>`;
    }).join('');

    // Identify biggest dropoff between consecutive steps
    let biggestDrop = { from:'', to:'', loss:0 };
    for (let i = 1; i < steps.length; i++) {
        const prev = steps[i-1].value, curr = steps[i].value;
        if (prev > 0) {
            const lossPct = 100 - (curr/prev*100);
            if (lossPct > biggestDrop.loss) {
                biggestDrop = { from: steps[i-1].label, to: steps[i].label, loss: lossPct };
            }
        }
    }
    document.getElementById('an-funnel-tip').textContent = biggestDrop.loss > 30
        ? `Dropoff più rilevante: tra "${biggestDrop.from.replace(/[^\w\s]/g,'').trim()}" e "${biggestDrop.to.replace(/[^\w\s]/g,'').trim()}" si perde il ${biggestDrop.loss.toFixed(0)}%`
        : '';
    // 31/10: numeri che il pannello non mostrava (tutti nello stesso periodo)
    const an = f.android || {}, it = f.ios_trials || {}, pr = f.pair || {};
    document.getElementById('an-extra').innerHTML = `
      <div class="stat"><div class="lbl">Telefoni Android</div><div class="val">${esc(an.nuovi ?? '—')}</div><div class="sub">nuovi nel periodo · ${esc(an.attivi ?? 0)} attivi · ${esc(an.totale ?? 0)} in tutto</div></div>
      <div class="stat"><div class="lbl">Prove iOS</div><div class="val">${esc(it.nuove ?? '—')}</div><div class="sub">iniziate nel periodo · ${esc(it.totale ?? 0)} in tutto</div></div>
      <div class="stat"><div class="lbl">Attivazioni TV</div><div class="val">${esc(f.activations ?? 0)}</div><div class="sub">${esc(f.activations_paid ?? 0)} pagate · ${esc((f.activations ?? 0) - (f.activations_paid ?? 0))} manuali</div></div>
      <div class="stat"><div class="lbl">Segnalazioni dalle app</div><div class="val">${f.reports == null ? '—' : esc(f.reports)}</div><div class="sub">nel periodo</div></div>
      <div class="stat"><div class="lbl">Collegamenti TV dal telefono</div><div class="val">${esc(pr.pair_accettati ?? 0)}</div><div class="sub">accettati · ${esc(pr.pair_rifiutati ?? 0)} rifiutati · ${esc(pr.pair_creati ?? 0)} QR mostrati</div></div>`;
    const va = (f.versions?.android || []).map(v => `${esc(v.version || '?')}: ${esc(v.n)}`).join(' · ') || '—';
    const vo = (f.versions?.altre_dal_consenso || []).map(v => `${esc(v.platform)} ${esc(v.version || '?')}: ${esc(v.n)}`).join(' · ') || '—';
    document.getElementById('an-versions').innerHTML = `<strong>Versioni in uso</strong> — Android telefono (ultimi 30 giorni): ${va}<br><span style="color:var(--muted)">TV e iPhone (dal consenso al primo avvio, 90 giorni): ${vo}</span>`;

}

async function refreshAnalytics() {
    document.getElementById('an-status').textContent = 'Sincronizzazione in corso da Cloudflare + Stripe…';
    const { ok, data } = await api('admin/analytics-refresh', { session_token: session, days_back: getPeriod() });
    if (!ok) { document.getElementById('an-status').innerHTML = erroreHtml(data.error, 'riprovaAnalytics'); return; }
    document.getElementById('an-status').textContent = `Sync: ${data.cloudflare?.rows||0} righe Cloudflare, ${data.stripe?.rows||0} righe Stripe`;
    setTimeout(loadAnalytics, 800);
}
