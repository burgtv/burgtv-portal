// Sicurezza: eventi in italiano, filtri e pagine (A6, A7, A22, A23), etichetta sugli eventi non verificati (A14). I blocchi stanno in bloccati.js.
let secOffset = 0, secAperti = [], secGiro = 0, secSempre = true;
const SEC_PAGE = 50;
const SEV = { critical: ['er', 'Grave'], high: ['av', 'Alta'], medium: ['ne', 'Media'], low: ['ne', 'Bassa'] };
const SEC_TIPI = { root: 'Dispositivo modificato (root)', emulator: 'App avviata su un emulatore', frida: 'Strumento per manomettere l\'app (Frida)', xposed: 'Strumento per manomettere l\'app (Xposed)', tampered_signature: 'App modificata: firma alterata', pkg_renamed: 'App modificata: nome cambiato',
    debugger_attached: 'App spiata con un debugger', legacy_shared: 'TV vecchia usata da più reti', forgot_daily_cap: 'Troppe richieste "Password dimenticata"',
    brute_login: 'Molti accessi sbagliati', license_hammer: 'Troppi controlli della licenza in poco tempo', cloned_device: 'Dispositivo copiato', geo_anomaly: 'Accessi da paesi troppo lontani', activate_burst: 'Troppe attivazioni in poco tempo', device_overlimit: 'Troppi dispositivi sulla stessa licenza',
    app_events_capped: 'Troppi eventi mandati dalle app: raggiunto il limite dell\'ora', sync_sandbox_created: 'Gruppo di prova creato', sync_sandbox_refused: 'Gruppo di prova rifiutato', sync_ent_sandbox_mix: 'Gruppo di prova e vero mescolati',
    sync_ent_gift_bound: 'Regalo usato da un dispositivo', sync_ent_gift_bound_unnotified: 'Regalo usato, avviso Telegram non partito', sync_ent_apple_many: 'Acquisto Apple su troppi dispositivi', sync_ent_many_groups: 'Troppi gruppi di sincronizzazione', sync_ent_seat_moved: 'Dispositivo passato a un altro gruppo', sync_ent_trial_seat_busy: 'Prova già usata con un\'altra chiave' };
