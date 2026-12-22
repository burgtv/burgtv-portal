// Finestre del pannello: tutte <dialog>, cosi' il browser tiene il fuoco dentro, blocca il resto della pagina, chiude con Esc e
// rimette il fuoco dov'era. La classe "show" dice se sono aperte. Nessun alert/prompt/confirm: il browser puo' bloccarli (18/11).
function apriFinestra(d, allaChiusura) {
    d._chiusa = allaChiusura || null; d.classList.add('show');
    if (!d.open) d.showModal();
}
function chiudiFinestra(d) {   // la funzione di chiusura parte SUBITO e una volta sola: l'evento "close" arriva dopo, quando la finestra puo' essere gia' riaperta
    const f = d._chiusa; d._chiusa = null; d.classList.remove('show');
    if (d.open) d.close();
    if (!document.querySelector('dialog[open]')) azioniLasciate();
    if (f) f();
}
function chiudiTutte() { document.querySelectorAll('dialog').forEach(d => { if (d.open || d.classList.contains('show')) chiudiFinestra(d); }); }
document.querySelectorAll('dialog').forEach(d => {
    d.addEventListener('cancel', e => { if (d.dataset.occupata) e.preventDefault(); });   // una richiesta e' gia' partita: si aspetta l'esito
    d.addEventListener('close', () => { if (!d.open) chiudiFinestra(d); });   // Esc
});
ACTIONS.chiudiFinestra = (d, x) => chiudiFinestra(x.closest('dialog'));

/** Una sola domanda (codice, testo). Risolve con il valore, null se si annulla. */
function askInput({ title, text, type = 'text', placeholder = '', inputmode = '', autocomplete = 'off', className = '', validate, error = '' }) {
    return new Promise(resolve => {
        const m = el('ask-modal'), inp = el('ask-input'), e = el('ask-err'); let esito = null;
        el('ask-title').textContent = title; el('ask-text').textContent = text || '';
        inp.type = type; inp.value = ''; inp.placeholder = placeholder; inp.className = className; inp.autocomplete = autocomplete;
        if (inputmode) inp.setAttribute('inputmode', inputmode); else inp.removeAttribute('inputmode');
        e.textContent = error; e.classList.toggle('show', !!error);
        el('ask-form').onsubmit = ev => {
            ev.preventDefault(); const v = inp.value.trim(), msg = validate ? validate(v) : null;
            if (msg) { e.textContent = msg; e.classList.add('show'); inp.focus(); return; }
            esito = v; chiudiFinestra(m);
        };
        el('ask-cancel').onclick = () => chiudiFinestra(m);
        if (m.open) chiudiFinestra(m);
        apriFinestra(m, () => { inp.value = ''; el('ask-form').onsubmit = null; resolve(esito); });
        inp.focus();
    });
}
const SEI_CIFRE = v => /^\d{6}$/.test(v) ? null : 'Il codice deve avere 6 cifre';
function askTotp(what, error = '') {
    return askInput({ title: 'Codice di sicurezza', text: `Le 6 cifre dell'app sul tuo telefono, per: ${what}`, placeholder: '000000',
        inputmode: 'numeric', autocomplete: 'one-time-code', className: 'sei', error, validate: SEI_CIFRE });
}
/** Conferma semplice. true / false; con choices: il valore scelto o null. choices vuote = solo "Chiudi" (messaggio). */
function askConfirm({ title, text = '', ok = 'Conferma', cancel = 'Annulla', danger = false, choices = null }) {
    return new Promise(resolve => {
        const m = el('cf-modal'), box = el('cf-buttons'); let esito = choices ? null : false;
        if (m.open) chiudiFinestra(m);   // una per volta: quella vecchia vale come Annulla
        el('cf-title').textContent = title || 'Conferma'; el('cf-text').textContent = text; box.textContent = '';
        const add = (label, cls, f) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'b' + cls; b.textContent = label; b.onclick = f; box.append(b); return b; };
        const primo = add(cancel, '', () => chiudiFinestra(m));
        (choices || [{ value: true, label: ok, danger }]).forEach(c => add(c.label, c.danger ? ' dp' : ' p', () => { esito = c.value; chiudiFinestra(m); }));
        apriFinestra(m, () => resolve(esito)); primo.focus();
    });
}
/** Messaggio da leggere con calma (al posto di alert). */
function avviso(testo, titolo = 'Pannello BurgTV') { return askConfirm({ title: titolo, text: String(testo), cancel: 'Chiudi', choices: [] }); }

/** Azione con spiegazione: cosa succede, cosa NON cambia, campi, codice di sicurezza, tutto in una finestra. Se il server dice
 *  di no la finestra resta aperta con l'errore e quello che si era scritto.
 *  campi: [{ nome, etichetta, tipo, valore, segnaposto, opzioni: [[valore, testo]], valida, aiuto, spunta }]
 *  fai(valori) -> esito di api(); valori.totp_code e' il codice. Risolve con i dati del server, null se si annulla. */
