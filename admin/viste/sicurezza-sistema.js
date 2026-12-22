document.getElementById('contenuto').insertAdjacentHTML('beforeend', `        <!-- Sicurezza (v1.2.0 Security Panel) -->
        <div id="panel-security" style="display:none">
            <div class="analytics-toolbar">
                <h2 style="margin:0" class="grow">Sicurezza</h2>
                <select id="sec-period" class="period-select" onchange="loadSecurity()">
                    <option value="1">Ultime 24h</option>
                    <option value="7" selected>Ultimi 7 giorni</option>
                    <option value="30">Ultimi 30 giorni</option>
                    <option value="90">Ultimi 90 giorni</option>
                </select>
                <button type="button" class="secondary" style="width:auto;margin:0;padding:8px 14px;font-size:13px" onclick="loadSecurity()" title="Aggiorna">Aggiorna</button>
                <button type="button" class="secondary" style="width:auto;margin:0;padding:8px 14px;font-size:13px" onclick="openBlacklist()" title="Vedi device/IP bannati">Blacklist</button>
                <button type="button" class="secondary" style="width:auto;margin:0;padding:8px 14px;font-size:13px" onclick="openPremiumBans()" title="Clienti e acquisti Apple bannati, collegamento TV, date">Premium e ban</button>
                <button type="button" class="secondary" style="width:auto;margin:0;padding:8px 14px;font-size:13px" onclick="openGiftIos()" title="Premium regalato a un iPhone o Apple TV, senza acquisto">Regali iOS</button>
                <button type="button" class="secondary" style="width:auto;margin:0;padding:8px 14px;font-size:13px" onclick="supportLookup()" title="Trova un dispositivo dal codice per il supporto che mostra l'app (TV, Android, iPhone, Apple TV)">Cerca codice supporto</button>
            </div>
            <div id="sec-status" style="font-size:12px;color:var(--muted);margin-bottom:12px"></div>
            <div class="err" id="sec-err"></div>

            <!-- Cards top-level -->
            <div class="cards-row" id="sec-cards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin-bottom:16px">
                <div class="card"><div style="font-size:11px;color:var(--muted)">Eventi 24h</div><div id="sec-c-24h" style="font-size:24px;font-weight:600">—</div></div>
                <div class="card"><div style="font-size:11px;color:var(--muted)">Eventi 7gg</div><div id="sec-c-7d" style="font-size:24px;font-weight:600">—</div></div>
                <div class="card" id="sec-c-crit-box" role="button" tabindex="0" data-act="criticiAperti" title="Mostra tutti gli eventi critici ancora aperti, anche vecchi"><div style="font-size:11px;color:var(--muted)">Critici aperti (da sempre, clic per vederli)</div><div id="sec-c-crit" style="font-size:24px;font-weight:600;color:#ef4444">—</div></div>
                <div class="card"><div style="font-size:11px;color:var(--muted)">Dispositivi bannati</div><div id="sec-c-dban" style="font-size:24px;font-weight:600">—</div></div>
                <div class="card"><div style="font-size:11px;color:var(--muted)">IP bannati</div><div id="sec-c-ipban" style="font-size:24px;font-weight:600">—</div></div>
            </div>

            <!-- Filtri tabella -->
            <div class="filter-bar" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;align-items:center">
                <input id="sec-q" placeholder="Cerca dispositivo, email o IP" style="flex:1;min-width:220px;margin:0">
                <select id="sec-fltype" onchange="secFiltra()" style="margin:0;width:auto"><option value="">Tutti i tipi</option></select>
                <select id="sec-flsev" onchange="secFiltra()" style="margin:0;width:auto">
                    <option value="">Tutte le gravità</option>
                    <option value="critical">critica</option>
                    <option value="high">alta</option>
                    <option value="medium">media</option>
                    <option value="low">bassa</option>
                </select>
                <label style="display:flex;gap:6px;align-items:center;font-size:13px;margin:0"><input type="checkbox" id="sec-unres" onchange="secFiltra()" style="width:auto;margin:0"> Solo non risolti</label>
                <button type="button" class="secondary" style="width:auto;margin:0;padding:8px 14px;font-size:13px" onclick="secFiltra()">Filtra</button>
                <button type="button" class="secondary" style="width:auto;margin:0;padding:8px 14px;font-size:13px" onclick="resolveSecurityBulk()" title="Se e' scelto un tipo: tutti gli eventi aperti di quel tipo. Altrimenti: gli eventi aperti mostrati in questa pagina.">Segna risolti</button>
            </div>

            <!-- Tabella eventi -->
            <div class="data-table-wrap" style="overflow-x:auto">
                <table class="data-table" style="width:100%;font-size:13px">
                    <thead>
                        <tr>
                            <th>Quando</th>
                            <th>Tipo</th>
                            <th>Gravità</th>
                            <th>Dispositivo</th>
                            <th>Email</th>
                            <th>IP</th>
                            <th>Stato</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody id="sec-tbody"><tr><td colspan="8" style="text-align:center;color:var(--muted)">Carica dati…</td></tr></tbody>
                </table>
            </div>
            <div id="sec-pagination" style="display:flex;gap:8px;justify-content:center;margin-top:12px;font-size:13px"></div>
        </div>

        <!-- Sistema -->
        <div id="panel-system" style="display:none">
            <div class="sys-toolbar">
                <h2 style="margin:0" class="grow">Sistema</h2>
                <span class="indicator"><span class="live-dot"></span><span id="sys-last-update">caricamento…</span></span>
                <button type="button" class="secondary" style="width:auto;margin:0;padding:8px 14px;font-size:13px" onclick="loadSystemStats()" title="Aggiorna ora">Aggiorna</button>
            </div>
            <div class="err" id="sys-err"></div>
            <div class="sys-section">
                <h3>VPS (Netcup)</h3>
                <div class="sys-grid" id="sys-vps-grid">
                    <div class="sys-card"><div class="lbl">Caricamento…<span class="dot"></span></div><div class="val">…</div></div>
                </div>
            </div>
            <div class="sys-section">
                <h3>PostgreSQL</h3>
                <div class="sys-grid" id="sys-db-grid"></div>
                <h3 style="margin-top:14px;font-size:13px">Tabelle più grandi</h3>
                <div id="sys-db-tables"></div>
            </div>
            <div class="sys-section">
                <h3>Cloudflare (ultimi 24h)</h3>
                <div class="sys-grid" id="sys-cf-grid"></div>
            </div>
        </div>
`);
