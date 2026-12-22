/* BurgTV · codice di forgot-password.html (22/12/2026: spostato qui senza cambiarlo, per la CSP senza 'unsafe-inline') */
const FP_DICT = {
  it: { back:'Indietro', title:'Password dimenticata', desc1:"Inserisci la tua email per ricevere un codice di verifica.", desc2:"Abbiamo inviato un codice a 6 cifre alla tua email.", desc3:"Scegli una nuova password sicura.", title2:'Inserisci il codice', title3:'Nuova password', email:'Email', sendCode:'Invia codice', otpLabel:'Codice a 6 cifre', verify:'Verifica', resendQ:'Non hai ricevuto il codice?', resendLink:'Invia di nuovo', newPwd:'Nuova password', confirmPwd:'Conferma password', savePwd:'Salva password', backToLogin:'Torna al login', errSend:'Errore nell\'invio del codice', errConn:'Errore di connessione', resent:'Codice inviato di nuovo.', otpLen:'Il codice deve avere 6 cifre', otpInvalid:'Codice non valido o scaduto', pwdShort:'La password deve avere almeno 8 caratteri', pwdMatch:'Le password non corrispondono', pwdOk:'Password aggiornata. Ti riportiamo all\'accesso...', errSave:'Errore nel salvataggio', errVerify:'Verifica di sicurezza non completata. Attendi qualche secondo e riprova.', backAria:'Torna a burgtv.com' },
  en: { back:'Back', title:'Forgot Password', desc1:"Enter your email to receive a verification code.", desc2:"We sent a 6-digit code to your email.", desc3:"Choose a new secure password.", title2:'Enter Code', title3:'New Password', email:'Email', sendCode:'Send code', otpLabel:'6-digit code', verify:'Verify', resendQ:"Didn't receive the code?", resendLink:'Send again', newPwd:'New password', confirmPwd:'Confirm password', savePwd:'Save password', backToLogin:'Back to login', errSend:'Could not send the code', errConn:'Connection error', resent:'Code sent again.', otpLen:'The code must have 6 digits', otpInvalid:'Invalid or expired code', pwdShort:'Password must be at least 8 characters', pwdMatch:'Passwords do not match', pwdOk:'Password updated. Taking you back to sign in...', errSave:'Could not save', errVerify:'Security check not completed. Wait a few seconds and try again.', backAria:'Back to burgtv.com' },
  de: { back:'Zurück', title:'Passwort vergessen', title2:'Code eingeben', title3:'Neues Passwort', email:'E-Mail', sendCode:'Code senden', otpLabel:'6-stelliger Code', verify:'Verifizieren', resendQ:'Code nicht erhalten?', resendLink:'Erneut senden', newPwd:'Neues Passwort', confirmPwd:'Passwort bestätigen', savePwd:'Passwort speichern', backToLogin:'Zurück zur Anmeldung', errSend:'Der Code konnte nicht gesendet werden', errConn:'Verbindungsfehler', resent:'Code erneut gesendet.', otpLen:'Der Code muss 6 Ziffern haben', otpInvalid:'Code ungültig oder abgelaufen', pwdShort:'Das Passwort muss mindestens 8 Zeichen haben', pwdMatch:'Die Passwörter stimmen nicht überein', pwdOk:'Passwort aktualisiert. Du wirst zur Anmeldung weitergeleitet...', errSave:'Speichern fehlgeschlagen', errVerify:'Sicherheitsprüfung nicht abgeschlossen. Warte ein paar Sekunden und versuche es erneut.', backAria:'Zurück zu burgtv.com', desc1:'Gib deine E-Mail-Adresse ein, um einen Bestätigungscode zu erhalten.', desc2:'Wir haben einen 6-stelligen Code an deine E-Mail-Adresse gesendet.', desc3:'Wähle ein neues, sicheres Passwort.' },
  es: { back:'Atrás', title:'Contraseña olvidada', desc3:"Elige una nueva contraseña segura.", title2:'Introduce el código', title3:'Nueva contraseña', email:'Correo', sendCode:'Enviar código', otpLabel:'Código de 6 dígitos', verify:'Verificar', resendQ:'¿No recibiste el código?', resendLink:'Enviar de nuevo', newPwd:'Nueva contraseña', confirmPwd:'Confirmar contraseña', savePwd:'Guardar contraseña', backToLogin:'Volver a iniciar sesión', errSend:'No se ha podido enviar el código', errConn:'Error de conexión', resent:'Código enviado de nuevo.', otpLen:'El código debe tener 6 dígitos', otpInvalid:'Código no válido o caducado', pwdShort:'La contraseña debe tener al menos 8 caracteres', pwdMatch:'Las contraseñas no coinciden', pwdOk:'Contraseña actualizada. Volviendo al inicio de sesión...', errSave:'No se ha podido guardar', errVerify:'La verificación de seguridad no se ha completado. Espera unos segundos e inténtalo de nuevo.', backAria:'Volver a burgtv.com', desc1:'Introduce tu correo para recibir un código de verificación.', desc2:'Hemos enviado un código de 6 dígitos a tu correo.' },
  fr: { back:'Retour', title:'Mot de passe oublié', desc3:"Choisissez un nouveau mot de passe sécurisé.", title2:'Saisir le code', title3:'Nouveau mot de passe', email:'E-mail', sendCode:'Envoyer le code', otpLabel:'Code à 6 chiffres', verify:'Vérifier', resendLink:'Renvoyer', newPwd:'Nouveau mot de passe', confirmPwd:'Confirmer mot de passe', savePwd:'Enregistrer le mot de passe', backToLogin:'Retour à la connexion', errSend:'Impossible d\'envoyer le code', errConn:'Erreur de connexion', resent:'Code renvoyé.', otpLen:'Le code doit comporter 6 chiffres', otpInvalid:'Code invalide ou expiré', pwdShort:'Le mot de passe doit comporter au moins 8 caractères', pwdMatch:'Les mots de passe ne correspondent pas', pwdOk:'Mot de passe mis à jour. Retour à la connexion...', errSave:'Impossible d\'enregistrer', errVerify:'Vérification de sécurité non terminée. Patientez quelques secondes et réessayez.', backAria:'Retour à burgtv.com', desc1:'Saisissez votre adresse e-mail pour recevoir un code de vérification.', desc2:'Nous avons envoyé un code à 6 chiffres à votre adresse e-mail.', resendQ:'Vous n\'avez pas reçu le code ?' },
  pt: { back:'Voltar', title:'Esqueceu a senha', desc1:'Digite seu e-mail para receber um código de verificação.', desc2:'Enviamos um código de 6 dígitos para o seu e-mail.', desc3:'Escolha uma nova senha segura.', title2:'Digite o código', title3:'Nova senha', email:'E-mail', sendCode:'Enviar código', otpLabel:'Código de 6 dígitos', verify:'Verificar', resendQ:'Não recebeu o código?', resendLink:'Reenviar', newPwd:'Nova senha', confirmPwd:'Confirmar senha', savePwd:'Salvar senha', backToLogin:'Voltar ao login', errSend:'Não foi possível enviar o código', errConn:'Erro de conexão', resent:'Código reenviado.', otpLen:'O código deve ter 6 dígitos', otpInvalid:'Código inválido ou expirado', pwdShort:'A senha deve ter pelo menos 8 caracteres', pwdMatch:'As senhas não coincidem', pwdOk:'Senha atualizada. Voltando para o login...', errSave:'Não foi possível salvar', errVerify:'A verificação de segurança não foi concluída. Aguarde alguns segundos e tente novamente.', backAria:'Voltar para burgtv.com' },
  tr: { back:'Geri', title:'Şifremi unuttum', desc1:'Doğrulama kodu almak için e-postanı gir.', desc2:'E-postana 6 haneli bir kod gönderdik.', desc3:'Yeni ve güvenli bir şifre seç.', title2:'Kodu gir', title3:'Yeni şifre', email:'E-posta', sendCode:'Kod gönder', otpLabel:'6 haneli kod', verify:'Doğrula', resendQ:'Kodu almadın mı?', resendLink:'Tekrar gönder', newPwd:'Yeni şifre', confirmPwd:'Şifreyi onayla', savePwd:'Şifreyi kaydet', backToLogin:'Girişe dön', errSend:'Kod gönderilemedi', errConn:'Bağlantı hatası', resent:'Kod tekrar gönderildi.', otpLen:'Kod 6 haneli olmalı', otpInvalid:'Kod geçersiz veya süresi dolmuş', pwdShort:'Şifre en az 8 karakter olmalı', pwdMatch:'Şifreler eşleşmiyor', pwdOk:'Şifre güncellendi. Giriş sayfasına dönülüyor...', errSave:'Kaydedilemedi', errVerify:'Güvenlik doğrulaması tamamlanmadı. Birkaç saniye bekle ve tekrar dene.', backAria:'burgtv.com\'a dön' },
  nl: { back:'Terug', title:'Wachtwoord vergeten', desc1:'Vul je e-mailadres in om een verificatiecode te ontvangen.', desc2:'We hebben een 6-cijferige code naar je e-mailadres gestuurd.', desc3:'Kies een nieuw veilig wachtwoord.', title2:'Code invoeren', title3:'Nieuw wachtwoord', email:'E-mail', sendCode:'Code verzenden', otpLabel:'6-cijferige code', verify:'Verifiëren', resendQ:'Geen code ontvangen?', resendLink:'Opnieuw verzenden', newPwd:'Nieuw wachtwoord', confirmPwd:'Bevestig wachtwoord', savePwd:'Wachtwoord opslaan', backToLogin:'Terug naar inloggen', errSend:'De code kon niet worden verzonden', errConn:'Verbindingsfout', resent:'Code opnieuw verzonden.', otpLen:'De code moet 6 cijfers hebben', otpInvalid:'Ongeldige of verlopen code', pwdShort:'Het wachtwoord moet minstens 8 tekens hebben', pwdMatch:'De wachtwoorden komen niet overeen', pwdOk:'Wachtwoord bijgewerkt. Je gaat terug naar inloggen...', errSave:'Opslaan mislukt', errVerify:'Beveiligingscontrole niet voltooid. Wacht een paar seconden en probeer het opnieuw.', backAria:'Terug naar burgtv.com' },
  pl: { back:'Wstecz', title:'Nie pamiętasz hasła?', desc1:'Wpisz swój e-mail, aby otrzymać kod weryfikacyjny.', desc2:'Wysłaliśmy 6-cyfrowy kod na twój e-mail.', desc3:'Wybierz nowe bezpieczne hasło.', title2:'Wpisz kod', title3:'Nowe hasło', email:'E-mail', sendCode:'Wyślij kod', otpLabel:'Kod 6-cyfrowy', verify:'Zweryfikuj', resendQ:'Nie otrzymałeś kodu?', resendLink:'Wyślij ponownie', newPwd:'Nowe hasło', confirmPwd:'Potwierdź hasło', savePwd:'Zapisz hasło', backToLogin:'Powrót do logowania', errSend:'Nie udało się wysłać kodu', errConn:'Błąd połączenia', resent:'Kod wysłany ponownie.', otpLen:'Kod musi mieć 6 cyfr', otpInvalid:'Kod jest nieprawidłowy lub wygasł', pwdShort:'Hasło musi mieć co najmniej 8 znaków', pwdMatch:'Hasła nie są takie same', pwdOk:'Hasło zaktualizowane. Wracamy do logowania...', errSave:'Nie udało się zapisać', errVerify:'Weryfikacja bezpieczeństwa nie została ukończona. Poczekaj kilka sekund i spróbuj ponownie.', backAria:'Wróć do burgtv.com' },
  ru: { back:'Назад', title:'Забыли пароль', desc1:'Введите email, чтобы получить код подтверждения.', desc2:'Мы отправили 6-значный код на ваш email.', desc3:'Выберите новый надёжный пароль.', title2:'Введите код', title3:'Новый пароль', email:'Email', sendCode:'Отправить код', otpLabel:'6-значный код', verify:'Подтвердить', resendQ:'Не получили код?', resendLink:'Отправить снова', newPwd:'Новый пароль', confirmPwd:'Подтвердите пароль', savePwd:'Сохранить пароль', backToLogin:'Вернуться к входу', errSend:'Не удалось отправить код', errConn:'Ошибка соединения', resent:'Код отправлен повторно.', otpLen:'Код должен состоять из 6 цифр', otpInvalid:'Неверный или истёкший код', pwdShort:'Пароль должен содержать минимум 8 символов', pwdMatch:'Пароли не совпадают', pwdOk:'Пароль обновлён. Возвращаем на страницу входа...', errSave:'Не удалось сохранить', errVerify:'Проверка безопасности не завершена. Подождите несколько секунд и попробуйте снова.', backAria:'Вернуться на burgtv.com' },
  ar: { back:'رجوع', title:'نسيت كلمة المرور', desc1:'أدخل بريدك الإلكتروني لتلقي رمز التحقق.', desc2:'أرسلنا رمزاً مكوناً من 6 أرقام إلى بريدك.', desc3:'اختر كلمة مرور جديدة وآمنة.', title2:'أدخل الرمز', title3:'كلمة المرور الجديدة', email:'البريد الإلكتروني', sendCode:'إرسال الرمز', otpLabel:'رمز من 6 أرقام', verify:'تحقق', resendQ:'لم تستلم الرمز؟', resendLink:'إرسال مرة أخرى', newPwd:'كلمة المرور الجديدة', confirmPwd:'تأكيد كلمة المرور', savePwd:'حفظ كلمة المرور', backToLogin:'العودة إلى تسجيل الدخول', errSend:'تعذّر إرسال الرمز', errConn:'خطأ في الاتصال', resent:'تم إرسال الرمز مرة أخرى.', otpLen:'يجب أن يتكوّن الرمز من 6 أرقام', otpInvalid:'الرمز غير صالح أو منتهي الصلاحية', pwdShort:'يجب أن تتكوّن كلمة المرور من 8 أحرف على الأقل', pwdMatch:'كلمتا المرور غير متطابقتين', pwdOk:'تم تحديث كلمة المرور. جارٍ العودة إلى تسجيل الدخول...', errSave:'تعذّر الحفظ', errVerify:'لم يكتمل التحقق الأمني. انتظر بضع ثوانٍ ثم حاول مرة أخرى.', backAria:'العودة إلى burgtv.com' }
};
function _initFpLang(){
  const RE=/^(it|en|de|es|fr|pt|tr|nl|pl|ru|ar)$/;
  const m=document.cookie.match(/burgtv_lang=([^;]+)/);
  if(m && RE.test(m[1])) return m[1];
  const sv=localStorage.getItem('preferredLang')||localStorage.getItem('lang'); if(sv && RE.test(sv)) return sv;
  const nv=((navigator.languages&&navigator.languages[0])||navigator.language||'').slice(0,2).toLowerCase(); if(RE.test(nv)) return nv;
  return 'en';
}
let CURRENT_LANG = _initFpLang();
function applyFpLang(l) {
  if(!FP_DICT[l])l='it';
  CURRENT_LANG = l;
  const d = FP_DICT[l] || FP_DICT.it;
  document.querySelectorAll('[data-i18n]').forEach(e => { const k = e.getAttribute('data-i18n'); if (d[k]) e.textContent = d[k]; });
  document.querySelectorAll('.lang-btn').forEach(b => b.classList.toggle('active', b.dataset.lang === l));
  document.documentElement.lang = l; document.documentElement.dir = (l === "ar" ? "rtl" : "ltr");
  localStorage.setItem('preferredLang', l);
  localStorage.setItem('lang', l);
  const dom = location.hostname.endsWith('.burgtv.com')||location.hostname==='burgtv.com'?'; domain=.burgtv.com':'';
  document.cookie = 'burgtv_lang='+l+'; max-age=31536000; path=/'+dom+'; SameSite=Lax';
  document.title = d.title + ' - BurgTV';
  document.querySelectorAll('[data-i18n-attr]').forEach(e => { const p = e.getAttribute('data-i18n-attr').split(':'); if (d[p[1]]) e.setAttribute(p[0], d[p[1]]); });
  // refresh step text if currently shown
  if (typeof showStep === 'function' && currentStep) showStep(currentStep);
}
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.lang-btn').forEach(b => b.addEventListener('click', () => applyFpLang(b.dataset.lang)));
  applyFpLang(CURRENT_LANG);
});

