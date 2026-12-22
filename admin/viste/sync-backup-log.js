document.getElementById('contenuto').insertAdjacentHTML('beforeend', `        <!-- Log -->
        <!-- Sincronizzazione cifrata (12/11/2026): solo metadati, 2FA a ogni azione (anche la ricerca), motivo obbligatorio -->
        <div id="panel-sync" style="display:none">
            <div class="analytics-toolbar">
                <h2 style="margin:0" class="grow">Sincronizzazione</h2>
                <button type="button" class="secondary" style="width:auto;margin:0;padding:8px 14px;font-size:13px" onclick="sySeatKey()" title="Il cliente ha cambiato iPhone o reinstallato l'app e la prova e' legata alla chiave vecchia">Registra chiave del posto</button>
            </div>
            <p style="font-size:13px;margin-bottom:12px">Il server non ha la chiave dei gruppi: qui si vedono solo tipo di dispositivo, versione, giorni e diritto. Nomi e contenuti restano cifrati. Ogni ricerca e ogni azione chiede il codice 2FA e finisce nel registro. I giorni dei dispositivi e dei gruppi sono giorni UTC, perche' il server salva solo il numero del giorno: quello che succede fra mezzanotte e l'una (le due d'estate) risulta il giorno prima.</p>
            <p style="font-size:13px;margin-bottom:12px;color:var(--warn)"><strong>Con il solo codice supporto si guarda, non si agisce.</strong> Il codice e' corto (le TV e i telefoni Android hanno 32 bit: due dispositivi possono averlo uguale, e un codice iPhone puo' valere anche per un Android). Per revoca, ban o cancellazione cerca per email della licenza, transazione Apple o ID gruppo che il cliente ti conferma.</p>
            <form class="controls" onsubmit="return syLookup(event)" novalidate>
                <select id="sy-by" style="width:auto;margin:0" aria-label="Cerca per">
                    <option value="auto">Automatico</option>
                    <option value="support">Codice supporto</option>
                    <option value="email">Email della licenza</option>
                    <option value="tx">Transazione Apple</option>
                    <option value="group">ID gruppo</option>
                </select>
                <input id="sy-q" placeholder="Codice supporto XXXX-XXXX, email, transazione Apple o ID gruppo" autocomplete="off" spellcheck="false" aria-label="Valore da cercare">
                <button type="submit" id="sy-go">Cerca</button>
            </form>
            <div class="err" id="sy-err" role="alert"></div>
            <div class="ok" id="sy-ok" role="status"></div>
            <div id="sy-results"></div>
            <div class="analytics-toolbar" style="margin-top:24px">
                <h3 style="margin:0" class="grow">Registro della sincronizzazione</h3>
                <span id="sy-log-filter" style="font-size:12px;color:var(--muted)"></span>
                <button type="button" class="secondary" style="width:auto;margin:0;padding:8px 14px;font-size:13px" onclick="syLoadLog()">Tutto il registro</button>
            </div>
            <div id="sy-log"></div>
        </div>

        <!-- Backup R2 (12/11/2026, pacchetto 11): stato del backup notturno cifrato su Cloudflare R2, sola lettura -->
        <div id="panel-backup" style="display:none">
            <div class="sys-toolbar">
                <h2 style="margin:0" class="grow">Backup R2</h2>
                <span class="indicator" id="br-agg">caricamento…</span>
                <button type="button" class="secondary" style="width:auto;margin:0;padding:8px 14px;font-size:13px" onclick="brLoad()" title="Rileggi lo stato dal server">Aggiorna</button>
            </div>
            <p style="font-size:13px;margin-bottom:12px">Ogni notte alle 03:45 il server copia il database, cifrato, nello spazio Cloudflare R2 (in Europa). Le copie non si possono cancellare per 30 giorni e spariscono da sole dopo 31. Se un backup non riesce, arriva un messaggio su Telegram.</p>
            <div class="err" id="br-err" role="alert"></div>
            <div id="br-banner"></div>
            <div class="sys-grid" id="br-grid"></div>
            <p style="font-size:12px;color:var(--muted)" id="br-nota"></p>
        </div>

        <div id="panel-log" style="display:none">
            <h2 style="margin-bottom:12px">Registro delle azioni</h2>
            <div class="controls" style="flex-wrap:wrap">
                <select id="log-action" style="width:auto;margin:0;padding:8px 10px"><option value="">Tutte le azioni</option></select>
                <input id="log-q" placeholder="Cliente o testo nei dettagli" style="flex:1;min-width:180px;margin:0">
                <input id="log-admin" placeholder="Email admin" style="width:180px;margin:0">
                <label style="font-size:12px;margin:0">dal <input id="log-from" type="date" style="width:auto;margin:0"></label>
                <label style="font-size:12px;margin:0">al <input id="log-to" type="date" style="width:auto;margin:0"></label>
                <label style="display:flex;gap:6px;align-items:center;font-size:12px;margin:0"><input type="checkbox" id="log-views" style="width:auto;margin:0"> mostra anche aperture segnalazioni e accessi con passkey</label>
                <button type="button" style="width:auto;margin:0;padding:8px 14px" onclick="logOffset=0;loadLog()">Cerca</button>
            </div>
            <div id="log-info" style="font-size:12px;color:var(--muted);margin:6px 0"></div>
            <div class="table-wrap">
                <table>
                    <thead><tr><th>Quando</th><th>Admin</th><th>Azione</th><th>Target</th><th>Dettagli</th><th>IP</th></tr></thead>
                    <tbody id="log-tbody"></tbody>
                </table>
            </div>
        </div>
`);
