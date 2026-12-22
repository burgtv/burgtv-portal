document.getElementById('contenuto').insertAdjacentHTML('beforeend', `        <!-- Activate -->
        <div id="panel-activate" style="display:none">
            <h2 style="margin-bottom:16px">Attivazione manuale</h2>
            <div class="card" style="max-width:520px">
                <p style="margin-bottom:14px">Crea una licenza per il cliente. <strong>Due modalità:</strong></p>
                <ul style="margin:0 0 14px 18px;font-size:13px;color:var(--muted);line-height:1.6">
                    <li><strong>Con TV-XXXX</strong>: il cliente è già sulla schermata di attivazione e ti detta il codice → licenza legata al suo device subito.</li>
                    <li><strong>Senza TV-XXXX</strong>: lascia vuoto. Il cliente riceve un'e-mail con il link per scegliere la password; poi accede dall'app e il dispositivo si aggancia da solo.</li>
                </ul>
                <div class="err" id="act-err"></div>
                <div class="ok" id="act-ok"></div>
                <form onsubmit="return doActivate(event)">
                    <input id="act-code" placeholder="TV-XXXX (opzionale)" style="text-transform:uppercase">
                    <input id="act-email" type="email" placeholder="email@cliente.com" required>
                    <select id="act-plan">
                        <option value="permanent">Permanente</option>
                        <option value="annual">Annuale (1 anno)</option>
                    </select>
                    <select id="act-reason">
                        <option value="">Motivo / pagamento (obbligatorio)…</option>
                        <option value="regalo">Regalo</option>
                        <option value="twint">Pagato con TWINT</option>
                        <option value="contanti">Pagato in contanti</option>
                        <option value="bonifico">Pagato con bonifico</option>
                        <option value="prova">Prova</option>
                        <option value="altro">Altro</option>
                    </select>
                    <!-- 18/11 (L-5): lingua dell'e-mail con il link; vuota = il server usa l'ultima lingua scelta dal cliente (pacchetto 13), altrimenti italiano -->
                    <select id="act-lang" aria-label="Lingua dell'e-mail"><option value="">Lingua dell'e-mail: quella del cliente (automatica)</option><option value="it">Italiano</option><option value="en">English</option><option value="de">Deutsch</option><option value="fr">Français</option><option value="es">Español</option><option value="pt">Português</option><option value="tr">Türkçe</option><option value="nl">Nederlands</option><option value="pl">Polski</option><option value="ru">Русский</option><option value="ar">العربية</option></select>
                    <label style="display:flex;gap:8px;align-items:flex-start;font-size:13px;color:var(--muted);margin-bottom:12px">
                        <input type="checkbox" id="act-reset" style="width:auto;margin:2px 0 0">
                        <span>Se il cliente ha gia' una password: annullala e mandagli un link per sceglierne una nuova (chiude le sue sessioni, serve il codice 2FA)</span>
                    </label>
                    <p style="font-size:12px;color:var(--muted);margin:-4px 0 12px">Il pannello non mostra mai password: il cliente la sceglie da solo con il link ricevuto per e-mail.</p>
                    <button type="submit" id="act-btn">Attiva</button>
                </form>
            </div>
        </div>

        <!-- Admins -->
        <div id="panel-admins" style="display:none">
            <h2 style="margin-bottom:16px">Gestione admin</h2>
            <div class="card" style="max-width:520px;margin-bottom:20px">
                <h3 style="margin-bottom:10px;font-size:15px">Aggiungi nuovo admin</h3>
                <div class="err" id="adm-err"></div>
                <div class="ok" id="adm-ok"></div>
                <form onsubmit="return doCreateAdmin(event)">
                    <input type="email" id="adm-email" placeholder="Email del nuovo admin" required>
                    <input type="password" id="adm-password" placeholder="Password iniziale (min 8 caratteri)" required minlength="8">
                    <button type="submit" id="adm-btn">Crea admin</button>
                </form>
                <p style="margin-top:8px;color:var(--muted);font-size:12px">Comunica la password al nuovo admin: dovrà configurare il 2FA al primo accesso.</p>
            </div>
            <div class="table-wrap">
                <table>
                    <thead><tr><th>Email</th><th>Creato</th><th>Ultimo login</th><th>2FA</th><th>Sessioni</th><th>Azioni</th></tr></thead>
                    <tbody id="admins-tbody"></tbody>
                </table>
            </div>
            <div id="admins-falliti"></div>
        </div>
`);
