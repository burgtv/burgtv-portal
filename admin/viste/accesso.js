// Pagine di accesso: e-mail con Face ID o password, codice di sicurezza, primo accesso.
document.getElementById('corpo').insertAdjacentHTML('beforeend', `
<div class="porta" id="screen-login"><div class="riq">
    <img class="logo" src="/logo.png" alt="BurgTV"><h1>Entra nel pannello</h1>
    <div class="err" id="login-err" role="alert"></div>
    <form id="li-form">
        <label class="c">E-mail<input type="email" id="li-email" required autocomplete="username webauthn" inputmode="email" autocapitalize="none" spellcheck="false"></label>
        <div id="li-bio-row" class="campi" style="margin:0" hidden>
            <button type="button" class="b p" id="li-bio-btn">Entra con Face ID o impronta</button>
            <div class="oppure">oppure con la password</div>
        </div>
        <label class="c">Password<input type="password" id="li-password" required autocomplete="current-password"></label>
        <button type="submit" class="b" id="li-btn">Entra</button>
    </form>
</div></div>

<div class="porta" id="screen-totp" hidden><div class="riq">
    <img class="logo" src="/logo.png" alt="BurgTV"><h1>Codice di sicurezza</h1>
    <p>Apri l'app dei codici sul telefono e scrivi le 6 cifre per <b id="totp-email"></b>.</p>
    <form id="totp-form">
        <div class="err" id="totp-err" role="alert"></div>
        <label class="c">Codice a 6 cifre<input id="totp-code" class="sei" maxlength="6" placeholder="000000" required autocomplete="one-time-code" inputmode="numeric"></label>
        <button type="submit" class="b p" id="totp-btn">Continua</button>
        <button type="button" class="b" id="totp-no">Annulla</button>
    </form>
</div></div>

<div class="porta" id="screen-enroll" hidden><div class="riq">
    <img class="logo" src="/logo.png" alt="BurgTV"><h1>Codice di attivazione</h1>
    <p>È il primo accesso di <b id="enroll-email"></b>, oppure i codici di sicurezza sono stati rifatti.</p>
    <form id="enroll-form" novalidate>
        <label class="c">Codice di attivazione<input id="enroll-code" class="dieci" maxlength="11" placeholder="XXXXX-XXXXX" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-describedby="enroll-hint"></label>
        <small id="enroll-hint">Te l'ha dato chi ha creato l'accesso, nel formato XXXXX-XXXXX. Non sono le 6 cifre dell'app dei codici.</small>
        <div class="err" id="enroll-err" role="alert"></div>
        <button type="submit" class="b p" id="enroll-btn">Continua</button>
        <button type="button" class="b" id="enroll-back">Indietro</button>
    </form>
</div></div>

<div class="porta" id="screen-setup" hidden><div class="riq">
    <h1>Collega l'app dei codici</h1>
    <p>Inquadra questo disegno con Google Authenticator, 1Password, Bitwarden o un'app simile.</p>
    <div class="qr"><img id="setup-qr" alt="Codice da inquadrare con l'app dei codici" width="200" height="200"></div>
    <p class="m" style="margin-top:12px">Non riesci a inquadrarlo? Scrivi questa chiave nell'app:</p><p class="cod" id="setup-secret"></p>
    <form id="setup-form">
        <div class="err" id="setup-err" role="alert"></div>
        <label class="c">Le 6 cifre che mostra l'app<input id="setup-code" class="sei" maxlength="6" placeholder="000000" required autocomplete="off" inputmode="numeric"></label>
        <button type="submit" class="b p" id="setup-btn">Conferma ed entra</button>
    </form>
</div></div>`);