const SUPABASE_URL = 'https://api.burgtv.com';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVnc3BtcWZkdWFiZm1mc294cW9jIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDQ1NTMyMDEsImV4cCI6MjA2MDEyOTIwMX0.1Xj4sa51Wi8U1Ebm4B3DE5JxCR3eTx2TQUxfV0TaA-I';

let currentStep = 1;
let userEmail = '';
let resetToken = '';
// Turnstile: caricato al primo uso del modulo (assets/js/bv-turnstile.js); ogni invio usa un token nuovo
function M(k) { const d = FP_DICT[CURRENT_LANG] || FP_DICT.it; return d[k] || FP_DICT.it[k]; }

function showStep(step) {
    currentStep = step;
    document.querySelectorAll('.step').forEach(s => s.classList.remove('active'));
    document.getElementById('step' + step).classList.add('active');

    document.querySelectorAll('.step-dot').forEach((d, i) => {
        d.classList.remove('active', 'done');
        if (i + 1 < step) d.classList.add('done');
        if (i + 1 === step) d.classList.add('active');
    });

    const d = FP_DICT[CURRENT_LANG] || FP_DICT.it;
    const titles = [d.title, d.title2, d.title3];
    const descs = [d.desc1, d.desc2, d.desc3];
    document.getElementById('stepTitle').textContent = titles[step - 1];
    document.getElementById('stepDesc').textContent = descs[step - 1];
    hideMessages();
}

