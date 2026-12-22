document.getElementById('corpo').insertAdjacentHTML('beforeend', `<!-- ==================== LOGIN ==================== -->
<div class="center" id="screen-login">
    <div class="card">
        <div class="logo">
            <img src="/logo.png" alt="BurgTV">
            <h1 style="margin-top:8px">BurgTV Admin</h1>
            <p>Accesso riservato</p>
        </div>
        <div class="err" id="login-err"></div>
        <div id="li-bio-row" style="display:none;margin-bottom:14px">
            <input type="email" id="li-bio-email" placeholder="Email" autocomplete="email" style="margin-bottom:8px">
            <button type="button" id="li-bio-btn" onclick="loginWithPasskey()" style="background:linear-gradient(135deg,var(--accent),var(--accent2));border:none;display:flex;align-items:center;justify-content:center;gap:10px;font-size:15px;width:100%;margin-bottom:6px">
                <span style="font-size:20px"><svg class="icona" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></span>
                <span>Accedi con Face ID / Passkey</span>
            </button>
            <p style="text-align:center;color:var(--muted);font-size:12px;margin:0">oppure usa email + password</p>
        </div>
        <form onsubmit="return doLogin(event)">
            <input type="email" id="li-email" placeholder="Email" required autocomplete="email">
            <input type="password" id="li-password" placeholder="Password" required autocomplete="current-password">
            <button type="submit" id="li-btn">Accedi</button>
        </form>
    </div>
</div>

<!-- ==================== SETUP TOTP (first login) ==================== -->
<div class="center" id="screen-setup" style="display:none">
    <div class="card">
        <h1>Attiva 2FA</h1>
        <p>Scansiona questo QR code con <strong>Google Authenticator</strong>, Authy, 1Password, Bitwarden o qualsiasi app TOTP.</p>
        <div class="qr-box"><img id="setup-qr" alt="TOTP QR" width="200" height="200"></div>
        <p style="font-size:12px">Se non riesci a scansionare, inserisci manualmente questa chiave nell'app:</p>
        <div class="secret-row"><span id="setup-secret"></span></div>
        <p style="margin-bottom:12px">Quando l'app mostra le 6 cifre, inseriscile qui per confermare:</p>
        <div class="err" id="setup-err"></div>
        <form onsubmit="return doSetup(event)">
            <input type="text" id="setup-code" class="code" maxlength="6" pattern="[0-9]{6}" placeholder="000000" required autocomplete="off" inputmode="numeric">
            <button type="submit" id="setup-btn">Conferma e attiva</button>
        </form>
    </div>
</div>

<!-- ==================== CODICE DI ATTIVAZIONE (primo accesso o 2FA azzerato) ==================== -->
<div class="center" id="screen-enroll" style="display:none">
    <div class="card">
        <div class="logo"><img src="/logo.png" alt="BurgTV"></div>
        <h1>Codice di attivazione</h1>
        <p>Primo accesso o 2FA azzerato per <strong id="enroll-email"></strong>: serve il codice di attivazione prima di configurare l'app di autenticazione.</p>
        <form onsubmit="return doEnroll(event)" style="margin-top:14px" novalidate>
            <label for="enroll-code" style="display:block;font-size:13px;margin-bottom:6px">Codice di attivazione</label>
            <input type="text" id="enroll-code" class="code enroll" maxlength="11" placeholder="XXXXX-XXXXX" autocomplete="off" autocapitalize="characters" spellcheck="false" inputmode="text" aria-describedby="enroll-hint enroll-err">
            <p class="field-hint" id="enroll-hint">È il codice nel formato XXXXX-XXXXX ricevuto quando l'account è stato creato o il 2FA azzerato. Non sono le 6 cifre dell'app di autenticazione.</p>
            <div class="field-err" id="enroll-err" role="alert"></div>
            <button type="submit" id="enroll-btn">Continua</button>
            <button type="button" class="secondary" id="enroll-back">Indietro</button>
        </form>
    </div>
</div>

<!-- ==================== TOTP (subsequent logins) ==================== -->
<div class="center" id="screen-totp" style="display:none">
    <div class="card">
        <div class="logo"><img src="/logo.png" alt="BurgTV"></div>
        <h1>Codice 2FA</h1>
        <p>Apri l'app Authenticator e inserisci le 6 cifre per <strong id="totp-email"></strong></p>
        <div class="err" id="totp-err" style="margin-top:14px"></div>
        <form onsubmit="return doTotp(event)" style="margin-top:14px">
            <input type="text" id="totp-code" class="code" maxlength="6" pattern="[0-9]{6}" placeholder="000000" required autocomplete="one-time-code" inputmode="numeric">
            <button type="submit" id="totp-btn">Verifica</button>
            <button type="button" class="secondary" onclick="resetSession();showLogin()">Annulla</button>
        </form>
    </div>
</div>
`);