// Questi nascono senza un accesso: li dichiara un'app su una rotta aperta, o una richiesta senza identita' dimostrata. Dispositivo ed
// e-mail possono essere inventati. Il server nuovo lo scrive su ogni riga (verificato) e li tiene in una lista a parte; per quello di oggi la regola e' qui.
const SEC_SENZA_ACCESSO = /^(root|emulator|frida|xposed|tampered_signature|pkg_renamed|debugger_attached|(mlic|tlic)_(app_mismatch|attest_invalid|bad_challenge|bad_signature|bad_session|bad_tv_session|bootloader_unlocked|rate_limited))$/;
const secNonVerificato = e => e.verificato !== undefined ? !e.verificato : SEC_SENZA_ACCESSO.test(e.event_type || '');
let secFonte = 'verificati';   // 'verificati' | 'non_verificati' | '' (tutti)
const SEC_NV = '<span class="tag warn">non verificato</span>';
function secTipo(t) { const x = secBase(t); if (x) return `${SEC_LIC[x.b][0]} (${x.dove})`; return SEC_TIPI[t] || String(t || 'evento').replace(/_/g, ' '); }
function secGrav(s) { const [k, t] = SEV[s] || ['ne', s || 'non nota']; return stato(k, esc(t)); }
const secNome = e => (secSpiega(e) || {}).nome || secTipo(e.event_type);
/** "Informazione" solo per un evento non verificato, gia' gestito dal server e con una spiegazione normale (sicurezza-nomi.js) */
const secInnocuo = e => secNonVerificato(e) && !!(secSpiega(e) || {}).innocuo;
const secGravDi = e => secInnocuo(e) ? stato('ne', 'Informazione') : secGrav(e.severity);
function getSecPeriod() { return parseInt(el('sec-period').value, 10) || 7; }
CARICA.sicurezza = d => { if (d && d.fonte) { el('sec-flsev').value = ''; el('sec-fltype').value = ''; el('sec-unres').checked = true; secSempre = true; secFonte = d.fonte; } loadSecurity(); bloccatiCarica(); if (d && d.evento) { openSecurityEvent(Number(d.evento)); history.replaceState({ p: 'sicurezza', dati: null }, '', '#sicurezza'); } };
ACTIONS.riprovaSicurezza = () => loadSecurity();
async function loadSecurity() {
    const st = el('sec-status'); st.textContent = 'Sto contando…';
    const [r] = await Promise.all([api('admin/security-overview', { session_token: session, days: getSecPeriod() }), secFiltra(secSempre)]);
    if (!r.ok) { st.innerHTML = erroreHtml(r.data.error, 'riprovaSicurezza'); return; }
    const c = r.data.cards || {}; secRiempiTipi(r.data.byType || []);
    const n = x => x ?? 'non si sa';
    st.textContent = `${c.events_24h == null ? 'Non si sa quanti eventi' : pl(c.events_24h, 'evento', 'eventi')} nelle ultime 24 ore, ${n(c.events_7d)} negli ultimi 7 giorni. Gravi ancora da vedere: ${n(c.critical_pending)}.${c.non_verificati_aperti !== undefined ? ` Non verificati, a parte: ${c.non_verificati_aperti}.` : ''} Bloccati: ${pl(c.devices_banned ?? 0, 'dispositivo', 'dispositivi')}, ${pl(c.ips_banned ?? 0, 'rete', 'reti')}.`;
    secScelte(c);
}
let secConti = null;
function secScelte(c) {
    const nv = secFonte === 'non_verificati', gravi = el('sec-flsev').value === 'critical' && secSempre && !nv; if (c) secConti = c; const k = secConti || {};
    el('sec-scelte').innerHTML = [['aperti', 'Da vedere', !gravi && !nv && el('sec-unres').checked && secSempre, k.aperti ?? null], ['criticiAperti', 'Solo gravi', gravi, k.critical_pending ?? null], ...(k.non_verificati_aperti !== undefined ? [['nonVerificati', 'Non verificati', nv, k.non_verificati_aperti]] : []), ['tuttiEventi', 'Tutti nel periodo', !el('sec-unres').checked && !secSempre, null]].map(([a, t, si, n]) => `<button type="button" data-act="${a}" aria-pressed="${si}">${t}${n != null ? ` <span class="num">${fmtNum(n)}</span>` : ''}</button>`).join('');
}
function secRiempiTipi(presenti) {   // i tipi che ci sono davvero nel periodo (con il numero), poi gli altri conosciuti
    const sel = el('sec-fltype'), scelto = sel.value, n = {};
    presenti.forEach(x => { n[x.event_type] = (n[x.event_type] || 0) + Number(x.n || 0); });
    const tutti = [...new Set([...Object.keys(n).sort((a, b) => n[b] - n[a]), ...Object.keys(SEC_TIPI), ...(scelto ? [scelto] : [])])];
    sel.innerHTML = '<option value="">Tutto</option>' + tutti.map(t => `<option value="${esc(t)}">${esc(secTipo(t))}${n[t] ? ` (${n[t]})` : ''}</option>`).join(''); sel.value = scelto;
}
/** Ogni cambio di filtro riparte dalla prima pagina (A7). sempre: tutti gli aperti, anche piu' vecchi del periodo scelto (A22) */
function secFiltra(sempre = false) { secOffset = 0; secSempre = sempre === true; secScelte(null); return loadSecurityEvents(); }
function secImposta(grav, aperti, fonte = 'verificati') { secFonte = fonte; el('sec-fltype').value = ''; el('sec-q').value = ''; el('sec-flsev').value = grav; el('sec-unres').checked = aperti; secFiltra(aperti); }
ACTIONS.aperti = () => secImposta('', true);
ACTIONS.criticiAperti = () => secImposta('critical', true);
ACTIONS.tuttiEventi = () => secImposta('', false, '');
ACTIONS.nonVerificati = () => secImposta('', true, 'non_verificati');
ACTIONS.riprovaEventi = () => loadSecurityEvents();
async function loadSecurityEvents() {
    const mio = ++secGiro, tb = el('sec-tbody'), v = id => el(id).value.trim() || null; tb.innerHTML = caricandoRighe(6); el('sec-pagination').innerHTML = '';
    const { ok, data } = await api('admin/security-events-list', { session_token: session, days: secSempre ? 0 : getSecPeriod(), event_type: v('sec-fltype'), severity: v('sec-flsev'), only_unresolved: el('sec-unres').checked, q: v('sec-q'), fonte: v('sec-fltype') || v('sec-q') ? undefined : secFonte || undefined, offset: secOffset, limit: SEC_PAGE });
    if (mio !== secGiro) return;
    secAperti = [];
    if (!ok) { tb.innerHTML = erroreHtml(data.error, 'riprovaEventi', 6); return; }
    const rows = data.rows || [], total = data.total ?? 0;
    if (!rows.length && total > 0 && secOffset > 0) { secOffset = 0; return loadSecurityEvents(); }   // pagina che non c'e' piu'
    secAperti = rows.filter(r => !r.resolved).map(r => Number(r.id)).filter(Boolean);
    tb.innerHTML = rows.map(r => `<tr><td><div><b>${esc(secNome(r))}</b>${secNonVerificato(r) ? ' ' + SEC_NV : ''}${r.resolved ? ' <span class="tag">visto</span>' : ''}${secInnocuo(r) ? '<br><small class="m">Niente da fare</small>' : ''}</div></td><td>${secGravDi(r)}</td><td data-l="Cliente" class="lu">${r.email ? esc(r.email) : '<span class="m">sconosciuto</span>'}</td>
        <td data-l="Da dove" class="cod"><div>${esc(truncate(r.device_id, 18))}<br>${esc(r.ip || '')}</div></td><td data-l="Quando" class="num">${esc(quando(r.created_at))}</td><td class="dx"><button type="button" class="b s" data-act="openSecEvent" data-id="${esc(r.id)}">Apri</button></td></tr>`).join('')
        || `<tr><td colspan="6">${vuoto('Niente da vedere', el('sec-unres').checked ? 'Nessun evento da vedere con questi filtri.' : 'Nessun evento con questi filtri.')}</td></tr>`;
    if (!total) return;
    const da = secOffset + 1, a = Math.min(secOffset + SEC_PAGE, total);
    el('sec-pagination').innerHTML = `<span class="m num">Da ${da} a ${a} di ${esc(total)}</span><span class="azioni"><button type="button" class="b s" data-act="secPrima"${secOffset ? '' : ' disabled'}>${ic('sx')}Indietro</button><button type="button" class="b s" data-act="secDopo"${a < total ? '' : ' disabled'}>Avanti${ic('dx')}</button></span>`;
}
function secPagePrev() { secOffset = Math.max(0, secOffset - SEC_PAGE); return loadSecurityEvents(); }
function secPageNext() { secOffset += SEC_PAGE; return loadSecurityEvents(); }
ACTIONS.secPrima = secPagePrev; ACTIONS.secDopo = secPageNext;
['sec-fltype', 'sec-flsev', 'sec-unres'].forEach(id => el(id).addEventListener('change', () => secFiltra(secSempre && el('sec-unres').checked)));
el('sec-period').addEventListener('change', () => { secSempre = false; loadSecurity(); });
el('sec-q').addEventListener('keydown', e => { if (e.key === 'Enter') secFiltra(secSempre && el('sec-unres').checked); });
let secTimer = null; el('sec-q').addEventListener('input', () => { clearTimeout(secTimer); secTimer = setTimeout(() => secFiltra(secSempre && el('sec-unres').checked), 400); });

