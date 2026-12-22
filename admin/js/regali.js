// Regali di Premium a un singolo iPhone, iPad o Apple TV (rotte admin/gift-ios-*). Il dispositivo si indica con il codice per il
// supporto che l'app mostra: l'ID completo non si vede ne' si chiede. Il server lo trova solo tra i dispositivi che hanno aperto l'app
// negli ultimi 14 giorni. Il regalo vale anche per la sincronizzazione: il posto si lega alla prima chiave che la usa; "Sposta il posto"
// lo passa alla chiave del cliente (13/11, revisione: mai senza il codice della chiave, mai a chi scrive per la prima volta).
const GIFT_SEAT_ACT = new Set(['legato', 'registrato', 'non_in_uso']);
function normGiftCode(v) { const s = String(v || '').toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1'); return /^[0-9A-HJKMNP-TV-Z]{8}$/.test(s) ? s.slice(0, 4) + '-' + s.slice(4) : null; }
function normKeyCode(v) { const c = String(v || '').trim().toUpperCase(); return /^[0-9A-HJKMNP-TV-Z]{5}-[0-9A-HJKMNP-TV-Z]{5}$/.test(c) ? c : null; }
ACTIONS.riprovaRegali = () => giftCarica();
async function giftCarica() {
    const box = el('gift-lista'); box.innerHTML = caricando(2);
    const { ok, data } = await api('admin/gift-ios-list', { session_token: session });
    if (!ok) { box.innerHTML = erroreHtml(data.error, 'riprovaRegali'); el('gift-oggi').textContent = ''; return; }
    el('gift-oggi').textContent = `Oggi: ${data.today ?? 0} su ${data.per_day ?? 10}.`;
    const posti = data.sync_seats_ok, l = data.gifts || [];   // undefined = server senza il pacchetto 12
    box.innerHTML = !l.length ? '<p class="m">Nessun regalo.</p>' : `<ul class="voci">${l.map(g => {
        const st = g.is_revoked ? stato('ne', 'Revocato') : g.attivo ? stato('ok', 'Attivo') : stato('ne', 'Scaduto');
        return `<li class="az"><div class="corpo"><b class="cod">${esc(g.support_code || 'codice non noto')}</b> ${st}<small>${esc([g.expiry_date ? 'fino al ' + dataOra(g.expiry_date) : 'per sempre', g.reason || (String(g.tx).startsWith('GIFT-P-') ? '' : 'inserito a mano'), g.created_at && 'dal ' + dataIt(g.created_at), g.created_by && 'da ' + g.created_by].filter(Boolean).join(' · '))}</small>${g.manual ? `<small class="cod">a mano: ${esc(g.device_id || '')}</small>` : ''}${posti === undefined ? '' : giftPosto(g.sync_seat, posti)}</div>
            <div class="azioni">${g.sync_seat && GIFT_SEAT_ACT.has(g.sync_seat.stato) ? `<button type="button" class="b s" data-act="giftSposta" data-tx="${esc(g.tx)}" data-imp="${esc(g.sync_seat.impronta || '')}">Sposta il posto</button>` : ''}${g.is_revoked ? '' : `<button type="button" class="b s d" data-act="giftRevoke" data-tx="${esc(g.tx)}" data-c="${esc(g.support_code || '')}">Revoca</button>`}</div></li>`; }).join('')}</ul>
        ${posti === undefined ? '' : '<details style="margin-top:12px"><summary>Il posto della sincronizzazione: come funziona</summary><p>Il posto si lega al primo iPhone o Apple TV che usa la sincronizzazione con il regalo, e arriva un avviso su Telegram. L\'impronta è il codice della chiave che l\'app mostra nella schermata di aiuto. Se non ti aspettavi un legame, chiedi il codice solo alla persona a cui hai fatto il regalo, sul contatto che conosci già; prima di spostare, falle riaprire la Sincronizzazione.</p></details>'}`;
}
function giftPosto(s, ok) {
    if (!s) return `<small>Sincronizzazione: ${ok ? 'non ancora usata' : 'non disponibile'}</small>`;
    const imp = s.impronta ? ` <span class="cod">${esc(s.impronta)}</span>` : '', dal = s.legato_il ? ' dal ' + esc(dataIt(s.legato_il)) : '', c = Array.isArray(s.candidati) ? s.candidati : [];
    const t = s.stato === 'legato' ? `posto collegato${dal},${imp}${s.avviso === false ? '. Avviso Telegram non arrivato' : ''}` : s.stato === 'registrato' ? `posto della prova,${imp}, non ancora collegato al regalo. Se il cliente legge "legato a un altro dispositivo", confronta il codice della chiave` : `posto collegato${dal},${imp}, non più usato`;
    return `<small>Sincronizzazione: ${t}</small>${c.length ? `<small>${pl(c.length, 'chiave in attesa', 'chiavi in attesa')}: ${c.map(k => `<span class="cod">${esc(k.impronta)}</span>${k.dal ? ' dal ' + esc(dataIt(k.dal)) : ''}`).join(', ')}</small>` : ''}`;
}
ACTIONS.nuovoRegalo = async () => {
    const r = await azione({ titolo: 'Regala il Premium', testo: 'Un solo iPhone, iPad o Apple TV. Il cliente deve aver aperto l\'app negli ultimi 14 giorni. Per TV e telefoni Android usa "Nuova licenza".',
        campi: [{ nome: 'code', etichetta: 'Codice che il cliente legge nell\'app', segnaposto: 'XXXX-XXXX', valida: v => normGiftCode(v) ? null : 'Il codice ha 8 lettere o cifre, come XXXX-XXXX (senza I, L, O, U)' },
            { nome: 'dur', etichetta: 'Per quanto', opzioni: [['0', 'Per sempre'], ['30', '30 giorni'], ['90', '90 giorni'], ['365', '1 anno'], ['altro', 'Altro numero di giorni']] },
            { nome: 'giorni', etichetta: 'Quanti giorni, solo se hai scelto "Altro"', numeri: true, segnaposto: 'da 1 a 3650', valida: (v, t) => t.dur !== 'altro' ? null : /^\d{1,4}$/.test(v) && Number(v) >= 1 && Number(v) <= 3650 ? null : 'Scrivi un numero di giorni da 1 a 3650' },
            { ...MOTIVO('es. persona che prova l\'app'), etichetta: 'Motivo, senza nomi, e-mail o telefoni' }], ok: 'Regala',
        fai: v => api('admin/gift-ios-create', { session_token: session, support_code: normGiftCode(v.code), days: Number(v.dur === 'altro' ? v.giorni : v.dur), reason: v.reason, totp_code: v.totp_code }, NIENTE_RICHIESTA) });
    if (r) { avviso(`Regalo fatto per ${r.support_code} (${r.transaction_id}). Il cliente deve chiudere e riaprire l'app.`, 'Regalo fatto'); giftCarica(); }
};
ACTIONS.giftRevoke = async d => {
    if (await azione({ titolo: 'Revocare il regalo?', testo: `Codice ${d.c}`, succede: ['Il dispositivo perde il Premium al prossimo controllo'], campi: [MOTIVO()], ok: 'Revoca', pericolo: true, fai: v => api('admin/gift-ios-revoke', { session_token: session, transaction_id: d.tx, reason: v.reason, totp_code: v.totp_code }, NIENTE_RICHIESTA) })) { fatto('Regalo revocato.'); giftCarica(); }
};
ACTIONS.giftSposta = async d => {
    let chiave = '';
    const r = await azione({ titolo: 'Spostare il posto della sincronizzazione?', testo: `Adesso è sulla chiave ${d.imp || 'non nota'}. Se il cliente legge lo stesso codice, il posto è già suo e non serve spostarlo.`, attenzione: 'Chiedi il codice della chiave solo alla persona a cui hai fatto il regalo, sul contatto che conosci già. Mai a chi ti scrive per la prima volta. Prima falle riaprire la Sincronizzazione.',
        succede: ['Il posto passa alla chiave del cliente', 'Il dispositivo di prima esce dalla sincronizzazione'], resta: ['Il regalo resta attivo'], campi: [{ nome: 'key', etichetta: 'Codice della chiave del cliente', segnaposto: 'XXXXX-XXXXX', valida: v => normKeyCode(v) ? null : 'Scrivi il codice della chiave: 10 caratteri, come XXXXX-XXXXX' }, MOTIVO('senza dati personali')], ok: 'Sposta il posto', pericolo: true,
        fai: v => { chiave = normKeyCode(v.key); return api('admin/gift-ios-seat-move', { session_token: session, transaction_id: d.tx, key_code: chiave, reason: v.reason, totp_code: v.totp_code }, NIENTE_RICHIESTA); } });
    if (r) { fatto(r.already ? `Il posto era già sulla chiave ${chiave}.` : `Posto spostato sulla chiave ${chiave}${r.old_key_code ? ', prima ' + r.old_key_code : ''}. Il regalo resta attivo.`); giftCarica(); }
};
