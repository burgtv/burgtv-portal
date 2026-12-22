// Bloccati: clienti, acquisti Apple, dispositivi e reti in un elenco solo (prima: "Blacklist" e "Premium e ban").
ACTIONS.riprovaBloccati = () => bloccatiCarica();
async function bloccatiCarica() {
    const box = el('ban-lista'); box.innerHTML = caricando(2);
    const [p, b] = await Promise.all([api('admin/premium-bans-list', { session_token: session }), api('admin/security-blacklist-list', { session_token: session })]);
    const v = [], riga = (nome, sotto, act, dati, cod) => v.push(`<li class="az"><div class="corpo"><b${cod ? ' class="cod"' : ''}>${esc(nome)}</b><small>${esc(sotto.filter(Boolean).join(' · '))}</small></div><button type="button" class="b s" data-act="${act}" ${dati}>Sblocca</button></li>`);
    if (p.ok) {
        (p.data.accounts || []).forEach(a => riga(a.email, ['Cliente', a.reason, 'dal ' + dataOra(a.banned_at), a.expires_at && (a.scaduto ? 'scaduto il ' : 'fino al ') + dataOra(a.expires_at), a.banned_by && 'da ' + a.banned_by], 'unbanAccount', `data-email="${esc(a.email)}"`));
        (p.data.apple || []).forEach(a => riga(a.original_transaction_id, ['Acquisto Apple', a.reason, pl(a.iphone, 'dispositivo', 'dispositivi'), a.banned_at && 'dal ' + dataOra(a.banned_at)], 'unbanApple', `data-tx="${esc(a.original_transaction_id)}"`, true));
    }
    if (b.ok) {
        (b.data.devices || []).forEach(d => riga(truncate(d.device_id, 24), ['Dispositivo', d.reason, 'dal ' + dataOra(d.banned_at)], 'unbanDevice', `data-device="${esc(d.device_id)}"`, true));
        (b.data.ips || []).forEach(d => riga(d.ip, ['Rete', d.reason, d.expires_at ? (d.scaduto ? 'scaduta il ' : 'fino al ') + dataOra(d.expires_at) : 'senza scadenza'], 'unbanIp', `data-ip="${esc(d.ip)}"`, true));
    }
    const ko = [p, b].find(r => !r.ok);
    box.innerHTML = (ko ? erroreHtml(ko.data.error, 'riprovaBloccati') : '') + (v.length ? `<ul class="voci">${v.join('')}</ul>` : ko ? '' : '<p class="m">Nessun blocco. Un cliente si blocca dalla sua scheda, un dispositivo o una rete da un evento.</p>');
}
const vediBloccati = () => { if (paginaOra === 'sicurezza') bloccatiCarica(); };
ACTIONS.unbanAccount = async d => { const r = await sbloccaAccount(d.email); if (r) { fatto(`${d.email} sbloccato.` + daControllare(r)); vediBloccati(); } };
ACTIONS.bloccaApple = async () => {
    const r = await azione({ titolo: 'Bloccare un acquisto Apple?', testo: 'Il numero dell\'acquisto originale è in Acquisti Apple, nel resoconto di Apple o nell\'evento di sicurezza.', succede: ['Tutti i dispositivi che usano questo acquisto perdono il Premium al prossimo controllo'], resta: ['Apple continua a incassare: il rimborso lo chiede il cliente ad Apple'],
        campi: [{ nome: 'tx', etichetta: 'Numero dell\'acquisto Apple, solo cifre', numeri: true, valida: v => /^\d{6,40}$/.test(v) ? null : 'Solo cifre, da 6 a 40' }, MOTIVO()], ok: 'Blocca acquisto', pericolo: true, fai: async v => conRilettura(await api('admin/premium-ban-apple', { session_token: session, original_transaction_id: v.tx, reason: v.reason, totp_code: v.totp_code }, NIENTE_RICHIESTA), 'apple', v.tx, true) });
    if (r) { fatto(`Acquisto bloccato: ${pl(r.devices ?? 0, 'dispositivo perde', 'dispositivi perdono')} il Premium.` + daControllare(r)); vediBloccati(); }
};
ACTIONS.unbanApple = async d => { const r = await azione({ titolo: 'Sbloccare questo acquisto Apple?', testo: d.tx, succede: ['I suoi dispositivi riprendono il Premium al prossimo controllo'], ok: 'Sblocca', fai: async v => conRilettura(await api('admin/premium-unban-apple', { session_token: session, original_transaction_id: d.tx, totp_code: v.totp_code }, NIENTE_RICHIESTA), 'apple', d.tx, false) }); if (r) { fatto('Acquisto sbloccato.' + daControllare(r)); vediBloccati(); } };
ACTIONS.banDevice = async d => {
    let visto = true;
    const r = await azione({ titolo: 'Bloccare questo dispositivo?', testo: d.device, attenzione: d.nv ? 'Evento non verificato: il dispositivo potrebbe essere di un cliente che non c\'entra.' : '', succede: ['Perde il Premium su TV, iPhone o Android', 'Non si può più aggiungere a una licenza'], resta: ['La licenza e gli altri dispositivi del cliente'], campi: [MOTIVO('es. app modificata')], ok: 'Blocca dispositivo', pericolo: true,
        fai: async v => { const x = await conRilettura(await api('admin/security-action-ban-device', { session_token: session, device_id: d.device, reason: v.reason, totp_code: v.totp_code }, NIENTE_RICHIESTA), 'dispositivo', d.device, true); if (x.ok) await api('admin/security-event-resolve', { session_token: session, id: Number(d.event), notes: `Dispositivo bloccato: ${v.reason}` }).then(y => { visto = y.ok; }); return x; } });
    if (r) { closeModal(); fatto('Dispositivo bloccato.' + daControllare(r) + (visto ? '' : ' L\'evento però è rimasto "da vedere": segnalo tu.'), visto ? 'ok' : 'av'); loadSecurity(); vediBloccati(); }
};
ACTIONS.banIp = async d => {
    let ore = 0, visto = true;
    const r = await azione({ titolo: 'Bloccare questa rete?', testo: d.ip + (d.ip.includes(':') ? '\nÈ un indirizzo IPv6: si blocca tutta la sua rete /64.' : ''), succede: ['Chi usa questa rete non raggiunge più il server: niente accesso e niente Premium'], resta: ['Il pannello resta raggiungibile'],
        campi: [{ nome: 'dur', etichetta: 'Per quanto', opzioni: [['24', '24 ore'], ['168', '7 giorni'], ['720', '30 giorni'], ['0', 'Senza scadenza'], ['altro', 'Altro numero di ore']] }, { nome: 'ore', etichetta: 'Quante ore, solo se hai scelto "Altro"', numeri: true, segnaposto: 'da 1 a 8760', valida: (v, t) => t.dur !== 'altro' ? null : /^\d{1,4}$/.test(v) && Number(v) >= 1 && Number(v) <= 8760 ? null : 'Scrivi un numero di ore da 1 a 8760' },
            { nome: 'totp_code', etichetta: 'Codice di sicurezza, solo per "Senza scadenza"', segnaposto: '000000', numeri: true, classe: 'sei', completa: 'one-time-code', max: 6, valida: (v, t) => t.dur === '0' ? SEI_CIFRE(v) : null }], codice: false, ok: 'Blocca rete', pericolo: true,
        fai: async v => { ore = Number(v.dur === 'altro' ? v.ore : v.dur); const x = await conRilettura(await api('admin/security-action-ban-ip', { session_token: session, ip: d.ip, expires_hours: ore, ...(ore ? {} : { totp_code: v.totp_code }) }, NIENTE_RICHIESTA), 'rete', d.ip, true); if (x.ok) await api('admin/security-event-resolve', { session_token: session, id: Number(d.event), notes: ore ? `Rete bloccata per ${ore} ore` : 'Rete bloccata senza scadenza' }).then(y => { visto = y.ok; }); return x; } });
    if (r) { closeModal(); fatto((ore ? `Rete bloccata per ${ore} ore.` : 'Rete bloccata senza scadenza.') + daControllare(r) + (visto ? '' : ' L\'evento però è rimasto "da vedere": segnalo tu.'), visto ? 'ok' : 'av'); loadSecurity(); vediBloccati(); }
};
ACTIONS.unbanDevice = d => unbanDevice(d.device);
async function unbanDevice(device_id) {
    const r = await azione({ titolo: 'Sbloccare questo dispositivo?', testo: truncate(device_id, 40), resta: ['Non torna da solo nella licenza: il cliente deve accedere di nuovo dall\'app'], ok: 'Sblocca', fai: async v => conRilettura(await api('admin/security-unban', { session_token: session, device_id, totp_code: v.totp_code }, NIENTE_RICHIESTA), 'dispositivo', device_id, false) });
    if (!r) return;
    const chi = (r.previous_customers || []).join(', '); vediBloccati();
    avviso(chi ? `Dispositivo sbloccato. Prima era di: ${chi}. Per ridargli il Premium fagli rifare l'accesso dall'app.` : 'Dispositivo sbloccato. Non risulta di quale cliente fosse: per ridargli il Premium fagli rifare l\'accesso dall\'app.' + daControllare(r));
}
ACTIONS.unbanIp = async d => { const r = await azione({ titolo: 'Sbloccare questa rete?', testo: d.ip, codice: false, ok: 'Sblocca', fai: async () => conRilettura(await api('admin/security-unban', { session_token: session, ip: d.ip }), 'rete', d.ip, false) }); if (r) { fatto('Rete sbloccata.' + daControllare(r)); vediBloccati(); } };
