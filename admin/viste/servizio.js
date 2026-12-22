// Pagine Sicurezza, Server e backup, Accessi e registro
document.getElementById('contenuto').insertAdjacentHTML('beforeend', `
<section class="pagina" id="pag-sicurezza" hidden>
    <div class="testa"><div><h1 tabindex="-1">Sicurezza</h1><p class="m">Comportamenti strani segnalati dalle app e dal server. Sono indizi, non prove: controlla prima di bloccare.</p></div><div class="azioni"><button class="b" data-act="segnaVisti">Segna come visti</button></div></div>
    <div class="st"><div class="scelte scorre" id="sec-scelte" role="group" aria-label="Mostra"></div>
        <details id="sec-altri"><summary>Cerca e filtra</summary><div class="filtri">
            <label class="c largo">Cliente, dispositivo o rete<input type="search" id="sec-q" autocomplete="off"></label>
            <label class="c">Cosa è successo<select id="sec-fltype"><option value="">Tutto</option></select></label>
            <label class="c">Gravità<select id="sec-flsev"><option value="">Tutte</option><option value="critical">Grave</option><option value="high">Alta</option><option value="medium">Media</option><option value="low">Bassa</option></select></label>
            <label class="c">Periodo<select id="sec-period"><option value="1">Ultime 24 ore</option><option value="7" selected>Ultimi 7 giorni</option><option value="30">Ultimi 30 giorni</option><option value="90">Ultimi 90 giorni</option></select></label>
            <label class="sp"><input type="checkbox" id="sec-unres" checked> Solo da vedere</label></div></details>
        <p class="m" id="sec-status"></p>
        <section class="riq"><table class="sc"><caption class="nas">Eventi di sicurezza</caption><thead><tr><th>Cosa è successo</th><th>Gravità</th><th>Cliente</th><th>Dispositivo e rete</th><th>Quando</th><th><span class="nas">Azioni</span></th></tr></thead><tbody id="sec-tbody"></tbody></table><div class="pag" id="sec-pagination"></div></section>
        <section class="riq" id="sez-bloccati"><header><h2>Bloccati</h2><button class="b s d" data-act="bloccaApple">Blocca un acquisto Apple</button></header><div id="ban-lista"></div></section></div>
</section>

<section class="pagina" id="pag-server" hidden>
    <div class="testa"><div><h1 tabindex="-1">Server e backup</h1><p class="m" id="sys-last-update"></p></div><div class="azioni"><button class="b" data-act="aggiornaServer"><span data-ic="rif"></span>Aggiorna</button></div></div>
    <div class="st"><section class="riq" id="sez-backup"><header><h2>Backup</h2></header><div id="br-corpo"></div></section>
        <section class="riq" id="sez-email"><header><h2>E-mail ai clienti</h2></header><div id="em-corpo"></div></section>
        <section class="riq" id="sez-sistema"><header><h2>Server</h2></header><div id="sys-corpo"></div></section></div>
</section>

<section class="pagina" id="pag-accessi" hidden>
    <div class="testa"><div><h1 tabindex="-1">Accessi e registro</h1></div></div>
    <div class="st"><div class="gr2">
            <section class="riq"><header><h2>Il tuo accesso</h2><button class="b s" data-act="esci">Esci</button></header><ul class="voci">
                <li class="az"><div class="corpo"><b>Face ID o impronta</b><div id="bio-settings"></div></div></li>
                <li class="az"><div class="corpo"><b>Password</b><small>Cambiandola si chiudono gli altri accessi e si toglie Face ID.</small></div><button class="b s" data-act="cambiaPassword">Cambia</button></li></ul></section>
            <section class="riq"><header><h2>Chi può entrare nel pannello</h2><button class="b s" data-act="nuovoAdmin"><span data-ic="piu"></span>Aggiungi</button></header><div id="admins-tbody"></div><div id="admins-falliti"></div></section></div>
        <section class="riq" id="sez-registro"><header><h2>Registro delle azioni</h2></header>
            <form class="filtri" id="log-form"><label class="c largo">Cliente o testo<input type="search" id="log-q" autocomplete="off"></label><label class="c">Azione<select id="log-action"><option value="">Tutte</option></select></label><label class="c">Dal<input type="date" id="log-from"></label><label class="c">Al<input type="date" id="log-to"></label><label class="c">E-mail di chi l'ha fatta<input id="log-admin" autocomplete="off"></label><button class="b">Cerca</button>
                <label class="sp" style="flex-basis:100%"><input type="checkbox" id="log-views"> Mostra anche schede e segnalazioni aperte e accessi con Face ID</label></form>
            <table class="sc"><caption class="nas">Registro delle azioni</caption><thead><tr><th>Quando</th><th>Cosa</th><th>Cliente</th><th>Chi</th></tr></thead><tbody id="log-tbody"></tbody></table><div class="pag" id="log-pag"></div></section>
        <section class="riq" id="sez-date"><header><h2>Date per le app vecchie</h2></header><div id="date-lista"></div></section></div>
</section>`);

