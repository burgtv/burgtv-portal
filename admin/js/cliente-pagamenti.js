// Pagamenti a mano di un cliente (TWINT, contanti, bonifico): si aggiungono, si correggono e si tolgono dalla sua scheda. Serve il server
// nuovo: con quello di oggi il riquadro non c'e', e l'importo si scrive solo creando la licenza.
const PAG_METODI = [['twint', 'TWINT'], ['contanti', 'Contanti'], ['bonifico', 'Bonifico']], PAG_VALUTE = [['CHF', 'Franchi (CHF)'], ['EUR', 'Euro (EUR)'], ['USD', 'Dollari (USD)']];
function pagamentiHtml(data) {
    if (data.pagamenti === undefined) return '';
    const testa = '<h3 style="margin-top:18px">Pagamenti a mano</h3>', aggiungi = '<button type="button" class="b s" data-act="aggiungiPagamento">Aggiungi un pagamento</button>';
    if (data.pagamenti === null) return `${testa}${nota('av', 'Non letti: il server non ha risposto su questa parte. Riapri la scheda tra poco.')}`;
    return `${testa}${data.pagamenti.length ? `<ul class="voci">${data.pagamenti.map(p => `<li class="az"><div class="corpo"><b class="num">${esc(soldi(p.importo_cents, p.valuta))}</b><small>${esc(MANO_IT[p.metodo] || p.metodo)}, ${esc(dataIt(p.quando))}</small></div>
        <div class="azioni" style="gap:4px 16px"><button type="button" class="link" data-act="correggiPagamento" data-id="${esc(p.id)}">Correggi</button><button type="button" class="link d" data-act="togliPagamento" data-id="${esc(p.id)}">Togli</button></div></li>`).join('')}</ul>` : '<p class="m">Nessuno scritto.</p>'}
        ${(data.licenses || []).length ? `<div class="azioni" style="margin-top:10px">${aggiungi}</div>` : ''}`;
}
/** p: pagamento da correggere, oppure valori gia' pronti per uno nuovo (senza id) */
async function pagamentoFinestra(chi, p = {}) {
    let v2 = null, avvisato = ''; const nuovo = !p.id;   // avvisato = il pagamento di cui si e' gia' detto "uguale c'e' gia'": ripremendo si scrive davvero
    const r = await azione({ titolo: nuovo ? 'Aggiungere un pagamento?' : 'Correggere il pagamento?', testo: chi, succede: ['L\'incasso cambia nella pagina Numeri'], resta: ['Piano, scadenza e dispositivi del cliente: per quelli c\'è "Cambia piano"'],
        campi: [{ nome: 'metodo', etichetta: 'Come ha pagato', opzioni: PAG_METODI, valore: p.metodo || 'twint' }, { nome: 'importo', etichetta: 'Quanto ha pagato', segnaposto: 'es. 24.90', valore: p.importo_cents ? (p.importo_cents / 100).toFixed(2) : '', valida: v => centesimi(v) >= 1 ? null : 'Scrivi un importo come 24.90' },
            { nome: 'valuta', etichetta: 'Valuta', opzioni: PAG_VALUTE, valore: p.valuta || 'CHF' }, { nome: 'giorno', etichetta: 'Quando', tipo: 'date', valore: giorno(p.quando || new Date()), valida: v => v && v <= giorno() ? null : 'Scegli un giorno già passato, o oggi' }], ok: nuovo ? 'Aggiungi' : 'Salva',
        fai: async v => {
            v2 = v; const dati = { metodo: v.metodo, importo_cents: centesimi(v.importo), valuta: v.valuta, giorno: v.giorno }, questo = JSON.stringify(dati);
            const e = await api('admin/pagamento-salva', { session_token: session, target_email: chi, ...(nuovo ? {} : { id: p.id }), ...dati, ...(avvisato === questo ? { anche_uguale: true } : {}), totp_code: v.totp_code }, NON_FAI);
            if (!e.ok && e.data.code === 'pagamento_uguale') { avvisato = questo; e.data.error += ' Se è davvero un altro pagamento premi di nuovo "Aggiungi", se no "Annulla".'; } else if (!e.ok && e.data.gia && e.data.fatta) avvisato = questo;   // se non si sa com'e' andata, all'avviso ci pensa il server
            return e;
        } });
    if (r) { numeriMemoria = {}; clienteFatto(chi, `Pagamento ${nuovo ? 'aggiunto' : 'corretto'}: ${soldi(centesimi(v2.importo), v2.valuta)}.`); }
}
const pagamentoDi = id => ((currentUserDetail && currentUserDetail.pagamenti) || []).find(p => String(p.id) === String(id));
ACTIONS.aggiungiPagamento = () => { const chi = clienteMostrato(); if (chi) pagamentoFinestra(chi); };
ACTIONS.correggiPagamento = d => { const chi = clienteMostrato(), p = pagamentoDi(d.id); if (chi && p) pagamentoFinestra(chi, p); };
ACTIONS.togliPagamento = async d => {
    const chi = clienteMostrato(), p = pagamentoDi(d.id); if (!chi || !p) return;
    const r = await azione({ titolo: 'Togliere questo pagamento?', testo: `${soldi(p.importo_cents, p.valuta)}, ${MANO_IT[p.metodo] || p.metodo}, ${dataIt(p.quando)}, di ${chi}`, succede: ['Sparisce dall\'incasso nella pagina Numeri'], resta: ['La licenza del cliente', 'Una riga nel registro delle azioni'], ok: 'Togli', pericolo: true,
        fai: v => api('admin/pagamento-togli', { session_token: session, target_email: chi, id: p.id, totp_code: v.totp_code }, NON_FAI) });
    if (r) { numeriMemoria = {}; clienteFatto(chi, 'Pagamento tolto.'); }
};
