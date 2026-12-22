// 30/10: niente window.prompt per dati sensibili (codice 2FA, password): finestra dedicata. Restituisce una Promise.
function askInput({ title, text, type = 'text', placeholder = '', inputmode = '', autocomplete = 'off', className = '', validate, error = '' }) {
    return new Promise(resolve => {
        const m = document.getElementById('ask-modal'), inp = document.getElementById('ask-input'), e = document.getElementById('ask-err');
        document.getElementById('ask-title').textContent = title;
        document.getElementById('ask-text').textContent = text || '';
        inp.type = type; inp.value = ''; inp.placeholder = placeholder; inp.className = className; inp.autocomplete = autocomplete;
        if (inputmode) inp.setAttribute('inputmode', inputmode); else inp.removeAttribute('inputmode');
        if (error) { e.textContent = error; e.classList.add('show'); } else e.classList.remove('show');
        m.classList.add('show'); setTimeout(() => inp.focus(), 30);
        const done = v => { m.classList.remove('show'); inp.value = ''; f.onsubmit = null; c.onclick = null; resolve(v); };
        const f = document.getElementById('ask-form'), c = document.getElementById('ask-cancel');
        c.onclick = () => done(null);
        f.onsubmit = ev => { ev.preventDefault(); const v = inp.value.trim(); const msg = validate ? validate(v) : null;
            if (msg) { e.textContent = msg; e.classList.add('show'); inp.focus(); return; } done(v); };
    });
}
function askTotp(what, error = '') {
    return askInput({ title: 'Conferma con il codice 2FA', text: `Le 6 cifre dell'app di autenticazione, per: ${what}`, placeholder: '000000',
        inputmode: 'numeric', autocomplete: 'one-time-code', className: 'code', error,
        validate: v => /^\d{6}$/.test(v) ? null : 'Il codice deve avere 6 cifre' });
}
// 18/11 (L-2): conferma NELLA PAGINA al posto del confirm del browser (che il browser puo' bloccare: "impedisci a questa
// pagina di creare altre finestre di dialogo" = il confirm del browser risponde subito Annulla e il pulsante sembra non fare niente).
// Sta sopra tutte le altre finestre. Annulla ed Esc = false (o null con choices). Il fuoco parte su Annulla.
//   await askConfirm({ title, text, ok: 'Rimuovi', danger: true })            -> true / false
//   await askConfirm({ title, text, choices: [{ value, label, danger }, ...] }) -> value / null
let cfClose = null;
function askConfirm({ title, text = '', ok = 'Conferma', cancel = 'Annulla', danger = false, choices = null }) {
    if (cfClose) cfClose();   // una sola conferma per volta: quella vecchia vale come Annulla
    return new Promise(resolve => {
        const m = document.getElementById('cf-modal'), box = document.getElementById('cf-buttons');
        const no = choices ? null : false;
        document.getElementById('cf-title').textContent = title || 'Conferma';
        document.getElementById('cf-text').textContent = text;
        box.textContent = '';
        const onKey = ev => { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); done(no); } };
        const done = v => { cfClose = null; document.removeEventListener('keydown', onKey, true); m.classList.remove('show'); box.textContent = ''; resolve(v); };
        const add = (label, cls, v) => { const b = document.createElement('button'); b.type = 'button'; if (cls) b.className = cls; b.textContent = label; b.onclick = () => done(v); box.appendChild(b); return b; };
        const first = add(cancel, 'secondary', no);
        (choices || [{ value: true, label: ok, danger }]).forEach(c => add(c.label, c.danger ? 'danger' : '', c.value));
        cfClose = () => done(no);
        document.addEventListener('keydown', onKey, true);
        m.classList.add('show'); setTimeout(() => first.focus(), 30);
    });
}
function showEnrollCode(title, text, code) {
    const m = document.getElementById('code-modal');
    document.getElementById('code-title').textContent = title;
    document.getElementById('code-text').textContent = text;
    document.getElementById('code-value').textContent = code || '(non ricevuto)';
    const okEl = document.getElementById('code-copied'); okEl.classList.remove('show');
    document.getElementById('code-copy').onclick = async () => {
        try { await navigator.clipboard.writeText(code || ''); okEl.textContent = 'Copiato.'; }
        catch (_) { okEl.textContent = 'Copia non riuscita: seleziona il codice e copialo a mano.'; }
        okEl.classList.add('show');
    };
    document.getElementById('code-close').onclick = () => { m.classList.remove('show'); document.getElementById('code-value').textContent = ''; };
    m.classList.add('show');
}