document.getElementById('corpo-finestre').insertAdjacentHTML('beforeend', `
<dialog id="ask-modal" aria-labelledby="ask-title" aria-describedby="ask-text"><form id="ask-form" novalidate><h2 id="ask-title"></h2><p id="ask-text" class="testo-f"></p><input id="ask-input" aria-labelledby="ask-title"><div class="err" id="ask-err" role="alert"></div><div class="azioni"><button type="button" class="b" id="ask-cancel">Annulla</button><button class="b p" id="ask-ok">Conferma</button></div></form></dialog>
<dialog id="cf-modal" role="alertdialog" aria-labelledby="cf-title" aria-describedby="cf-text"><div class="dentro"><h2 id="cf-title"></h2><p id="cf-text" class="testo-f"></p><div class="azioni" id="cf-buttons"></div></div></dialog>
<dialog id="az-modal" aria-labelledby="az-title"></dialog>
<dialog id="libera" class="larga" aria-label="Dettagli"></dialog>
<dialog id="code-modal" aria-labelledby="code-title"><div class="dentro"><h2 id="code-title"></h2><p id="code-text" class="testo-f"></p><div class="codice-grande" id="code-value"></div><div class="ok" id="code-copied" role="status"></div><p class="testo-f">Lo vedi solo adesso: chiusa la finestra non si può più mostrare. Dillo di persona o per telefono, non per e-mail.</p><div class="azioni"><button class="b" id="code-copy">Copia</button><button class="b p" id="code-close">L'ho annotato</button></div></div></dialog>
<dialog id="rl-modal" aria-labelledby="rl-title"><div class="dentro"><h2 id="rl-title">Link per la password</h2><p class="testo-f">Per <b id="rl-email"></b>. Il link vale 60 minuti e una volta sola; uno nuovo annulla il precedente. Il cliente sceglie la password da solo, poi si chiudono tutti i suoi accessi.</p>
    <label class="c">Lingua dell'e-mail<select id="rl-lang"></select></label><div class="err" id="rl-err" role="alert"></div><div class="ok" id="rl-ok" role="status"></div><div class="azioni"><button class="b" data-act="chiudiLink">Chiudi</button><button class="b p" id="rl-btn" data-act="inviaLink">Invia e-mail</button></div><hr>
    <details id="rl-copia"><summary>L'e-mail non arriva? Crea un link da mandare tu</summary><p class="testo-f m">Mandalo solo a un contatto del cliente che conosci già: chi ha il link sceglie la password e prende l'account.</p>
        <label class="c">Motivo, resta nel registro<input id="rl-reason" maxlength="200" placeholder="es. cliente al telefono, l'e-mail non arriva" autocomplete="off"></label><label class="c">Codice di sicurezza a 6 cifre<input id="rl-totp" class="sei" inputmode="numeric" maxlength="6" placeholder="000000" autocomplete="one-time-code"></label><div class="err" id="rl-cerr" role="alert"></div>
        <div id="rl-copybox" hidden><label class="c">Link: lo vedi solo adesso<input id="rl-link" class="cod" readonly></label><div class="ok" id="rl-cok" role="status"></div></div>
        <div class="azioni"><button class="b" id="rl-cbtn2" data-act="ricopiaLink" hidden>Copia di nuovo</button><button class="b" id="rl-cbtn" data-act="copiaLink">Crea e copia link</button></div></details></div></dialog>
<dialog id="pc-modal" class="larga" aria-labelledby="pc-title"><div class="dentro"><h2 id="pc-title">Cambia piano</h2><p class="testo-f" id="pc-email"></p>
    <div class="filtri"><label class="c">Nuovo piano<select id="pc-to"><option value="permanent">Per sempre</option><option value="annual">Annuale, con scadenza</option></select></label><label class="c" id="pc-date-wrap">Scade alla fine del<input type="date" id="pc-date"></label><label class="c" id="pc-stripe-wrap">Abbonamento Stripe di adesso<select id="pc-stripe"><option value="cancel_now">Annulla subito, senza rimborso</option><option value="cancel_at_period_end">Chiudi a fine periodo</option></select></label></div>
    <div id="pc-preview" aria-live="polite"></div>
    <label class="c">Motivo, resta nella storia<input id="pc-reason" maxlength="500" placeholder="es. ha chiesto il piano per sempre e ha pagato la differenza"></label><label class="c">Come ha pagato la differenza, facoltativo<input id="pc-note" maxlength="300" placeholder="es. TWINT 17.00 CHF del 29.10"></label><label class="c">Codice di sicurezza a 6 cifre<input id="pc-totp" class="sei" maxlength="6" inputmode="numeric" autocomplete="one-time-code" placeholder="000000"></label>
    <div class="err" id="pc-err" role="alert"></div><div class="ok" id="pc-ok" role="status"></div><div class="azioni"><button class="b" id="pc-no" data-act="chiudiPiano">Annulla</button><button class="b p" id="pc-btn" data-act="applicaPiano" disabled>Cambia piano</button></div></div></dialog>`);
