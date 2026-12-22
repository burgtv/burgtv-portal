// Pannello sul telefono (22/12/2026, A18): menu a tendina al posto di dodici voci in una riga che scorre, e righe delle tabelle
// come schede con l'etichetta accanto al valore (le etichette sono le intestazioni della tabella). Lo stile e' in css/pannello.css.
const TABELLE_SCHEDE = ['users-tbody', 'rep-tbody', 'sec-tbody', 'log-tbody', 'admins-tbody'];
function menuTelefono(attiva) {
    const nav = document.querySelector('.topbar .nav'); let sel = document.getElementById('menu-telefono');
    if (!sel) {
        sel = document.createElement('select'); sel.id = 'menu-telefono'; sel.setAttribute('aria-label', 'Vai alla scheda');
        sel.addEventListener('change', () => showTab(sel.value)); nav.before(sel);
    }
    sel.innerHTML = [...nav.querySelectorAll('a[id^="tab-"]')].map(a => `<option value="${esc(a.id.slice(4))}">${esc(a.textContent.trim())}</option>`).join('');
    sel.value = attiva;
}
function etichettaRighe(tbody) {
    const teste = [...tbody.closest('table').querySelectorAll('thead th')].map(th => (th.firstChild && th.firstChild.textContent || '').trim());
    for (const tr of tbody.rows) if (tr.cells.length === teste.length) [...tr.cells].forEach((td, i) => { td.dataset.l = teste[i]; });
}
TABELLE_SCHEDE.forEach(id => {
    const tb = document.getElementById(id); if (!tb) return;
    tb.closest('table').classList.add('tab-schede');
    new MutationObserver(() => etichettaRighe(tb)).observe(tb, { childList: true });
});
