// Pagina "Avvisi": dove ricevere ogni evento (pannello, Telegram, tutti e due, niente) e ore silenziose. Serve il server nuovo, e
// anche li' resta SPENTA finche' non si salva una scelta. Telegram solo per cio' che non puo' aspettare: vedi la colonna "Consiglio".
const AVV_DOVE = [['pannello', 'Solo nel pannello'], ['telegram', 'Solo su Telegram'], ['entrambi', 'Pannello e Telegram'], ['niente', 'Nessun avviso']];
const AVV_EVENTI = [['sicurezza', 'entrambi', 'Può richiedere un blocco subito'], ['backup', 'entrambi', 'Senza backup un guasto fa perdere dati'], ['email', 'entrambi', 'I clienti restano senza codice per la password'], ['cancellazione', 'pannello', 'Si fa da sola: serve solo saperlo'],
    ['pagamento', 'pannello', 'Stripe riprova da solo per giorni'], ['segnalazione', 'pannello', 'Si legge quando si ha tempo'], ['acquisto', 'pannello', 'Bello da sapere, niente da fare'], ['scadenza', 'pannello', 'Avvisa 30 giorni prima'], ['statistiche', 'pannello', 'Un numero fermo sembra un calo']];
let avvDati = null;
CARICA.avvisi = async () => {
    const box = el('avvisi-corpo'); box.innerHTML = `<section class="riq">${caricando()}</section>`;
    const r = await chiediNuovo('admin/avvisi');
    if (paginaOra !== 'avvisi') return;
    if (!r.ok && !r.manca) { box.innerHTML = erroreHtml(r.error, 'riprovaAvvisi'); return; }
    avvDati = r.ok ? r.data : null; avvDisegna(box);
};
ACTIONS.riprovaAvvisi = () => CARICA.avvisi();
function avvDisegna(box) {
    const d = avvDati, scelte = d ? d.scelte : {}, spento = !d;
    const ore = (id, v) => `<select id="${id}"${spento ? ' disabled' : ''}>${Array.from({ length: 24 }, (_, h) => `<option value="${h}"${h === v ? ' selected' : ''}>${String(h).padStart(2, '0')}:00</option>`).join('')}</select>`;
    box.innerHTML = `<div class="st">${spento ? nota('av', `La scelta degli avvisi si può fare ${SERVE_SERVER}. Fino ad allora Telegram continua come oggi. Qui sotto vedi il consiglio.`) : !d.attivi ? nota('in', '<b>Le scelte sono spente.</b> Telegram continua come oggi: sicurezza, backup ed e-mail. Partono quando premi "Salva e accendi".') : nota('ok', `Scelte accese${d.da ? ' dal ' + esc(dataOra(d.da)) : ''}.`)}
        ${d && d.file_ok === false ? nota('er', '<b>Backup e sicurezza non seguono queste scelte.</b> Il server non riesce a scrivere il file che leggono (stato/avvisi.json): continuano ad avvisare come prima. Premi Salva per riprovare; se resta così chiedi a Claude.') : ''}
        ${d && !d.telegram ? nota('av', 'Telegram non è collegato al server: gli avvisi arrivano solo nel pannello.') : ''}
        <section class="riq"><header><h2>Dove arriva ogni avviso</h2></header><table class="sc tab-scelte"><caption class="nas">Scelte per ogni evento</caption><thead><tr><th scope="col">Evento</th><th scope="col">Dove</th><th scope="col">Consiglio</th></tr></thead><tbody>
        ${AVV_EVENTI.map(([k, c, perche]) => `<tr><td><b id="avv-n-${k}">${NOT_TIPI[k]}</b></td><td><select data-avv="${k}" aria-labelledby="avv-n-${k}"${spento ? ' disabled' : ''}>${AVV_DOVE.map(([v, t]) => `<option value="${v}"${v === (scelte[k] || c) ? ' selected' : ''}>${t}</option>`).join('')}</select></td><td class="m">${AVV_DOVE.find(x => x[0] === c)[1]}. ${perche}.</td></tr>`).join('')}</tbody></table><p class="m" style="margin-top:12px">Recessi e disdette compaiono sempre in Oggi: hanno una scadenza di legge.</p></section>
        <section class="riq"><header><h2>Ore silenziose su Telegram</h2></header><label class="sp"><input type="checkbox" id="avv-silenzio"${d && d.silenzio ? ' checked' : ''}${spento ? ' disabled' : ''}> Di notte non mandare messaggi</label>
            <div class="filtri" style="margin-top:10px"><label class="c">Dalle${ore('avv-dalle', d ? d.dalle : 22)}</label><label class="c">Alle${ore('avv-alle', d ? d.alle : 7)}</label></div>
            <label class="sp" style="margin-top:10px"><input type="checkbox" id="avv-gravi"${!d || d.gravi_sempre ? ' checked' : ''}${spento ? ' disabled' : ''}> Gli eventi gravi arrivano lo stesso (sicurezza grave, backup mancante, e-mail ferme)</label>
            <p class="m">Ora svizzera. Quelli tenuti fermi arrivano insieme alla fine delle ore silenziose, in un messaggio solo.</p></section>
        ${spento ? '' : `<div class="azioni"><button type="button" class="b p" data-act="salvaAvvisi">${d.attivi ? 'Salva' : 'Salva e accendi'}</button>${d.attivi ? '<button type="button" class="b" data-act="spegniAvvisi">Spegni le scelte</button>' : ''}${d.telegram ? '<button type="button" class="b" data-act="provaTelegram">Manda un messaggio di prova</button>' : ''}</div>`}</div>`;
}
function avvLeggi() { return { scelte: Object.fromEntries([...document.querySelectorAll('[data-avv]')].map(s => [s.dataset.avv, s.value])), silenzio: el('avv-silenzio').checked, dalle: Number(el('avv-dalle').value), alle: Number(el('avv-alle').value), gravi_sempre: el('avv-gravi').checked }; }
async function avvSalva(attivi) {
    const s = avvLeggi(), muti = AVV_EVENTI.filter(([k, c]) => attivi && c === 'entrambi' && s.scelte[k] === 'niente').map(([k]) => NOT_TIPI[k]);
    const r = await azione({ titolo: attivi ? 'Salvare gli avvisi?' : 'Spegnere le scelte?', attenzione: muti.length ? `Non saprai più niente di: ${muti.join(', ')}.` : '', succede: attivi ? ['Da adesso Telegram segue queste scelte, anche per sicurezza, backup ed e-mail'] : ['Telegram torna come prima: sicurezza, backup ed e-mail'], ok: attivi ? 'Salva' : 'Spegni',
        fai: v => api('admin/avvisi-salva', { session_token: session, ...s, attivi, totp_code: v.totp_code }, NIENTE_RICHIESTA) });
    if (r) { const m = r.file_scritto === false; fatto((attivi ? 'Avvisi salvati' : 'Scelte spente') + (m ? ', ma non per backup e sicurezza: il server non riesce a scrivere il loro file. Continuano come prima.' : '.'), m ? 'av' : 'ok'); CARICA.avvisi(); }
}
ACTIONS.salvaAvvisi = () => avvSalva(true);
ACTIONS.spegniAvvisi = () => avvSalva(false);
ACTIONS.provaTelegram = async (_, b) => { const r = await attendi(b, () => api('admin/avvisi-prova', { session_token: session })); fatto(r.ok ? 'Messaggio mandato: controlla Telegram.' : r.data.error, r.ok ? 'ok' : 'er'); };
