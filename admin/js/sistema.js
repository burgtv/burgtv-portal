// ===== Sistema (live VPS / DB / Cloudflare) =====
function fmtBytes(n) {
    n = Number(n) || 0;
    if (n < 1024) return n + ' B';
    if (n < 1024**2) return (n/1024).toFixed(1) + ' KB';
    if (n < 1024**3) return (n/1024/1024).toFixed(1) + ' MB';
    return (n/1024/1024/1024).toFixed(2) + ' GB';
}
function fmtUptime(sec) {
    sec = Math.floor(Number(sec) || 0);
    const d = Math.floor(sec / 86400);
    const h = Math.floor((sec % 86400) / 3600);
    const m = Math.floor((sec % 3600) / 60);
    return `${d}g ${h}h ${m}m`;
}
function sysCard({label, value, sub, pct, status}) {
    const bar = (pct !== undefined && pct !== null) ? `<div class="sys-bar"><div style="width:${Math.min(100, Math.max(0, pct))}%"></div></div>` : '';
    return `<div class="sys-card ${status||''}">
        <div class="lbl"><span>${label}</span><span class="dot"></span></div>
        <div class="val">${value}</div>
        <div class="sub">${sub||''}</div>
        ${bar}
    </div>`;
}

ACTIONS.riprovaSistema = () => loadSystemStats();
async function loadSystemStats() {
    const errEl = document.getElementById('sys-err');
    const { ok, data } = await api('admin/system-stats', { session_token: session });
    if (!ok) {
        errEl.innerHTML = erroreHtml(data.error, 'riprovaSistema'); errEl.classList.add('show');
        document.getElementById('sys-last-update').textContent = 'non aggiornato';
        return;
    }
    if (errEl) errEl.classList.remove('show');
    document.getElementById('sys-last-update').textContent = 'aggiornato ' + oraIt(data.fetched_at, true);

    // VPS cards
    const ram = data.vps?.ram;
    const load = data.vps?.load;
    const disk = data.vps?.disk;
    const vpsCards = [];
    if (ram) vpsCards.push(sysCard({
        label: 'RAM',
        value: `${fmtBytes(ram.used_bytes)} / ${fmtBytes(ram.total_bytes)}`,
        sub: `${ram.pct}% in uso`,
        pct: ram.pct, status: ram.status,
    }));
    if (load) vpsCards.push(sysCard({
        label: 'Load Average',
        value: `${load.load_1m.toFixed(2)}`,
        sub: `5 min: ${load.load_5m.toFixed(2)} · 15 min: ${load.load_15m.toFixed(2)}${load.processori ? ' · ' + load.processori + ' processori' : ''}`,
        status: load.status,
    }));
    if (disk) vpsCards.push(sysCard({
        label: 'Disco',
        value: `${fmtBytes(disk.used_bytes)} / ${fmtBytes(disk.total_bytes)}`,
        sub: `${disk.pct}% — liberi ${fmtBytes(disk.avail_bytes)}${disk.updated_at ? ' · misurato il ' + esc(dataOra(typeof disk.updated_at === 'number' || /^\d+$/.test(disk.updated_at) ? Number(disk.updated_at) * (Number(disk.updated_at) < 1e12 ? 1000 : 1) : disk.updated_at)) : ''}`,
        pct: disk.pct, status: disk.status,
    }));
    vpsCards.push(sysCard({
        label: 'Uptime VPS',
        value: fmtUptime(data.vps?.uptime_seconds || 0),
        sub: '',
        status: 'green',
    }));
    document.getElementById('sys-vps-grid').innerHTML = vpsCards.join('');

    // DB cards
    const db = data.db;
    const dbCards = [];
    if (db.risponde === false) dbCards.push(sysCard({ label: 'Database', value: 'Non disponibile', sub: 'Il database non ha risposto alla misura: riprova.', status: 'red' }));
    else {
    dbCards.push(sysCard({
        label: 'Connessioni attive',
        value: `${db.connections.active} / ${db.connections.max}`,
        sub: `${db.connections.pct}% del limite`,
        pct: db.connections.pct, status: db.connections.status,
    }));
    dbCards.push(sysCard({
        label: 'Dimensione DB',
        value: fmtBytes(db.size_bytes),
        sub: 'database burgtv',
        status: 'green',
    }));
    }
    document.getElementById('sys-db-grid').innerHTML = dbCards.join('');

    const tables = (db.top_tables || []);
    document.getElementById('sys-db-tables').innerHTML = tables.length === 0
        ? '<p style="font-size:13px;color:var(--muted)">Nessun dato</p>'
        : tables.map(t => `<div style="display:flex;justify-content:space-between;padding:6px 10px;background:var(--bg3);border-radius:6px;margin-bottom:4px;font-size:13px">
            <span style="font-family:monospace">${esc(t.name)}</span>
            <span style="color:var(--muted)">${fmtBytes(t.bytes)}</span>
          </div>`).join('');

    // Cloudflare cards
    const cf = data.cloudflare;
    const cfGrid = document.getElementById('sys-cf-grid');
    if (!cf) {
        cfGrid.innerHTML = '<p style="font-size:13px;color:var(--muted)">Dati Cloudflare non disponibili (token o zone non configurati).</p>';
    } else {
        const cfCards = [];
        cfCards.push(sysCard({
            label: 'Richieste 24h',
            value: cf.requests_24h.toLocaleString('it-CH'),
            sub: `cache hit ${cf.cache_hit_pct}%`,
            status: 'green',
        }));
        cfCards.push(sysCard({
            label: 'Banda servita 24h',
            value: fmtBytes(cf.bandwidth_24h_bytes),
            sub: '',
            status: 'green',
        }));
        cfCards.push(sysCard({
            label: 'Visitatori unici 24h',
            value: cf.unique_visitors_24h.toLocaleString('it-CH'),
            sub: '',
            status: 'green',
        }));
        cfCards.push(sysCard({
            label: 'Minacce bloccate 24h',
            value: cf.threats_blocked_24h.toLocaleString('it-CH'),
            sub: 'da Cloudflare WAF',
            status: cf.threats_blocked_24h > 1000 ? 'yellow' : 'green',
        }));
        cfGrid.innerHTML = cfCards.join('');
    }
}
