document.getElementById('contenuto').insertAdjacentHTML('beforeend', `        <!-- Segnalazioni dalle app (30/10/2026): registri anonimi, cancellati dopo 30 giorni -->
        <div id="panel-reports" style="display:none">
            <h2 style="margin-bottom:6px">Segnalazioni dalle app</h2>
            <p style="color:var(--muted);font-size:12px;margin-bottom:12px">Registri mandati dagli utenti con "Segnala un problema". Senza IP, account o dispositivo: si cerca con il codice che il cliente legge dall'app (es. R7K2-9QXM, basta anche un pezzo). Orari in ora svizzera. Si cancellano da soli dopo 30 giorni.</p>
            <div class="err" id="rep-err"></div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
                <input id="rep-q" placeholder="Codice o testo nella nota" style="flex:1;min-width:200px;margin:0">
                <select id="rep-app" style="margin:0;width:auto"><option value="">Tutte le app</option><option value="tv">TV</option><option value="android">Android</option><option value="ios">iPhone/iPad</option><option value="appletv">Apple TV</option></select>
                <select id="rep-cat" style="margin:0;width:auto"><option value="">Tutti i tipi</option><option value="playback">Riproduzione</option><option value="crash">Chiusura improvvisa</option><option value="epg">Guida TV</option><option value="playlist">Playlist</option><option value="premium">Premium</option><option value="ui">Schermate</option><option value="other">Altro</option></select>
                <button id="rep-search" style="width:auto;margin:0">Cerca</button>
            </div>
            <div class="table-wrap">
                <table>
                    <thead><tr><th>Codice</th><th>Quando</th><th>App</th><th>Versione</th><th>Dispositivo</th><th>Tipo</th><th>Nota</th><th>Registro</th></tr></thead>
                    <tbody id="rep-tbody"></tbody>
                </table>
            </div>
            <div id="rep-pages" style="display:flex;gap:8px;justify-content:center;margin-top:12px;font-size:13px"></div>
            <div class="card" id="rep-detail" style="display:none;margin-top:16px;max-width:none;width:100%">
                <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px">
                    <h3 style="margin:0;font-size:15px" class="grow" id="rep-d-title"></h3>
                    <button class="secondary small" id="rep-d-copy" style="width:auto;margin:0">Copia tutto</button>
                    <button class="secondary small" id="rep-d-dl" style="width:auto;margin:0">Scarica .txt</button>
                    <button class="danger small" id="rep-d-del" style="width:auto;margin:0">Elimina</button>
                    <button class="secondary small" id="rep-d-close" style="width:auto;margin:0">Chiudi</button>
                </div>
                <div id="rep-d-meta" style="font-size:12px;color:var(--muted);margin-bottom:8px;white-space:pre-line"></div>
                <div id="rep-d-warn" class="err" role="alert"></div>
                <div class="rep-barra">
                    <input type="text" id="rep-d-cerca" placeholder="Cerca nel registro (Invio = successiva)" autocomplete="off">
                    <button type="button" class="secondary small" id="rep-d-prec" aria-label="Riga precedente">‹</button>
                    <button type="button" class="secondary small" id="rep-d-succ" aria-label="Riga successiva">›</button>
                    <span id="rep-d-conta" role="status"></span>
                    <label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="rep-d-errori" style="width:auto;margin:0"> solo righe con errori</label>
                    <span id="rep-d-esito" role="status"></span>
                </div>
                <pre id="rep-d-log"></pre>
            </div>
        </div>
`);
