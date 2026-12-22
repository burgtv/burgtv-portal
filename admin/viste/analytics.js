document.getElementById('contenuto').insertAdjacentHTML('beforeend', `        <!-- Analytics -->
        <div id="panel-analytics" style="display:none">
            <div class="analytics-toolbar">
                <h2 style="margin:0" class="grow">Analytics</h2>
                <select id="an-period" class="period-select" onchange="loadAnalytics()">
                    <option value="7">Ultimi 7 giorni</option>
                    <option value="30" selected>Ultimi 30 giorni</option>
                    <option value="90">Ultimi 90 giorni</option>
                </select>
                <button type="button" class="secondary" style="width:auto;margin:0;padding:8px 14px;font-size:13px" onclick="refreshAnalytics()" title="Forza sync da Cloudflare + Stripe">Aggiorna</button>
                <button type="button" class="secondary" style="width:auto;margin:0;padding:8px 14px;font-size:13px" onclick="exportAnalyticsCSV()" title="Esporta dati periodo in CSV">CSV</button>
            </div>
            <div id="an-status" style="font-size:12px;color:var(--muted);margin-bottom:12px"></div>
            <div class="err" id="an-err"></div>

            <!-- 1. TRAFFICO SITO -->
            <div class="analytics-section">
                <h3>Traffico sito <span class="pill" id="an-traf-host">burgtv.com</span></h3>
                <div class="stats" id="an-traf-kpi">
                    <div class="stat"><div class="lbl">Richieste totali</div><div class="val">…</div></div>
                </div>
                <div class="chart-box"><canvas id="an-chart-traffic"></canvas></div>
                <div class="two-col">
                    <div>
                        <h3 style="margin-top:14px">Top paesi — richieste (bot incl.)</h3>
                        <div id="an-traf-countries"></div>
                    </div>
                    <div>
                        <h3 style="margin-top:14px">Top sorgenti</h3>
                        <div id="an-traf-referrers"></div>
                    </div>
                </div>
            </div>

            <!-- 2. DOWNLOAD APK -->
            <div class="analytics-section">
                <h3>Download APK <span class="pill">GitHub Releases (reali)</span></h3>
                <div class="stats" id="an-dl-kpi">
                    <div class="stat"><div class="lbl">Download totali</div><div class="val">…</div></div>
                </div>
                <div class="chart-box"><canvas id="an-chart-downloads"></canvas></div>
                <h3 style="margin-top:14px">Top paesi — richieste check-update (bot incl.)</h3>
                <div id="an-dl-countries"></div>
            </div>

            <!-- 3. VENDITE STRIPE -->
            <div class="analytics-section">
                <h3>Vendite (Apple + Stripe)</h3>
                <div class="stats" id="an-sales-kpi">
                    <div class="stat"><div class="lbl">MRR</div><div class="val">…</div></div>
                </div>
                <div class="chart-box" style="position:relative">
                    <canvas id="an-chart-sales"></canvas>
                    <div id="an-chart-sales-empty" style="display:none;position:absolute;inset:0;align-items:center;justify-content:center;text-align:center;color:var(--muted);font-size:13px;padding:20px">Nessun pagamento Stripe nel periodo. Le vendite Apple iOS (reali) sono nei riquadri qui sopra </div>
                </div>
                <h3 style="margin-top:14px">Paesi paganti</h3>
                <div id="an-sales-countries"></div>
            </div>

            <!-- 4. FUNNEL -->
            <div class="analytics-section">
                <h3>Funnel di conversione</h3>
                <div id="an-funnel"></div>
                <div class="stats" id="an-extra" style="margin-top:16px"></div>
                <div id="an-versions" style="margin-top:12px;font-size:13px"></div>
                <p id="an-funnel-tip" style="margin-top:14px;font-size:12px;color:var(--muted)"></p>
            </div>
        </div>`);
