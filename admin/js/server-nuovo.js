// Il pannello funziona con il server di oggi e con quello dopo il pacchetto admin-numeri-20261222. Qui si scopre quale dei due
// risponde. Regola: un dato che il server non manda si dichiara mancante, mai zero.
let numeriMemoria = {}, SERVER_NUOVO = null;   // null = non ancora chiesto, true / false
const SERVE_SERVER = 'arriva con l\'aggiornamento del server';
/** { ok, manca, data, error }: manca = il server di oggi non conosce la domanda */
async function chiediNuovo(rotta, corpo = {}) {
    const { ok, status, data } = await api(rotta, { session_token: session, ...corpo });
    const manca = status === 404 && data.error === 'Not found' || ok && data.versione === undefined;
    return { ok: ok && !manca, manca, data, error: data.error };
}
/** Numeri del periodo (rotta admin/numeri). La stessa risposta vale un minuto: Oggi, Clienti e Numeri la chiedono insieme. */
function numeriServer(giorni = 30, fresco = false) {
    const m = numeriMemoria[giorni];
    if (!fresco && m && m.per === session && Date.now() - m.quando < 60_000) return m.attesa;
    const attesa = chiediNuovo('admin/numeri', { days: giorni }).then(r => {
        if (r.ok) SERVER_NUOVO = true; else if (r.manca) SERVER_NUOVO = false; else delete numeriMemoria[giorni];
        return r;
    });
    numeriMemoria[giorni] = { per: session, quando: Date.now(), attesa };
    return attesa;
}
