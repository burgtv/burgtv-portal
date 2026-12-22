// TV con l'app vecchia: permesso di 24 ore per collegare quella aggiornata, elenco dei passaggi, annullamento (rotte admin/premium-tv-*).
const MIG_HOW = { session: 'con l\'accesso salvato', grant: 'con il permesso dal pannello', device: 'senza accesso, dalla stessa rete' };
ACTIONS.riprovaTv = () => migCarica();
async function migCarica() {
    const box = el('mig-lista'); box.innerHTML = caricando(2);
    const { ok, data } = await api('admin/premium-bans-list', { session_token: session });
    if (!ok) { box.innerHTML = erroreHtml(data.error, 'riprovaTv'); return; }
    const m = data.migrations || [], g = data.grants || [];
    box.innerHTML = (data.migrations === null ? erroreHtml('I passaggi delle TV non si leggono: il server non ha risposto su questa parte.', 'riprovaTv') : m.length ? `<ul class="voci">${m.map(x => `<li class="az"><div class="corpo"><b>${esc(x.email || 'cliente non noto')}</b>${x.conflict_at && !x.undone_at ? ' ' + stato('av', 'TV vecchia ancora attiva') : ''}<small>TV vecchia …${esc(String(x.legacy_device_id || '').slice(-6))} · ${esc(MIG_HOW[x.how] || x.how)} · ${esc(quando(x.migrated_at))}</small>${x.conflict_at && !x.undone_at ? `<small>Dopo il passaggio la TV vecchia era ancora accesa, o un'altra TV ha usato lo stesso codice (${esc(dataOra(x.conflict_at))}): forse non è stato il cliente.</small>` : ''}</div>${x.undone_at ? stato('ne', 'Annullato') : `<button type="button" class="b s d" data-act="undoMigration" data-id="${esc(x.id)}" data-email="${esc(x.email || '')}">Annulla passaggio</button>`}</li>`).join('')}</ul>` : '<p class="m">Nessuna TV è ancora passata all\'app nuova.</p>')
        + (g.length ? `<details style="margin-top:12px"><summary>Permessi dati: ${g.length}</summary><ul class="voci">${g.map(x => `<li><div class="corpo">${esc(x.email || 'cliente non noto')}<small>${x.used_at ? 'usato ' + esc(quando(x.used_at)) : new Date(x.expires_at) < new Date() ? 'scaduto senza essere usato' : 'vale fino al ' + esc(dataOra(x.expires_at))} · da ${esc(x.granted_by || '')} · TV <span class="cod">${esc(x.legacy_device_id)}</span></small></div></li>`).join('')}</ul></details>` : '');
}
ACTIONS.permessoTv = () => grantTvBind();
ACTIONS.grantTv = d => { if (clienteMostrato()) grantTvBind(d.id); };
async function grantTvBind(noto) {
    const r = await azione({ titolo: 'Permesso per una TV vecchia', testo: 'Per 24 ore, una volta sola, la TV aggiornata prende il posto di quella vecchia senza e-mail e password.', attenzione: 'Fallo solo se hai riconosciuto il cliente: per 24 ore lo può usare chiunque conosca il codice della TV vecchia.',
        campi: noto ? [] : [{ nome: 'tv', etichetta: 'Codice della TV vecchia', aiuto: 'Sta nella scheda del cliente, nei dispositivi: "Permetti la TV aggiornata".', valida: v => v.length >= 4 && v.length <= 128 ? null : 'Scrivi il codice della TV vecchia' }], ok: 'Dai il permesso',
        fai: async v => { const x = await api('admin/premium-tv-grant', { session_token: session, legacy_device_id: noto || v.tv, totp_code: v.totp_code }, NIENTE_RICHIESTA); return x.status === 409 && x.data.code === 'already_migrated' ? { ok: true, data: { gia: x.data } } : x; } });
    if (!r) return;
    if (r.gia) {   // gia' passata alla TV aggiornata: si propone di annullare
        if (await askConfirm({ title: 'Questa TV è già passata all\'app nuova', text: `È successo il ${dataOra(r.gia.migrated_at)}, ${MIG_HOW[r.gia.how] || r.gia.how}, licenza di ${r.gia.email || 'cliente non noto'}. Vuoi annullare quel passaggio?`, ok: 'Annulla il passaggio', cancel: 'Chiudi', danger: true })) undoMigration(r.gia.migration_id, r.gia.email);
        return;
    }
    avviso(`Permesso dato per 24 ore, licenza di ${r.email}. Ora il cliente apre la TV aggiornata.`); if (paginaOra === 'assistenza') migCarica();
}
ACTIONS.undoMigration = d => undoMigration(d.id, d.email);
async function undoMigration(id, email) {
    const r = await azione({ titolo: 'Annullare il passaggio?', testo: email || '', succede: ['La TV vecchia torna nella licenza e ha di nuovo il Premium con l\'app di prima', 'La TV aggiornata viene scollegata', 'Per 90 giorni quel codice non passa più a una TV aggiornata senza e-mail e password'],
        campi: [MOTIVO(), { nome: 'permesso', etichetta: 'Dopo l\'annullamento', opzioni: [['no', 'Nessun permesso'], ['si', 'Permesso di 24 ore alla TV vera del cliente']], aiuto: 'Il permesso solo se hai riconosciuto il cliente: per 24 ore vale per chiunque conosca il codice della TV vecchia.' }], ok: 'Annulla passaggio', pericolo: true,
        fai: v => api('admin/premium-tv-migration-undo', { session_token: session, migration_id: id, reason: v.reason, grant: v.permesso === 'si', totp_code: v.totp_code }, NIENTE_RICHIESTA) });
    if (r) { fatto(`Passaggio annullato${r.email ? ', licenza di ' + r.email : ''}.${r.grant ? ' Permesso di 24 ore dato.' : ''}`); if (paginaOra === 'assistenza') migCarica(); }
}