function azione({ titolo, testo = '', attenzione = '', succede = [], resta = [], campi = [], ok = 'Conferma', pericolo = false, codice = true, fai }) {
    return new Promise(resolve => {
        const d = el('az-modal'); let esito = null, inCorso = false;
        if (d.open) { avviso('Finisci prima l\'azione già aperta.'); resolve(null); return; }
        const tutti = codice ? [...campi, { nome: 'totp_code', etichetta: 'Codice di sicurezza: le 6 cifre dell\'app sul tuo telefono', segnaposto: '000000', numeri: true, classe: 'sei', completa: 'one-time-code', max: 6, valida: SEI_CIFRE }] : campi;
        const lista = (t, l, c = '') => l.length ? `<div class="testo-f ${c}"><b>${t}</b><ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '';
        const campo = c => {
            const id = 'az-' + c.nome, aiuto = c.aiuto ? `<small id="${id}-a">${esc(c.aiuto)}</small>` : '', comune = `id="${id}" data-campo="${esc(c.nome)}"${c.aiuto ? ` aria-describedby="${id}-a"` : ''}`;
            if (c.spunta) return `<label class="sp"><input type="checkbox" ${comune}${c.valore ? ' checked' : ''}><span>${esc(c.etichetta)}</span></label>${aiuto}`;
            if (c.opzioni) return `<label class="c">${esc(c.etichetta)}<select ${comune}>${c.opzioni.map(([v, t]) => `<option value="${esc(v)}"${String(v) === String(c.valore ?? '') ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>${aiuto}`;
            return `<label class="c">${esc(c.etichetta)}<input ${comune} type="${c.tipo || 'text'}" value="${esc(c.valore ?? '')}" placeholder="${esc(c.segnaposto || '')}" autocomplete="${c.completa || 'off'}" class="${c.classe || ''}"${c.numeri ? ' inputmode="numeric"' : ''}${c.max ? ` maxlength="${c.max}"` : ''}></label>${aiuto}`;
        };
        d.innerHTML = `<form novalidate><h2 id="az-title">${esc(titolo)}</h2>${testo ? `<p class="testo-f">${esc(testo)}</p>` : ''}${attenzione ? nota('av', esc(attenzione)) : ''}${lista('Cosa succede', succede)}${lista('Cosa non cambia', resta, 'm')}
            ${tutti.map(campo).join('')}<div class="err" id="az-err" role="alert"></div>
            <div class="azioni"><button type="button" class="b" id="az-no">Annulla</button><button class="b ${pericolo ? 'dp' : 'p'}" id="az-ok">${esc(ok)}</button></div></form>`;
        const f = d.querySelector('form'), e = el('az-err'), okB = el('az-ok');
        const no = (t, id) => { e.textContent = t; e.classList.add('show'); const x = id && el('az-' + id); if (x) { x.setAttribute('aria-invalid', 'true'); x.focus(); } };
        el('az-no').onclick = () => { if (!inCorso) chiudiFinestra(d); };
        f.onsubmit = async ev => {
            ev.preventDefault(); if (inCorso) return;
            const v = {}; e.classList.remove('show'); f.querySelectorAll('[aria-invalid]').forEach(x => x.removeAttribute('aria-invalid'));
            for (const c of tutti) { const x = el('az-' + c.nome); v[c.nome] = c.spunta ? x.checked : x.value.trim(); }
            for (const c of tutti) { const m = c.valida ? c.valida(v[c.nome], v) : null; if (m) return no(m, c.nome); }
            el('fatto').innerHTML = '';   // l'esito di un'azione di prima non deve sembrare quello di questa
            inCorso = true; d.dataset.occupata = '1'; okB.disabled = true; el('az-no').disabled = true; okB.textContent = 'Attendi…';
            azioneTitolo = titolo; azioneAperta = [titolo, testo.split('\n')[0]].filter(Boolean).join(' '); let r; try { r = await fai(v); } catch (x) { r = { ok: false, data: { error: 'Errore del pannello: ' + x.message } }; }
            inCorso = false; delete d.dataset.occupata;
            if (r && r.ok) { esito = r.data || {}; if (d.open) chiudiFinestra(d); else resolve(esito); return; }
            const testoE = (r && r.data && r.data.error) || 'Operazione non riuscita.';
            if (!d.open) { resolve(null); if (session) avviso(testoE, titolo); return; }
            okB.disabled = false; el('az-no').disabled = false; okB.textContent = ok;
            const cod = r && r.data && r.data.code === 'step_up_failed'; if (codice) el('az-totp_code').value = '';
            no(cod ? 'Codice non valido o già usato. Ogni codice vale una volta sola: aspetta il prossimo sull\'app (al massimo 30 secondi) e riscrivilo.' : testoE, codice ? 'totp_code' : null);
        };
        apriFinestra(d, () => { d.innerHTML = ''; resolve(esito); });
        (pericolo ? el('az-no') : f.querySelector('input,select') || el('az-no')).focus();
    });
}
const MOTIVO = (segnaposto = 'es. richiesta del cliente al telefono', min = 5) => ({ nome: 'reason', etichetta: 'Motivo: resta nel registro, il cliente non lo vede', segnaposto, max: 500, valida: v => v.length >= min ? null : `Scrivi il motivo (almeno ${min} caratteri)` });

/** Finestra solo da leggere, con contenuto HTML gia' sicuro. */
function openModal(html) { const d = el('libera'); d.innerHTML = `<div class="dentro">${html}<div class="azioni"><button type="button" class="b" data-act="chiudiFinestra">Chiudi</button></div></div>`; if (!d.open) apriFinestra(d); }
function closeModal() { chiudiFinestra(el('libera')); }
/** Codice di attivazione appena creato: mostrato UNA volta. */
function showEnrollCode(title, text, code) {
    el('code-title').textContent = title; el('code-text').textContent = text; el('code-value').textContent = code || '(non ricevuto)'; clearErr('code-copied');
    el('code-copy').onclick = async () => {
        let t; try { await navigator.clipboard.writeText(code || ''); t = 'Copiato.'; } catch (_) { t = 'Copia non riuscita: seleziona il codice e copialo a mano.'; }
        err('code-copied', t);
    };
    el('code-close').onclick = () => chiudiFinestra(el('code-modal'));
    apriFinestra(el('code-modal'), () => { el('code-value').textContent = ''; });
}
