// Grafici in SVG, senza librerie: colonne o linea, valori col dito, col mouse o con le frecce, e sempre la tabella dei numeri.
let grafici = [];
function graMassimo(m) { if (m <= 4) return 4; const p = 10 ** Math.floor(Math.log10(m)); return [1, 2, 4, 6, 8, 10].map(x => x * p).find(x => x >= m && x > 1); }
/** giorni: ["2026-12-21"...]; serie: [{ nome, colore, valori: [..] }]; valore null = giorno senza dato. Oltre 45 giorni si sommano a 10 a 10. */
function grafico(id, { nome, giorni, serie, formato = fmtNum, asse = fmtNum, linea = false }) {
    const passo = giorni.length > 45 ? 10 : 1, punti = [];
    for (let i = 0; i < giorni.length; i += passo) {
        const fine = Math.min(giorni.length, i + passo);
        punti.push({ et: passo > 1 ? `${giornoBreve(giorni[i])} - ${giornoBreve(giorni[fine - 1])}` : giornoBreve(giorni[i]), v: serie.map(s => s.valori.slice(i, fine).reduce((a, b) => a + (Number(b) || 0), 0)) });
    }
    grafici = grafici.filter(g => g.id !== id); grafici.push({ id, punti, serie, formato, asse, linea });
    return `${serie.length > 1 ? `<div class="leg">${serie.map(s => `<span><i style="background:var(${s.colore})"></i>${esc(s.nome)}</span>`).join('')}</div>` : ''}<div class="gra" id="${id}" tabindex="0" role="img" aria-label="${esc(nome)}. Usa le frecce sinistra e destra per leggere i valori, oppure la tabella qui sotto."></div><span class="nas" role="status" id="${id}-voce"></span>
        ${passo > 1 ? '<small>Ogni valore somma 10 giorni.</small>' : ''}<details><summary>Vedi i numeri in tabella</summary><div class="tab-sc" tabindex="0" role="region" aria-label="Tabella: ${esc(nome)}"><table><thead><tr><th>${passo > 1 ? 'Giorni' : 'Giorno'}</th>${serie.map(s => `<th class="dx">${esc(s.nome)}</th>`).join('')}</tr></thead><tbody>${punti.slice().reverse().map(p => `<tr><td>${p.et}</td>${p.v.map(v => `<td class="dx num">${formato(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;
}
function disegnaGrafici() { grafici = grafici.filter(g => el(g.id)); grafici.forEach(disegnaUno); }
function disegnaUno(g) {
    const box = el(g.id), W = box.clientWidth; if (!W || !g.punti.length) return;
    const H = 210, sx = 46, sotto = 24, su = 8, h = H - sotto - su, mx = graMassimo(Math.max(...g.punti.map(p => p.v.reduce((a, b) => a + b, 0)))), y = v => su + h - v / mx * h, bw = (W - sx) / g.punti.length, cx = i => sx + bw * (i + .5);
    let o = '';
    for (const v of [0, mx / 2, mx]) o += `<line class="gl" x1="${sx}" x2="${W}" y1="${y(v)}" y2="${y(v)}"/><text x="${sx - 8}" y="${y(v) + 4}" text-anchor="end">${esc(g.asse(v))}</text>`;
    const ogni = Math.max(1, Math.ceil(g.punti.length / (W < 500 ? 3 : 6)));
    g.punti.forEach((p, i) => { if ((g.punti.length - 1 - i) % ogni) return; const fine = i === g.punti.length - 1; o += `<text x="${fine ? W : cx(i)}" y="${H - 4}" text-anchor="${fine ? 'end' : 'middle'}">${p.et.split(' - ').pop()}</text>`; });
    if (g.linea) {
        const P = g.punti.map((p, i) => `${cx(i).toFixed(1)} ${y(p.v[0]).toFixed(1)}`).join('L'), c = `var(${g.serie[0].colore})`;
        o += `<path d="M${P}L${cx(g.punti.length - 1)} ${y(0)}L${cx(0)} ${y(0)}z" fill="${c}" opacity=".12"/><path d="M${P}" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>`;
    } else {
        const w = Math.min(24, Math.max(2, bw - 2));
        g.punti.forEach((p, i) => {
            let base = 0; const ultima = p.v.reduce((a, v, j) => v > 0 ? j : a, -1);
            p.v.forEach((v, j) => {
                if (!(v > 0)) return;
                let a = y(base); const z = y(base + v); if (base > 0) a -= 2; base += v; if (a <= z) return;
                const r = j === ultima ? Math.min(4, w / 2, a - z) : 0, x = cx(i) - w / 2;
                o += `<path fill="var(${g.serie[j].colore})" d="M${x} ${a}V${z + r}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}V${a}z"/>`;
            });
        });
    }
    box.innerHTML = `<svg height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${o}<line class="cur" y1="${su}" y2="${su + h}" stroke="var(--m)" visibility="hidden"/></svg><div class="sugg" hidden></div>`;
    const cur = box.querySelector('.cur'), s = box.querySelector('.sugg'); let i = -1;
    const mostra = (k, voce) => {
        i = Math.max(0, Math.min(g.punti.length - 1, k)); const p = g.punti[i];
        cur.setAttribute('x1', cx(i)); cur.setAttribute('x2', cx(i)); cur.setAttribute('visibility', 'visible'); s.hidden = false;
        s.innerHTML = `<b>${p.et}</b>${g.serie.map((x, j) => `<div><i style="background:var(${x.colore})"></i>${esc(x.nome)}: ${g.formato(p.v[j])}</div>`).join('')}`;
        const l = cx(i) + 12; s.style.left = (l + s.offsetWidth > W ? Math.max(0, cx(i) - 12 - s.offsetWidth) : l) + 'px'; s.style.top = '6px';
        if (voce) el(g.id + '-voce').textContent = `${p.et}: ${g.serie.map((x, j) => `${x.nome} ${g.formato(p.v[j])}`).join(', ')}`;
    }, via = () => { s.hidden = true; cur.setAttribute('visibility', 'hidden'); };
    box.onpointermove = box.onpointerdown = e => mostra(Math.floor((e.clientX - box.getBoundingClientRect().left - sx) / bw));
    box.onpointerleave = box.onblur = via;
    box.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); mostra(i < 0 ? g.punti.length - 1 : i + d, true); } };
}
/** Barre orizzontali con il numero accanto: [[nome, valore]] */
function barreLista(righe, formato = fmtNum) {
    if (!righe.length) return '<p class="m">Nessun dato nel periodo.</p>';
    const m = Math.max(1, ...righe.map(r => Number(r[1]) || 0));
    return `<div class="hb">${righe.map(([n, v]) => `<span>${esc(n)}</span><span aria-hidden="true"><i class="bar-fill" style="width:${((Number(v) || 0) / m * 100).toFixed(1)}%"></i></span><b class="num">${formato(v)}</b>`).join('')}</div>`;
}
let graTimer = null, graLargo = window.innerWidth;
window.addEventListener('resize', () => { if (window.innerWidth === graLargo) return; graLargo = window.innerWidth; clearTimeout(graTimer); graTimer = setTimeout(disegnaGrafici, 120); });
