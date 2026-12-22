// Backup notturno su Cloudflare R2 (rotta admin/backup-status, sola lettura): un verdetto, tre numeri, la previsione chiusa sotto.
// 10 GB = 10'000'000'000 byte, come il server (prudente rispetto a 2^30).
function brSize(n) {
    n = Number(n) || 0;
    if (n >= 1e9) return (n / 1e9).toLocaleString('it-CH', { maximumFractionDigits: 2 }) + ' GB';
    if (n >= 1e6) return (n / 1e6).toLocaleString('it-CH', { maximumFractionDigits: 1 }) + ' MB';
    return Math.max(1, Math.round(n / 1e3)).toLocaleString('it-CH') + ' KB';
}
function brOre(h) {
    if (h == null) return '';
    if (h < 1) return 'meno di un\'ora fa';
    if (h < 48) return Math.floor(h) + (Math.floor(h) === 1 ? ' ora fa' : ' ore fa');
    return Math.floor(h / 24) + ' giorni fa';
}
// 19/12: il server stima con la conservazione (3 file a notte, cancellati da soli dopo 31 notti): a regime lo spazio e'
// "notti conservate x una notte" e cresce solo quanto cresce il database. Server vecchio (senza regime_byte): testi di prima.
function brStima(s) {
    if (!s) return { value: '—', sub: '' };
    if (s.stato === 'dati_insufficienti') return { value: 'Ancora presto', sub: `Servono ${s.servono} giorni di misure per una stima (ora ${s.giorni_di_dati}).` };
    const reg = s.regime_byte != null;
    if (s.stato === 'non_cresce') return { value: 'Non ci si arriva', sub: reg
        ? `Le copie più vecchie di ${s.notti_regime} notti spariscono da sole e il database non cresce: lo spazio si ferma intorno a ${brSize(s.regime_byte)}.`
        : 'Lo spazio usato non cresce: le copie vecchie spariscono quando arrivano le nuove.' };
    if (s.stato === 'superato') return { value: 'Già superati', sub: 'Lo spazio usato è oltre i 10 GB gratuiti: si paga la parte in più.' };
    if (!reg) return { value: dataIt(s.data), sub: `Tra circa ${s.giorni} giorni, se continua a crescere di ${brSize(s.crescita_byte_giorno)} al giorno (calcolo su ${s.giorni_di_dati} giorni di misure).` };
    const misure = `(calcolo su ${s.giorni_di_dati} giorni di misure)`;
    const sub = s.conservazione_da_controllare != null
        ? `Tra circa ${s.giorni} giorni. Stima da controllare: il bucket non tiene 31 notti come previsto (vedi Spazio a regime) ${misure}.`
        : s.a_regime
        ? `Tra circa ${s.giorni} giorni. Le copie vecchie spariscono da sole: lo spazio cresce solo perché cresce il database, circa ${brSize(s.crescita_byte_giorno)} al giorno ${misure}.`
        : `Tra circa ${s.giorni} giorni. Stima provvisoria: nel primo mese lo spazio sale di una notte intera al giorno; dopo, le copie vecchie spariranno da sole e lo spazio crescerà solo quanto cresce il database, circa ${brSize(s.crescita_byte_giorno)} al giorno ${misure}.`;
    return { value: dataIt(s.data), sub };
}
/** Verdetto: verde solo se l'ultimo backup riuscito e' recente e nessun tentativo dopo e' fallito */
function backupGiudizio(d) {
    const tf = d.ultimo_tentativo && d.ultimo_tentativo.esito === 'errore' && (!d.ultimo_ok || new Date(d.ultimo_tentativo.quando) > new Date(d.ultimo_ok.quando)), ore = d.ultimo_ok ? d.ultimo_ok.ore_fa : null;
    if (d.stato !== 'verde') return { k: 'er', breve: 'Manca', frase: 'Manca un backup recente' };
    if (tf) return { k: 'av', breve: 'Ultimo non riuscito', frase: `L'ultimo tentativo non è riuscito. C'è ancora un backup riuscito di ${brOre(ore)}` };
    if (d.controllo && d.controllo.in_ritardo) return { k: 'av', breve: 'Controllo fermo', frase: `L'ultimo riuscito che si conosce è di ${brOre(ore)}, ma il controllo automatico è fermo` };
    return { k: 'ok', breve: 'Riuscito', frase: ore != null && ore < 20 ? 'Riuscito questa notte' : `L'ultimo riuscito è di ${brOre(ore)}` };
}
/** Spazio quando le copie vecchie spariscono da sole; dice anche se la conservazione non torna */
function brRegime(s) {
    if (!s || s.regime_byte == null) return null;
    const dc = s.conservazione_da_controllare;
    const controlla = dc == null ? '' : ` Attenzione: da una settimana il bucket tiene ${dc} notti invece di 31: ` + (dc < 31
        ? 'mancano notti (backup non riusciti o regola di R2 cambiata).'
        : 'ci sono notti in più (backup lanciati a mano o regola di R2 cambiata), per questo lo spazio usato oggi è più alto di questa cifra.') + ' Se la regola di R2 è cambiata, va cambiato anche questo calcolo (chiedi a Claude).';
    // spazio a regime piu' basso dello spazio usato: lo si spiega sempre
    const sopra = dc == null && s.notti_conservate > s.notti_regime
        ? ` Oggi lo spazio usato è più alto, perché il bucket tiene ${s.notti_conservate} notti: scende quando le notti in più spariscono da sole.` : '';
    const notte = `Una notte (3 file) pesa circa ${brSize(s.notte_byte)}.`;
    const mese = s.crescita_byte_giorno > 0 ? ` Cresce solo quanto cresce il database: circa ${brSize(s.crescita_byte_giorno * 30)} al mese.` : ' Il database non cresce: lo spazio resta così.';
    const sub = s.conservazione_da_controllare != null ? `Il bucket tiene ${s.notti_conservate} notti. ${notte}${mese}` : s.a_regime
        ? `Le copie restano ${s.notti_regime} notti e poi spariscono da sole: lo spazio non sale più come nel primo mese. ${notte}${mese}`
        : `Il primo mese si sta ancora riempiendo (${s.notti_conservate} notti su ${s.notti_regime}): poi lo spazio si ferma intorno a questa cifra. ${notte}${mese}`;
    return { value: 'circa ' + brSize(s.regime_byte), sub: sub + sopra + controlla };
}
function brRender(d) {
    const g = backupGiudizio(d), ok = d.ultimo_ok, t = d.ultimo_tentativo, b = d.bucket, pct = d.percentuale_gratis, c = d.costo || {}, st = brStima(d.stima_10gb), reg = brRegime(d.stima_10gb), storto = d.stima_10gb && d.stima_10gb.conservazione_da_controllare != null;
    el('br-corpo').innerHTML = `<p>${stato(g.k, esc(g.frase))}</p><p class="m">Ogni notte alle 03:45 il server copia il database, cifrato, in Europa. Ogni copia resta 31 notti. Se una notte non riesce arriva un messaggio su Telegram.</p>
        ${d.motivo && g.k !== 'ok' ? nota(g.k, esc(d.motivo)) : ''}${d.controllo && d.controllo.in_ritardo ? nota('av', 'Il controllo automatico non aggiorna lo stato da più di 3 ore: quello che vedi può essere vecchio.') : ''}
        <dl class="dati" style="margin-top:14px">${voceDato('Ultimo riuscito', ok ? esc(quando(ok.quando)) : 'nessuno', ok ? esc([brOre(ok.ore_fa), ok.byte != null && brSize(ok.byte) + ', cifrato'].filter(Boolean).join(' · ')) : '')}
        ${voceDato('Ultimo tentativo', t ? (t.esito === 'ok' ? 'riuscito' : 'non riuscito') : 'non si sa', t ? esc(quando(t.quando) + (t.esito === 'errore' && t.messaggio ? ' · ' + t.messaggio : '')) : '')}
        ${voceDato('Copie conservate', b ? `circa ${Math.round(b.oggetti / 3)} notti` : 'non misurate', b ? `${fmtNum(b.oggetti)} file, 3 per notte` : esc(d.bucket_errore ? 'Misura non riuscita: ' + (d.bucket_errore.messaggio || '') : 'Non ancora misurate'))}
        <div><dt>Spazio usato</dt><dd>${b ? `${esc(brSize(b.byte))} di 10 GB gratuiti` : 'non misurato'}</dd>${b && pct != null ? barra(pct) + `<small>${esc(Number(pct).toLocaleString('it-CH'))}%, misurato ${esc(quando(b.quando))}</small>` : ''}</div>
        ${voceDato('Costo del mese', c.usd_mese == null ? 'non disponibile' : c.usd_mese === 0 ? 'gratis' : `${c.usd_mese.toFixed(2)} USD`, 'gratis fino a 10 GB, poi 0.015 USD per GB')}</dl>
        <details style="margin-top:10px"${storto ? ' open' : ''}><summary>Previsione dello spazio</summary>${reg ? `<p><b>Quando le copie vecchie spariscono: ${esc(reg.value)}.</b> ${esc(reg.sub)}</p>` : ''}<p><b>Arrivo a 10 GB: ${esc(st.value)}.</b> ${esc(st.sub)}</p></details>`;
}
ACTIONS.riprovaBackup = () => brLoad();
async function brLoad(piano) {
    if (!piano) el('br-corpo').innerHTML = caricando(3);
    const { ok, status, data } = await api('admin/backup-status', { session_token: session });
    if (ok) brRender(data); else el('br-corpo').innerHTML = erroreHtml(status === 404 ? 'Il server non sa ancora dire lo stato del backup (pacchetto 11 non installato).' : data.error, 'riprovaBackup');
}
