// Scheda Sicurezza: eventi, ban di dispositivi e IP (22/12/2026: filtri e pagine A7, "Segna risolti" A6, tipi veri A23,
// eventi dichiarati dall'app segnalati come non verificati A14, finestre della pagina al posto di prompt/alert A21).
let secOffset = 0, secAperti = [], secGiro = 0, secSempre = false;
const SEC_PAGE = 50;
const SEV_COLOR = { critical: '#b91c1c', high: '#c2410c', medium: '#a16207', low: '#4b5563' };   // bianco sopra: contrasto oltre 4,5 (A31)
const SEV_IT = { critical: 'critica', high: 'alta', medium: 'media', low: 'bassa' };
const SEC_TIPI = { root: 'Dispositivo con root', emulator: 'Emulatore', frida: 'Frida o Xposed', xposed: 'Xposed', tampered_signature: 'Firma dell\'app alterata',
    pkg_renamed: 'App rinominata', debugger_attached: 'Debugger collegato', legacy_shared: 'TV vecchia usata da piu\' reti', forgot_daily_cap: 'Troppi "Password dimenticata"',
    tlic_notice_capped: 'Tetto e-mail di avviso raggiunto', tlic_migration_conflict: 'TV vecchia ancora attiva', brute_login: 'Tentativi di accesso', license_hammer: 'Raffica di controlli licenza',
    cloned_device: 'Dispositivo clonato', geo_anomaly: 'Paesi troppo lontani', activate_burst: 'Raffica di attivazioni', device_overlimit: 'Troppi dispositivi' };
// Questi li DICHIARA l'app su una rotta aperta a tutti: dispositivo ed e-mail possono essere inventati
const SEC_DICHIARATI = new Set(['root', 'emulator', 'frida', 'xposed', 'tampered_signature', 'pkg_renamed', 'debugger_attached']);
const SEC_NV = '<span class="tag warn" title="Lo ha dichiarato un\'app senza accesso: dispositivo ed e-mail possono essere inventati. Verifica prima di bannare.">non verificato</span>';
function secTipo(t) { return SEC_TIPI[t] || t; }
function sevBadge(s) { return `<span class="sev-badge" style="background:${SEV_COLOR[s] || '#4b5563'}">${esc(SEV_IT[s] || s)}</span>`; }
function getSecPeriod() { return parseInt(document.getElementById('sec-period').value, 10) || 7; }

