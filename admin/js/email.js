// E-mail ai clienti (rotta admin/email-stats): si sta per finire il limite? qualcosa non e' partito? Dettagli chiusi sotto.
const EM_TIPO = { quota_giorno: 'Limite del giorno finito', quota_mese: 'Limite del mese finito', chiave: 'Chiave rifiutata (sbagliata, revocata o scaduta)', velocita: 'Troppe e-mail insieme (riprovata dopo 1 secondo)', rifiutata: 'E-mail rifiutata dal servizio',
    servizio: 'Servizio fermo', rete: 'Servizio non raggiungibile', incerto: 'Risposta non arrivata (l\'e-mail potrebbe essere partita: non si rimanda)' };
const EM_MOTIVO = { rifiuti: 'Errori ripetuti', chiave: 'Chiave rifiutata: controllare RESEND_API_KEY sul server', servizio: 'Servizio fermo', rete: 'Servizio non raggiungibile', incerto: 'Risposta non arrivata', velocita: 'Troppe e-mail insieme', quota_giorno: 'Limite del giorno finito, lo dice il servizio', quota_mese: 'Limite del mese finito, lo dice il servizio' };
const EM_TETTI = { password_dimenticata_giorno: 'Password dimenticata', codice_recupero_giorno: 'Codice di recupero della licenza', nuova_tv_collegata_giorno: 'Avviso "Nuova TV collegata"', avvisi_titolare_giorno: 'Avvisi di sicurezza al titolare della licenza' };
function emailGiudizio(d) {
    const s = d.servizi || [], fermo = s.find(x => x.stato === 'non_configurato' || x.stato === 'errore'), pieno = s.find(x => x.stato === 'quota' || x.oggi_livello === 'rosso' || x.mese_livello === 'rosso');
    if (!s.length || !d.attivo) return { k: 'er', breve: 'Ferme', frase: fermo && fermo.stato === 'non_configurato' ? 'Non configurate: nessuna e-mail parte' : pieno ? 'Limite raggiunto: codici e link non partono' : 'Ferme: codici e link non partono' };
    if (fermo || pieno) return { k: 'av', breve: 'In parte ferme', frase: 'Un servizio è fermo, le e-mail partono dall\'altro' };
    if (s.some(x => x.oggi_livello === 'giallo')) return { k: 'av', breve: 'Quasi al limite', frase: 'Quasi al limite di oggi' };
    if (s.some(x => x.mese_livello === 'giallo')) return { k: 'av', breve: 'Quasi al limite', frase: 'Quasi al limite del mese' };
    const c = d.coda || {}, ore = c.in_coda && c.piu_vecchia ? Math.floor((Date.now() - new Date(c.piu_vecchia)) / 36e5) : 0, perse = s.reduce((a, x) => a + (Number(x.non_partite_oggi) || 0), 0);
    if (ore > 26) return { k: 'av', breve: 'Coda ferma', frase: `${pl(c.in_coda, 'avviso aspetta', 'avvisi aspettano')} in coda da ${ore} ore: dopo 72 ore vengono tolti` };
    if (perse) return { k: 'av', breve: 'Alcune non partite', frase: `${pl(perse, 'e-mail non partita', 'e-mail non partite')} oggi: guarda gli ultimi errori` };
    return { k: 'ok', breve: 'Funzionano', frase: 'Funzionano' };
}
function emDisegna(d, avvisi) {
    const g = emailGiudizio(d), c = d.coda, ses = d.ses, so = (ses && ses.soglia) || {}, t = Object.keys(d.tetti || {});
    const uso = (nome, n, lim, pct, azzera) => `<div><dt>${nome}</dt><dd>${fmtNum(n)}${lim ? ` su ${fmtNum(lim)}` : ', senza limite'}</dd>${lim ? barra(pct) : ''}<small>${azzera ? 'si azzera il ' + esc(dataOra(azzera)) : ''}</small></div>`;
    el('em-corpo').innerHTML = `<p>${stato(g.k, esc(g.frase))}</p><p class="m">Al limite, i codici e i link per la password non partono fino all'azzeramento; gli altri avvisi aspettano in coda. Per un cliente che aspetta: scheda del cliente, "Invia link per la password", crea il link e mandalo tu.</p>
        ${ses && ses.consigliato ? nota('av', 'È ora di passare ad Amazon SES: il piano gratuito di Resend sta per non bastare. Chiedi a Claude il pacchetto SES.') : ''}
        ${(d.servizi || []).map(s => `${d.servizi.length > 1 || s.motivo_pausa || s.pausa_fino ? `<h3 style="margin-top:14px">${esc(s.etichetta)}${s.nome === d.attivo ? ', in uso' : ''}</h3>` : ''}${s.motivo_pausa ? nota('er', esc(EM_MOTIVO[s.motivo_pausa] || s.motivo_pausa) + (s.pausa_fino ? `. Riprova dopo le ${esc(dataOra(s.pausa_fino))}.` : '')) : ''}
        <dl class="dati" style="margin-top:14px">${uso('Oggi', s.oggi, s.limite_giorno, s.oggi_pct, s.azzera_giorno)}${uso('Questo mese', s.mese, s.limite_mese, s.mese_pct, s.azzera_mese)}
        ${voceDato('In coda', !c ? 'non disponibile' : c.in_coda ? pl(c.in_coda, 'avviso', 'avvisi') : 'niente', c && c.in_coda ? `il più vecchio ${esc(quando(c.piu_vecchia))}. Partono da soli, dopo 72 ore vengono tolti` : '')}${voceDato('Non partite oggi', fmtNum(s.non_partite_oggi), `${pl(s.errori_oggi || 0, 'errore', 'errori')}, ${fmtNum(s.accodate_oggi)} messe in coda`)}</dl>
        ${s.riserva_codici ? `<p class="m">Le ultime ${fmtNum(s.riserva_codici)} e-mail del giorno sono riservate a codici e link.</p>` : ''}`).join('')}
        <details style="margin-top:10px"><summary>Ultimi errori, limiti contro lo spreco, Amazon SES</summary><h3>Ultimi errori</h3>${(d.errori || []).length ? `<table class="sc"><thead><tr><th scope="col">Quando</th><th scope="col">Cosa è successo</th><th scope="col">Servizio</th><th scope="col">Codice</th></tr></thead><tbody>${d.errori.map(e => `<tr><td class="num">${esc(quando(e.quando))}</td><td>${esc(EM_TIPO[e.tipo] || e.tipo)}</td><td data-l="Servizio">${esc(e.servizio)}</td><td data-l="Codice" class="cod">${esc([e.http, e.dettaglio].filter(Boolean).join(' '))}</td></tr>`).join('')}</tbody></table>` : '<p class="m">Nessun errore registrato.</p>'}
            <h3>Quante ne possono chiedere i clienti in un giorno, in tutto</h3>${t.length ? `<dl class="dati">${t.map(k => voceDato(esc(EM_TETTI[k] || k), fmtNum(d.tetti[k]))).join('')}</dl>` : '<p class="m">Non disponibile.</p>'}
            <h3>Avvisi di sicurezza ai clienti, oggi</h3><p>${!avvisi || avvisi.non_letto ? 'Non disponibile.' : avvisi.disabled ? 'Spenti sul server.' : `${fmtNum(avvisi.tried)} mandati su ${fmtNum(avvisi.cap ?? 40)}, solo per eventi sospetti.${avvisi.capped ? ` Limite raggiunto: ${fmtNum(avvisi.capped)} non mandati, l'ultimo ${esc(quando(avvisi.last_capped_at))}. Se succede spesso serve il piano Resend a pagamento.` : ''}`}</p>
            <h3>Amazon SES</h3><p>${ses ? `${ses.consigliato ? 'Conviene passare.' : 'Non serve ancora: Resend gratuito basta.'} Giorni con ${fmtNum(so.giorno)} e-mail o più negli ultimi ${fmtNum(so.finestra)}: ${fmtNum(ses.giorni_sopra)} (soglia ${fmtNum(so.giorni)}). Questo mese: ${fmtNum(ses.mese)} (soglia ${fmtNum(so.mese)}).` : 'Non disponibile.'}</p></details>
        <p class="m">Il giorno di Resend finisce a mezzanotte UTC, cioè all'01:00 svizzera (alle 02:00 d'estate).</p>`;
}
ACTIONS.riprovaEmail = () => emLoad();
async function emLoad(piano) {
    if (!piano) el('em-corpo').innerHTML = caricando(3);
    const [{ ok, data }, b] = await Promise.all([api('admin/email-stats', { session_token: session }), api('admin/premium-bans-list', { session_token: session })]);
    if (ok) emDisegna(data, b.ok ? b.data.notices : null); else el('em-corpo').innerHTML = erroreHtml(data.error, 'riprovaEmail');
}
