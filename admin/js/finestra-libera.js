if (typeof openModal !== 'function') {
    window.openModal = function(html) {
        let m = document.getElementById('sec-modal-overlay');
        if (!m) {
            m = document.createElement('div');
            m.id = 'sec-modal-overlay';
            m.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;z-index:2500;padding:20px';
            m.onclick = e => { if (e.target === m) closeModal(); };
            document.body.appendChild(m);
        }
        m.innerHTML = `<div style="background:var(--bg);padding:24px;border-radius:12px;max-width:600px;width:100%;max-height:90vh;overflow:auto">${html}</div>`;
        m.style.display = 'flex';
    };
    window.closeModal = function() { const m = document.getElementById('sec-modal-overlay'); if (m) m.style.display = 'none'; };
}
