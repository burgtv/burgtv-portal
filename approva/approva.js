"use strict";
// Pagina /approva: "Accedi dal telefono" (docs/accedi-dal-telefono/PROGETTO.md v4, pacchetto server 15).
// La TV mostra un QR app.burgtv.com/approva#c=<codice>&k=<chiave della TV>. Qui: si controlla che chiave e codice
// tornino (codeOf), si mostra il numero di controllo calcolato QUI, si accede all'account (sessione del portale se c'e',
// altrimenti email+password con Turnstile) e si approva. La password va solo al server BurgTV, mai alla TV.
// Nessun prezzo, link di acquisto o invito a pagare in questa pagina (vale per tutte le varianti della TV).
// PRIMA di tutto: il frammento si legge in memoria e si toglie dall'indirizzo (cronologia, preferiti).
var BV_FRAG = { c: null, k: null };
try {
  var h0 = new URLSearchParams(location.hash.slice(1));
  BV_FRAG.c = h0.get("c"); BV_FRAG.k = h0.get("k");
  if (location.hash) history.replaceState(null, "", location.pathname + location.search);
} catch (_) {}

document.addEventListener("DOMContentLoaded", function () {
  const $ = (id) => document.getElementById(id);
  const T = window.BV_APPROVA_T || {};
  const LANGS = Object.keys(T);
  let lang = (() => {
    try { const s = localStorage.getItem("lang") || localStorage.getItem("preferredLang"); if (s && T[s]) return s; } catch (_) {}
    const n = (navigator.language || "it").slice(0, 2).toLowerCase(); return T[n] ? n : "it";
  })();
  const t = (k, map) => { let s = (T[lang] && T[lang][k]) || (T.it && T.it[k]) || k; if (map) for (const m in map) s = s.split(m).join(map[m]); return s; };
  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = t("pageTitle");
    document.querySelectorAll("[data-t]").forEach((el) => { el.textContent = t(el.dataset.t); });
    $("lang").value = lang;
    renderNoAccount(); if (situationData) renderSituation(); if (tvInfo) renderTv();
  }
  $("lang").addEventListener("change", () => { lang = $("lang").value; try { localStorage.setItem("lang", lang); localStorage.setItem("preferredLang", lang); } catch (_) {} applyLang(); });

  const API = /(^|\.)burgtv\.com$/.test(location.hostname) ? "https://api.burgtv.com/functions/v1" : location.origin + "/functions/v1";
  function msg(el, cls, text) { el.innerHTML = ""; if (!text) return; const d = document.createElement("div"); d.className = "msg " + cls; d.textContent = text; el.appendChild(d); }
  async function api(path, body) {
    let r;
    try { r = await fetch(API + "/" + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), credentials: "omit", referrerPolicy: "no-referrer" }); }
    catch (_) { return { status: 0, body: null }; }
    let b = null; try { b = await r.json(); } catch (_) {}
    return { status: r.status, body: b };
  }

  // ---------- controllo della chiave della TV (copia di server/pair_crypto.ts, come /collega) ----------
  const te = new TextEncoder();
  const P = 0xffffffff00000001000000000000000000000000ffffffffffffffffffffffffn;
  const B = 0x5ac635d8aa3a93e7b3ebbd55769886bc651d06b0cc53b0f63bce3c3e27d2604bn;
  function b64uDecode(s) {
    if (!/^[A-Za-z0-9_-]*$/.test(s) || s.length % 4 === 1) throw new Error("b64");
    const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4));
    const out = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out;
  }
  function onCurve(raw) {
    if (raw.length !== 65 || raw[0] !== 4) return false;
    const big = (a) => a.reduce((n, b) => (n << 8n) | BigInt(b), 0n);
    const x = big(raw.subarray(1, 33)), y = big(raw.subarray(33, 65));
    if (x >= P || y >= P) return false;
    const m = (n) => ((n % P) + P) % P;
    return m(y * y) === m(x * x * x - 3n * x + B);
  }
  async function sasOf(pub) {
    const h = new Uint8Array(await crypto.subtle.digest("SHA-256", b64uDecode(pub)));
    const n = ((h[0] << 24) >>> 0) + (h[1] << 16) + (h[2] << 8) + h[3];
    const s = String(n % 1000000).padStart(6, "0"); return s.slice(0, 3) + " " + s.slice(3);
  }
  const ALPH = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
  async function codeOf(pub) {
    let block = new Uint8Array(await crypto.subtle.digest("SHA-256", new Uint8Array([...te.encode("BTVPAIR1|code|"), ...b64uDecode(pub)])));
    let out = "";
    for (;;) {
      for (const b of block) if (b < 248 && out.length < 6) out += ALPH[b % 31];
      if (out.length === 6) return out;
      block = new Uint8Array(await crypto.subtle.digest("SHA-256", block));
    }
  }
  const norm = (s) => { const c = String(s || "").toUpperCase().replace(/[\s-]/g, ""); return c.length === 6 && [...c].every((ch) => ALPH.includes(ch)) ? c : null; };
  const mask = (e) => { const [u, d] = String(e || "").split("@"); return u ? u.slice(0, 1) + "***" + (u.length > 1 ? u.slice(-1) : "") + "@" + (d || "") : ""; };

  // ---------- stato ----------
  let approved = false;
  let code = null, tvInfo = null, approvalToken = null, sessionToken = null, situationData = null, pollTimer = null;
  const portal = (() => { try { const s = localStorage.getItem("session_token"), e = localStorage.getItem("user_email"); return s && e ? { s, e } : null; } catch (_) { return null; } })();
  const isPlay = () => tvInfo && tvInfo.tv && tvInfo.tv.variant === "play";
  function renderNoAccount() {
    const el = $("noAccount"); el.innerHTML = "";
    if (isPlay()) { el.textContent = t("noAccountPlay"); return; }   // variante Play: solo testo, nessun link
    const txt = t("noAccount"), i = txt.indexOf("app.burgtv.com");
    if (i < 0) { el.textContent = txt; return; }
    el.append(txt.slice(0, i)); const a = document.createElement("a"); a.href = "/register.html"; a.textContent = "app.burgtv.com"; el.append(a, txt.slice(i + 14));
  }
  function country(cc) {
    if (!cc) return "";
    try { return new Intl.DisplayNames([lang], { type: "region" }).of(cc) || cc; } catch (_) { return cc; }
  }
  function renderTv() {
    const tv = tvInfo.tv || {};
    $("tvName").textContent = tv.name || "";          // testo, mai HTML
    $("tvModel").textContent = tv.model || "";
    $("tvCountry").textContent = country(tv.country);
    $("tvCountry").classList.toggle("hidden", !tv.country); $("tvCountryL").classList.toggle("hidden", !tv.country);
    const w = $("netWarn");
    if (tv.same_network === false) { w.textContent = t("diffNet", { "%c": country(tv.country) || "?" }); w.classList.remove("hidden"); } else w.classList.add("hidden");
  }
  function errText(r) {
    const e = r.body && r.body.error;
    if (r.status === 0 || r.status >= 500) return t("net");
    if (r.status === 404) return t("badCode");
    if (r.status === 429) return t(e === "too_many_approvals" ? "tooManyApprovals" : "tooMany");
    if (e === "wrong_credentials" || e === "wrong_password") return t("wrongPw");
    if (e === "turnstile_failed") return t("verify");
    if (e === "account_banned") return t("banned");
    if (e === "device_banned") return t("devBlocked");
    if (e === "device_in_other_account") return t("blocked");
    if (e === "already_approved") return t("approved2");
    if (e === "session_invalid") return t("sessionGone");
    if (e === "not_your_device" || e === "replace_required") return t("pickOne");
    if (e === "reauth_required") return t("replacePw");
    if (e === "wrong_state") return t("wrongState");
    return t("server");
  }

  // ---------- 1. codice ----------
  async function useCode() {
    msg($("codeMsg"), "", "");
    code = norm($("code").value);
    if (!code) { msg($("codeMsg"), "err", t("badCode")); return; }
    $("btnCode").disabled = true;
    const r = await api("pair/info", { c: code });
    if (r.status !== 200 || !r.body) { msg($("codeMsg"), "err", errText(r)); $("btnCode").disabled = false; return; }
    if (!(r.body.wants || []).includes("login")) {   // codice di un collegamento playlist o sincronizzazione
      location.replace("/collega#c=" + encodeURIComponent(code) + (BV_FRAG.k ? "&k=" + encodeURIComponent(BV_FRAG.k) : "")); return;
    }
    const key = BV_FRAG.k || r.body.pubkey;
    let ok = false;
    try { ok = (!BV_FRAG.k || BV_FRAG.k === r.body.pubkey) && onCurve(b64uDecode(key)) && (await codeOf(key)) === code; } catch (_) {}
    if (!ok) { msg($("codeMsg"), "err", t("keyMismatch")); $("btnCode").disabled = false; return; }
    tvInfo = r.body;
    $("sas").textContent = await sasOf(key);
    $("stepCode").classList.add("hidden"); $("stepTv").classList.remove("hidden");
    renderTv(); renderNoAccount();
    $("btnDenyTv").classList.remove("hidden");
    // codice scritto a mano: si va avanti solo dopo "Il numero e' uguale" (con il QR la chiave e' gia' certa)
    if (BV_FRAG.k) showLogin(); else { $("btnSame").classList.remove("hidden"); $("btnSame").onclick = () => { $("btnSame").classList.add("hidden"); showLogin(); }; }
  }
  $("btnCode").addEventListener("click", useCode);
  $("code").addEventListener("keydown", (e) => { if (e.key === "Enter") useCode(); });

  // ---------- 2. accesso ----------
  function showLogin() {
    $("stepLogin").classList.remove("hidden");
    if (portal) { $("asWho").textContent = mask(portal.e); $("btnAs").textContent = t("continue", { "%e": mask(portal.e) }); $("asBox").classList.remove("hidden"); }
    else $("loginForm").classList.remove("hidden");
  }
  $("btnOther").addEventListener("click", () => { $("asBox").classList.add("hidden"); $("loginForm").classList.remove("hidden"); });
  $("btnAs").addEventListener("click", async () => {
    $("btnAs").disabled = true;
    const r = await api("pair/preview", { c: code, session_token: portal.s });
    $("btnAs").disabled = false;
    if (r.status === 401) { $("asBox").classList.add("hidden"); $("loginForm").classList.remove("hidden"); msg($("loginMsg"), "info", t("sessionGone")); return; }
    if (r.status !== 200) { msg($("loginMsg"), "err", errText(r)); return; }
    sessionToken = portal.s; approvalToken = null; showSituation(r.body);
  });
  $("loginForm").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    msg($("loginMsg"), "", "");
    const email = $("email").value.trim(), password = $("password").value;
    if (!email || !password) return;
    $("btnLogin").disabled = true;
    const tok = window.BVTS ? await window.BVTS.token() : null;
    const r = await api("pair/preview", { c: code, email, password, ...(tok ? { turnstile_token: tok } : {}) });
    if (window.BVTS) window.BVTS.consume();
    $("btnLogin").disabled = false;
    if (r.status !== 200) { msg($("loginMsg"), "err", errText(r)); return; }
    $("password").value = "";                       // la password non resta nella pagina
    approvalToken = r.body.approval_token || null; sessionToken = null; showSituation(r.body);
  });

  // ---------- 3. conferma ----------
  function showSituation(p) {
    situationData = p;
    $("stepLogin").classList.add("hidden"); $("stepConfirm").classList.remove("hidden");
    renderSituation();
    // pulsante attivo dopo 1,5 s: mai un'approvazione con un tocco distratto
    $("btnApprove").disabled = true; setTimeout(() => { $("btnApprove").disabled = !!(situationData.device_blocked || situationData.blocked_other_account); }, 1500);
  }
  function renderSituation() {
    const p = situationData, box = $("situation"); box.innerHTML = "";
    $("accWho").textContent = (p.account && p.account.email_masked) || "";
    const line = (cls, text) => { const d = document.createElement("div"); d.className = "msg " + cls; d.textContent = text; box.appendChild(d); };
    const st = p.license && p.license.state;
    if (st === "active") line("ok", t("stActive")); else if (st === "past_due") line("info", t("stPastDue"));
    else if (st === "expired" || st === "trial_expired") { line("info", t("stExpired")); line("info", t("stNone")); } else line("info", t("stNone"));
    if (p.premium_only_on_iphone) line("info", t("iphone"));
    if (p.seat && st && (st === "active" || st === "past_due")) line("info", t("seats", { "%u": String(p.seat.used), "%m": String(p.seat.max) }));
    if (p.seat && p.seat.already) line("ok", t("already"));
    if (p.moves_from_other_account) line("info", t("moves"));
    if (p.blocked_other_account) line("err", t("blocked"));
    if (p.device_blocked) line("err", t("devBlocked"));
    const dv = $("devices"); dv.innerHTML = "";
    const need = p.seat && p.seat.needs_replace && Array.isArray(p.devices);
    dv.classList.toggle("hidden", !need); $("pwBox").classList.toggle("hidden", !(need && !p.password_fresh));
    if (need) {
      const h = document.createElement("p"); h.textContent = t("full"); dv.appendChild(h);
      for (const d of p.devices) {                     // nessuno scelto all'inizio
        const row = document.createElement("label"); row.className = "dev";
        const r = document.createElement("input"); r.type = "radio"; r.name = "rep"; r.value = d.device_id;
        const s = document.createElement("span"); s.textContent = (d.name || d.device_id) + (d.model ? " · " + d.model : "");
        const sm = document.createElement("small"); sm.textContent = d.last_active ? t("lastUse", { "%d": new Date(d.last_active).toLocaleDateString(lang) }) : "";
        s.appendChild(sm); row.append(r, s); dv.appendChild(row);
      }
    }
  }
  $("btnApprove").addEventListener("click", async () => {
    msg($("confirmMsg"), "", "");
    const body = { c: code, confirm: true, ...(approvalToken ? { approval_token: approvalToken } : { session_token: sessionToken }) };
    if (situationData.seat && situationData.seat.needs_replace) {
      const sel = document.querySelector('input[name="rep"]:checked');
      if (!sel) { msg($("confirmMsg"), "err", t("pickOne")); return; }
      body.replace_device_id = sel.value;
      if (!situationData.password_fresh) body.password = $("pw2").value;
    }
    $("btnApprove").disabled = true;
    const r = await api("pair/approve", body);
    $("pw2").value = "";
    if (r.status !== 200) {
      const e = r.body && r.body.error;
      // R-TV W-3: la password serve (non piu' recente): campo visibile e la si chiede
      if (e === "reauth_required") { situationData.password_fresh = false; renderSituation(); }
      // R-TV W-4: posti cambiati nel frattempo: elenco aggiornato dalla risposta del server
      if (e === "replace_required" && r.body.devices) { situationData = Object.assign({}, situationData, r.body); renderSituation(); }
      msg($("confirmMsg"), "err", errText(r)); $("btnApprove").disabled = false; return;
    }
    approved = true; done("info", t("working")); follow();
  });
  $("btnDenyTv").addEventListener("click", () => $("btnDeny").click());
  $("btnDeny").addEventListener("click", async () => {
    const r = await api("pair/deny", { c: code });
    done(r.status === 200 ? "info" : "err", r.status === 200 ? t("denied") : errText(r));
  });
  function done(cls, text) {
    ["stepCode", "stepTv", "stepLogin", "stepConfirm"].forEach((id) => $(id).classList.add("hidden"));
    $("stepDone").classList.remove("hidden"); msg($("doneMsg"), cls, text);
  }
  // ---------- 4. esito (pair/info ogni 3 s) ----------
  function follow() {
    clearInterval(pollTimer);
    pollTimer = setInterval(async () => {
      const r = await api("pair/info", { c: code });
      // R-TV W-4 (caso 22): approvata ma la TV non ha ritirato entro 2 minuti
      if (r.status === 404) { clearInterval(pollTimer); done("err", t(approved ? "tvNoAnswer" : "expired")); return; }
      if (r.status !== 200 || !r.body) return;
      if (r.body.status === "accepted") {
        clearInterval(pollTimer);
        const premium = situationData && situationData.license && (situationData.license.state === "active" || situationData.license.state === "past_due");
        done("ok", t(premium ? "done" : "doneNoPremium"));
      } else if (r.body.status === "opened" && r.body.reason === "tv_failed") {
        clearInterval(pollTimer); done("err", t("tvFailed"));
      }
    }, 3000);
  }

  // ---------- avvio ----------
  applyLang();
  if (!(window.crypto && crypto.subtle && typeof BigInt === "function")) { msg($("codeMsg"), "err", t("noCrypto")); $("btnCode").disabled = true; return; }
  window.addEventListener("hashchange", () => location.reload());
  window.addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); });
  if (BV_FRAG.c) { $("code").value = BV_FRAG.c; useCode(); }
});
