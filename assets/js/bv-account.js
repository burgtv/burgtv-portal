/* BurgTV · pagina dell'account (22/12/2026): "Attiva Premium" per chi non ha una licenza o ce l'ha scaduta, avviso di
 * pagamento in ritardo, "Elimina account" vero (password, codice per email, cancellazione). Il testo entra solo con
 * textContent. "Eliminato" compare SOLO se il server risponde deleted: true. */
(function () {
  'use strict';
  var API = 'https://api.burgtv.com', TESTI = window.BVAccountTesti, t = TESTI.per('it'), stato = null, attese = 0;
  var par = new URLSearchParams(location.search), arrivo = par.get('welcome') === '1' ? 'pagato' : par.get('cancelled') === '1' ? 'annullato' : '';
  if (location.search) history.replaceState(null, '', location.pathname);   // ricaricando non si ripete l'avviso
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, testo) { var e = document.createElement(tag); if (cls) e.className = cls; if (testo != null) e.textContent = testo; return e; }
  function sessione() { return { session_token: localStorage.getItem('session_token') || '', email: localStorage.getItem('user_email') || '' }; }
  function lingua() { return document.documentElement.lang || 'it'; }
  function chiama(rotta, corpo) {
    return fetch(API + rotta, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) })
      .then(function (r) { return r.json().catch(function () { return null; }).then(function (d) { return { stato: r.status, d: d || {} }; }); });
  }
  function fuori() { ['session_token', 'user_email', 'user_id', 'license_type', 'license_status'].forEach(function (k) { localStorage.removeItem(k); }); }

  // ---------- acquisto
  function pianoVoce(valore, nome, nota, scelto) {
    var l = el('label', 'bva-piano'), i = el('input'), c = el('span');
    i.type = 'radio'; i.name = 'bvaPiano'; i.value = valore; i.checked = scelto;
    c.appendChild(el('strong', '', nome)); c.appendChild(el('span', 'bva-nota', nota));
    l.appendChild(i); l.appendChild(c); return l;
  }
  function conLink(p, frase) {   // "{t}" e "{p}" diventano link, il resto e' testo
    frase.split(/(\{t\}|\{p\})/).forEach(function (x) {
      if (x !== '{t}' && x !== '{p}') { p.appendChild(document.createTextNode(x)); return; }
      var a = el('a', '', x === '{t}' ? t.terms : t.privacy); a.href = 'https://burgtv.com/legal/' + (x === '{t}' ? 'terms/' : 'privacy/'); a.target = '_blank'; a.rel = 'noopener'; p.appendChild(a);
    });
  }
  function acquisto() {
    var box = $('bvaBuy'), lic = stato && stato.license, senza = !!stato && !lic && stato.error_code === 'no_license';
    if (lic) arrivo = '';
    // payment_pending lo dice il server (Stripe): vale anche dopo una ricarica o da un altro dispositivo. null = Stripe non risponde.
    var pagato = senza && (stato.payment_pending === true || (arrivo === 'pagato' && (stato.payment_pending == null || attese < 3)));
    box.textContent = ''; box.style.display = 'none';
    var riga = el('div', 'bva-msg'); riga.id = 'bvaBuyMsg'; riga.setAttribute('role', 'status'); riga.setAttribute('aria-live', 'polite');
    if (lic && lic.status === 'past_due') { box.appendChild(el('div', 'section-title', t.lateTitle)); riga.textContent = t.lateText; riga.classList.add('err'); box.appendChild(riga); box.style.display = 'block'; return; }
    if (!senza) return;
    box.style.display = 'block'; box.appendChild(el('div', 'section-title', t.buyTitle));
    if (pagato) {                             // l'avviso di Stripe puo' arrivare qualche secondo dopo il cliente
      riga.textContent = attese < 10 ? t.activating : t.late; box.appendChild(riga);
      if (attese < 10) { attese++; setTimeout(function () { window.loadAccount(true); }, 3000); }
      return;                                              // mai il pulsante per pagare di nuovo
    }
    var card = el('form', 'info-card'); card.id = 'bvaForm';
    card.appendChild(el('p', 'bva-testo', stato.last_license ? t.buyOld : t.buyNone));
    var g = el('div'); g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-label', t.buyTitle);
    g.appendChild(pianoVoce('annual', t.annual, t.annualNote, true)); g.appendChild(pianoVoce('permanent', t.life, t.lifeNote, false)); card.appendChild(g);
    var b = el('button', 'btn btn-primary', t.pay); b.type = 'submit'; b.id = 'bvaPay'; card.appendChild(b);
    var leg = el('p', 'bva-nota'); conLink(leg, t.accept); card.appendChild(leg); card.appendChild(el('p', 'bva-nota', t.after));
    if (arrivo === 'annullato') riga.textContent = t.payCancelled;
    card.appendChild(riga); box.appendChild(card);
    card.addEventListener('submit', function (ev) {
      ev.preventDefault(); b.disabled = true; riga.textContent = ''; riga.classList.remove('err');
      var s = sessione(), piano = card.querySelector('input[name=bvaPiano]:checked').value;
      chiama('/functions/v1/create-checkout-session', { email: s.email, session_token: s.session_token, plan: piano, source: 'account' }).then(function (r) {
        if (r.d.checkout_url && /^https:\/\//.test(r.d.checkout_url)) { location.href = r.d.checkout_url; return; }
        if (r.d.already_licensed) { window.loadAccount(); return; }
        if (r.d.error_code === 'payment_received') { stato.payment_pending = true; attese = 0; riga.textContent = t.received; b.disabled = true; setTimeout(function () { window.loadAccount(true); }, 4000); return; }
        riga.textContent = r.d.error_code === 'subscription_alive' ? t.alive : t.later; riga.classList.add('err'); b.disabled = false;
        if (r.d.error_code === 'subscription_alive') $('subscriptionSection').style.display = 'block';
      }).catch(function () { riga.textContent = t.later; riga.classList.add('err'); b.disabled = false; });
    });
  }

  // ---------- eliminazione
  var ERR = { wrong_password: 'ePw', password_required: 'ePw', wrong_code: 'eCode', code_expired: 'eExpired', too_many_attempts: 'eMany', too_many_codes: 'eMany', email_not_sent: 'eMail', stripe_failed: 'eStripe', not_deleted: 'eNot', in_progress: 'eUnknown', renewal_paused: 'ePaused', payment_pending: 'ePay', unknown: 'eUnknown' };
  // il codice si legge nella posta: se intanto la pagina si ricarica (sul telefono succede) si riparte dal campo del codice
  var CHIAVE = 'bv_elimina_fino', passo = 1, occupato = false;
  function ricorda(minuti) { try { if (minuti) localStorage.setItem(CHIAVE, sessione().email + '|' + (Date.now() + minuti * 60000)); else localStorage.removeItem(CHIAVE); } catch (_) { /* memoria chiusa */ } }
  try { var x = (localStorage.getItem(CHIAVE) || '').split('|'); if (x[0] === sessione().email && Number(x[1]) > Date.now()) passo = 2; else ricorda(0); } catch (_) { /* memoria chiusa */ }
  function campo(id, nome, tipo, completa) {
    var l = el('label', 'sy-label', nome), i = el('input'); l.htmlFor = id; i.id = id; i.type = tipo; i.autocomplete = completa; i.required = true;
    if (completa === 'one-time-code') { i.inputMode = 'numeric'; i.dir = 'ltr';   /* niente maxLength: tagliava i codici incollati con uno spazio */ }
    return [l, i];
  }
  function elimina() {
    var box = $('bvaDelete'); if (occupato || !box) return;
    box.textContent = ''; var lic = stato && stato.license, f = el('form'); f.noValidate = true; f.id = 'bvaDelForm';
    [t.delIntro, lic && lic.type !== 'permanent' && lic.type !== 'lifetime' ? t.delSub : null, lic && (lic.type === 'permanent' || lic.type === 'lifetime') ? t.delLife : null, t.delKeep]
      .forEach(function (x) { if (x) f.appendChild(el('p', 'bva-testo', x)); });
    if (passo === 2) f.appendChild(el('p', 'bva-testo bva-forte', t.delCodeIntro));
    var c = passo === 1 ? campo('bvaPw', t.delPw, 'password', 'current-password') : campo('bvaCode', t.delCode, 'text', 'one-time-code');
    f.appendChild(c[0]); f.appendChild(c[1]);
    var m = el('div', 'bva-msg err'); m.id = 'bvaDelMsg'; m.setAttribute('role', 'alert'); f.appendChild(m);
    var b = el('button', 'btn ' + (passo === 1 ? 'btn-secondary' : 'btn-primary sy-danger-btn'), passo === 1 ? t.delSend : t.delGo); b.type = 'submit'; b.id = 'bvaDelBtn'; f.appendChild(b);
    if (passo === 2) { [[t.delAgain, false], [t.delCancel, true]].forEach(function (y) { var a = el('button', 'btn btn-secondary', y[0]); a.type = 'button'; a.id = y[1] ? 'bvaDelNo' : 'bvaDelAgain'; a.addEventListener('click', function () { passo = 1; ricorda(0); elimina(); if (!y[1]) $('bvaPw').focus(); }); f.appendChild(a); }); }
    box.appendChild(f);
    f.addEventListener('submit', function (ev) {
      ev.preventDefault(); var v = c[1].value.trim(); if (!v) { c[1].focus(); return; }
      occupato = true; b.disabled = true; m.textContent = ''; var s = sessione();
      chiama(passo === 1 ? '/account/delete-request' : '/account/delete-confirm', passo === 1 ? { session_token: s.session_token, password: c[1].value, lang: lingua() } : { session_token: s.session_token, code: v }).then(function (r) {
        occupato = false; b.disabled = false;
        if (r.d.deleted === true) { finito(r.d); return; }
        if (r.stato === 200 && r.d.code_sent === true) { passo = 2; ricorda(r.d.minutes || 15); elimina(); $('bvaCode').focus(); return; }
        if (r.stato === 401) { fuori(); location.href = 'login.html'; return; }
        var k = ERR[r.d.error_code] || (passo === 1 ? 'eMail' : 'eNot');
        if (r.d.error_code === 'code_expired') { passo = 1; ricorda(0); elimina(); $('bvaDelMsg').textContent = t[k]; } else { m.textContent = t[k]; c[1].select(); }
      }).catch(function () { occupato = false; b.disabled = false; m.textContent = passo === 1 ? t.eMail : t.eNet; });
    });
  }
  function finito(d) {
    ricorda(0); fuori(); document.title = 'BurgTV';
    var main = document.querySelector('.main'); main.textContent = '';
    var box = el('div', 'info-card'); box.id = 'bvaDone'; box.tabIndex = -1; box.setAttribute('role', 'status');
    box.appendChild(el('h1', 'page-title', t.delDone));
    // niente mezze verita': "disdetto" solo se Stripe l'ha confermato, altrimenti si dice che lo si sta finendo
    if (d.subscription_canceled) box.appendChild(el('p', 'bva-testo', t.delDoneSub));
    if (d.subscription_pending) box.appendChild(el('p', 'bva-testo', t.delDonePending));
    else box.appendChild(el('p', 'bva-testo', d.receipt_sent ? t.delDoneMail : t.delDoneNoMail));
    var a = el('a', 'btn btn-primary', t.home); a.href = 'https://burgtv.com/'; box.appendChild(a); main.appendChild(box); box.focus();
  }

  var css = el('style'); css.textContent = '.bva-piano{display:flex;gap:10px;align-items:flex-start;padding:12px;margin-bottom:8px;border:1px solid var(--border);border-radius:10px;cursor:pointer}.bva-piano:has(input:checked){border-color:var(--accent-light)}.bva-piano input,form.info-card .bva-piano input{width:18px;height:18px;margin-top:2px;flex:none;padding:0}.bva-piano span{display:block}.bva-nota{font-size:13px;color:var(--text-secondary);line-height:1.5;margin-top:4px}.bva-nota a{color:var(--accent-light)}.bva-testo{font-size:14px;color:var(--text-secondary);line-height:1.6;margin-bottom:10px}.bva-forte{color:var(--text);font-weight:600}.bva-msg{font-size:14px;line-height:1.5;min-height:20px;margin:8px 0}.bva-msg.err{color:#fca5a5}#bvaDelForm input{width:100%;padding:12px 14px;background:transparent;border:1px solid var(--border);border-radius:10px;color:var(--text);font:inherit;font-size:16px}#bvaDelForm .btn{margin-top:8px}#bvaDone{outline:none;margin-top:24px}#bvaDone .btn{text-decoration:none}';
  document.head.appendChild(css);
  /** Chiamata da account.html a ogni caricamento e a ogni cambio di lingua. */
  window.BVAccount = { mostra: function (s) { stato = s || stato; t = TESTI.per(lingua()); acquisto(); if (!$('bvaDelForm') || !$('bvaDelForm').contains(document.activeElement)) elimina(); } };
})();
