/* BurgTV · Account: "TV collegate dal telefono" (pacchetto server 15, PROGETTO accedi-dal-telefono v4).
 * Elenco delle TV entrate approvando un QR dal telefono (account/tv-sessions) e "Togli" / "Togli tutte"
 * (account/tv-revoke, con la password: la TV perde subito la sessione e il posto). La sezione resta nascosta se il
 * server non ha ancora la rotta (pacchetto 15 non installato) o se non c'e' nessuna TV. Testi in 11 lingue.
 */
(function () {
  'use strict';
  var API = /(^|\.)burgtv\.com$/.test(location.hostname) ? 'https://api.burgtv.com/functions/v1' : location.origin + '/functions/v1';
  var T = {
    it: { title: 'TV collegate dal telefono', intro: 'TV entrate nel tuo account approvando un QR dal telefono. Se non riconosci una TV, toglila e cambia la password.', remove: 'Togli', all: 'Togli tutte', pw: 'Password dell\'account', cancel: 'Annulla', confirm: 'Togli', since: 'collegata il %d', last: 'ultimo uso %d', done: 'TV tolta: non ha piu\' accesso al tuo account.', wrong: 'Password non corretta.', many: 'Troppi tentativi. Riprova tra qualche minuto.', err: 'Operazione non riuscita. Riprova.' },
    en: { title: 'TVs signed in from your phone', intro: 'TVs that joined your account by approving a QR code on your phone. If you do not recognise a TV, remove it and change your password.', remove: 'Remove', all: 'Remove all', pw: 'Account password', cancel: 'Cancel', confirm: 'Remove', since: 'linked on %d', last: 'last used %d', done: 'TV removed: it no longer has access to your account.', wrong: 'Incorrect password.', many: 'Too many attempts. Try again in a few minutes.', err: 'Something went wrong. Try again.' },
    de: { title: 'Per Smartphone angemeldete Fernseher', intro: 'Fernseher, die per QR-Code auf dem Smartphone deinem Konto hinzugefügt wurden. Wenn du einen nicht erkennst, entferne ihn und ändere dein Passwort.', remove: 'Entfernen', all: 'Alle entfernen', pw: 'Passwort des Kontos', cancel: 'Abbrechen', confirm: 'Entfernen', since: 'verbunden am %d', last: 'zuletzt genutzt %d', done: 'Fernseher entfernt: Er hat keinen Zugriff mehr auf dein Konto.', wrong: 'Falsches Passwort.', many: 'Zu viele Versuche. Versuche es in ein paar Minuten erneut.', err: 'Das hat nicht geklappt. Versuche es erneut.' },
    es: { title: 'TV conectadas desde el móvil', intro: 'TV que entraron en tu cuenta aprobando un QR desde el móvil. Si no reconoces una TV, quítala y cambia la contraseña.', remove: 'Quitar', all: 'Quitar todas', pw: 'Contraseña de la cuenta', cancel: 'Cancelar', confirm: 'Quitar', since: 'conectada el %d', last: 'último uso %d', done: 'TV quitada: ya no tiene acceso a tu cuenta.', wrong: 'Contraseña incorrecta.', many: 'Demasiados intentos. Inténtalo en unos minutos.', err: 'No se ha podido completar. Inténtalo de nuevo.' },
    fr: { title: 'TV connectées depuis le téléphone', intro: 'TV ajoutées à votre compte en approuvant un QR code sur votre téléphone. Si vous ne reconnaissez pas une TV, retirez-la et changez votre mot de passe.', remove: 'Retirer', all: 'Tout retirer', pw: 'Mot de passe du compte', cancel: 'Annuler', confirm: 'Retirer', since: 'connectée le %d', last: 'dernière utilisation %d', done: 'TV retirée : elle n\'a plus accès à votre compte.', wrong: 'Mot de passe incorrect.', many: 'Trop de tentatives. Réessayez dans quelques minutes.', err: 'L\'opération a échoué. Réessayez.' },
    pt: { title: 'TVs conectadas pelo celular', intro: 'TVs que entraram na sua conta aprovando um QR pelo celular. Se não reconhecer uma TV, remova-a e troque a senha.', remove: 'Remover', all: 'Remover todas', pw: 'Senha da conta', cancel: 'Cancelar', confirm: 'Remover', since: 'conectada em %d', last: 'último uso %d', done: 'TV removida: ela não tem mais acesso à sua conta.', wrong: 'Senha incorreta.', many: 'Muitas tentativas. Tente de novo em alguns minutos.', err: 'Não foi possível concluir. Tente de novo.' },
    tr: { title: 'Telefondan bağlanan TV\'ler', intro: 'Telefonda bir QR onaylanarak hesabına giren TV\'ler. Tanımadığın bir TV varsa kaldır ve şifreni değiştir.', remove: 'Kaldır', all: 'Tümünü kaldır', pw: 'Hesap şifresi', cancel: 'İptal', confirm: 'Kaldır', since: '%d tarihinde bağlandı', last: 'son kullanım %d', done: 'TV kaldırıldı: artık hesabına erişimi yok.', wrong: 'Şifre yanlış.', many: 'Çok fazla deneme. Birkaç dakika sonra tekrar dene.', err: 'İşlem başarısız. Tekrar dene.' },
    nl: { title: 'Tv\'s ingelogd via je telefoon', intro: 'Tv\'s die aan je account zijn toegevoegd door een QR-code op je telefoon goed te keuren. Herken je een tv niet, verwijder hem dan en wijzig je wachtwoord.', remove: 'Verwijderen', all: 'Alle verwijderen', pw: 'Wachtwoord van het account', cancel: 'Annuleren', confirm: 'Verwijderen', since: 'gekoppeld op %d', last: 'laatst gebruikt %d', done: 'Tv verwijderd: hij heeft geen toegang meer tot je account.', wrong: 'Onjuist wachtwoord.', many: 'Te veel pogingen. Probeer het over een paar minuten opnieuw.', err: 'Dat is niet gelukt. Probeer het opnieuw.' },
    pl: { title: 'Telewizory zalogowane telefonem', intro: 'Telewizory dodane do konta przez zatwierdzenie kodu QR na telefonie. Jeśli nie rozpoznajesz telewizora, usuń go i zmień hasło.', remove: 'Usuń', all: 'Usuń wszystkie', pw: 'Hasło konta', cancel: 'Anuluj', confirm: 'Usuń', since: 'połączony %d', last: 'ostatnio używany %d', done: 'Telewizor usunięty: nie ma już dostępu do Twojego konta.', wrong: 'Nieprawidłowe hasło.', many: 'Zbyt wiele prób. Spróbuj za kilka minut.', err: 'Nie udało się. Spróbuj ponownie.' },
    ru: { title: 'Телевизоры, подключённые с телефона', intro: 'Телевизоры, вошедшие в ваш аккаунт после подтверждения QR-кода на телефоне. Если вы не узнаёте телевизор, удалите его и смените пароль.', remove: 'Удалить', all: 'Удалить все', pw: 'Пароль аккаунта', cancel: 'Отмена', confirm: 'Удалить', since: 'подключён %d', last: 'последнее использование %d', done: 'Телевизор удалён: у него больше нет доступа к вашему аккаунту.', wrong: 'Неверный пароль.', many: 'Слишком много попыток. Повторите через несколько минут.', err: 'Не удалось выполнить. Попробуйте ещё раз.' },
    ar: { title: 'أجهزة تلفزيون دخلت من الهاتف', intro: 'أجهزة تلفزيون دخلت حسابك بالموافقة على رمز QR من الهاتف. إذا لم تتعرّف على أحدها فأزِله وغيّر كلمة المرور.', remove: 'إزالة', all: 'إزالة الكل', pw: 'كلمة مرور الحساب', cancel: 'إلغاء', confirm: 'إزالة', since: 'مرتبط منذ %d', last: 'آخر استخدام %d', done: 'تمت إزالة التلفزيون: لم يعد لديه وصول إلى حسابك.', wrong: 'كلمة المرور غير صحيحة.', many: 'محاولات كثيرة جدًا. حاول بعد بضع دقائق.', err: 'تعذّر إتمام العملية. حاول مرة أخرى.' }
  };
  function $(id) { return document.getElementById(id); }
  function lang() { var l = document.documentElement.lang; return T[l] ? l : 'it'; }
  function t(k) { return T[lang()][k] || T.it[k]; }
  function day(s) { try { return new Date(s).toLocaleDateString(lang()); } catch (e) { return ''; } }
  var tvs = [], target = null;
  function token() { try { return localStorage.getItem('session_token'); } catch (e) { return null; } }
  function post(path, body) {
    return fetch(API + '/' + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), credentials: 'omit' })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (b) { return { status: r.status, body: b }; }); })
      .catch(function () { return { status: 0, body: {} }; });
  }
  function render() {
    var sec = $('tvsSection'); if (!sec) return;
    sec.style.display = tvs.length ? '' : 'none';
    $('tvsTitle').textContent = t('title'); $('tvsIntro').textContent = t('intro');
    $('tvsPwLabel').textContent = t('pw'); $('tvsCancel').textContent = t('cancel'); $('tvsConfirm').textContent = t('confirm');
    $('tvsAll').textContent = t('all'); $('tvsAll').style.display = tvs.length > 1 ? '' : 'none';
    var list = $('tvsList'); list.innerHTML = '';
    tvs.forEach(function (tv) {
      var row = document.createElement('div'); row.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-top:1px solid var(--border)';
      var info = document.createElement('div');
      var name = document.createElement('div'); name.style.fontWeight = '600'; name.textContent = (tv.device_name || 'TV') + (tv.device_model ? ' · ' + tv.device_model : '');
      var sub = document.createElement('div'); sub.style.cssText = 'font-size:13px;color:var(--text-secondary)';
      sub.textContent = t('since').replace('%d', day(tv.activated_at)) + (tv.last_used_at ? ' · ' + t('last').replace('%d', day(tv.last_used_at)) : '');
      info.appendChild(name); info.appendChild(sub);
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-secondary'; b.style.cssText = 'margin:0;width:auto;padding:8px 14px'; b.textContent = t('remove');
      b.addEventListener('click', function () { ask({ device_id: tv.device_id }); });
      row.appendChild(info); row.appendChild(b); list.appendChild(row);
    });
  }
  function ask(what) { target = what; $('tvsMsg').textContent = ''; $('tvsPw').value = ''; $('tvsAsk').style.display = ''; $('tvsPw').focus(); }
  function load() {
    var s = token(); if (!s) return;
    post('account/tv-sessions', { session_token: s }).then(function (r) {
      tvs = r.status === 200 && r.body && Array.isArray(r.body.tvs) ? r.body.tvs : [];   // 404 = server senza pacchetto 15: sezione nascosta
      render();
    });
  }
  function init() {
    if (!$('tvsSection')) return;
    $('tvsCancel').addEventListener('click', function () { $('tvsAsk').style.display = 'none'; target = null; });
    $('tvsAll').addEventListener('click', function () { ask({ all: true }); });
    $('tvsConfirm').addEventListener('click', function () {
      if (!target) return;
      var body = Object.assign({ session_token: token(), password: $('tvsPw').value }, target);
      $('tvsConfirm').disabled = true;
      post('account/tv-revoke', body).then(function (r) {
        $('tvsConfirm').disabled = false; $('tvsPw').value = '';
        if (r.status === 200) { $('tvsAsk').style.display = 'none'; target = null; $('tvsMsg').textContent = t('done'); load(); }
        else $('tvsMsg').textContent = r.status === 403 ? t('wrong') : r.status === 429 ? t('many') : t('err');
      });
    });
    new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    load();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
