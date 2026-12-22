document.getElementById('corpo-finestre').insertAdjacentHTML('beforeend', `<!-- ==================== USER DETAIL MODAL ==================== -->
<!-- Richiesta di un valore (codice 2FA, password): al posto di window.prompt -->
<div class="modal-overlay top" id="ask-modal" role="dialog" aria-modal="true" aria-labelledby="ask-title">
    <div class="modal" style="max-width:420px">
        <h3 id="ask-title" style="margin-bottom:8px"></h3>
        <p id="ask-text" style="color:var(--muted);font-size:13px;margin-bottom:12px"></p>
        <form id="ask-form" novalidate>
            <input id="ask-input" autocomplete="off">
            <div class="field-err" id="ask-err" role="alert"></div>
            <div style="display:flex;gap:8px">
                <button type="button" class="secondary" id="ask-cancel" style="flex:1">Annulla</button>
                <button type="submit" id="ask-ok" style="flex:1">Conferma</button>
            </div>
        </form>
    </div>
</div>
<!-- Codice di attivazione appena creato: mostrato UNA volta, con Copia (al posto di alert) -->
<div class="modal-overlay top" id="code-modal" role="dialog" aria-modal="true" aria-labelledby="code-title">
    <div class="modal" style="max-width:460px">
        <h3 id="code-title" style="margin-bottom:8px"></h3>
        <p id="code-text" style="font-size:13px;margin-bottom:4px"></p>
        <div class="code-show" id="code-value"></div>
        <div class="ok" id="code-copied"></div>
        <p style="font-size:12px;color:#fca5a5;margin-bottom:12px"><strong>Non lo rivedrai:</strong> chiudendo questa finestra il codice non si può più mostrare. Comunicalo di persona o per telefono, mai per e-mail o chat. Vale 72 ore e una volta sola.</p>
        <div style="display:flex;gap:8px">
            <button type="button" class="secondary" id="code-copy" style="flex:1">Copia</button>
            <button type="button" id="code-close" style="flex:1">Ho annotato il codice</button>
        </div>
    </div>
</div>

<!-- 18/11 (L-2): conferma nella pagina, unica e riusabile, al posto del confirm del browser (vedi askConfirm) -->
<div class="modal-overlay top" id="cf-modal" role="alertdialog" aria-modal="true" aria-labelledby="cf-title" aria-describedby="cf-text">
    <div class="modal" style="max-width:460px">
        <h3 id="cf-title" style="margin-bottom:8px"></h3>
        <p id="cf-text"></p>
        <div id="cf-buttons"></div>
    </div>
</div>

<div class="modal-overlay" id="user-modal">
    <div class="modal">
        <div class="modal-testa">
            <h2 id="ud-email"></h2>
            <button class="secondary small" onclick="closeUserModal()" aria-label="Chiudi la scheda">&#215;</button>
        </div>
        <div class="err" id="ud-err"></div>
        <div class="ok" id="ud-ok"></div>

        <h3>Info</h3>
        <div id="ud-info"></div>

        <h3 style="margin-top:16px">Licenze</h3>
        <div id="ud-licenses"></div>

        <h3 style="margin-top:16px">Dispositivi</h3>
        <div id="ud-devices"></div>

        <h3 style="margin-top:16px">Storico</h3>
        <div id="ud-history" class="hist"></div>

        <div id="ud-azioni">
        <h3 style="margin-top:16px">Azioni</h3>
        <div class="actions-grid">
            <button class="secondary" onclick="openResetLink()">Invia link per nuova password</button>
            <button class="secondary" onclick="openPlanChange()">Cambia piano</button>
            <button class="secondary" onclick="udCancelSub()">Annulla abbonamento Stripe</button>
            <button class="danger" id="ud-ban-btn" onclick="udBanAccount()">Ban cliente (niente Premium)</button>
            <button class="danger" onclick="udCleanup()">Elimina account (irreversibile)</button>
        </div>
        <details class="adv">
            <summary>Avanzate</summary>
            <p style="margin:8px 0">Imposta una password scelta da te solo se il cliente non riceve le e-mail. La password passa per le tue mani: preferisci sempre il link. Nell'avviso che riceve il cliente l'ora e' scritta in UTC.</p>
            <select id="ud-pw-lang" aria-label="Lingua dell'avviso" style="margin:0 0 8px"><option value="">Lingua dell'avviso &quot;password cambiata&quot;: quella del cliente (automatica)</option><option value="it">Italiano</option><option value="en">English</option><option value="de">Deutsch</option><option value="fr">Français</option><option value="es">Español</option><option value="pt">Português</option><option value="tr">Türkçe</option><option value="nl">Nederlands</option><option value="pl">Polski</option><option value="ru">Русский</option><option value="ar">العربية</option></select>
            <button class="secondary small" onclick="udResetPassword()">Imposta password manualmente</button>
        </details>
        </div>
    </div>
</div>

<!-- ==================== RENAME MODAL ==================== -->
<div class="modal-overlay" id="rl-modal">
    <div class="modal">
        <h2 style="margin:0 0 12px">Link per nuova password</h2>
        <p style="font-size:14px;line-height:1.5">Il cliente <strong id="rl-email"></strong> riceverà un'e-mail con un link personale.</p>
        <ul class="pc-list">
            <li>Il link vale 60 minuti e si usa una sola volta; un nuovo invio annulla il precedente.</li>
            <li>Il cliente sceglie la password da solo: tu non la vedi mai.</li>
            <li>Dopo il cambio vengono chiuse tutte le sue sessioni (sito e app) e l'azione resta nel registro.</li>
        </ul>
        <label style="font-size:13px;color:var(--muted)">Lingua dell'e-mail</label>
        <select id="rl-lang">
            <option value="">Quella del cliente (automatica)</option>
            <option value="it">Italiano</option><option value="en">English</option><option value="de">Deutsch</option>
            <option value="fr">Français</option><option value="es">Español</option><option value="pt">Português</option>
            <option value="tr">Türkçe</option><option value="nl">Nederlands</option><option value="pl">Polski</option>
            <option value="ru">Русский</option><option value="ar">العربية</option>
        </select>
        <div class="err" id="rl-err"></div>
        <div class="ok" id="rl-ok"></div>
        <div class="actions-grid">
            <button type="button" class="secondary" onclick="closeResetLink()">Chiudi</button>
            <button type="button" id="rl-btn" onclick="doSendResetLink()">Invia link</button>
        </div>
        <hr style="border:none;border-top:1px solid var(--border);margin:16px 0">
        <h3 style="margin:0 0 8px;font-size:15px">Oppure: copia il link (senza e-mail)</h3>
        <p class="warn-box" style="font-size:13px;line-height:1.5;color:var(--warn);margin:0 0 10px">Mandalo SOLO a un contatto verificato del cliente (numero già noto, chat già usata con lui). Chi ha il link può scegliere la password dell'account. Stesse regole: 60 minuti, una sola volta, annulla i link precedenti.</p>
        <label for="rl-reason" style="font-size:13px;color:var(--muted)">Motivo (obbligatorio)</label>
        <input type="text" id="rl-reason" maxlength="200" placeholder="es. cliente al telefono, e-mail non arriva" autocomplete="off">
        <label for="rl-totp" style="font-size:13px;color:var(--muted)">Codice 2FA</label>
        <input type="text" id="rl-totp" inputmode="numeric" maxlength="6" placeholder="6 cifre" autocomplete="one-time-code">
        <div class="err" id="rl-cerr"></div>
        <div id="rl-copybox" style="display:none;margin-top:8px">
            <label for="rl-link" style="font-size:13px;color:var(--muted)">Link (mostrato una sola volta: chiudendo la finestra sparisce)</label>
            <input type="text" id="rl-link" readonly style="font-family:monospace;font-size:12px">
            <div class="ok" id="rl-cok"></div>
        </div>
        <div class="actions-grid">
            <button type="button" class="secondary" id="rl-cbtn2" onclick="copyResetLinkAgain()" style="display:none">Copia di nuovo</button>
            <button type="button" id="rl-cbtn" onclick="doCopyResetLink()">Crea e copia link</button>
        </div>
    </div>
</div>
`);