function showError(msg) {
    document.getElementById('errorMessage').classList.add('show');
    document.getElementById('successMessage').classList.remove('show');
    document.getElementById('errorText').textContent = msg;
}

function showSuccess(msg) {
    document.getElementById('successMessage').classList.add('show');
    document.getElementById('errorMessage').classList.remove('show');
    document.getElementById('successText').textContent = msg;
}

function hideMessages() {
    document.getElementById('errorMessage').classList.remove('show');
    document.getElementById('successMessage').classList.remove('show');
}

function setLoading(btnId, loading) {
    const btn = document.getElementById(btnId);
    btn.disabled = loading;
    const originalText = btn.dataset.text || btn.textContent;
    if (!btn.dataset.text) btn.dataset.text = originalText;
    btn.innerHTML = loading ? '<span class="spinner"></span>' : originalText;
}

async function sendOTP(e) {
    e.preventDefault();
    hideMessages();
    userEmail = document.getElementById('email').value.trim();

    setLoading('btn1', true);

    const turnstileToken = window.BVTS ? await BVTS.token() : null;
    if (!turnstileToken) { showError(M('errVerify')); setLoading('btn1', false); return; }

    try {
        const res = await fetch(`${SUPABASE_URL}/functions/v1/forgot-password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${SUPABASE_KEY}`
            },
            body: JSON.stringify({ email: userEmail, turnstile_token: turnstileToken, source: 'web' })
        });

        const data = await res.json();

        if (data.success) {
            showStep(2);
            setTimeout(() => { const o = document.getElementById('otp'); if (o) o.focus(); }, 50);
        } else if (data.error_code && String(data.error_code).indexOf('turnstile') === 0) {
            showError(M('errVerify'));
        } else {
            showError(data.error || M('errSend'));
        }
    } catch (err) {
        showError(M('errConn'));
    }
    if (window.BVTS) BVTS.consume();

    setLoading('btn1', false);
}

