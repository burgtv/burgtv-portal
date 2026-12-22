// Notifiche ricavate nel browser dagli stessi dati di "Oggi", finche' il server non ha le sue. I segni stanno in localStorage di
// QUESTO dispositivo: solo chiave, stato e data. Le e-mail dei clienti nelle chiavi diventano un'impronta: qui non si salvano dati personali.
const NOT_MEMORIA = 'admin_notifiche', NOT_GIORNI = 30;
function notImpronta(t) { let h = 5381; for (const c of String(t).toLowerCase()) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36); }
function notLocaliLeggi() { try { const m = JSON.parse(localStorage.getItem(NOT_MEMORIA)); return m && typeof m === 'object' ? m : {}; } catch (_) { return {}; } }
function notLocaliScrivi(m) {
    const limite = Date.now() - NOT_GIORNI * 864e5; for (const k in m) if (!(m[k].il > limite)) delete m[k];
    try { localStorage.setItem(NOT_MEMORIA, JSON.stringify(m)); } catch (_) { /* memoria piena o vietata: i segni valgono fino alla chiusura */ }
}
function notLocaliSalva(chiavi, stato) {
    const m = notLocaliLeggi(); notifiche.filter(n => chiavi.includes(n.chiave)).forEach(n => { m[n.chiave] = { s: stato, il: Date.now(), t: n.tipo }; }); notLocaliScrivi(m);
}
/** { voci, errore }: le fonti che non rispondono si dicono, le altre si mostrano lo stesso */
async function notificheLocali() {
    const c = x => ({ session_token: session, ...x }), giorni = 7 * 864e5;
    const [seg, rit, sca, ven, ema, bak, sic] = await Promise.all([
        api('admin/reports-list', c({ limit: 25, offset: 0 })), api('admin/users-list', c({ status_filter: 'past_due', page: 0, page_size: 50 })), api('admin/users-list', c({ expiring_days: 30, page: 0, page_size: 100 })),
        api('admin/analytics-sales', c({ days: 7 })), api('admin/email-stats', c()), api('admin/backup-status', c()), api('admin/security-events-list', c({ severity: 'critical', only_unresolved: true, days: 0, limit: 200, offset: 0 }))]);
    // un elenco tagliato non dice che cosa resta fuori: da li' non si puo' concludere "non c'e' piu'" (110 eventi falsi ne coprivano uno vero)
    const intero = (r, righe) => r.ok && (r.data.total === undefined || r.data.total <= (righe || []).length), vista = seg.ok && (seg.data.items || []).some(x => new Date(x.created_at) <= Date.now() - giorni);
    const v = [], memoria = notLocaliLeggi(), da = Date.now() - giorni;
    if (seg.ok) (seg.data.items || []).filter(r => new Date(r.created_at) > da).forEach(r => v.push({ chiave: 'segnalazione:' + r.code, tipo: 'segnalazione', gravita: r.log_bytes >= 1500 ? 'info' : 'attenzione', titolo: `Segnalazione: ${REP_CAT[r.category] || 'Altro'}`,
        testo: [REP_APP[r.app] || r.app, r.log_bytes >= 1500 ? '' : r.log_bytes ? 'registro quasi vuoto' : 'senza registro'].filter(Boolean).join(', '), quando: r.created_at, vai: ['segnalazioni', { codice: r.code }] }));
    if (rit.ok) (rit.data.rows || []).filter(r => r.plan_status === 'past_due').forEach(r => v.push({ chiave: 'pagamento:' + notImpronta(r.email), tipo: 'pagamento', gravita: 'attenzione', titolo: 'Pagamento non riuscito', testo: r.email + ', Stripe riprova da solo', quando: null, vai: ['cliente', { email: r.email }] }));
    if (sca.ok) (sca.data.rows || []).filter(r => r.plan_status === 'active' && r.expires_at && new Date(r.expires_at) > new Date() && r.source !== 'stripe_abbonamento').forEach(r => v.push({ chiave: `scadenza:${notImpronta(r.email)}:${giorno(r.expires_at)}`, tipo: 'scadenza', gravita: 'info', titolo: 'Licenza in scadenza', testo: `${r.email}, scade il ${dataIt(r.expires_at)} e non si rinnova da sola`, quando: null, vai: ['cliente', { email: r.email }] }));
    if (ven.ok) (ven.data.by_day || []).filter(g => Number(g.payments) > 0 && inizioGiorno(g.date) > da).forEach(g => v.push({ chiave: `acquisto:stripe:${g.date}:${g.payments}`, tipo: 'acquisto', gravita: 'info', titolo: pl(g.payments, 'pagamento Stripe', 'pagamenti Stripe'), testo: `il ${dataIt(g.date)}, rinnovi compresi`, quando: null, giorno: g.date, vai: ['numeri', null] }));
    if (ema.ok) (ema.data.servizi || []).forEach(s => {
        if (['errore', 'quota', 'non_configurato'].includes(s.stato)) v.push({ chiave: `email:fermo:${s.giorno}`, tipo: 'email', gravita: 'grave', titolo: 'Le e-mail non partono', testo: 'Codici e link per la password non arrivano ai clienti', quando: ema.data.aggiornato, vai: ['server', null, 'sez-email'] });
        else if (s.oggi_livello === 'giallo' || s.mese_livello === 'giallo') v.push({ chiave: `email:limite:${s.oggi_livello === 'giallo' ? s.giorno : String(s.giorno).slice(0, 7)}`, tipo: 'email', gravita: 'attenzione', titolo: s.oggi_livello === 'giallo' ? `E-mail di oggi: ${s.oggi} su ${s.limite_giorno}` : `E-mail del mese: ${s.mese} su ${s.limite_mese}`, testo: 'Al limite i codici per la password non partono fino all\'azzeramento', quando: ema.data.aggiornato, vai: ['server', null, 'sez-email'] });
    });
    if (ven.ok) { const f = fontiNumeri(null, ven.data, null)[0]; if (f.ferma) v.push({ chiave: 'statistiche:stripe', tipo: 'statistiche', gravita: 'attenzione', titolo: `Incassi e abbonamenti Stripe: ${f.al ? 'fermi al ' + dataIt(f.al) : 'mai arrivati'}`, testo: 'I giorni dopo mancano, non sono a zero', quando: null, vai: ['numeri', null] }); }
    if (ema.ok) { const g = emailGiudizio(ema.data); if (/Coda ferma|non partite/.test(g.breve)) v.push({ chiave: `email:${g.breve === 'Coda ferma' ? 'coda' : 'perse:' + giorno()}`, tipo: 'email', gravita: 'attenzione', titolo: g.breve === 'Coda ferma' ? 'E-mail ferme in coda' : 'E-mail non partite oggi', testo: g.frase, quando: ema.data.aggiornato, vai: ['server', null, 'sez-email'] }); }
    if (bak.ok) { const b = bak.data, u = b.ultimo_ok && b.ultimo_ok.quando, t = b.ultimo_tentativo, fallito = t && t.esito === 'errore' && (!u || new Date(t.quando) > new Date(u));
        if (b.stato !== 'verde' || fallito) v.push({ chiave: `backup:${fallito ? 'fallito:' + t.quando : 'vecchio:' + (u || 'mai')}`, tipo: 'backup', gravita: b.stato !== 'verde' ? 'grave' : 'attenzione', titolo: fallito ? 'Backup non riuscito' : 'Manca un backup recente', testo: u ? 'Ultimo riuscito: ' + quando(u) : 'Nessun backup riuscito', quando: fallito ? t.quando : null, vai: ['server', null, 'sez-backup'] }); }
    if (sic.ok) {
        const aperti = (sic.data.rows || []).filter(e => !e.resolved), falsi = aperti.filter(e => secNonVerificato(e)), fuori = Number(sic.data.total || 0) - (sic.data.rows || []).length;
        aperti.filter(e => !secNonVerificato(e)).forEach(e => v.push({ chiave: 'sicurezza:' + e.id, tipo: 'sicurezza', gravita: 'grave', titolo: secTipo(e.event_type), testo: 'Evento di sicurezza grave ancora da vedere', quando: e.created_at, vai: ['sicurezza', { evento: e.id }] }));
        if (falsi.length) v.push({ chiave: 'sicurezza:non_verificati:' + giorno(falsi[0].created_at), tipo: 'sicurezza', gravita: 'attenzione', titolo: `Eventi non verificati: ${falsi.length}`, testo: 'Mandati senza accesso: possono essere inventati', quando: falsi[0].created_at, vai: ['sicurezza', null] });
        if (fuori > 0) v.push({ chiave: 'sicurezza:altri:' + sic.data.total, tipo: 'sicurezza', gravita: 'grave', titolo: `Altri ${fuori} eventi gravi, più vecchi`, testo: 'Non stanno in questo elenco: sono nella pagina Sicurezza', quando: null, vai: ['sicurezza', null] });
    }
    const vive = new Set(v.map(n => n.chiave)), letti = new Set([(intero(seg, seg.data.items) || vista) && 'segnalazione', intero(rit, rit.data.rows) && 'pagamento', intero(sca, sca.data.rows) && 'scadenza', ven.ok && 'acquisto', ven.ok && 'statistiche', ema.ok && 'email', bak.ok && 'backup', intero(sic, sic.data.rows) && 'sicurezza']);
    v.forEach(n => { const m = memoria[n.chiave]; n.stato = m ? m.s : 'nuova'; });
    // sparite dai dati = risolte da sole (il pagamento e' arrivato, il backup e' tornato...): solo se la loro fonte ha risposto
    for (const [k, m] of Object.entries(memoria)) if (!vive.has(k) && letti.has(m.t)) v.push({ chiave: k, tipo: m.t, gravita: 'info', titolo: NOT_TIPI[m.t] || m.t, testo: m.s === 'risolta' ? 'Risolta' : 'Risolta da sola: non c\'è più', quando: new Date(m.il).toISOString(), stato: 'risolta', vai: NOT_VAI[m.t](null) });
    const ko = [seg, rit, sca, ven, ema, bak, sic].filter(r => !r.ok);
    return { voci: v, errore: ko.length ? (ko.length === 7 ? ko[0].data.error : `${pl(ko.length, 'controllo su 7 non è riuscito', 'controlli su 7 non sono riusciti')}: ${ko[0].data.error}`) : null };
}
