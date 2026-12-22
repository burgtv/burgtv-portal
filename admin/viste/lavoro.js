// Pagine Segnalazioni, Assistenza e Numeri
document.getElementById('contenuto').insertAdjacentHTML('beforeend', `
<section class="pagina" id="pag-segnalazioni" hidden>
    <div class="testa"><div><h1 tabindex="-1">Segnalazioni</h1><p class="m">Mandate dai clienti con "Segnala un problema". Non contengono nome né e-mail e si cancellano da sole dopo 30 giorni.</p></div></div>
    <div class="due">
        <div class="lista-w st"><div class="filtri">
                <label class="c largo">Codice intero, o parole della nota<input type="search" id="rep-q" placeholder="es. R7K2-9QXM o guida" autocomplete="off"></label>
                <label class="c">App<select id="rep-app"><option value="">Tutte</option><option value="tv">TV</option><option value="android">Telefono Android</option><option value="ios">iPhone e iPad</option><option value="appletv">Apple TV</option></select></label>
                <label class="c">Tipo<select id="rep-cat"><option value="">Tutti</option><option value="playback">Riproduzione</option><option value="crash">Chiusura improvvisa</option><option value="epg">Guida TV</option><option value="playlist">Playlist</option><option value="premium">Premium</option><option value="ui">Schermate</option><option value="other">Altro</option></select></label></div>
            <div class="riq" style="padding:0"><div id="rep-lista"></div></div><div class="pag" id="rep-pages"></div></div>
        <section class="riq" id="rep-detail" aria-live="off" hidden>
            <a class="link indietro solo-t" href="#segnalazioni" data-act="chiudiSegnalazione"><span data-ic="sx"></span>Tutte le segnalazioni</a>
            <header><h2 id="rep-d-title" tabindex="-1"></h2></header><dl class="dati" id="rep-d-meta"></dl>
            <div class="avv av" id="rep-d-warn" role="status" hidden><span data-ic="av"></span><div></div></div>
            <div id="rep-d-lettura"><h3 style="margin-top:16px">Registro dell'app</h3><p class="m num"><span id="rep-d-righe"></span> · <span id="rep-d-conto"></span></p>
                <div class="strum"><input type="search" id="rep-d-cerca" placeholder="Cerca nel registro" aria-label="Cerca nel registro"><span class="m num" id="rep-d-conta" role="status"></span>
                    <span class="coppia"><button class="b s" id="rep-d-prec" aria-label="Risultato precedente"><span data-ic="su"></span></button><button class="b s" id="rep-d-succ" aria-label="Risultato successivo"><span data-ic="giu"></span></button></span>
                    <label class="sp"><input type="checkbox" id="rep-d-errori"> Solo errori e avvisi</label></div>
                <div class="reg" id="rep-d-log" tabindex="0" role="region" aria-label="Registro dell'app"></div></div>
            <div class="azioni" style="margin-top:14px"><button class="b s" id="rep-d-fondo">Vai alla fine</button><button class="b s" id="rep-d-copy">Copia tutto</button><button class="b s" id="rep-d-dl"><span data-ic="scarica"></span>Scarica</button><button class="b s d" id="rep-d-del">Elimina segnalazione</button></div>
            <details id="rep-d-coperte" style="margin-top:12px"><summary></summary><p class="m"></p></details>
        </section>
        <section class="riq solo-g" id="rep-niente"><div class="vuoto"><span data-ic="segn"></span><h2>Scegli una segnalazione</h2><p>Il registro si apre qui.</p></div></section>
    </div>
</section>

<section class="pagina" id="pag-assistenza" hidden>
    <div class="testa"><div><h1 tabindex="-1">Assistenza</h1><p class="m">Quando un cliente ti scrive o ti chiama.</p></div></div>
    <div class="st">
        <section class="riq"><header><h2>Trova un dispositivo</h2></header>
            <form class="filtri" id="sy-form" novalidate>
                <label class="c largo">Codice che il cliente legge nell'app, e-mail o numero di acquisto Apple<input id="sy-q" placeholder="es. 7K2M-9QXA" autocomplete="off" autocapitalize="none" spellcheck="false"></label>
                <label class="c">Che cos'è<select id="sy-by"><option value="auto">Lo capisce da solo</option><option value="support">Codice per il supporto</option><option value="email">E-mail della licenza</option><option value="tx">Numero di acquisto Apple</option><option value="group">Codice del gruppo</option></select></label>
                <button class="b p" id="sy-go">Cerca</button></form>
            <p class="m">Nell'app: Impostazioni, poi Premium o Info. Con il solo codice si guarda e basta: è corto e due dispositivi possono averlo uguale. Per scollegare, bloccare o cancellare cerca con l'e-mail o con il numero di acquisto Apple.</p>
            <div class="err" id="sy-err" role="alert"></div><div class="ok" id="sy-ok" role="status"></div><div id="cs-results"></div><div id="sy-results"></div></section>
        <section class="riq"><header><h2>Cosa vuoi fare</h2></header><ul class="voci">
            <li class="az"><div class="corpo"><b>Regala il Premium a un iPhone o a una Apple TV</b><small>Serve il codice dell'app. <span id="gift-oggi"></span></small></div><button class="b s" data-act="nuovoRegalo">Regala</button></li>
            <li class="az"><div class="corpo"><b>Dai una licenza per TV e telefono Android</b><small>Serve l'e-mail del cliente. Vale per 5 dispositivi.</small></div><button class="b s" data-act="nuovaLicenza">Nuova licenza</button></li>
            <li class="az"><div class="corpo"><b>Collega una TV vecchia dopo l'aggiornamento</b><small>Permesso di 24 ore, una volta sola.</small></div><button class="b s" data-act="permessoTv">Dai il permesso</button></li>
            <li class="az"><div class="corpo"><b>Il cliente ha cambiato iPhone e la sincronizzazione non parte</b><small>Registra la sua chiave nuova.</small></div><button class="b s" data-act="registraChiave">Registra chiave</button></li></ul></section>
        <section class="riq" id="sez-regali"><header><h2>Regali fatti a iPhone e Apple TV</h2></header><div id="gift-lista"></div></section>
        <section class="riq"><header><h2>TV passate all'app nuova</h2></header><div id="mig-lista"></div></section>
        <section class="riq" id="sez-sync"><header><h2>Registro della sincronizzazione</h2><span class="m" id="sy-log-filter"></span><button class="b s" data-act="syTuttoLog">Tutto il registro</button></header><div id="sy-log"></div>
            <p class="m">I nomi e i contenuti sincronizzati sono cifrati: il pannello vede solo tipo di dispositivo, versione e giorni. I giorni dei gruppi sono UTC: quello che succede fra mezzanotte e l'una (le due d'estate) risulta il giorno prima.</p></section>
    </div>
</section>

<section class="pagina" id="pag-numeri" hidden>
    <div class="testa"><div><h1 tabindex="-1">Numeri</h1><p class="m" id="an-status"></p></div>
        <div class="azioni" style="align-items:flex-end"><label class="c">Periodo<select id="an-period"><option value="7">Ultimi 7 giorni</option><option value="30" selected>Ultimi 30 giorni</option><option value="90">Ultimi 90 giorni</option></select></label><button class="b" data-act="csvNumeri"><span data-ic="scarica"></span>Esporta</button><button class="b" data-act="aggiornaNumeri"><span data-ic="rif"></span>Aggiorna</button></div></div>
    <div class="err" id="an-err" role="alert"></div><div class="st" id="an-corpo"></div>
</section>`);
