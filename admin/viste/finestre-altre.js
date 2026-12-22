document.getElementById('corpo-finestre').insertAdjacentHTML('beforeend', `<div class="modal-overlay" id="pc-modal">
    <div class="modal" style="max-width:640px">
        <h2 style="margin:0 0 12px">Cambia piano</h2>
        <p style="font-size:14px">Cliente: <strong id="pc-email"></strong></p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin:10px 0">
            <label style="font-size:13px;flex:1;min-width:180px">Nuovo piano
                <select id="pc-to" onchange="pcOptionsChanged()">
                    <option value="permanent">Permanente (nessuna scadenza)</option>
                    <option value="annual">Annuale (con scadenza) / proroga</option>
                </select>
            </label>
            <label style="font-size:13px;flex:1;min-width:180px" id="pc-date-wrap">Scadenza (solo annuale)
                <input type="date" id="pc-date" onchange="pcOptionsChanged()">
            </label>
            <label style="font-size:13px;flex:1;min-width:180px" id="pc-stripe-wrap">Abbonamento Stripe
                <select id="pc-stripe" onchange="pcOptionsChanged()">
                    <option value="cancel_now">Annulla subito (senza rimborso)</option>
                    <option value="cancel_at_period_end">Chiudi a fine periodo</option>
                </select>
            </label>
        </div>
        <div id="pc-preview"><p style="color:var(--muted);font-size:13px">Caricamento riepilogo...</p></div>
        <label style="font-size:13px">Motivo (obbligatorio, resta nello storico)
            <input id="pc-reason" maxlength="500" placeholder="es. il cliente ha chiesto il permanente e ha pagato la differenza">
        </label>
        <label style="font-size:13px">Com'è stata pagata la differenza (facoltativo)
            <input id="pc-note" maxlength="300" placeholder="es. TWINT 17.00 CHF del 29.10 / regalo">
        </label>
        <label style="font-size:13px">Codice 2FA (6 cifre)
            <input id="pc-totp" maxlength="6" inputmode="numeric" autocomplete="one-time-code" placeholder="123456">
        </label>
        <div class="err" id="pc-err"></div>
        <div class="ok" id="pc-ok"></div>
        <div class="actions-grid">
            <button type="button" class="secondary" onclick="closePlanChange()">Annulla</button>
            <button type="button" id="pc-btn" onclick="doApplyPlanChange()" disabled>Conferma e applica</button>
        </div>
    </div>
</div>

<div class="modal-overlay" id="rn-modal">
    <div class="modal">
        <h2 id="rn-title">Rinomina dispositivo</h2>
        <p style="margin:8px 0">Nome attuale: <strong id="rn-current"></strong></p>
        <div class="err" id="rn-err"></div>
        <input id="rn-name" placeholder="Nuovo nome (es. Salotto)" maxlength="40">
        <div class="actions-grid">
            <button class="secondary" onclick="closeRn()">Annulla</button>
            <button onclick="doRename()">Salva</button>
        </div>
    </div>
</div>

<!-- ==================== CHANGE PASSWORD MODAL ==================== -->
<div class="modal-overlay" id="cp-modal">
    <div class="modal">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
            <h2 style="margin:0">Impostazioni admin</h2>
            <button class="secondary small" onclick="closeChangePassword()" aria-label="Chiudi">&#215;</button>
        </div>

        <h3 style="margin-top:14px">Face ID / Passkey</h3>
        <p style="margin:6px 0 10px;color:var(--muted);font-size:13px">Aggiungi questo dispositivo per accedere senza password con Face ID, Touch ID o Windows Hello. La chiave privata resta nel Secure Enclave del device — niente password da digitare, niente TOTP.</p>
        <div id="bio-settings" style="margin-bottom:18px;padding:12px 14px;background:var(--bg3);border-radius:8px">
            <p style="font-size:13px;color:var(--muted)">Caricamento…</p>
        </div>

        <h3 style="margin-top:10px">Cambia password</h3>
        <p style="margin:6px 0 10px;color:var(--muted);font-size:13px">Min. 8 caratteri. Le altre sessioni admin verranno terminate.</p>
        <div class="err" id="cp-err"></div>
        <div class="ok" id="cp-ok"></div>
        <form onsubmit="return doChangePassword(event)">
            <input type="password" id="cp-current" placeholder="Password attuale" required autocomplete="current-password">
            <input type="password" id="cp-new" placeholder="Nuova password" required minlength="8" autocomplete="new-password">
            <input type="password" id="cp-new2" placeholder="Ripeti nuova password" required minlength="8" autocomplete="new-password">
            <input type="text" id="cp-totp" placeholder="Codice 2FA (6 cifre)" required maxlength="6" pattern="\\d{6}" inputmode="numeric" autocomplete="one-time-code">
            <div class="actions-grid">
                <button type="button" class="secondary" onclick="closeChangePassword()">Annulla</button>
                <button type="submit" id="cp-btn">Aggiorna password</button>
            </div>
        </form>
    </div>
</div>
`);
