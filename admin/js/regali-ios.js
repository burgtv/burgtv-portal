// ===== 05/11 Regali iOS =====
// Premium per un iPhone / Apple TV senza acquisto (prima: INSERT a mano). Il dispositivo si indica con il "Codice per il
// supporto" (XXXX-XXXX) che l'app mostra; l'ID completo non si vede ne' si chiede. Il server lo trova solo tra i
// dispositivi che hanno aperto l'app negli ultimi 14 giorni. A vita o con scadenza, motivo obbligatorio (senza dati
// personali), 2FA a ogni azione, al massimo 10 al giorno. Per TV e telefoni Android: "Attivazione manuale".
function normGiftCode(v) { const s = String(v || '').toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1'); return /^[0-9A-HJKMNP-TV-Z]{8}$/.test(s) ? s.slice(0, 4) + '-' + s.slice(4) : null; }
async function newGiftIos() {
    const raw = await askInput({ title: 'Nuovo regalo iOS', text: 'Codice per il supporto (8 caratteri, XXXX-XXXX): lo mostra l\'app su iPhone o Apple TV. Il cliente deve aver aperto l\'app negli ultimi 14 giorni.',
        placeholder: 'XXXX-XXXX', autocomplete: 'off', validate: v => normGiftCode(v) ? null : '8 caratteri: cifre e lettere (senza I, L, O, U), come XXXX-XXXX' });
    if (!raw) return;
    const code = normGiftCode(raw);
    const days = await askInput({ title: 'Durata', text: 'Giorni di Premium: 0 = a vita, altrimenti da 1 a 3650.', inputmode: 'numeric', placeholder: '0',
        validate: v => /^\d{1,4}$/.test(v) && Number(v) <= 3650 ? null : 'Un numero da 0 a 3650' });
    if (days === null) return;
    const reason = await askInput({ title: 'Motivo', text: 'Perche\' questo regalo (resta nel Log). Niente nomi, email o numeri di telefono: per es. "Apple TV del titolare", "tester".',
        validate: v => v.length >= 5 ? null : 'Almeno 5 caratteri' });
    if (!reason) return;
    const totp = await askTotp('regalare il Premium al dispositivo ' + code); if (!totp) return;
    const r = await api('admin/gift-ios-create', { session_token: session, support_code: code, days: Number(days), reason, totp_code: totp });
    if (!r.ok) { avviso(r.data.error || 'Errore'); return; }
    avviso(`Regalo fatto per ${r.data.support_code} (${r.data.transaction_id}). Il dispositivo ha il Premium al prossimo controllo dell'app (riaprirla).`);
    openGiftIos();
}
async function revokeGiftIos(tx) {
    const reason = await askInput({ title: 'Revoca regalo', text: `${tx}: il dispositivo perde il Premium al prossimo controllo. Motivo (resta nel Log):`, validate: v => v.length >= 5 ? null : 'Almeno 5 caratteri' });
    if (!reason) return;
    const totp = await askTotp('revocare il regalo ' + tx); if (!totp) return;
    const { ok, data } = await api('admin/gift-ios-revoke', { session_token: session, transaction_id: tx, reason, totp_code: totp });
    if (!ok) { avviso(data.error || 'Errore'); return; }
    openGiftIos();
}
// 13/11 pacchetto 12 (SPEC v1.8.6): il regalo vale anche per la sincronizzazione. Sotto lo stato: impronta della chiave
// del posto legato (la stessa che l'app mostra nella schermata di aiuto, XXXXX-XXXXX) e giorno del legame.
// "Sposta il posto" (revisione 13/11): conferma nella pagina (niente finestra del browser) con il CODICE DELLA CHIAVE del cliente,
// poi motivo e 2FA. Il server lega il posto direttamente a quella chiave; senza codice il posto resta com'e'.
const GIFT_SEAT_ACT = new Set(['legato', 'registrato', 'non_in_uso']);
function giftDay(d) { return d ? dataIt(d) : ''; }
function normKeyCode(v) { const c = String(v || '').trim().toUpperCase(); return /^[0-9A-HJKMNP-TV-Z]{5}-[0-9A-HJKMNP-TV-Z]{5}$/.test(c) ? c : null; }
// revisione 13/11: chiavi candidate (rifiutate, al massimo 5) con il giorno in cui sono comparse: una chiave estranea si nota
function giftCandHtml(s) {
    const c = Array.isArray(s.candidati) ? s.candidati : [];
    if (!c.length) return '';
    return `<div style="margin-top:4px;font-size:11px"><span class="tag warn">${c.length} chiav${c.length === 1 ? 'e' : 'i'} in attesa</span>` +
        c.map(k => `<div style="color:var(--muted)"><code style="font-size:11px;white-space:nowrap">${esc(k.impronta)}</code>${k.dal ? ' dal ' + esc(giftDay(k.dal)) : ''}</div>`).join('') + '</div>';
}
function giftSeatHtml(s, okSeats) {
    const muted = t => `<span style="color:var(--muted);font-size:11px">${t}</span>`;
    if (!s) return muted(okSeats === false ? 'non disponibile' : okSeats ? 'non ancora usato' : '');
    const imp = s.impronta ? ` <code style="font-size:11px;white-space:nowrap">${esc(s.impronta)}</code>` : '';
    const small = t => `<div style="color:var(--muted);font-size:11px;margin-top:2px">${t}</div>`;
    if (s.stato === 'legato') return `<span class="tag success">posto legato</span>${imp}${small('dal ' + esc(giftDay(s.legato_il)) + (s.avviso === false ? ' · <span class="tag warn">avviso Telegram non arrivato</span>' : ''))}${giftCandHtml(s)}`;
    if (s.stato === 'registrato') return `<span class="tag warn">posto della prova</span>${imp}${small('registrato prima del regalo, non ancora legato: se il cliente riceve "legato a un altro dispositivo", confronta il codice della chiave')}${giftCandHtml(s)}`;
    return `<span class="tag">non in uso</span>${imp}${small('legato il ' + esc(giftDay(s.legato_il)) + ', posto non piu\' usato dalla sincronizzazione')}${giftCandHtml(s)}`;
}
function giftSeatAsk(d) {
    const box = document.getElementById('gift-seat-box'); if (!box) return;
    box.innerHTML = `<div style="border:1px solid var(--warn);border-radius:10px;padding:12px;margin:0 0 12px;background:rgba(251,191,36,.08)">
        <div style="font-weight:600;margin-bottom:6px">Spostare il posto del regalo ${esc(d.tx)}?</div>
        <div style="font-size:13px">Ora il posto e' sulla chiave <code>${esc(d.imp || '—')}</code>. Chiedi il <strong>codice della chiave</strong> (app, schermata di aiuto) <strong>solo alla persona a cui hai fatto il regalo, sul contatto che gia' conosci</strong>; mai a chi ti scrive per la prima volta con il solo codice per il supporto. Se e' uguale, il posto e' gia' suo e non serve spostarlo.</div>
        <div style="font-size:13px;margin-top:6px"><strong>Prima di spostare, falle riaprire la Sincronizzazione</strong>: cosi' la sua chiave e' tra quelle in attesa (le vedi sotto lo stato, con il giorno; una chiave che non conosci non e' sua).</div>
        <div style="font-size:13px;margin-top:6px">Il posto passa <strong>direttamente</strong> alla chiave del cliente: il dispositivo di prima esce dalla sincronizzazione. Il regalo <strong>resta attivo</strong>. Il cliente deve aver provato almeno una volta a usare la sincronizzazione (ha visto "legato a un altro dispositivo"). Senza il codice il posto resta com'e'.</div>
        <label style="display:block;font-size:12px;color:var(--muted);margin-top:10px" for="gift-seat-key">Codice della chiave del cliente</label>
        <input id="gift-seat-key" placeholder="XXXXX-XXXXX" autocomplete="off" style="max-width:220px;margin:4px 0 0">
        <div id="gift-seat-err" style="color:var(--error);font-size:12px;margin-top:4px"></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button type="button" class="danger" style="width:auto;margin:0" data-act="giftSeatGo" data-tx="${esc(d.tx)}">Sposta il posto su questa chiave</button><button type="button" class="secondary" style="width:auto;margin:0" data-act="giftSeatNo">Annulla</button></div></div>`;
    box.scrollIntoView({ block: 'nearest' });
    const inp = document.getElementById('gift-seat-key'); if (inp) inp.focus();
}
async function giftSeatGo(tx) {
    const box = document.getElementById('gift-seat-box');
    const key = normKeyCode(document.getElementById('gift-seat-key')?.value);
    const err = document.getElementById('gift-seat-err');
    if (!key) { if (err) err.textContent = 'Scrivi il codice della chiave del cliente: 10 caratteri, come XXXXX-XXXXX'; return; }
    const reason = await askInput({ title: 'Sposta il posto', text: `${tx} sulla chiave ${key}: motivo (resta nel Log, senza dati personali):`, validate: v => v.length >= 5 ? null : 'Almeno 5 caratteri' });
    if (!reason) return;
    const totp = await askTotp('spostare il posto del regalo ' + tx); if (!totp) return;
    const { ok, data } = await api('admin/gift-ios-seat-move', { session_token: session, transaction_id: tx, key_code: key, reason, totp_code: totp });
    if (!ok) { if (box) box.innerHTML = `<div class="tag err" style="display:block;padding:8px;margin:0 0 12px;white-space:normal">${esc(data?.error || 'Errore')}</div>`; return; }
    openGiftIos(data.already ? `Il posto del regalo ${tx} era gia' sulla chiave ${key}.` : `Posto del regalo ${tx} spostato sulla chiave ${key}${data.old_key_code ? ' (prima ' + data.old_key_code + ')' : ''}. Il regalo resta attivo.`);
}
ACTIONS.giftSeatAsk = d => giftSeatAsk(d);
ACTIONS.giftSeatGo = d => giftSeatGo(d.tx);
ACTIONS.giftSeatNo = () => { const b = document.getElementById('gift-seat-box'); if (b) b.innerHTML = ''; };
async function openGiftIos(flash = '') {
    const { ok, data } = await api('admin/gift-ios-list', { session_token: session });
    if (!ok) { avviso(data?.error || 'Errore'); return; }
    pbStyle();
    const th = t => `<th>${t}</th>`, td = (t, st = '', l = '') => `<td${l ? ` data-l="${esc(l)}"` : ' class="pbt-act"'} style="${st}">${t}</td>`;
    const small = 'width:auto;margin:0;padding:4px 10px;font-size:11px';
    const stato = g => g.is_revoked ? '<span class="tag">revocato</span>' : g.attivo ? '<span class="tag" style="background:rgba(16,185,129,.2);color:var(--success)">attivo</span>' : '<span class="tag">scaduto</span>';
    const okSeats = data.sync_seats_ok === undefined ? null : data.sync_seats_ok;   // undefined = server senza pacchetto 12
    const list = (data.gifts || []).length ? `<table class="pbt"><tr class="pbt-h">${th('Codice')}${th('Durata')}${th('Stato')}${th('Motivo')}${th('Quando')}<th></th></tr>
        ${data.gifts.map(g => `<tr>${td(`<div><span style="white-space:nowrap">${esc(g.support_code || '')}</span>${g.manual ? `<div style="font-size:10px;color:var(--muted);overflow-wrap:anywhere">a mano: ${esc(g.device_id || '')}</div>` : ''}</div>`, 'font-family:monospace;font-size:12px', 'Codice')}${td(g.expiry_date ? 'fino al ' + esc(dataOra(g.expiry_date)) : 'a vita', 'font-size:12px', 'Durata')}${td(okSeats !== null ? `<div>${stato(g)}<div style="margin-top:6px;font-size:12px;overflow-wrap:anywhere"><div style="color:var(--muted);font-size:10px;text-transform:uppercase;letter-spacing:.03em">Sincronizzazione</div>${giftSeatHtml(g.sync_seat, okSeats)}</div></div>` : stato(g), '', 'Stato')}${td(esc(g.reason || (String(g.tx).startsWith('GIFT-P-') ? '' : 'inserito a mano')), 'overflow-wrap:anywhere', 'Motivo')}${td(esc(g.created_at ? dataOra(g.created_at) : ''), 'color:var(--muted);font-size:11px;white-space:nowrap', 'Quando')}${td((g.is_revoked ? '' : `<button type="button" class="danger" style="${small}" data-act="giftRevoke" data-tx="${esc(g.tx)}">Revoca</button>`) + (g.sync_seat && GIFT_SEAT_ACT.has(g.sync_seat.stato) ? ` <button type="button" class="secondary" style="${small};margin-top:4px" data-act="giftSeatAsk" data-tx="${esc(g.tx)}" data-imp="${esc(g.sync_seat.impronta || '')}">Sposta il posto</button>` : ''))}</tr>`).join('')}</table>`
        : '<p style="color:var(--muted);font-size:13px">Nessun regalo.</p>';
    openModal(`<h3 style="margin-top:0">Regali iOS (iPhone e Apple TV)</h3>
        <p style="font-size:13px;margin:6px 0">Premium senza acquisto per un singolo dispositivo, indicato con il codice per il supporto mostrato dall'app. Ogni azione chiede il codice 2FA e finisce nel Log. Oggi: <strong id="gift-today">${esc(data.today ?? 0)}</strong> su ${esc(data.per_day ?? 10)}.</p>
        <p style="color:var(--muted);font-size:12px;margin:6px 0">Per TV e telefoni Android usa "Attivazione" (licenza per email, 5 dispositivi).</p>
        <button type="button" class="secondary" style="width:auto;margin:8px 0 12px" onclick="newGiftIos()">Nuovo regalo…</button>
        ${okSeats !== null ? `<p style="color:var(--muted);font-size:12px;margin:0 0 10px">Il regalo vale anche per la sincronizzazione: il posto si lega al primo iPhone o Apple TV che la usa con il regalo (avviso su Telegram). L'impronta e' il codice della chiave che l'app mostra nella schermata di aiuto. Se non ti aspettavi un legame: chiedi il codice solo alla persona a cui hai fatto il regalo, sul contatto che gia' conosci; prima di spostare, falle riaprire la Sincronizzazione; poi Sposta il posto con il suo codice.</p>` : ''}
        ${flash ? `<div class="tag success" style="display:block;padding:8px;margin:0 0 12px;white-space:normal">${esc(flash)}</div>` : ''}
        <div id="gift-seat-box"></div>
        ${list}
        <div style="margin-top:16px;text-align:right"><button type="button" class="secondary" style="width:auto;margin:0" onclick="closeModal()">Chiudi</button></div>`);
}
ACTIONS.giftRevoke = d => revokeGiftIos(d.tx);