async function resendOTP() {
    setLoading('btn2', true);
    const turnstileToken = window.BVTS ? await BVTS.token() : null;
    if (!turnstileToken) { showError(M('errVerify')); setLoading('btn2', false); return; }
    try {
        const res = await fetch(`${SUPABASE_URL}/functions/v1/forgot-password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${SUPABASE_KEY}`
            },
            body: JSON.stringify({ email: userEmail, turnstile_token: turnstileToken, source: 'web' })
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok) showSuccess(M('resent')); else showError(data.error_code && String(data.error_code).indexOf('turnstile') === 0 ? M('errVerify') : (data.error || M('errSend')));
    } catch (err) {
        showError(M('errSend'));
    }
    if (window.BVTS) BVTS.consume();
    setLoading('btn2', false);
}

async function verifyOTP(e) {
    e.preventDefault();
    hideMessages();
    const otp = document.getElementById('otp').value.trim();

    if (otp.length !== 6) {
        showError(M('otpLen'));
        return;
    }

    setLoading('btn2', true);

    try {
        const res = await fetch(`${SUPABASE_URL}/functions/v1/verify-otp`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${SUPABASE_KEY}`
            },
            body: JSON.stringify({ email: userEmail, otp })
        });

        const data = await res.json();

        if (data.success && data.reset_token) {
            resetToken = data.reset_token;
            showStep(3);
        } else {
            showError(data.error || M('otpInvalid'));
        }
    } catch (err) {
        showError(M('errConn'));
    }

    setLoading('btn2', false);
}

async function resetPassword(e) {
    e.preventDefault();
    hideMessages();

    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    if (newPassword.length < 8) {
        showError(M('pwdShort'));
        return;
    }

    if (newPassword !== confirmPassword) {
        showError(M('pwdMatch'));
        return;
    }

    setLoading('btn3', true);

    try {
        const res = await fetch(`${SUPABASE_URL}/functions/v1/reset-password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${SUPABASE_KEY}`
            },
            body: JSON.stringify({
                email: userEmail,
                reset_token: resetToken,
                new_password: newPassword
            })
        });

        const data = await res.json();

        if (data.success) {
            showSuccess(M('pwdOk'));
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
        } else {
            showError(data.error || M('errSave'));
        }
    } catch (err) {
        showError(M('errConn'));
    }

    setLoading('btn3', false);
}


// 22/12: gestori fuori dall'HTML, cosi' la CSP puo' vietare ogni script scritto nella pagina
document.querySelector('[data-ev="1"]').addEventListener('submit', function (event) { sendOTP(event); });
document.querySelector('[data-ev="2"]').addEventListener('submit', function (event) { verifyOTP(event); });
document.querySelector('[data-ev="3"]').addEventListener('click', function (event) { resendOTP(); });
document.querySelector('[data-ev="4"]').addEventListener('submit', function (event) { resetPassword(event); });
