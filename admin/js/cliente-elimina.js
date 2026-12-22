// "Elimina account": la finestra scrive SOLO quello che il server ha detto che fara' (22/12/2026, revisione). Il server nuovo lo dichiara
// con un'anteprima e poi accetta l'eliminazione solo se l'anteprima e' ancora vera; quello di oggi non ce l'ha e si ferma davanti a un
// abbonamento. Se non si sa quale server risponde, o Stripe non risponde, l'azione non parte.
ACTIONS.eliminaCliente = (_, b) => udCleanup(b);
const RESTA_ELIMINA = ['Il registro delle azioni e i dati dei pagamenti in Stripe, per obbligo di legge'];
async function udCleanup(btn) {
    const chi = clienteMostrato(); if (!chi) return;
    const a = await primaChiedi(btn, () => chiediNuovo('admin/cleanup-anteprima', { target_email: chi }));
    if (clienteMostrato() !== chi) return;
    if (!a.ok && !a.manca) { avviso(`Non si sa che cosa succederebbe adesso, quindi l'eliminazione non parte. ${a.error}`, 'Eliminazione non avviata'); return; }
    if (a.manca) return eliminaServerDiOggi(chi);
    const d = a.data, s = d.stripe;
    if (!s.letto) { avviso('Stripe non risponde: non si sa se il cliente ha un abbonamento da chiudere. Riprova tra qualche minuto. Non è cambiato niente.', 'Eliminazione non avviata'); return; }
    const cosa = [d.account ? 'l\'account' : 'i dati del cliente (non ha un account)', d.licenze ? pl(d.licenze, 'licenza', 'licenze') : '', d.dispositivi ? pl(d.dispositivi, 'dispositivo', 'dispositivi') : ''].filter(Boolean).join(', ');
    const stripe = s.da_chiudere ? `${s.da_chiudere === 1 ? 'L\'abbonamento Stripe si chiude' : `I ${s.da_chiudere} abbonamenti Stripe si chiudono`} subito, senza rimborso` : 'Nessun abbonamento Stripe da chiudere';
    const r = await eliminaFinestra(chi, [`Si cancella: ${cosa}`, 'Non si può tornare indietro', stripe, 'Il cliente riceve per e-mail la ricevuta della cancellazione'],
        [...RESTA_ELIMINA, ...(s.altri ? [`${pl(s.altri, 'altro abbonamento', 'altri abbonamenti')} in Stripe che non ${s.altri === 1 ? 'è' : 'sono'} di BurgTV`] : [])],
        [{ nome: 'lang', etichetta: 'Lingua della ricevuta', opzioni: lingueDi(d.ricevuta) }], v => ({ anteprima: d.anteprima, ...(v.lang ? { lang: v.lang } : {}) }));
    if (!r) return;
    eliminaUscita(chi);
    const posta = r.ricevuta ? ' Ricevuta mandata al cliente.' : ' La ricevuta non è ancora partita: il server la rimanda da solo.';
    if (r.in_sospeso) avviso('Account eliminato. La chiusura dell\'abbonamento Stripe non è ancora riuscita: il server ci riprova da solo e avvisa se non ce la fa.', chi);
    else fatto(`Account ${chi} eliminato.${r.abbonamento_chiuso ? ' Abbonamento Stripe chiuso.' : ''}${posta}`, r.ricevuta ? 'ok' : 'av');
}
/** Server senza anteprima: rifiuta se una licenza ha un abbonamento Stripe attivo, e non manda nessuna ricevuta */
async function eliminaServerDiOggi(chi) {
    if ((currentUserDetail.licenses || []).some(l => l.stripe_subscription_id && ['active', 'past_due'].includes(l.status))) {
        avviso('Questo cliente ha un abbonamento Stripe: con il server di oggi non si può eliminare finché non è annullato. Usa prima "Annulla abbonamento", subito, poi riprova.', 'Eliminazione non avviata'); return;
    }
    const r = await eliminaFinestra(chi, ['Si cancellano account, licenze, dispositivi e accessi', 'Non si può tornare indietro', 'Se intanto nasce un abbonamento Stripe non si elimina niente'],
        [...RESTA_ELIMINA, 'Il cliente non riceve nessuna e-mail'], [], () => ({}));
    if (r) { eliminaUscita(chi); fatto(`Account ${chi} eliminato.`); }
}
function eliminaUscita(chi) { numeriMemoria = {}; if (currentUserEmail === chi) vai('clienti', { storia: 'sostituisci' }); }
function eliminaFinestra(chi, succede, resta, campi, extra) {
    return azione({ titolo: 'Eliminare questo account?', testo: chi, succede, resta, ok: 'Elimina per sempre', pericolo: true,
        campi: [...campi, { nome: 'conferma', etichetta: 'Per confermare riscrivi l\'e-mail del cliente', segnaposto: chi, valida: v => v.toLowerCase() === chi.toLowerCase() ? null : 'Non è l\'e-mail di questo cliente' }],
        fai: v => api('admin/cleanup-account', { session_token: session, target_email: chi, confirm_email: v.conferma, ...extra(v), totp_code: v.totp_code }, NON_FAI) });
}
