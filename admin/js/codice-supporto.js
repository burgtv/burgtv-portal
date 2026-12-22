// Assistenza, "Trova un dispositivo": una ricerca sola. Il codice per il supporto trova il dispositivo (admin/support-lookup, sola lettura);
// e-mail, numero di acquisto Apple e codice del gruppo trovano la sincronizzazione (admin/sync-lookup). Ogni ricerca chiede il
// codice di sicurezza, che vale una volta: per questo la sincronizzazione di un codice supporto si apre con un secondo pulsante.
// Si incolla quello che mostra l'app: "XXXX-XXXX" oppure, sulle TV aggiornate, "XXXX-XXXX (vecchio …YYYYYY)".
function parseSupportInput(v) {
    const t = String(v || '');
    const old = (t.match(/(?:vecchio|old|alt|ancien|antiguo)?\s*[….]+\s*([0-9a-fA-F]{6})\b/) || [])[1] || null;
    const main = t.replace(/\(.*\)/, '').replace(/[….]+\s*[0-9a-fA-F]{6}\b/, '');
    const s = main.toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
    const code = /^[0-9A-HJKMNP-TV-Z]{8}$/.test(s) ? s.slice(0, 4) + '-' + s.slice(4) : null;
    return (code || old) ? { code, old: old ? old.toLowerCase() : null } : null;
}
const PLAT = { tv: 'TV, app nuova', android: 'Telefono Android', ios: 'iPhone o Apple TV', tv_vecchia: 'TV vecchia', tv_vecchia_migrata: 'TV vecchia, già passata alla nuova' };
CARICA.assistenza = () => { giftCarica(); migCarica(); syLoadLog(); };
el('sy-form').addEventListener('submit', ev => {
    ev.preventDefault(); const by = el('sy-by').value, v = el('sy-q').value, p = parseSupportInput(v);
    if ((by === 'support' || (by === 'auto' && !v.includes('@') && !/^\d{9,32}$/.test(v.trim()))) && p) return supportLookup(p);
    el('cs-results').innerHTML = ''; syLookup();
});
ACTIONS.syAncheSync = () => syLookup();
async function supportLookup(p) {
    syMsg('', ''); el('sy-results').innerHTML = '';
    const totp = await askTotp('cercare il codice ' + (p.code || '…' + p.old)); if (!totp) return;
    const box = el('cs-results'); box.innerHTML = caricando(3);
    const { ok, data } = await api('admin/support-lookup', { session_token: session, code: p.code, old: p.old, totp_code: totp });
    if (!ok) { box.innerHTML = ''; syMsg('', data.error); return; }
    const res = data.results || [], sync = p.code ? '<button type="button" class="b s" data-act="syAncheSync">Vedi anche la sincronizzazione (altro codice di sicurezza)</button>' : '';
    box.innerHTML = res.length ? `<h3 style="margin-top:14px" tabindex="-1" id="cs-titolo">${pl(res.length, 'dispositivo trovato', 'dispositivi trovati')} per ${esc(data.code || '…' + data.old)}</h3>${res.length > 1 ? nota('av', 'Più dispositivi hanno questo codice: non si sa quale sia il cliente. Confronta modello, versione e ultimo uso con lui.') : ''}${res.map(csHtml).join('')}<div class="azioni" style="margin-top:12px">${sync}</div>`
        : vuoto('Nessun dispositivo con questo codice', 'Per iPhone e Apple TV fai aprire l\'app al cliente e riprova: il server ricorda i dispositivi visti negli ultimi 14 giorni.', sync, 'cerca');
    const h = el('cs-titolo'); if (h) h.focus({ preventScroll: true });
}
function csHtml(x) {
    const l = x.license, d = [voceDato('Dispositivo', esc(PLAT[x.platform] || x.platform), x.app_version ? 'app ' + esc(x.app_version) : '')];
    if (x.platform !== 'tv_vecchia_migrata') d.push(voceDato('Premium', x.premium ? stato('ok', 'Sì') : stato('ne', 'No')));
    d.push(voceDato('Ultimo contatto', x.last_seen_at ? esc(quando(x.last_seen_at)) : 'non si sa'));
    if (x.platform === 'ios') {
        d.push(voceDato('Da dove viene', esc(x.source === 'acquisto' ? 'acquisto Apple' : x.source || 'niente'), x.expires_at ? 'fino al ' + esc(dataIt(x.expires_at)) : ''));
        if ((x.gifts || []).length) d.push(voceDato('Regali', x.gifts.map(g => `<span class="cod">${esc(g.tx)}</span>${g.revoked ? ' (revocato)' : ''}`).join('<br>')));
        if (x.trial) d.push(voceDato('Prova', 'fino al ' + esc(dataIt(x.trial.ends))));
    } else if (x.platform === 'tv_vecchia_migrata') d.push(voceDato('TV nuova', `<span class="cod">${esc(x.migrated_to || '')}</span>`), voceDato('Passata', esc(dataOra(x.migrated_at)), esc(MIG_HOW[x.how] || x.how || '')), voceDato('Stato', x.undone_at ? 'passaggio annullato' : x.conflict_at ? stato('av', 'TV vecchia ancora attiva') : 'in regola'));
    else {
        d.push(l ? voceDato('Cliente', l.email ? `<a href="#cliente" data-act="openUser" data-email="${esc(l.email)}">${esc(l.email)}</a>` : 'non noto', esc([PLAN_IT[l.type] || l.type, STATUS_IT[l.status] || l.status, l.expires_at && 'fino al ' + dataIt(l.expires_at), pl(l.devices, 'dispositivo', 'dispositivi')].filter(Boolean).join(', '))) : voceDato('Cliente', 'nessuna licenza'));
        if (x.migration) d.push(voceDato('Passata dall\'app vecchia', esc(MIG_HOW[x.migration.how] || x.migration.how), x.migration.conflict_at ? 'TV vecchia ancora attiva' : ''));
        if (x.key_pending) d.push(voceDato('Chiave', 'nuova, in attesa', 'app reinstallata o copiata'));
    }
    const ban = [x.banned_device && 'dispositivo bloccato', x.banned_purchase && 'acquisto Apple bloccato', l && l.banned && 'cliente bloccato'].filter(Boolean);
    return `<div class="gruppo-s">${ban.length ? nota('er', esc(ban.join(', '))) : ''}<dl class="dati">${d.join('')}</dl></div>`;
}