ACTIONS.openSecEvent = d => openSecurityEvent(Number(d.id));
async function openSecurityEvent(id) {
    const { ok, data } = await api('admin/security-event-detail', { session_token: session, id });
    if (!ok) { avviso(data.error); return; }
    const e = data.event, nv = secNonVerificato(e), riga = (k, v) => v ? voceDato(k, v) : '', x = secSpiega(e), innocuo = secInnocuo(e); notificaVista('sicurezza:' + e.id);
    const blocchi = `${e.device_id ? `<button type="button" class="b s d" data-act="banDevice" data-device="${esc(e.device_id)}" data-event="${esc(e.id)}" data-nv="${nv ? 1 : ''}">Blocca dispositivo</button>` : ''}${e.ip ? `<button type="button" class="b s d" data-act="banIp" data-ip="${esc(e.ip)}" data-event="${esc(e.id)}">Blocca rete</button>` : ''}`;
    openModal(`<h2>${esc(secNome(e))}</h2><p><b>Che cosa vuol dire.</b> ${esc(x ? x.vuol : 'È un tipo di evento nuovo, che il pannello non sa ancora spiegare.')}</p><p><b>Che cosa devi fare.</b> ${esc(x ? x.fare : 'Manda una schermata a Claude.')}</p>${nv ? nota(innocuo ? 'in' : 'av', 'Non verificato: è arrivato senza un accesso. Dispositivo ed e-mail possono essere inventati.') : ''}
        <dl class="dati">${riga('Gravità', secGravDi(e))}${riga('Quando', esc(dataOra(e.created_at)))}${riga('Cliente', e.email && `<a href="#cliente" data-act="eventoCliente" data-email="${esc(e.email)}">${esc(e.email)}</a>`)}${riga('Dispositivo', e.device_id && `<span class="cod">${esc(e.device_id)}</span>`)}${riga('Rete', e.ip && `<span class="cod">${esc(e.ip)}</span>${e.country ? ` (${esc(countryName(e.country))})` : ''}`)}</dl>
        ${e.resolved ? nota('ok', `Visto il ${esc(dataOra(e.resolved_at))} da ${esc(e.resolved_by || '')}${e.notes ? `. Nota: ${esc(e.notes)}` : ''}`) : ''}
        <details><summary>Dettagli tecnici</summary><p class="cod">Evento ${esc(e.id)}, ${esc(e.event_type)}\nGravità scritta dal server: ${esc(e.severity)}${e.user_agent ? '\n' + esc(e.user_agent) : ''}</p><p class="cod">${esc(JSON.stringify(e.details, null, 2))}</p></details>
        ${e.resolved ? '' : `${nv && blocchi ? `<details><summary>Blocca dispositivo o rete</summary><p class="m">Quasi mai serve. Il dispositivo può essere di un cliente che non c'entra, e una rete può essere di molti clienti insieme. Guarda prima la scheda del cliente.</p><div class="azioni">${blocchi}</div></details>` : ''}<div class="azioni">${nv ? '' : blocchi}<button type="button" class="b s p" data-act="resolveEvent" data-event="${esc(e.id)}">Segna come visto</button></div>`}`);
}
ACTIONS.eventoCliente = d => { closeModal(); openUser(d.email); };
ACTIONS.resolveEvent = async d => {
    if (await azione({ titolo: 'Segnare come visto?', campi: [{ nome: 'notes', etichetta: 'Nota, facoltativa' }], codice: false, ok: 'Segna come visto', fai: v => api('admin/security-event-resolve', { session_token: session, id: Number(d.event), notes: v.notes }) })) { closeModal(); fatto('Evento chiuso.'); loadSecurity(); notificheLeggi(); }
};
ACTIONS.segnaVisti = () => resolveSecurityBulk();
/** Tutti i non verificati ancora da vedere, non solo la pagina mostrata: il server ne chiude al massimo 1000 per volta, i piu' recenti. { righe, altri }, null = elenco non letto */
async function secTuttiNonVerificati() {
    const righe = []; let totale = 0;
    for (let offset = 0; offset < 1000; offset += 200) {
        const { ok, data } = await api('admin/security-events-list', { session_token: session, days: 0, only_unresolved: true, fonte: 'non_verificati', offset, limit: 200 });
        if (!ok) { avviso(data.error); return null; }
        righe.push(...(data.rows || [])); totale = Number(data.total) || 0; if (righe.length >= (data.total || 0) || !(data.rows || []).length) break;
    }
    return { righe: [...new Map(righe.filter(e => !e.resolved && secNonVerificato(e)).map(e => [Number(e.id), e])).values()].slice(0, 1000), altri: Math.max(0, totale - righe.length) };
}
/** "31 Certificato scaduto (TV)": che cosa si sta per chiudere, prima quelli che vale la pena di aprire */
function secRiassunto(righe) {
    const n = new Map(); righe.forEach(e => { const k = secNome(e), x = n.get(k) || { k, n: 0, g: 0 }; x.n++; if (!secInnocuo(e) && /^(critical|high)$/.test(e.severity)) x.g++; n.set(k, x); });
    return [...n.values()].sort((a, b) => b.g - a.g || b.n - a.n).map(x => `${x.n} ${x.k}${x.g ? `, ${x.g === x.n ? '' : x.g + ' '}da guardare prima di chiudere` : ''}`);
}
// Con un tipo scelto: tutti gli aperti di quel tipo; fra i non verificati, tutti quelli da vedere; altrimenti quelli aperti mostrati (A6). Oltre 20, o per tipo, il server vuole il codice.
async function resolveSecurityBulk() {
    const type = el('sec-fltype').value || '', nv = !type && secFonte === 'non_verificati' && !el('sec-q').value.trim() && !el('sec-flsev').value, letti = nv ? await secTuttiNonVerificati() : null; if (nv && !letti) return;
    const { righe: tutti, altri } = letti || { righe: [], altri: 0 };
    const ids = type ? [] : nv ? tutti.map(e => Number(e.id)) : secAperti.slice(); let quanti = 0;
    if (!type && !ids.length) { fatto(nv ? 'Nessun evento non verificato da vedere.' : 'Nessun evento da vedere in questa pagina.', 'in'); return; }
    const r = await azione({ titolo: 'Segnare come visti?', testo: type ? `Tutti gli eventi ancora da vedere di tipo "${secTipo(type)}".` : nv ? `${ids.length === 1 ? 'L\'evento non verificato' : altri ? `I primi ${ids.length} eventi non verificati, i più recenti di ${ids.length + altri},` : `Tutti i ${ids.length} eventi non verificati`} ancora da vedere, anche nelle altre pagine:\n${secRiassunto(tutti).join('\n')}${altri ? `\nNe ${altri === 1 ? 'resta 1' : `restano ${altri}`}, più vecchi e non elencati qui: rifai la stessa cosa per chiuderli.` : ''}` : ids.length === 1 ? 'L\'evento da vedere mostrato qui.' : `I ${ids.length} eventi da vedere mostrati qui.`, resta: ['Nessuno viene bloccato', ...(nv ? ['Restano in "Tutti nel periodo"'] : [])], campi: [{ nome: 'notes', etichetta: 'Nota, facoltativa' }], codice: !!type || ids.length > 20, ok: 'Segna come visti',
        fai: async v => { const x = await api('admin/security-events-resolve-bulk', { session_token: session, ids, event_type: type || undefined, notes: v.notes, totp_code: v.totp_code }, NIENTE_RICHIESTA); quanti = x.data.resolved; return x; } });
    if (r) { fatto(quanti === 1 ? 'Un evento segnato come visto.' : `${quanti} eventi segnati come visti.`); loadSecurity(); notificheLeggi(); }
}