ACTIONS.riprovaSicurezza = () => loadSecurity();
async function loadSecurity() {
    clearErr('sec-err');
    const days = getSecPeriod(), stato = document.getElementById('sec-status');
    stato.textContent = 'Caricamento…';
    const { ok, data } = await api('admin/security-overview', { session_token: session, days });
    if (!ok) { stato.innerHTML = erroreHtml(data.error, 'riprovaSicurezza'); document.getElementById('sec-tbody').innerHTML = ''; document.getElementById('sec-pagination').innerHTML = ''; return; }
    const c = data.cards || {};
    for (const [id, k] of [['24h', 'events_24h'], ['7d', 'events_7d'], ['crit', 'critical_pending'], ['dban', 'devices_banned'], ['ipban', 'ips_banned']]) document.getElementById('sec-c-' + id).textContent = c[k] ?? 0;
    stato.textContent = `Ultimi ${days === 1 ? '24 ore' : days + ' giorni'} · orari svizzeri`;
    secRiempiTipi(data.byType || []);
    await secFiltra();
}
function secRiempiTipi(presenti) {   // i tipi che ci sono davvero nel periodo (con il numero), poi gli altri conosciuti
    const sel = document.getElementById('sec-fltype'), scelto = sel.value, n = {};
    presenti.forEach(x => { n[x.event_type] = (n[x.event_type] || 0) + Number(x.n || 0); });
    const tutti = [...new Set([...Object.keys(n).sort((a, b) => n[b] - n[a]), ...Object.keys(SEC_TIPI), ...(scelto ? [scelto] : [])])];
    sel.innerHTML = '<option value="">Tutti i tipi</option>' + tutti.map(t => `<option value="${esc(t)}">${esc(secTipo(t))}${n[t] ? ` (${n[t]})` : ''}</option>`).join('');
    sel.value = scelto;
}
/** Ogni cambio di filtro riparte dalla prima pagina (A7: dalla pagina 2 l'elenco sembrava vuoto) */
function secFiltra(sempre = false) { secOffset = 0; secSempre = sempre === true; return loadSecurityEvents(); }
ACTIONS.riprovaEventi = () => loadSecurityEvents();
ACTIONS.criticiAperti = () => {   // riquadro "Critici aperti": tutti, anche piu' vecchi del periodo scelto (A22)
    document.getElementById('sec-fltype').value = ''; document.getElementById('sec-flsev').value = 'critical';
    document.getElementById('sec-unres').checked = true; document.getElementById('sec-q').value = ''; secFiltra(true);
};
async function loadSecurityEvents() {
    const mio = ++secGiro, tb = document.getElementById('sec-tbody'), v = id => document.getElementById(id).value.trim() || null;
    const { ok, data } = await api('admin/security-events-list', { session_token: session, days: secSempre ? 0 : getSecPeriod(), event_type: v('sec-fltype'), severity: v('sec-flsev'),
        only_unresolved: document.getElementById('sec-unres').checked, q: v('sec-q'), offset: secOffset, limit: SEC_PAGE });
    if (mio !== secGiro) return;
    secAperti = [];
    if (!ok) { tb.innerHTML = erroreHtml(data.error, 'riprovaEventi', 8); document.getElementById('sec-pagination').innerHTML = ''; return; }
    const rows = data.rows || [], total = data.total ?? 0;
    if (!rows.length && total > 0 && secOffset > 0) { secOffset = 0; return loadSecurityEvents(); }   // pagina che non c'e' piu'
    secAperti = rows.filter(r => !r.resolved).map(r => Number(r.id)).filter(Boolean);
    tb.innerHTML = rows.map(r => `<tr>
            <td style="font-size:12px;color:var(--muted)">${esc(dataOra(r.created_at))}</td>
            <td>${esc(secTipo(r.event_type))}${SEC_DICHIARATI.has(r.event_type) ? ' ' + SEC_NV : ''}</td>
            <td>${sevBadge(r.severity)}</td>
            <td style="font-family:monospace;font-size:11px">${esc(truncate(r.device_id, 18))}</td>
            <td style="font-size:12px;overflow-wrap:anywhere">${esc(r.email || '—')}</td>
            <td style="font-family:monospace;font-size:11px;overflow-wrap:anywhere">${esc(r.ip || '—')}</td>
            <td>${r.resolved ? 'risolto' : 'aperto'}</td>
            <td><button type="button" class="secondary small" data-act="openSecEvent" data-id="${esc(r.id)}">Dettagli</button></td>
        </tr>`).join('') || '<tr><td colspan="8" style="text-align:center;color:var(--muted);padding:20px">Nessun evento per i filtri scelti</td></tr>';
    const from = total === 0 ? 0 : secOffset + 1, to = Math.min(secOffset + SEC_PAGE, total);
    document.getElementById('sec-pagination').innerHTML = `<span style="color:var(--muted)">${from}–${to} di ${esc(total)}${secSempre ? ' · da sempre' : ''}</span>
        ${secOffset > 0 ? '<button type="button" class="secondary small" onclick="secPagePrev()">‹ Precedente</button>' : ''}
        ${to < total ? '<button type="button" class="secondary small" onclick="secPageNext()">Successivo ›</button>' : ''}`;
}
function secPagePrev() { secOffset = Math.max(0, secOffset - SEC_PAGE); loadSecurityEvents(); }
function secPageNext() { secOffset += SEC_PAGE; loadSecurityEvents(); }

