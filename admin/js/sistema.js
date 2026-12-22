// Server: memoria, disco, carico e database in parole semplici (rotta admin/system-stats). Un dato che manca si dice, mai 0 in verde.
/** Il disco lo misura un lavoro ogni minuto: una misura di ore fa non dice piu' niente */
function discoFresco(d) { return d && (!d.updated_at || Date.now() - Number(d.updated_at) * (Number(d.updated_at) < 1e12 ? 1000 : 1) < 3 * 36e5) ? d : null; }
CARICA.server = () => { el('sys-last-update').textContent = 'Sto leggendo…'; brLoad(); emLoad(); loadSystemStats(); daSolaUltima = Date.now(); };
ACTIONS.aggiornaServer = () => CARICA.server();
let serverGiri = 0;
/** Ogni 15 secondi il server, ogni minuto anche backup ed e-mail; senza svuotare i riquadri che si stanno leggendo */
function serverDaSolo() { if (document.querySelector('#pag-server details[open]')) return; loadSystemStats(true); if (++serverGiri % 4 === 0) { brLoad(true); emLoad(true); } }
function misuratoIl(v) { const n = Number(v); return dataOra(/^\d+$/.test(String(v)) ? n * (n < 1e12 ? 1000 : 1) : v); }
const SYS_K = { green: 'ok', yellow: 'av', red: 'er' };
ACTIONS.riprovaSistema = () => loadSystemStats();
async function loadSystemStats(piano) {
    const box = el('sys-corpo'); if (!piano) box.innerHTML = caricando(3);
    const { ok, data } = await api('admin/system-stats', { session_token: session });
    if (!ok) { box.innerHTML = erroreHtml(data.error, 'riprovaSistema'); el('sys-last-update').textContent = 'Server non letto'; return; }
    el('sys-last-update').textContent = `Letto alle ${oraIt(data.fetched_at, true)}, ora svizzera. Si aggiorna da solo.`;
    const v = data.vps || {}, db = data.db || {}, muto = db.risponde === false, c = db.connections, cf = data.cloudflare;
    const st = [v.ram, v.disk, v.load, !muto && c].filter(Boolean).map(x => x.status), manca = [v.ram, discoFresco(v.disk), v.load, muto || c].some(x => !x), k = muto || st.includes('red') ? 'er' : st.includes('yellow') || manca ? 'av' : 'ok', acceso = v.uptime_seconds ? `, acceso da ${durata(v.uptime_seconds)}` : '';
    const uso = (nome, x, val, sotto) => x ? `<div><dt>${nome}</dt><dd>${val} <span class="${SYS_K[x.status] || 'ne'}-t">${x.status === 'green' ? '' : x.status === 'red' ? '(troppo)' : '(alto)'}</span></dd>${x.pct != null ? barra(x.pct) : ''}<small>${sotto}</small></div>` : voceDato(nome, 'Non disponibile');
    box.innerHTML = `<p>${stato(k, muto ? 'Il database non ha risposto alla misura' : k === 'ok' ? 'Funziona' + acceso : k === 'av' ? (st.includes('yellow') ? 'Funziona, ma qualcosa è alto' : v.disk && !discoFresco(v.disk) ? 'La misura del disco è vecchia: non si sa quanto spazio c\'è adesso' : 'Una misura manca: non si sa se va tutto bene') + acceso : 'Sotto sforzo' + acceso)}</p><dl class="dati" style="margin-top:14px">
        ${uso('Memoria', v.ram && v.ram.total_bytes ? v.ram : null, v.ram && `${v.ram.pct}% usata`, v.ram && `${fmtBytes(v.ram.used_bytes)} su ${fmtBytes(v.ram.total_bytes)}`)}
        ${uso('Spazio su disco', v.disk, v.disk && `${v.disk.pct}% usato`, v.disk && `${fmtBytes(v.disk.avail_bytes)} liberi su ${fmtBytes(v.disk.total_bytes)}${v.disk.updated_at ? ', misurato il ' + esc(misuratoIl(v.disk.updated_at)) : ''}`)}
        ${v.load ? voceDato('Carico', { green: 'basso', yellow: 'alto', red: 'troppo alto' }[v.load.status] || 'non noto', `${v.load.load_1m.toFixed(2)} nell'ultimo minuto, ${v.load.load_5m.toFixed(2)} in 5, ${v.load.load_15m.toFixed(2)} in 15${v.load.processori ? `, ${v.load.processori} processori` : ''}`) : voceDato('Carico', 'Non disponibile')}
        ${muto ? voceDato('Database', 'Non disponibile', 'non ha risposto: riprova') : voceDato('Database', fmtBytes(db.size_bytes), `${c.active} collegamenti su ${c.max}`)}</dl>
        <details style="margin-top:10px"><summary>Dettagli tecnici</summary><h3>Tabelle più grandi</h3>${(db.top_tables || []).length ? `<ul class="voci">${db.top_tables.map(t => `<li><span class="corpo cod">${esc(t.name)}</span><span class="num">${fmtBytes(t.bytes)}</span></li>`).join('')}</ul>` : '<p class="m">Non disponibili.</p>'}
        <h3>Cloudflare, ultime 24 ore</h3>${cf ? `<dl class="dati">${voceDato('Richieste, robot compresi', fmtNum(cf.requests_24h), `${cf.cache_hit_pct}% servite dalla copia di Cloudflare`)}${voceDato('Dati inviati', fmtBytes(cf.bandwidth_24h_bytes))}${voceDato('Indirizzi diversi', fmtNum(cf.unique_visitors_24h), 'robot compresi, non sono persone')}${voceDato('Minacce bloccate', fmtNum(cf.threats_blocked_24h), cf.threats_blocked_24h > 1000 ? 'più del solito' : '')}</dl>` : '<p class="m">Non disponibili.</p>'}</details>`;
}
