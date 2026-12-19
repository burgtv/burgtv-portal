// BurgTV pannello admin — scheda E-MAIL (17/12/2026; 19/12 solo Resend). File a parte per non far crescere index.html:
// crea da solo la voce nel menu e il riquadro, usa api(), session, esc() e zh() del pannello (sessione admin con 2FA,
// rotta admin/email-stats). Mostra: inviate oggi (su 100) e nel mese (su 3.000) con barra e percentuale (giallo
// dall'80%, rosso al 100%), stato del servizio, quando si azzerano i contatori, avvisi in coda e e-mail non partite,
// il consiglio "passare ad Amazon SES", gli ultimi errori (senza indirizzi ne' codici) e i tetti anti-spreco.
// Si aggiorna da sola ogni minuto quando e' aperta.
(function () {
    'use strict';
    var nav = document.getElementById('tab-system');
    var sys = document.getElementById('panel-system');
    if (!nav || !sys) return;
    var a = document.createElement('a');
    a.id = 'tab-email';
    a.textContent = 'E-mail';
    a.addEventListener('click', function () {
        showTab('email');
    });
    nav.insertAdjacentElement('afterend', a);
    var p = document.createElement('div');
    p.id = 'panel-email';
    p.style.display = 'none';
    p.innerHTML =
        '<div class="sys-toolbar"><h2 style="margin:0" class="grow">E-mail</h2>' +
        '<span class="indicator"><span class="live-dot"></span><span id="em-agg">caricamento…</span></span>' +
        '<button type="button" class="secondary" id="em-ricarica" style="width:auto;margin:0;padding:8px 14px;font-size:13px">Aggiorna</button></div>' +
        '<div class="err" id="em-err"></div>' +
        '<div id="em-avviso"></div>' +
        '<div class="sys-section"><h3>Servizio d\'invio</h3>' +
        '<p style="margin:-4px 0 14px">Quando il limite del giorno è raggiunto, i codici e i link (password dimenticata) non partono fino ' +
        'all\'azzeramento; gli avvisi agli utenti (nuova TV collegata, avvisi di sicurezza, password cambiata) aspettano in coda ' +
        'e partono dopo. Nelle ultime e-mail del giorno gli avvisi aspettano già, per lasciare posto ai codici.</p>' +
        '<div class="sys-grid" id="em-servizi"></div></div>' +
        '<div class="sys-section"><h3>Avvisi in coda</h3><div id="em-coda"></div></div>' +
        '<div class="sys-section"><h3>Amazon SES</h3><div id="em-ses"></div></div>' +
        '<div class="sys-section"><h3>Ultimi errori</h3><div id="em-errori"></div></div>' +
        '<div class="sys-section"><h3>Limiti anti-spreco (e-mail chieste dagli utenti, al giorno)</h3><div id="em-tetti"></div></div>';
    sys.insertAdjacentElement('afterend', p);
    p.querySelector('#em-ricarica').addEventListener('click', function () {
        emLoad();
    });

    var STATO = {
        attivo: ['green', 'Attivo: sta inviando'],
        riserva: ['green', 'In riserva: pronto se serve'],
        errore: ['red', 'In errore: codici e link non partono, gli avvisi aspettano in coda'],
        quota: ['red', 'Limite raggiunto: codici e link non partono, gli avvisi aspettano in coda'],
        non_configurato: ['red', 'Non configurato (manca la chiave sul server): nessuna e-mail parte']
    };
    var TIPO = {
        quota_giorno: 'Quota del giorno finita', quota_mese: 'Quota del mese finita',
        chiave: 'Chiave rifiutata (sbagliata, revocata o scaduta)', velocita: 'Troppe e-mail insieme (riprovata dopo 1 secondo)',
        rifiutata: 'E-mail rifiutata dal servizio', servizio: 'Servizio fermo', rete: 'Servizio non raggiungibile',
        incerto: 'Risposta non arrivata (l\'e-mail potrebbe essere partita: non viene rimandata)'
    };
    var MOTIVO = {   // perche' il servizio e' in pausa (motivo_pausa)
        rifiuti: 'Errori ripetuti', chiave: 'Chiave rifiutata (controllare RESEND_API_KEY nel .env)', servizio: 'Servizio fermo',
        rete: 'Servizio non raggiungibile', incerto: 'Risposta non arrivata', velocita: 'Troppe e-mail insieme',
        quota_giorno: 'Quota del giorno finita (detto dal servizio)', quota_mese: 'Quota del mese finita (detto dal servizio)'
    };
    var TETTI = {
        password_dimenticata_giorno: '"Password dimenticata"', codice_recupero_giorno: 'Codice di recupero licenza',
        nuova_tv_collegata_giorno: 'Avviso "Nuova TV collegata"', avvisi_titolare_giorno: 'Avvisi di sicurezza al titolare della licenza'
    };
    function n(x) {   // 3.000
        return String(Math.round(Number(x || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    }
    // ore svizzere come nel resto del pannello (zh() di index.html), qualunque sia il fuso del browser
    function ora(iso) {
        try {
            return typeof zh === 'function' ? zh(iso) : new Date(iso).toLocaleString('it-CH', { timeZone: 'Europe/Zurich' });
        } catch (e) {
            return '';
        }
    }
    function barra(inviate, limite, pct, liv) {
        if (!limite) return '<div class="sub">' + n(inviate) + ' inviate (nessun limite)</div>';
        var w = Math.min(100, Math.max(0, Number(pct || 0)));
        var c = liv === 'rosso' ? 'var(--error)' : liv === 'giallo' ? 'var(--warn)' : 'var(--success)';
        return '<div class="sub"><b style="color:var(--text)">' + n(inviate) + '</b> su ' + n(limite) +
            ' (' + String(pct).replace('.', ',') + '%)</div>' +
            '<div class="sys-bar"><div style="width:' + w + '%;background:' + c + '"></div></div>';
    }
    function piccolo(t) {
        return '<div class="sub" style="text-transform:uppercase;letter-spacing:1px;font-size:11px;margin-top:12px">' + t + '</div>';
    }
    function scheda(s, attivo, quanti) {
        var st = STATO[s.stato] || ['', s.stato];
        var peggio = s.oggi_livello === 'rosso' || s.mese_livello === 'rosso' ? 'red' :
            (s.oggi_livello === 'giallo' || s.mese_livello === 'giallo') ? 'yellow' : '';
        var cls = st[0] === 'red' ? 'red' : (peggio || st[0]);
        return '<div class="sys-card ' + cls + '">' +
            '<div class="lbl"><span>' + esc(s.etichetta) + (quanti > 1 && s.nome === attivo ? ' — in uso' : '') + '</span><span class="dot"></span></div>' +
            '<div class="sub" style="margin-bottom:6px;color:var(--text)">' + esc(st[1]) +
            (s.motivo_pausa && MOTIVO[s.motivo_pausa] ? '<br>' + esc(MOTIVO[s.motivo_pausa]) : '') +
            (s.pausa_fino ? '<br><span style="color:var(--muted)">riprova dopo le ' + esc(ora(s.pausa_fino)) + '</span>' : '') + '</div>' +
            piccolo('Oggi (' + esc(s.giorno) + ')') + barra(s.oggi, s.limite_giorno, s.oggi_pct, s.oggi_livello) +
            '<div class="sub">si azzera il ' + esc(ora(s.azzera_giorno)) + ' (ora svizzera)</div>' +
            piccolo('Questo mese') + barra(s.mese, s.limite_mese, s.mese_pct, s.mese_livello) +
            '<div class="sub">si azzera il ' + esc(ora(s.azzera_mese)) + '</div>' +
            '<div class="sub" style="margin-top:10px">Oggi: messe in coda ' + n(s.accodate_oggi) + ' · non partite ' + n(s.non_partite_oggi) +
            ' · errori ' + n(s.errori_oggi) + '</div>' +
            (s.riserva_codici ? '<div class="sub">Le ultime ' + n(s.riserva_codici) + ' e-mail del giorno sono per codici e link.</div>' : '') +
            '</div>';
    }
    function avviso(d) {
        var rossi = [], gialli = [];
        (d.servizi || []).forEach(function (s) {
            if (s.stato === 'non_configurato') rossi.push(s.etichetta + ': non configurato');
            else if (s.stato === 'quota' || s.oggi_livello === 'rosso' || s.mese_livello === 'rosso') rossi.push(s.etichetta + ': limite raggiunto');
            else if (s.stato === 'errore') rossi.push(s.etichetta + ': in errore');
            else if (s.oggi_livello === 'giallo' || s.mese_livello === 'giallo') gialli.push(s.etichetta + ': oltre l\'80% del limite');
        });
        var box = function (c, t) {
            return '<div class="sys-card ' + c + '" style="margin-bottom:16px"><div class="val" style="font-size:16px">' + t + '</div></div>';
        };
        var out = '';
        if (!d.attivo) out += box('red', esc(rossi.join(' · ') || 'Nessun servizio disponibile') + '. Le e-mail con codici e link NON partono; ' +
            'gli avvisi aspettano in coda. Per un cliente che aspetta: scheda del cliente, "Crea e copia link".');
        else if (rossi.length) out += box('red', esc(rossi.join(' · ')) + '. Le e-mail partono da ' + esc(nome(d, d.attivo)) + '.');
        else if (gialli.length) out += box('yellow', esc(gialli.join(' · ')) + '.');
        if (d.ses && d.ses.consigliato) out += box('yellow', 'È ora di passare ad Amazon SES: il piano gratuito di Resend sta per non bastare.');
        return out;
    }
    function nome(d, k) {
        var s = (d.servizi || []).filter(function (x) {
            return x.nome === k;
        })[0];
        return s ? s.etichetta : k;
    }
    function coda(c) {
        if (!c) return '<p>Coda non disponibile.</p>';
        if (!c.in_coda) return '<p>Nessun avviso in coda.</p>';
        return '<div class="sys-grid"><div class="sys-card yellow"><div class="lbl"><span>Avvisi che aspettano</span><span class="dot"></span></div>' +
            '<div class="val">' + n(c.in_coda) + '</div><div class="sub">il più vecchio dal ' + esc(ora(c.piu_vecchia)) +
            (c.prossimo_tentativo ? ' · prossimo tentativo dopo le ' + esc(ora(c.prossimo_tentativo)) : '') + '</div>' +
            '<div class="sub">Partono da soli appena il servizio torna disponibile; dopo 72 ore in coda vengono tolti (avviso Telegram).</div></div></div>';
    }
    function ses(v) {
        if (!v) return '<p>—</p>';
        var s = v.soglia || {};
        var riga = 'Giorni con ' + n(s.giorno) + ' e-mail o più negli ultimi ' + n(s.finestra) + ': <b>' + n(v.giorni_sopra) + '</b> (soglia ' + n(s.giorni) +
            ') · questo mese: <b>' + n(v.mese) + '</b> (soglia ' + n(s.mese) + ')';
        return '<div class="sys-card ' + (v.consigliato ? 'yellow' : 'green') + '"><div class="val" style="font-size:16px">' +
            (v.consigliato ? 'È ora di passare ad Amazon SES (chiedi a Claude il pacchetto SES).' : 'Non serve ancora: Resend gratuito basta.') +
            '</div><div class="sub" style="margin-top:6px">' + riga + '</div></div>';
    }
    function errori(list) {
        if (!list || !list.length) return '<p>Nessun errore registrato.</p>';
        return '<div class="table-wrap"><table><thead><tr><th>Quando</th><th>Servizio</th><th>Cosa è successo</th><th>Codice</th></tr></thead><tbody>' +
            list.map(function (e) {
                return '<tr><td>' + esc(ora(e.quando)) + '</td><td>' + esc(e.servizio) + '</td><td>' + esc(TIPO[e.tipo] || e.tipo) + '</td><td>' +
                    esc((e.http ? 'HTTP ' + e.http : '') + (e.dettaglio ? ' ' + e.dettaglio : '')) + '</td></tr>';
            }).join('') + '</tbody></table></div>';
    }
    function tetti(t) {
        var k = Object.keys(t || {});
        if (!k.length) return '<p>—</p>';
        return '<div class="table-wrap"><table><tbody>' + k.map(function (x) {
            return '<tr><td>' + esc(TETTI[x] || x) + '</td><td style="text-align:right"><b>' + n(t[x]) + '</b> al giorno</td></tr>';
        }).join('') + '</tbody></table></div><p style="margin-top:8px">Oltre il tetto l\'e-mail non parte e chi la chiede riceve la stessa risposta di sempre ' +
            '(nessuno scopre se un indirizzo è registrato). Ci sono anche limiti per indirizzo e per rete.</p>';
    }
    var timer = null;
    async function emLoad() {
        var err = document.getElementById('em-err');
        var r = await api('admin/email-stats', { session_token: session });
        if (!r.ok) {
            err.textContent = (r.data && r.data.error) || 'Errore nel caricamento della scheda E-mail';
            err.classList.add('show');
            return;
        }
        err.classList.remove('show');
        var d = r.data;
        var sv = d.servizi || [];
        document.getElementById('em-agg').textContent = 'aggiornato ' + new Date(d.aggiornato).toLocaleTimeString('it-CH', { timeZone: 'Europe/Zurich' });
        document.getElementById('em-avviso').innerHTML = avviso(d);
        document.getElementById('em-servizi').innerHTML = sv.map(function (s) {
            return scheda(s, d.attivo, sv.length);
        }).join('') || '<p>Nessun servizio configurato.</p>';
        document.getElementById('em-coda').innerHTML = coda(d.coda);
        document.getElementById('em-ses').innerHTML = ses(d.ses);
        document.getElementById('em-errori').innerHTML = errori(d.errori);
        document.getElementById('em-tetti').innerHTML = tetti(d.tetti);
        if (!timer) timer = setInterval(function () {
            if (document.getElementById('panel-email').style.display === 'none') {
                clearInterval(timer);
                timer = null;
                return;
            }
            if (!document.hidden && session) emLoad();
        }, 60000);
    }
    window.emLoad = emLoad;
})();