ACTIONS.openSecEvent = d => openSecurityEvent(Number(d.id));
ACTIONS.banDevice = d => banDeviceFromEvent(d.device, Number(d.event), d.nv === '1');
ACTIONS.banIp = d => banIpFromEvent(d.ip, Number(d.event));
ACTIONS.resolveEvent = d => resolveSecurityEvent(Number(d.event));
ACTIONS.unbanDevice = d => unbanDevice(d.device);
ACTIONS.unbanIp = d => unbanIp(d.ip);
async function openSecurityEvent(id) {
    const { ok, data } = await api('admin/security-event-detail', { session_token: session, id });
    if (!ok) { avviso(data.error); return; }
    const e = data.event, nv = SEC_DICHIARATI.has(e.event_type), riga = (k, v) => v ? `<div><b>${k}</b>: ${v}</div>` : '';
    openModal(`<h3 style="margin-top:0">Evento #${esc(e.id)}</h3>
        ${nv ? `<div class="err show" style="color:var(--warn);background:none;border-color:var(--warn)">Non verificato: lo ha dichiarato un'app senza accesso. Dispositivo ed e-mail possono essere inventati: controlla nella scheda del cliente prima di bannare.</div>` : ''}
        <div style="font-size:13px;line-height:1.7;overflow-wrap:anywhere">
            ${riga('Tipo', `${esc(secTipo(e.event_type))} <code>${esc(e.event_type)}</code>`)}${riga('Gravità', sevBadge(e.severity))}${riga('Quando', esc(dataOra(e.created_at)))}
            ${riga('Dispositivo', e.device_id && `<code>${esc(e.device_id)}</code>`)}${riga('Email', esc(e.email || ''))}${riga('IP', e.ip && `<code>${esc(e.ip)}</code> ${e.country ? `(${esc(e.country)})` : ''}`)}
            ${riga('User-Agent', e.user_agent && `<code style="font-size:11px">${esc(e.user_agent)}</code>`)}
            ${e.resolved ? `<div style="margin-top:8px;color:var(--success)"><b>Risolto</b> il ${esc(dataOra(e.resolved_at))} da ${esc(e.resolved_by || '')}${e.notes ? ` — "${esc(e.notes)}"` : ''}</div>` : ''}
            <div style="margin-top:12px"><b>Dettagli</b>:<pre style="background:var(--bg3);padding:10px;border-radius:6px;font-size:11px;max-height:200px;overflow:auto;white-space:pre-wrap">${esc(JSON.stringify(e.details, null, 2))}</pre></div>
        </div>
        <div style="display:flex;gap:8px;margin-top:16px;flex-wrap:wrap">
            ${e.device_id && !e.resolved ? `<button type="button" class="danger small" data-act="banDevice" data-device="${esc(e.device_id)}" data-event="${esc(e.id)}" data-nv="${nv ? 1 : 0}">Ban dispositivo</button>` : ''}
            ${e.ip && !e.resolved ? `<button type="button" class="danger small" data-act="banIp" data-ip="${esc(e.ip)}" data-event="${esc(e.id)}">Ban IP</button>` : ''}
            ${!e.resolved ? `<button type="button" class="secondary small" data-act="resolveEvent" data-event="${esc(e.id)}">Segna risolto</button>` : ''}
            <button type="button" class="secondary small" style="margin-left:auto" onclick="closeModal()">Chiudi</button>
        </div>`);
}
async function banDeviceFromEvent(device_id, eventId, nonVerificato) {
    const reason = await askInput({ title: 'Ban dispositivo', text: `${nonVerificato ? 'ATTENZIONE: evento non verificato, il dispositivo potrebbe essere di un cliente che non c\'entra.\n' : ''}Il dispositivo ${truncate(device_id, 24)} perde il Premium. Motivo:`,
        validate: v => v.length >= 5 ? null : 'Scrivi il motivo (almeno 5 caratteri)' });
    if (!reason) return;
    const totp = await askTotp('bloccare il dispositivo (toglie il Premium al cliente)'); if (!totp) return;
    const { ok, data } = await api('admin/security-action-ban-device', { session_token: session, device_id, reason, totp_code: totp });
    if (!ok) { avviso(data.error); return; }
    await api('admin/security-event-resolve', { session_token: session, id: eventId, notes: `Dispositivo bannato: ${reason}` });
    closeModal(); loadSecurity();
    avviso('Dispositivo bloccato: non ha piu\' il Premium (TV, iPhone e Android) e non puo\' piu\' essere aggiunto a una licenza.');
}
async function banIpFromEvent(ip, eventId) {
    const h = await askInput({ title: 'Ban IP', text: `Per quante ore bloccare ${ip}? 0 = senza scadenza, 24 = un giorno.`, inputmode: 'numeric', placeholder: '24',
        validate: v => /^\d{1,4}$/.test(v) && Number(v) <= 8760 ? null : 'Un numero di ore da 0 a 8760' });
    if (h === null) return;
    const hours = Number(h), { ok, data } = await api('admin/security-action-ban-ip', { session_token: session, ip, expires_hours: hours });
    if (!ok) { avviso(data.error); return; }
    await api('admin/security-event-resolve', { session_token: session, id: eventId, notes: `IP bannato per ${hours} ore` });
    closeModal(); loadSecurity();
    avviso((hours > 0 ? `IP bloccato per ${hours} ore` : 'IP bloccato senza scadenza') + (String(ip).includes(':') ? ' (indirizzo IPv6: bloccata tutta la sua rete /64)' : '') + '. Il pannello admin resta raggiungibile.');
}
async function resolveSecurityEvent(id) {
    const notes = await askInput({ title: 'Segna risolto', text: 'Nota (facoltativa):' });
    if (notes === null) return;
    const { ok, data } = await api('admin/security-event-resolve', { session_token: session, id, notes });
    if (!ok) { avviso(data.error); return; }
    closeModal(); loadSecurity();
}
// 31/10: risolvere in blocco. Con un tipo scelto: tutti gli aperti di quel tipo; altrimenti quelli aperti mostrati (A6: prima mai trovati)
async function resolveSecurityBulk() {
    const type = document.getElementById('sec-fltype').value || '', ids = type ? [] : secAperti.slice();
    if (!type && !ids.length) { avviso('Nessun evento aperto in questa pagina.'); return; }
    const what = type ? `tutti gli eventi aperti di tipo "${secTipo(type)}"` : ids.length === 1 ? 'l\'evento aperto mostrato' : `i ${ids.length} eventi aperti mostrati`;
    const notes = await askInput({ title: 'Segna risolti', text: `Segnare come risolti ${what}? Nota (facoltativa):` });
    if (notes === null) return;
    let totp;
    if (type || ids.length > 20) { totp = await askTotp('segnare come risolti ' + what); if (!totp) return; }
    const { ok, data } = await api('admin/security-events-resolve-bulk', { session_token: session, ids, event_type: type || undefined, notes, totp_code: totp });
    if (!ok) { avviso(data.error); return; }
    avviso(data.resolved === 1 ? 'Un evento segnato come risolto.' : `${data.resolved} eventi segnati come risolti.`);
    loadSecurity();
}
async function openBlacklist() {
    const { ok, data } = await api('admin/security-blacklist-list', { session_token: session });
    if (!ok) { avviso(data.error); return; }
    pbStyle();
    const btn = (act, k, v) => `<button type="button" class="secondary small" data-act="${act}" data-${k}="${esc(v)}">Sblocca</button>`;
    const tab = (righe, vuoto, h) => !righe.length ? `<p style="color:var(--muted);font-size:13px">${vuoto}</p>` : `<table class="pbt"><tr class="pbt-h">${h.map(x => `<th>${x}</th>`).join('')}<th></th></tr>${righe.join('')}</table>`;
    openModal(`<h3 style="margin-top:0">Dispositivi e IP bloccati</h3>
        <h4 style="margin-top:16px;font-size:14px">Dispositivi (${data.devices.length})</h4>${tab(data.devices.map(d => `<tr><td data-l="Dispositivo" style="font-family:monospace;font-size:11px">${esc(truncate(d.device_id, 18))}</td><td data-l="Motivo">${esc(d.reason || '')}</td><td data-l="Quando">${esc(dataOra(d.banned_at))}</td><td class="pbt-act">${btn('unbanDevice', 'device', d.device_id)}</td></tr>`), 'Nessun dispositivo bloccato.', ['Dispositivo', 'Motivo', 'Quando'])}
        <h4 style="margin-top:20px;font-size:14px">IP (${data.ips.length})</h4>${tab(data.ips.map(d => `<tr><td data-l="IP" style="font-family:monospace">${esc(d.ip)}${d.scaduto ? ' <span class="tag">scaduto</span>' : ''}</td><td data-l="Motivo">${esc(d.reason || '')}</td><td data-l="Scade">${d.expires_at ? esc(dataOra(d.expires_at)) : 'mai'}</td><td class="pbt-act">${btn('unbanIp', 'ip', d.ip)}</td></tr>`), 'Nessun IP bloccato.', ['IP', 'Motivo', 'Scade'])}
        <div style="margin-top:16px;text-align:right"><button type="button" class="secondary small" onclick="closeModal()">Chiudi</button></div>`);
}
async function unbanDevice(device_id) {
    if (!await askConfirm({ title: 'Sblocca dispositivo', text: 'Sbloccare questo dispositivo?', ok: 'Sblocca' })) return;
    const totp = await askTotp('sbloccare il dispositivo'); if (!totp) return;   // A15
    const { ok, data } = await api('admin/security-unban', { session_token: session, device_id, totp_code: totp });
    if (!ok) { avviso(data.error); return; }
    const who = (data.previous_customers || []).join(', ');
    await openBlacklist();
    avviso(who ? `Dispositivo sbloccato. Prima del blocco era di: ${who}. Per ridargli il Premium aggiungilo dalla scheda del cliente o fagli rifare l'accesso.`
        : 'Dispositivo sbloccato. Non risulta a quale cliente apparteneva: se serve, riaggiungilo dalla scheda del cliente.');
}
async function unbanIp(ip) {
    if (!await askConfirm({ title: 'Sblocca IP', text: 'Sbloccare questo IP?', ok: 'Sblocca' })) return;
    const { ok, data } = await api('admin/security-unban', { session_token: session, ip });
    if (!ok) { avviso(data.error); return; }
    openBlacklist();
}
document.getElementById('sec-q').addEventListener('keydown', e => { if (e.key === 'Enter') secFiltra(); });
