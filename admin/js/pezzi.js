// Pezzi di pagina riusati ovunque: icone SVG, stato con parola (mai solo colore), riquadri, caricamento, vuoto, messaggio di esito.
const ICONE = { oggi: '<path d="M3 11 12 4l9 7v9H3z"/><path d="M9.5 20v-6h5v6"/>', clienti: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-4 3-6 6.5-6s6 2 6.5 6M16 5a3.5 3.5 0 0 1 0 6.5M18 14.5c2 .8 3.2 2.6 3.5 5.5"/>',
    segn: '<path d="M4 5h16v11H9l-5 4z"/><path d="M12 8v3.5M12 13.5v.1"/>', cerca: '<circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4.5 4.5"/>', numeri: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
    scudo: '<path d="M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6z"/>', server: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.1M7 16.5h.1"/>',
    chiavi: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M16 7l3 3"/>', altro: '<path d="M4 7h16M4 12h16M4 17h16"/>', campana: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 21h4"/>',
    ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.7 2.7L16 9.5"/>', av: '<path d="M12 4 2.5 20h19z"/><path d="M12 10v4.5M12 17v.1"/>', er: '<path d="M8 3h8l5 5v8l-5 5H8l-5-5V8z"/><path d="M12 8v5M12 16v.1"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.1"/>', ne: '<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>', dx: '<path d="m9 5 7 7-7 7"/>', sx: '<path d="m15 5-7 7 7 7"/>', giu: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    su: '<path d="M12 19V5M6 11l6-6 6 6"/>', piu: '<path d="M12 5v14M5 12h14"/>', scarica: '<path d="M12 4v11M7 11l5 5 5-5M4 20h16"/>', disp: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8"/>',
    tel: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>', rif: '<path d="M20 11a8 8 0 1 0-2 6M20 5v6h-6"/>', volto: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M9 9v1M15 9v1M9 15c1.8 1.5 4.2 1.5 6 0"/>' };
function ic(k) { return `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONE[k] || ICONE.info}</svg>`; }
/** k: ok | av | er | ne. Il testo e' HTML gia' sicuro. */
function stato(k, testo) { return `<span class="st-l ${k}-t">${ic(k)}${testo}</span>`; }
function nota(k, testo) { return `<div class="avv ${k}">${ic(k === 'in' ? 'info' : k)}<div>${testo}</div></div>`; }
function riq(titolo, corpo, lato = '') { return `<section class="riq"><header><h2>${titolo}</h2>${lato}</header>${corpo}</section>`; }
/** Riquadro con un numero. valore null = il dato manca: si scrive, non si mostra zero. */
function tile(etichetta, valore, sotto, manca = 'non disponibile') { return `<div class="riq tile">${tileDentro(etichetta, valore, sotto, manca)}</div>`; }
function tileDentro(etichetta, valore, sotto, manca = 'non disponibile') {
    return `<div class="et">${etichetta}</div><div class="v num${valore === null || valore === undefined ? ' manca' : ''}">${valore === null || valore === undefined ? manca : valore}</div><div class="sot">${sotto || ''}</div>`;
}
function caricando(righe = 4) { return `<div aria-busy="true"><p class="m" role="status">Sto caricando…</p>${'<div class="sk"></div>'.repeat(righe)}</div>`; }
function caricandoRighe(colonne) { return `<tr><td colspan="${colonne}">${caricando(3)}</td></tr>`; }
function vuoto(titolo, testo, sotto = '', icona = 'ok') { return `<div class="vuoto">${ic(icona)}<h2>${titolo}</h2><p>${testo}</p>${sotto}</div>`; }
function voceDato(nome, valore, sotto = '') { return `<div><dt>${nome}</dt><dd>${valore}</dd>${sotto ? `<small>${sotto}</small>` : ''}</div>`; }
function barra(pct) { const p = Math.min(100, Math.max(0, Number(pct) || 0)); return `<div class="barra${p >= 100 ? ' er' : p >= 80 ? ' av' : ''}" aria-hidden="true"><i style="width:${p}%"></i></div>`; }
function pl(n, uno, tanti) { return `${n} ${Number(n) === 1 ? uno : tanti}`; }
function fmtNum(n) { return (Number(n) || 0).toLocaleString('it-CH', { useGrouping: 'always' }); }
/** Centesimi in valuta: "CHF 24.90" */
function soldi(cent, valuta = 'CHF') {
    return `${String(valuta || 'CHF').toUpperCase()} ${((Number(cent) || 0) / 100).toLocaleString('de-CH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
function fmtBytes(n) {
    n = Number(n) || 0;
    return n < 1024 ? n + ' B' : n < 1024 ** 2 ? (n / 1024).toFixed(1) + ' KB' : n < 1024 ** 3 ? (n / 1024 ** 2).toFixed(1) + ' MB' : (n / 1024 ** 3).toFixed(1) + ' GB';
}
let fattoTimer = null;
/** Esito di un'azione: messaggio in basso, letto anche dai lettori di schermo; resta 8 secondi, se non si dice altro. */
function fatto(testo, tipo = 'ok', resta = 8000) {
    clearTimeout(fattoTimer); el('fatto').innerHTML = nota(tipo, esc(testo));
    fattoTimer = setTimeout(() => { el('fatto').innerHTML = ''; }, resta);
}
function err(id, msg) { const e = el(id); e.textContent = msg; e.classList.add('show'); }
function clearErr(id) { el(id).classList.remove('show'); }
document.querySelectorAll('[data-ic]').forEach(x => { x.outerHTML = ic(x.dataset.ic); });   // icone scritte nelle pagine
