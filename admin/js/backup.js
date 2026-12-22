// ===== 12/11 Backup R2 (pacchetto 11) =====
// Rotta admin/backup-status (sessione admin, sola lettura). Parole semplici per il titolare: niente termini tecnici.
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
        ? `Le copie piu' vecchie di ${s.notti_regime} notti spariscono da sole e il database non cresce: lo spazio si ferma intorno a ${brSize(s.regime_byte)}.`
        : 'Lo spazio usato non cresce: le copie vecchie spariscono quando arrivano le nuove.' };
    if (s.stato === 'superato') return { value: 'Gia\' superati', sub: 'Lo spazio usato e\' oltre i 10 GB gratuiti: si paga la parte in piu\'.' };
    if (!reg) return { value: dataIt(s.data), sub: `Tra circa ${s.giorni} giorni, se continua a crescere di ${brSize(s.crescita_byte_giorno)} al giorno (calcolo su ${s.giorni_di_dati} giorni di misure).` };
    const misure = `(calcolo su ${s.giorni_di_dati} giorni di misure)`;
    const sub = s.conservazione_da_controllare != null
        ? `Tra circa ${s.giorni} giorni. Stima da controllare: il bucket non tiene 31 notti come previsto (vedi Spazio a regime) ${misure}.`
        : s.a_regime
        ? `Tra circa ${s.giorni} giorni. Le copie vecchie spariscono da sole: lo spazio cresce solo perche' cresce il database, circa ${brSize(s.crescita_byte_giorno)} al giorno ${misure}.`
        : `Tra circa ${s.giorni} giorni. Stima provvisoria: nel primo mese lo spazio sale di una notte intera al giorno; dopo, le copie vecchie spariranno da sole e lo spazio crescera' solo quanto cresce il database, circa ${brSize(s.crescita_byte_giorno)} al giorno ${misure}.`;
    return { value: dataIt(s.data), sub };
}
function brRegime(s) {
    if (!s || s.regime_byte == null) return '';
    // la regola di R2 sta in Cloudflare: se il bucket tiene da una settimana un numero di notti che non torna, lo si dice
    // mancano notti = backup non riusciti o regola piu' corta; notti in piu' = backup a mano o regola piu' lunga
    const dc = s.conservazione_da_controllare;
    const controlla = dc == null ? '' : ` Attenzione: da una settimana il bucket tiene ${dc} notti invece di 31: ` + (dc < 31
        ? 'mancano notti (backup non riusciti o regola di R2 cambiata).'
        : 'ci sono notti in piu\' (backup lanciati a mano o regola di R2 cambiata), per questo lo spazio usato oggi e\' piu\' alto di questa cifra.') + ' Se la regola di R2 e\' cambiata, va cambiato anche questo calcolo (chiedi a Claude).';
    // spazio a regime piu' basso dello spazio usato: lo si spiega sempre
    const sopra = dc == null && s.notti_conservate > s.notti_regime
        ? ` Oggi lo spazio usato e' piu' alto, perche' il bucket tiene ${s.notti_conservate} notti: scende quando le notti in piu' spariscono da sole.` : '';
    const notte = `Una notte (3 file) pesa circa ${brSize(s.notte_byte)}.`;
    const mese = s.crescita_byte_giorno > 0 ? ` Cresce solo quanto cresce il database: circa ${brSize(s.crescita_byte_giorno * 30)} al mese.` : ' Il database non cresce: lo spazio resta cosi\'.';
    const sub = s.conservazione_da_controllare != null ? `Il bucket tiene ${s.notti_conservate} notti. ${notte}${mese}` : s.a_regime
        ? `Le copie restano ${s.notti_regime} notti e poi spariscono da sole: lo spazio non sale piu' come nel primo mese. ${notte}${mese}`
        : `Il primo mese si sta ancora riempiendo (${s.notti_conservate} notti su ${s.notti_regime}): poi lo spazio si ferma intorno a questa cifra. ${notte}${mese}`;
    const pct = s.regime_byte / 1e8;   // percentuale dei 10 GB
    return sysCard({ label: `Spazio a regime (${s.notti_regime} notti)`, value: esc('circa ' + brSize(s.regime_byte)), sub: esc(sub + sopra + controlla),
        status: pct >= 90 ? 'red' : (pct >= 70 || controlla) ? 'yellow' : 'green' });
}
function brRender(d) {
    const verde = d.stato === 'verde';
    // REVISIONE 12/11: se l'ultimo tentativo e' fallito dopo l'ultimo backup riuscito il riquadro e' giallo, mai "tutto a posto";
    // "di questa notte" solo se il backup riuscito ha meno di 20 ore.
    const tf = d.ultimo_tentativo && d.ultimo_tentativo.esito === 'errore' && (!d.ultimo_ok || new Date(d.ultimo_tentativo.quando) > new Date(d.ultimo_ok.quando));
    const oreOk = d.ultimo_ok ? d.ultimo_ok.ore_fa : null;
    let cls, tit, frase;
    if (!verde) { cls = 'red'; tit = 'Attenzione'; frase = 'Manca un backup recente.'; }
    else if (tf) { cls = 'yellow'; tit = 'Attenzione: l\'ultimo tentativo non e\' riuscito'; frase = `C'e' ancora un backup riuscito di ${brOre(oreOk)}.`; }
    else { cls = 'green'; tit = 'Tutto a posto'; frase = oreOk != null && oreOk < 20 ? 'Il backup di questa notte c\'e\'.' : `L'ultimo backup riuscito e' di ${brOre(oreOk)}.`; }
    document.getElementById('br-banner').innerHTML = `<div class="sys-card ${cls}" style="margin-bottom:14px">
        <div class="lbl"><span>${esc(tit)}</span><span class="dot"></span></div>
        <div class="val" style="font-size:18px">${esc(frase)}</div>
        <div class="sub">${esc(d.motivo || '')}</div></div>`;
    const cards = [];
    const ok = d.ultimo_ok;
    cards.push(sysCard({
        label: 'Ultimo backup riuscito',
        value: ok ? esc(zh(ok.quando)) : 'Nessuno',
        sub: ok ? esc(`${brOre(ok.ore_fa)} · ${ok.byte != null ? brSize(ok.byte) + ' (cifrato)' : ''}`) : 'Nessun backup riuscito nel registro.',
        status: verde ? (tf ? 'yellow' : 'green') : 'red',
    }));
    const t = d.ultimo_tentativo;
    cards.push(sysCard({
        label: 'Ultimo tentativo',
        value: t ? (t.esito === 'ok' ? 'Riuscito' : 'Non riuscito') : '—',
        sub: t ? esc(zh(t.quando) + (t.esito === 'errore' && t.messaggio ? ' · ' + t.messaggio : '')) : '',
        status: t ? (t.esito === 'ok' ? 'green' : 'red') : '',
    }));
    const b = d.bucket;
    cards.push(sysCard({
        label: 'Copie su R2',
        value: b ? `${Number(b.oggetti).toLocaleString('it-CH')} file` : '—',
        sub: b ? `circa ${Math.round(b.oggetti / 3)} notti (3 file a notte: database, cancellazioni, registro)` : (d.bucket_errore ? esc('Misura non riuscita: ' + (d.bucket_errore.messaggio || '')) : 'Non ancora misurato.'),
        status: b ? 'green' : 'yellow',
    }));
    const pct = d.percentuale_gratis;
    cards.push(sysCard({
        label: 'Spazio usato',
        value: b ? `${brSize(b.byte)} di 10 GB` : '—',
        sub: b ? `${Number(pct).toLocaleString('it-CH')}% dello spazio gratuito` : '',
        pct: b ? pct : undefined,
        status: b ? (pct >= 90 ? 'red' : pct >= 70 ? 'yellow' : 'green') : '',
    }));
    const reg = brRegime(d.stima_10gb);
    if (reg) cards.push(reg);
    const c = d.costo || {};
    cards.push(sysCard({
        label: 'Costo stimato del mese',
        value: c.usd_mese == null ? '—' : (c.usd_mese === 0 ? 'Gratis' : `${c.usd_mese.toFixed(2)} USD`),
        sub: 'Gratis fino a 10 GB, poi 0.015 USD per GB al mese. Le operazioni costano praticamente niente.',
        status: c.usd_mese ? 'yellow' : 'green',
    }));
    const st = brStima(d.stima_10gb);
    cards.push(sysCard({ label: 'Quando si arriva a 10 GB', value: esc(st.value), sub: esc(st.sub),
        status: d.stima_10gb && d.stima_10gb.stato === 'superato' ? 'yellow' : 'green' }));
    document.getElementById('br-grid').innerHTML = cards.join('');
    const note = [];
    if (b) note.push('Spazio misurato il ' + zh(b.quando) + '.');
    if (d.controllo && d.controllo.in_ritardo) note.push('Attenzione: il controllo automatico non aggiorna lo stato da piu\' di 3 ore (il cron sul server potrebbe essere fermo).');
    document.getElementById('br-nota').textContent = note.join(' ');
    document.getElementById('br-agg').textContent = 'aggiornato ' + oraIt(new Date(), true);
}
async function brLoad() {
    const errEl = document.getElementById('br-err');
    const { ok, status, data } = await api('admin/backup-status', { session_token: session });
    if (!ok) {
        errEl.textContent = status === 404 ? 'Il server non ha ancora il pacchetto 11 (stato del backup R2).' : data.error;
        errEl.classList.add('show');
        document.getElementById('br-agg').textContent = 'non aggiornato';
        return;
    }
    errEl.classList.remove('show');
    brRender(data);
}
