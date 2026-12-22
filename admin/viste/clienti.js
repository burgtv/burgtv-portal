// Pagine Oggi, Notifiche, Clienti e scheda del cliente
document.getElementById('contenuto').insertAdjacentHTML('beforeend', `
<section class="pagina" id="pag-oggi" hidden>
    <div class="testa"><div><h1 tabindex="-1">Oggi</h1><p class="m" id="oggi-data"></p></div><div class="azioni"><button class="b" data-act="aggiornaOggi"><span data-ic="rif"></span>Aggiorna</button></div></div>
    <div class="st">
        <section class="riq"><header><h2>Da guardare</h2><a href="#notifiche" data-vai="notifiche">Tutte le notifiche</a></header><div id="oggi-guardare"></div></section>
        <section class="gr4" id="oggi-servizi" aria-label="Stato del servizio"></section>
        <section class="riq"><header><h2>Soldi e clienti, ultimi 30 giorni</h2><a href="#numeri" data-vai="numeri">Tutti i numeri</a></header><div id="stats-grid"></div></section>
        <div class="gr2">
            <section class="riq"><header><h2>Ultimi clienti</h2><a href="#clienti" data-vai="clienti">Tutti i clienti</a></header><div id="oggi-clienti"></div></section>
            <section class="riq"><header><h2>Ultime segnalazioni</h2><a href="#segnalazioni" data-vai="segnalazioni">Tutte</a></header><div id="oggi-segnalazioni"></div></section>
        </div>
    </div>
</section>

<section class="pagina" id="pag-notifiche" hidden>
    <div class="testa"><div><h1 tabindex="-1">Notifiche</h1><p class="m" id="not-info"></p></div>
        <div class="azioni"><button class="b" data-act="notificheTutteViste">Segna tutte come viste</button><a class="b" href="#avvisi" data-vai="avvisi">Scegli gli avvisi</a></div></div>
    <div class="st"><div class="scelte scorre" id="not-filtri" role="group" aria-label="Mostra"></div><section class="riq" id="not-elenco"></section></div>
</section>

<section class="pagina" id="pag-avvisi" hidden>
    <a class="link indietro" href="#notifiche" data-vai="notifiche"><span data-ic="sx"></span>Notifiche</a>
    <div class="testa"><div><h1 tabindex="-1">Avvisi</h1><p class="m">Scegli dove ricevere ogni avviso. Su Telegram arrivano solo numeri e tipo di evento: mai e-mail, indirizzi di rete o codici dei dispositivi.</p></div></div>
    <div id="avvisi-corpo"></div>
</section>

<section class="pagina" id="pag-clienti" hidden>
    <div class="testa"><div><h1 tabindex="-1">Clienti</h1><p class="m">Chi ha un'e-mail nel sistema. Gli acquisti Apple non hanno e-mail: sono in <a href="#acquisti" data-vai="acquisti">Acquisti Apple</a>.</p></div>
        <div class="azioni"><button class="b" data-act="esportaClienti"><span data-ic="scarica"></span>Esporta</button><button class="b p" data-act="nuovaLicenza"><span data-ic="piu"></span>Nuova licenza</button></div></div>
    <div class="st">
        <label class="c">Cerca per e-mail<input type="search" id="users-search" placeholder="es. rossi" autocomplete="off" autocapitalize="none" spellcheck="false"></label>
        <div class="scelte scorre" id="users-scelte" role="group" aria-label="Mostra"></div>
        <details id="users-altri"><summary>Altri filtri</summary><div class="filtri">
            <label class="c">Come lo ha<select id="users-source-filter"><option value="">Tutti</option><option value="stripe_abbonamento">Stripe, abbonamento</option><option value="stripe_una_tantum">Stripe, una volta</option><option value="manuale">Dato a mano (tutti)</option><option value="manuale_regalo">Regalo</option><option value="manuale_twint">TWINT</option><option value="manuale_contanti">Contanti</option><option value="manuale_bonifico">Bonifico</option><option value="manuale_altro">Altro motivo</option><option value="prova">Prova</option></select></label>
            <label class="c">Piano<select id="users-plan-filter"><option value="">Tutti</option><option value="permanent">Per sempre</option><option value="lifetime">A vita (vecchio nome)</option><option value="annual">Annuale</option><option value="subscription">Abbonamento</option></select></label>
            <label class="c">Stato della licenza<select id="users-status-filter"><option value="">Tutti</option><option value="active">Attiva</option><option value="past_due">Pagamento in ritardo</option><option value="cancelled">Annullata</option><option value="expired">Scaduta</option><option value="refunded">Rimborsata</option><option value="trial_expired">Prova scaduta</option></select></label>
            <label class="sp"><input type="checkbox" id="users-expiring"> Scadono entro 30 giorni</label>
            <button class="b" data-act="azzeraFiltri">Togli i filtri</button>
        </div><small>Questi filtri guardano tutte le licenze del cliente, anche quelle vecchie.</small></details>
        <label class="c solo-t">Ordina per<select id="users-ordina"><option value="created_at">Registrazione</option><option value="email">E-mail</option><option value="expires_at">Scadenza</option><option value="devices">Dispositivi</option><option value="licenses">Licenze</option></select></label>
        <section class="riq">
            <table class="sc"><caption class="nas">Elenco dei clienti</caption><thead><tr id="users-testa"></tr></thead><tbody id="users-tbody"></tbody></table>
            <div class="pag" id="users-pag" hidden><span class="m num" id="users-count" role="status"></span><div class="azioni"><label class="sp">Per pagina<select id="users-pagesize"><option>25</option><option>50</option><option>75</option></select></label><span id="users-pagination" class="azioni"></span></div></div>
        </section>
    </div>
</section>

<section class="pagina" id="pag-acquisti" hidden>
    <a class="link indietro" href="#clienti" data-vai="clienti"><span data-ic="sx"></span>Clienti</a>
    <div class="testa"><div><h1 tabindex="-1">Acquisti Apple</h1><p class="m">Ogni acquisto conta una volta sola, anche se il cliente cambia piano o usa più dispositivi. Apple non ci dà nome ed e-mail.</p></div></div>
    <div class="st"><div class="scelte scorre" id="aa-scelte" role="group" aria-label="Mostra"></div><section class="riq" id="aa-elenco"></section></div>
</section>

<section class="pagina" id="user-modal" hidden aria-labelledby="ud-email">
    <a class="link indietro" href="#clienti" id="ud-indietro"><span data-ic="sx"></span>Clienti</a>
    <div class="testa"><div><h1 id="ud-email" tabindex="-1"></h1><p id="ud-stato"></p></div></div>
    <div class="st">
        <div class="err" id="ud-err" role="alert"></div><div class="ok" id="ud-ok" role="status"></div>
        <section class="riq"><header><h2>Premium</h2></header><div id="ud-info"></div>
            <div class="azioni ud-azioni" style="margin-top:18px"><button class="b" data-act="cambiaPiano">Cambia piano</button><button class="b" data-act="linkPassword">Invia link per la password</button><span id="ud-stripe"></span></div><div id="ud-pagamenti" class="ud-azioni"></div></section>
        <div class="gr2"><section class="riq"><header><h2 id="ud-disp-titolo">Dispositivi</h2></header><div id="ud-devices"></div></section>
            <section class="riq"><header><h2>Storia</h2></header><div id="ud-history"></div></section></div>
        <section class="riq"><header><h2>Azioni che tolgono qualcosa al cliente</h2></header><ul class="voci ud-azioni">
            <li class="az" id="ud-annulla-riga"><div class="corpo"><b>Annulla l'abbonamento Stripe</b><small>Stripe non incassa più. Scegli se il Premium finisce subito o alla fine del periodo pagato.</small></div><button class="b d" data-act="annullaAbbonamento">Annulla abbonamento</button></li>
            <li class="az"><div class="corpo"><b id="ud-ban-titolo">Blocca il cliente</b><small id="ud-ban-testo">Niente Premium e niente accesso. Si può sbloccare.</small></div><button class="b d" id="ud-ban-btn" data-act="bloccaCliente">Blocca</button></li>
            <li class="az"><div class="corpo"><b>Elimina l'account</b><small>Cancella account, licenze e dispositivi. Non si torna indietro.</small></div><button class="b d" data-act="eliminaCliente">Elimina account</button></li></ul></section>
        <details class="riq ud-azioni"><summary>Tutte le licenze, dati tecnici e password a mano</summary><div id="ud-licenses"></div>
            <p class="m">Imposta una password scelta da te solo se al cliente non arrivano le e-mail: passerebbe per le tue mani.</p><button class="b s" data-act="passwordAMano">Imposta password a mano</button></details>
    </div>
</section>`);
