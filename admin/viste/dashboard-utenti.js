document.getElementById('contenuto').insertAdjacentHTML('beforeend', `        <!-- Dashboard -->
        <div id="panel-dashboard">
            <h2 style="margin-bottom:16px">Panoramica</h2>
            <div class="stats" id="stats-grid">…</div>
            <h3>Distribuzione licenze</h3>
            <div id="licenses-breakdown"></div>
        </div>

        <!-- Users -->
        <div id="panel-users" style="display:none">
            <h2 style="margin-bottom:16px">Utenti</h2>
            <div class="controls">
                <input id="users-search" placeholder="Cerca per email…" oninput="searchUsers()">
                <select id="users-source-filter" onchange="loadUsers(document.getElementById('users-search').value)" style="width:auto;margin:0;padding:10px 12px">
                    <option value="">Tutte le fonti</option>
                    <option value="stripe_abbonamento">Stripe (abbonamento)</option>
                    <option value="stripe_una_tantum">Stripe (una volta)</option>
                    <option value="manuale">Manuali (tutte)</option>
                    <option value="manuale_regalo">Manuali · regalo</option>
                    <option value="prova">Prova</option>
                </select>
                <label style="display:flex;gap:6px;align-items:center;font-size:13px;margin:0;white-space:nowrap"><input type="checkbox" id="users-expiring" onchange="loadUsers(document.getElementById('users-search').value)" style="width:auto;margin:0"> Scadono entro 30 giorni</label>
                <select id="users-plan-filter" onchange="loadUsers(document.getElementById('users-search').value)" style="width:auto;margin:0;padding:10px 12px">
                    <option value="">Tutti i piani</option>
                    <option value="permanent">Permanente</option>
                    <option value="lifetime">A vita</option>
                    <option value="annual">Annuale</option>
                    <option value="subscription">Abbonamento</option>
                </select>
                <select id="users-status-filter" onchange="loadUsers(document.getElementById('users-search').value)" style="width:auto;margin:0;padding:10px 12px">
                    <option value="">Tutti gli stati</option>
                    <option value="active">Attiva</option>
                    <option value="past_due">In ritardo di pagamento</option>
                    <option value="cancelled">Annullata</option>
                    <option value="expired">Scaduta</option>
                    <option value="refunded">Rimborsata</option>
                    <option value="trial_expired">Prova scaduta</option>
                </select>
                <button type="button" onclick="clearUserFilters()" style="width:auto;margin:0;padding:10px 14px;background:var(--bg3)">Reset</button>
                <button type="button" onclick="exportUsersCSV()" style="width:auto;margin:0;padding:10px 14px" title="Scarica CSV con i filtri correnti">Esporta CSV</button>
                <span id="users-count" class="me"></span>
                <select id="users-pagesize" onchange="usersPageSize=+this.value; usersPage=0; loadUsers(document.getElementById('users-search').value)" style="width:auto;margin:0;padding:10px 12px" title="Righe per pagina">
                    <option value="25">25/pag</option>
                    <option value="50">50/pag</option>
                    <option value="75">75/pag</option>
                </select>
            </div>
            <div class="table-wrap">
                <table>
                    <thead><tr>
                        <th onclick="sortUsers('email')" style="cursor:pointer;user-select:none">Email <span id="sa-email"></span></th>
                        <th>Piano e stato</th>
                        <th>Fonte</th>
                        <th onclick="sortUsers('expires_at')" style="cursor:pointer;user-select:none">Scadenza <span id="sa-expires_at"></span></th>
                        <th onclick="sortUsers('licenses')" style="cursor:pointer;user-select:none">Licenze <span id="sa-licenses"></span></th>
                        <th onclick="sortUsers('devices')" style="cursor:pointer;user-select:none">Dispositivi <span id="sa-devices"></span></th>
                        <th onclick="sortUsers('created_at')" style="cursor:pointer;user-select:none">Registrato <span id="sa-created_at"></span></th>
                    </tr></thead>
                    <tbody id="users-tbody"></tbody>
                </table>
            </div>
            <div id="users-pagination" style="display:flex;gap:10px;align-items:center;justify-content:center;margin-top:12px;font-size:13px"></div>
        </div>
`);
