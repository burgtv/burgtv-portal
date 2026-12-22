/* BurgTV · codice di register.html (22/12/2026: spostato qui senza cambiarlo, per la CSP senza 'unsafe-inline') */
const SUPABASE_URL='https://api.burgtv.com';
const SUPABASE_ANON_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVnc3BtcWZkdWFiZm1mc294cW9jIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDQ1NTMyMDEsImV4cCI6MjA2MDEyOTIwMX0.1Xj4sa51Wi8U1Ebm4B3DE5JxCR3eTx2TQUxfV0TaA-I';
const translations={
    it:{payNoteAnnual:"7 giorni gratis, poi CHF 8.90 all'anno, addebitati sulla carta. Si rinnova da solo ogni anno finché non lo disdici dal tuo account. Se lo disdici entro i 7 giorni non paghi niente.",payNotePermanent:"CHF 25.90, un solo pagamento, addebitato subito. Nessun rinnovo.",back:"Indietro",title:"Crea il tuo account",subtitle:"Premium per la TV e per Android: Fire TV, Google TV, Android TV, telefoni e tablet",tvCodeLabel:"Dispositivo collegato",tvCodeManualLabel:"Codice TV (opzionale)",choosePlan:"Scegli il tuo piano",planAnnual:"Annuale",planAnnualPeriod:"/anno",planAnnualDesc:"Accesso per 12 mesi",trialInfo:"7 giorni gratis",planPermanent:"Per sempre",planPermanentPeriod:"una volta sola",planPermanentDesc:"Licenza per sempre",included:"Incluso",feature1:"Fino a 5 dispositivi tra TV e Android",feature2:"Playlist illimitate",feature3:"EPG e Catch-up TV",email:"Email",password:"Password",confirmPassword:"Conferma Password",payBtn:"Continua al pagamento",secure:"Pagamento sicuro con Stripe",hasAccount:"Hai già un account?",loginLink:"Accedi",privacy:"Privacy",terms:"Termini",errors:{verify:"Verifica di sicurezza non completata. Attendi qualche secondo e riprova.",email:"Inserisci un'email valida",password:"La password deve avere almeno 8 caratteri",passwordMatch:"Le password non corrispondono",emailExists:"Un account con questa email esiste già",invalidCode:"Inserisci un codice TV valido (formato TV-XXXX)",invalidOrExpiredCode:"Codice TV non valido o scaduto. Genera un nuovo codice dalla TV oppure registrati senza codice.",generic:"Si è verificato un errore. Riprova."},licenseNote:"La licenza del sito vale su 5 dispositivi in totale tra TV (Fire TV, Google TV, Android TV) e telefoni o tablet Android. Su iPhone e iPad Premium si acquista nell’App Store, a parte.",legalNote:"Continuando accetti i <a href=\"https://burgtv.com/legal/terms/\" target=\"_blank\" rel=\"noopener\">Termini di servizio</a> e l'<a href=\"https://burgtv.com/legal/privacy/\" target=\"_blank\" rel=\"noopener\">Informativa privacy</a> di BurgTV per la TV (versione 3.2). Se risiedi nell'UE, nei Termini trovi il diritto di recesso di 14 giorni, che si perde con l'attivazione immediata.",showPwd:"Mostra o nascondi la password",backAria:"Torna a burgtv.com",pageTitle:"Registrati - BurgTV Premium"},
    en:{payNoteAnnual:"7 days free, then CHF 8.90 per year, charged to your card. It renews automatically every year until you cancel it from your account. If you cancel within the 7 days you pay nothing.",payNotePermanent:"CHF 25.90, one payment, charged now. No renewals.",back:"Back",title:"Create your account",subtitle:"Premium for TV and Android: Fire TV, Google TV, Android TV, phones and tablets",tvCodeLabel:"Device connected",tvCodeManualLabel:"TV code (optional)",choosePlan:"Choose your plan",planAnnual:"Annual",planAnnualPeriod:"/year",planAnnualDesc:"Access for 12 months",trialInfo:"7 days free",planPermanent:"Forever",planPermanentPeriod:"one-time payment",planPermanentDesc:"Lifetime license",included:"Included",feature1:"Up to 5 devices across TV and Android",feature2:"Unlimited playlists",feature3:"EPG and Catch-up TV",email:"Email",password:"Password",confirmPassword:"Confirm Password",payBtn:"Continue to payment",secure:"Secure payment with Stripe",hasAccount:"Already have an account?",loginLink:"Sign in",privacy:"Privacy",terms:"Terms",errors:{verify:"Security check not completed. Wait a few seconds and try again.",email:"Enter a valid email",password:"Password must be at least 8 characters",passwordMatch:"Passwords do not match",invalidCode:"Enter a valid TV code (format TV-XXXX)",invalidOrExpiredCode:"TV code invalid or expired. Generate a new one from your TV or sign up without a code.",generic:"An error occurred. Please try again.",emailExists:"An account with this email already exists"},licenseNote:"The website license works on 5 devices in total across TVs (Fire TV, Google TV, Android TV) and Android phones or tablets. On iPhone and iPad, Premium is purchased separately in the App Store.",legalNote:"By continuing you accept the BurgTV <a href=\"https://burgtv.com/legal/terms/\" target=\"_blank\" rel=\"noopener\">Terms of Service</a> and <a href=\"https://burgtv.com/legal/privacy/\" target=\"_blank\" rel=\"noopener\">Privacy Policy</a> for the TV (version 3.2). If you live in the EU, the Terms explain your 14-day right of withdrawal, which is lost when the service is activated immediately.",showPwd:"Show or hide password",backAria:"Back to burgtv.com",pageTitle:"Sign up - BurgTV Premium"},
    de:{payNoteAnnual:"7 Tage kostenlos, danach CHF 8.90 pro Jahr, von deiner Karte abgebucht. Verlängert sich jedes Jahr automatisch, bis du in deinem Konto kündigst. Kündigst du innerhalb der 7 Tage, zahlst du nichts.",payNotePermanent:"CHF 25.90, eine einzige Zahlung, sofort abgebucht. Keine Verlängerung.",back:"Zurück",title:"Konto erstellen",subtitle:"Premium für TV und Android: Fire TV, Google TV, Android TV, Smartphones und Tablets",tvCodeLabel:"Verbundenes Gerät",tvCodeManualLabel:"TV-Code (optional)",choosePlan:"Wähle deinen Plan",planAnnual:"Jährlich",planAnnualPeriod:"/Jahr",planAnnualDesc:"Zugang für 12 Monate",trialInfo:"7 Tage kostenlos",planPermanent:"Für immer",planPermanentPeriod:"einmalig",planPermanentDesc:"Lizenz für immer",included:"Inklusive",feature1:"Bis zu 5 Geräte zwischen TV und Android",feature2:"Unbegrenzte Playlists",feature3:"EPG und Catch-up TV",email:"E-Mail",password:"Passwort",confirmPassword:"Passwort bestätigen",payBtn:"Weiter zur Zahlung",secure:"Sichere Zahlung mit Stripe",hasAccount:"Schon ein Konto?",loginLink:"Anmelden",privacy:"Datenschutz",terms:"AGB",errors:{verify:"Sicherheitsprüfung nicht abgeschlossen. Warte ein paar Sekunden und versuche es erneut.",email:"Gib eine gültige E-Mail-Adresse ein",password:"Das Passwort muss mindestens 8 Zeichen haben",passwordMatch:"Die Passwörter stimmen nicht überein",invalidCode:"Gib einen gültigen TV-Code ein (Format TV-XXXX)",invalidOrExpiredCode:"TV-Code ungültig oder abgelaufen. Erzeuge auf dem Fernseher einen neuen Code oder registriere dich ohne Code.",generic:"Ein Fehler ist aufgetreten. Versuche es erneut.",emailExists:"Ein Konto mit dieser E-Mail existiert bereits"},licenseNote:"Die Lizenz der Website gilt für insgesamt 5 Geräte zwischen Fernsehern (Fire TV, Google TV, Android TV) und Android-Smartphones oder -Tablets. Auf iPhone und iPad kaufst du Premium separat im App Store.",legalNote:"Wenn du fortfährst, akzeptierst du die <a href=\"https://burgtv.com/legal/terms/\" target=\"_blank\" rel=\"noopener\">Nutzungsbedingungen</a> und die <a href=\"https://burgtv.com/legal/privacy/\" target=\"_blank\" rel=\"noopener\">Datenschutzerklärung</a> von BurgTV für den Fernseher (Version 3.2). Wenn du in der EU wohnst, findest du in den Bedingungen dein 14-tägiges Widerrufsrecht, das mit der sofortigen Aktivierung erlischt.",showPwd:"Passwort anzeigen oder verbergen",backAria:"Zurück zu burgtv.com",pageTitle:"Registrieren - BurgTV Premium"},
    es:{payNoteAnnual:"7 días gratis y luego CHF 8.90 al año, cobrados en tu tarjeta. Se renueva solo cada año hasta que lo canceles desde tu cuenta. Si lo cancelas en esos 7 días, no pagas nada.",payNotePermanent:"CHF 25.90, un solo pago, cobrado ahora. Sin renovaciones.",back:"Volver",title:"Crea tu cuenta",subtitle:"Premium para TV y Android: Fire TV, Google TV, Android TV, móviles y tablets",tvCodeLabel:"Dispositivo conectado",tvCodeManualLabel:"Código TV (opcional)",choosePlan:"Elige tu plan",planAnnual:"Anual",planAnnualPeriod:"/año",planAnnualDesc:"Acceso por 12 meses",trialInfo:"7 días gratis",planPermanent:"Para siempre",planPermanentPeriod:"pago único",planPermanentDesc:"Licencia para siempre",included:"Incluido",feature1:"Hasta 5 dispositivos entre TV y Android",feature2:"Listas ilimitadas",feature3:"EPG y Catch-up TV",email:"Correo",password:"Contraseña",confirmPassword:"Confirmar",payBtn:"Continuar al pago",secure:"Pago seguro con Stripe",hasAccount:"¿Ya tienes cuenta?",loginLink:"Inicia sesión",privacy:"Privacidad",terms:"Términos",errors:{verify:"La verificación de seguridad no se ha completado. Espera unos segundos e inténtalo de nuevo.",email:"Introduce un correo válido",password:"Contraseña mínimo 8 caracteres",passwordMatch:"Las contraseñas no coinciden",invalidCode:"Introduce un código TV válido (formato TV-XXXX)",invalidOrExpiredCode:"Código TV no válido o caducado. Genera uno nuevo desde tu TV o regístrate sin código.",generic:"Se ha producido un error. Inténtalo de nuevo.",emailExists:"Ya existe una cuenta con este correo"},licenseNote:"La licencia del sitio vale en 5 dispositivos en total entre televisores (Fire TV, Google TV, Android TV) y móviles o tablets Android. En iPhone y iPad, Premium se compra aparte en el App Store.",legalNote:"Al continuar aceptas los <a href=\"https://burgtv.com/legal/terms/\" target=\"_blank\" rel=\"noopener\">Términos del servicio</a> y la <a href=\"https://burgtv.com/legal/privacy/\" target=\"_blank\" rel=\"noopener\">Política de privacidad</a> de BurgTV para la TV (versión 3.2). Si resides en la UE, en los Términos encontrarás el derecho de desistimiento de 14 días, que se pierde con la activación inmediata.",showPwd:"Mostrar u ocultar la contraseña",backAria:"Volver a burgtv.com",pageTitle:"Regístrate - BurgTV Premium"},
    fr:{payNoteAnnual:"7 jours gratuits, puis CHF 8.90 par an, débités sur votre carte. Renouvellement automatique chaque année jusqu'à résiliation depuis votre compte. Si vous résiliez pendant ces 7 jours, vous ne payez rien.",payNotePermanent:"CHF 25.90, un seul paiement, débité tout de suite. Aucun renouvellement.",back:"Retour",title:"Créez votre compte",subtitle:"Premium pour la TV et Android : Fire TV, Google TV, Android TV, téléphones et tablettes",tvCodeLabel:"Appareil connecté",tvCodeManualLabel:"Code TV (optionnel)",choosePlan:"Choisissez votre plan",planAnnual:"Annuel",planAnnualPeriod:"/an",planAnnualDesc:"Accès pour 12 mois",trialInfo:"7 jours gratuits",planPermanent:"À vie",planPermanentPeriod:"paiement unique",planPermanentDesc:"Licence à vie",included:"Inclus",feature1:"Jusqu’à 5 appareils entre TV et Android",feature2:"Playlists illimitées",feature3:"EPG et Catch-up TV",email:"Email",password:"Mot de passe",confirmPassword:"Confirmer",payBtn:"Continuer vers le paiement",secure:"Paiement sécurisé avec Stripe",hasAccount:"Déjà un compte ?",loginLink:"Connexion",privacy:"Confidentialité",terms:"Conditions",errors:{verify:"Vérification de sécurité non terminée. Patientez quelques secondes et réessayez.",email:"Saisissez une adresse e-mail valide",password:"Mot de passe min 8 caractères",passwordMatch:"Les mots de passe ne correspondent pas",invalidCode:"Saisissez un code TV valide (format TV-XXXX)",invalidOrExpiredCode:"Code TV invalide ou expiré. Générez-en un nouveau depuis votre TV ou inscrivez-vous sans code.",generic:"Une erreur s'est produite. Réessayez.",emailExists:"Un compte avec cet email existe déjà"},licenseNote:"La licence du site est valable sur 5 appareils au total entre TV (Fire TV, Google TV, Android TV) et téléphones ou tablettes Android. Sur iPhone et iPad, Premium s’achète séparément dans l’App Store.",legalNote:"En continuant, vous acceptez les <a href=\"https://burgtv.com/legal/terms/\" target=\"_blank\" rel=\"noopener\">Conditions de service</a> et la <a href=\"https://burgtv.com/legal/privacy/\" target=\"_blank\" rel=\"noopener\">Politique de confidentialité</a> de BurgTV pour la TV (version 3.2). Si vous résidez dans l'UE, les Conditions décrivent votre droit de rétractation de 14 jours, perdu en cas d'activation immédiate.",showPwd:"Afficher ou masquer le mot de passe",backAria:"Retour à burgtv.com",pageTitle:"Inscription - BurgTV Premium"},
    pt:{payNoteAnnual:"7 dias grátis, depois CHF 8.90 por ano, cobrados no seu cartão. Renova sozinho todo ano até você cancelar na sua conta. Se cancelar dentro dos 7 dias, não paga nada.",payNotePermanent:"CHF 25.90, um único pagamento, cobrado agora. Sem renovação.",back:"Voltar",title:"Crie sua conta",subtitle:"Premium para TV e Android: Fire TV, Google TV, Android TV, celulares e tablets",tvCodeLabel:"Dispositivo conectado",tvCodeManualLabel:"Código TV (opcional)",choosePlan:"Escolha seu plano",planAnnual:"Anual",planAnnualPeriod:"/ano",planAnnualDesc:"Acesso por 12 meses",trialInfo:"7 dias grátis",planPermanent:"Para sempre",planPermanentPeriod:"pagamento único",planPermanentDesc:"Licença para sempre",included:"Incluído",feature1:"Até 5 dispositivos entre TV e Android",feature2:"Playlists ilimitadas",feature3:"EPG e Catch-up TV",email:"E-mail",password:"Senha",confirmPassword:"Confirmar senha",payBtn:"Continuar para o pagamento",secure:"Pagamento seguro com Stripe",hasAccount:"Já tem uma conta?",loginLink:"Entrar",privacy:"Privacidade",terms:"Termos",errors:{verify:"A verificação de segurança não foi concluída. Aguarde alguns segundos e tente novamente.",email:"Digite um e-mail válido",password:"A senha deve ter pelo menos 8 caracteres",passwordMatch:"As senhas não coincidem",emailExists:"Já existe uma conta com este e-mail",invalidCode:"Digite um código TV válido (formato TV-XXXX)",invalidOrExpiredCode:"Código TV inválido ou expirado. Gere um novo código na TV ou cadastre-se sem código.",generic:"Ocorreu um erro. Tente novamente."},licenseNote:"A licença do site vale em 5 dispositivos no total entre TVs (Fire TV, Google TV, Android TV) e celulares ou tablets Android. No iPhone e no iPad, o Premium é comprado à parte na App Store.",legalNote:"Ao continuar, você aceita os <a href=\"https://burgtv.com/legal/terms/\" target=\"_blank\" rel=\"noopener\">Termos de Serviço</a> e a <a href=\"https://burgtv.com/legal/privacy/\" target=\"_blank\" rel=\"noopener\">Política de Privacidade</a> do BurgTV para a TV (versão 3.2). Se você mora na UE, os Termos explicam o direito de desistência de 14 dias, que se perde com a ativação imediata.",showPwd:"Mostrar ou ocultar a senha",backAria:"Voltar para burgtv.com",pageTitle:"Cadastre-se - BurgTV Premium"},
    tr:{payNoteAnnual:"7 gün ücretsiz, sonra yılda CHF 8.90 kartından alınır. Hesabından iptal edene kadar her yıl kendiliğinden yenilenir. 7 gün içinde iptal edersen hiçbir şey ödemezsin.",payNotePermanent:"CHF 25.90, tek ödeme, hemen alınır. Yenileme yok.",back:"Geri",title:"Hesabını oluştur",subtitle:"TV ve Android için Premium: Fire TV, Google TV, Android TV, telefon ve tabletler",tvCodeLabel:"Bağlı cihaz",tvCodeManualLabel:"TV kodu (isteğe bağlı)",choosePlan:"Planını seç",planAnnual:"Yıllık",planAnnualPeriod:"/yıl",planAnnualDesc:"12 ay erişim",trialInfo:"7 gün ücretsiz",planPermanent:"Ömür boyu",planPermanentPeriod:"tek seferlik",planPermanentDesc:"Ömür boyu lisans",included:"Dahil",feature1:"TV ve Android arasında 5 cihaza kadar",feature2:"Sınırsız playlist",feature3:"EPG ve Catch-up TV",email:"E-posta",password:"Şifre",confirmPassword:"Şifreyi onayla",payBtn:"Ödemeye devam et",secure:"Stripe ile güvenli ödeme",hasAccount:"Zaten hesabın var mı?",loginLink:"Giriş yap",privacy:"Gizlilik",terms:"Şartlar",errors:{verify:"Güvenlik doğrulaması tamamlanmadı. Birkaç saniye bekle ve tekrar dene.",email:"Geçerli bir e-posta gir",password:"Şifre en az 8 karakter olmalı",passwordMatch:"Şifreler eşleşmiyor",emailExists:"Bu e-posta ile bir hesap zaten var",invalidCode:"Geçerli bir TV kodu gir (TV-XXXX biçimi)",invalidOrExpiredCode:"Geçersiz veya süresi dolmuş TV kodu. TV'de yeni bir kod oluştur ya da kodsuz kayıt ol.",generic:"Bir hata oluştu. Tekrar dene."},licenseNote:"Sitedeki lisans, TV’ler (Fire TV, Google TV, Android TV) ile Android telefon veya tabletler arasında toplam 5 cihazda geçerlidir. iPhone ve iPad’de Premium, App Store’dan ayrıca satın alınır.",legalNote:"Devam ederek BurgTV'nin TV için <a href=\"https://burgtv.com/legal/terms/\" target=\"_blank\" rel=\"noopener\">Hizmet Şartları</a> ve <a href=\"https://burgtv.com/legal/privacy/\" target=\"_blank\" rel=\"noopener\">Gizlilik Politikası</a>nı (sürüm 3.2) kabul etmiş olursun. AB'de yaşıyorsan, hemen etkinleştirmeyle sona eren 14 günlük cayma hakkını Şartlar'da bulabilirsin.",showPwd:"Şifreyi göster veya gizle",backAria:"burgtv.com'a dön",pageTitle:"Kayıt ol - BurgTV Premium"},
    nl:{payNoteAnnual:"7 dagen gratis, daarna CHF 8.90 per jaar, afgeschreven van je kaart. Wordt elk jaar automatisch verlengd tot je opzegt in je account. Zeg je binnen die 7 dagen op, dan betaal je niets.",payNotePermanent:"CHF 25.90, één betaling, direct afgeschreven. Geen verlenging.",back:"Terug",title:"Maak je account aan",subtitle:"Premium voor tv en Android: Fire TV, Google TV, Android TV, telefoons en tablets",tvCodeLabel:"Verbonden apparaat",tvCodeManualLabel:"TV-code (optioneel)",choosePlan:"Kies je abonnement",planAnnual:"Jaarlijks",planAnnualPeriod:"/jaar",planAnnualDesc:"12 maanden toegang",trialInfo:"7 dagen gratis",planPermanent:"Voor altijd",planPermanentPeriod:"eenmalig",planPermanentDesc:"Licentie voor altijd",included:"Inbegrepen",feature1:"Tot 5 apparaten tussen tv en Android",feature2:"Onbeperkte playlists",feature3:"EPG en Catch-up TV",email:"E-mail",password:"Wachtwoord",confirmPassword:"Bevestig wachtwoord",payBtn:"Doorgaan naar betaling",secure:"Veilig betalen met Stripe",hasAccount:"Heb je al een account?",loginLink:"Inloggen",privacy:"Privacy",terms:"Voorwaarden",errors:{verify:"Beveiligingscontrole niet voltooid. Wacht een paar seconden en probeer het opnieuw.",email:"Vul een geldig e-mailadres in",password:"Wachtwoord moet minstens 8 tekens bevatten",passwordMatch:"Wachtwoorden komen niet overeen",emailExists:"Er bestaat al een account met dit e-mailadres",invalidCode:"Vul een geldige tv-code in (formaat TV-XXXX)",invalidOrExpiredCode:"Ongeldige of verlopen tv-code. Maak op de tv een nieuwe code aan of registreer je zonder code.",generic:"Er is een fout opgetreden. Probeer het opnieuw."},licenseNote:"De licentie van de website geldt op 5 apparaten in totaal tussen tv’s (Fire TV, Google TV, Android TV) en Android-telefoons of -tablets. Op iPhone en iPad koop je Premium apart in de App Store.",legalNote:"Door verder te gaan accepteer je de <a href=\"https://burgtv.com/legal/terms/\" target=\"_blank\" rel=\"noopener\">Servicevoorwaarden</a> en het <a href=\"https://burgtv.com/legal/privacy/\" target=\"_blank\" rel=\"noopener\">Privacybeleid</a> van BurgTV voor de tv (versie 3.2). Woon je in de EU, dan lees je in de Voorwaarden over je herroepingsrecht van 14 dagen, dat vervalt bij directe activering.",showPwd:"Wachtwoord tonen of verbergen",backAria:"Terug naar burgtv.com",pageTitle:"Registreren - BurgTV Premium"},
    pl:{payNoteAnnual:"7 dni za darmo, potem CHF 8.90 rocznie, pobierane z karty. Odnawia się co roku automatycznie, dopóki nie anulujesz na swoim koncie. Jeśli anulujesz w ciągu tych 7 dni, nic nie płacisz.",payNotePermanent:"CHF 25.90, jedna płatność, pobierana od razu. Bez odnawiania.",back:"Wstecz",title:"Utwórz konto",subtitle:"Premium na TV i Androida: Fire TV, Google TV, Android TV, telefony i tablety",tvCodeLabel:"Połączone urządzenie",tvCodeManualLabel:"Kod TV (opcjonalnie)",choosePlan:"Wybierz plan",planAnnual:"Roczny",planAnnualPeriod:"/rok",planAnnualDesc:"12 miesięcy dostępu",trialInfo:"7 dni za darmo",planPermanent:"Na zawsze",planPermanentPeriod:"jednorazowo",planPermanentDesc:"Licencja na zawsze",included:"W zestawie",feature1:"Do 5 urządzeń: telewizory i Android",feature2:"Nielimitowane playlisty",feature3:"EPG i Catch-up TV",email:"E-mail",password:"Hasło",confirmPassword:"Potwierdź hasło",payBtn:"Przejdź do płatności",secure:"Bezpieczna płatność przez Stripe",hasAccount:"Masz już konto?",loginLink:"Zaloguj się",privacy:"Prywatność",terms:"Warunki",errors:{verify:"Weryfikacja bezpieczeństwa nie została ukończona. Poczekaj kilka sekund i spróbuj ponownie.",email:"Wpisz prawidłowy e-mail",password:"Hasło musi mieć co najmniej 8 znaków",passwordMatch:"Hasła nie pasują do siebie",emailExists:"Konto z tym e-mailem już istnieje",invalidCode:"Wpisz prawidłowy kod TV (format TV-XXXX)",invalidOrExpiredCode:"Nieprawidłowy lub wygasły kod TV. Wygeneruj nowy kod z TV lub zarejestruj się bez kodu.",generic:"Wystąpił błąd. Spróbuj ponownie."},licenseNote:"Licencja ze strony działa łącznie na 5 urządzeniach: telewizorach (Fire TV, Google TV, Android TV) oraz telefonach lub tabletach z Androidem. Na iPhonie i iPadzie Premium kupujesz osobno w App Store.",legalNote:"Kontynuując, akceptujesz <a href=\"https://burgtv.com/legal/terms/\" target=\"_blank\" rel=\"noopener\">Warunki usługi</a> i <a href=\"https://burgtv.com/legal/privacy/\" target=\"_blank\" rel=\"noopener\">Politykę prywatności</a> BurgTV dla telewizora (wersja 3.2). Jeśli mieszkasz w UE, w Warunkach znajdziesz 14-dniowe prawo odstąpienia, które wygasa po natychmiastowej aktywacji.",showPwd:"Pokaż lub ukryj hasło",backAria:"Wróć do burgtv.com",pageTitle:"Rejestracja - BurgTV Premium"},
    ru:{payNoteAnnual:"7 дней бесплатно, затем CHF 8.90 в год спишутся с карты. Продлевается каждый год автоматически, пока вы не отмените в своём аккаунте. Если отменить в течение 7 дней, платить не нужно.",payNotePermanent:"CHF 25.90, один платёж, списывается сразу. Без продлений.",back:"Назад",title:"Создайте аккаунт",subtitle:"Premium для ТВ и Android: Fire TV, Google TV, Android TV, смартфоны и планшеты",tvCodeLabel:"Подключённое устройство",tvCodeManualLabel:"Код ТВ (необязательно)",choosePlan:"Выберите тариф",planAnnual:"Годовой",planAnnualPeriod:"/год",planAnnualDesc:"Доступ на 12 месяцев",trialInfo:"7 дней бесплатно",planPermanent:"Навсегда",planPermanentPeriod:"разовый платёж",planPermanentDesc:"Бессрочная лицензия",included:"Включено",feature1:"До 5 устройств: ТВ и Android",feature2:"Безлимитные плейлисты",feature3:"EPG и Catch-up TV",email:"Email",password:"Пароль",confirmPassword:"Подтвердите пароль",payBtn:"Перейти к оплате",secure:"Безопасный платёж через Stripe",hasAccount:"Уже есть аккаунт?",loginLink:"Войти",privacy:"Конфиденциальность",terms:"Условия",errors:{verify:"Проверка безопасности не завершена. Подождите несколько секунд и попробуйте снова.",email:"Введите корректный email",password:"Пароль должен содержать минимум 8 символов",passwordMatch:"Пароли не совпадают",emailExists:"Аккаунт с таким email уже существует",invalidCode:"Введите корректный код ТВ (формат TV-XXXX)",invalidOrExpiredCode:"Неверный или истёкший код ТВ. Сгенерируйте новый код на ТВ или зарегистрируйтесь без кода.",generic:"Произошла ошибка. Попробуйте снова."},licenseNote:"Лицензия с сайта действует в сумме на 5 устройствах: телевизорах (Fire TV, Google TV, Android TV) и Android-смартфонах или планшетах. На iPhone и iPad Premium покупается отдельно в App Store.",legalNote:"Продолжая, вы принимаете <a href=\"https://burgtv.com/legal/terms/\" target=\"_blank\" rel=\"noopener\">Условия использования</a> и <a href=\"https://burgtv.com/legal/privacy/\" target=\"_blank\" rel=\"noopener\">Политику конфиденциальности</a> BurgTV для ТВ (версия 3.2). Если вы живёте в ЕС, в Условиях описано право на отказ в течение 14 дней, которое утрачивается при немедленной активации.",showPwd:"Показать или скрыть пароль",backAria:"Вернуться на burgtv.com",pageTitle:"Регистрация - BurgTV Premium"},
    ar:{payNoteAnnual:"7 أيام مجاناً ثم CHF 8.90 في السنة تُخصم من بطاقتك. يتجدد تلقائياً كل سنة حتى تلغيه من حسابك. إذا ألغيته خلال هذه الأيام السبعة فلن تدفع شيئاً.",payNotePermanent:"CHF 25.90، دفعة واحدة تُخصم الآن. دون تجديد.",back:"رجوع",title:"أنشئ حسابك",subtitle:"Premium للتلفزيون وAndroid: ‏Fire TV وGoogle TV وAndroid TV والهواتف والأجهزة اللوحية",tvCodeLabel:"الجهاز المتصل",tvCodeManualLabel:"رمز التلفزيون (اختياري)",choosePlan:"اختر خطتك",planAnnual:"سنوي",planAnnualPeriod:"/سنة",planAnnualDesc:"وصول لمدة 12 شهراً",trialInfo:"7 أيام مجاناً",planPermanent:"مدى الحياة",planPermanentPeriod:"دفعة واحدة",planPermanentDesc:"ترخيص مدى الحياة",included:"مشمول",feature1:"حتى 5 أجهزة بين التلفزيون وAndroid",feature2:"قوائم تشغيل غير محدودة",feature3:"EPG و Catch-up TV",email:"البريد الإلكتروني",password:"كلمة المرور",confirmPassword:"تأكيد كلمة المرور",payBtn:"متابعة الدفع",secure:"دفع آمن عبر Stripe",hasAccount:"لديك حساب بالفعل؟",loginLink:"تسجيل الدخول",privacy:"الخصوصية",terms:"الشروط",errors:{verify:"لم يكتمل التحقق الأمني. انتظر بضع ثوانٍ ثم حاول مرة أخرى.",email:"أدخل بريداً إلكترونياً صالحاً",password:"يجب أن تحتوي كلمة المرور على 8 أحرف على الأقل",passwordMatch:"كلمات المرور غير متطابقة",emailExists:"يوجد حساب بهذا البريد بالفعل",invalidCode:"أدخل رمز تلفزيون صالحاً (بتنسيق TV-XXXX)",invalidOrExpiredCode:"رمز التلفزيون غير صالح أو منتهي. أنشئ رمزاً جديداً من التلفزيون أو سجل بدون رمز.",generic:"حدث خطأ. حاول مرة أخرى."},licenseNote:"ترخيص الموقع صالح على 5 أجهزة إجمالًا بين أجهزة التلفزيون (Fire TV وGoogle TV وAndroid TV) وهواتف Android أو أجهزتها اللوحية. أما على iPhone وiPad فيُشترى Premium بشكل منفصل من App Store.",legalNote:"بالمتابعة فإنك توافق على <a href=\"https://burgtv.com/legal/terms/\" target=\"_blank\" rel=\"noopener\">شروط الخدمة</a> و<a href=\"https://burgtv.com/legal/privacy/\" target=\"_blank\" rel=\"noopener\">سياسة الخصوصية</a> الخاصة بـ BurgTV للتلفزيون (الإصدار 3.2). إذا كنت تقيم في الاتحاد الأوروبي، تجد في الشروط حق الانسحاب خلال 14 يومًا، والذي يسقط عند التفعيل الفوري.",showPwd:"إظهار كلمة المرور أو إخفاؤها",backAria:"العودة إلى burgtv.com",pageTitle:"التسجيل - BurgTV Premium"}
};
// 🔧 v1.1.12: device-limit (HTTP 409) localized prompt — same text as login flow.
const DEVICE_LIMIT_I18N={
    it:{title:"Limite raggiunto: 5 dispositivi",body:"Questa licenza è già attiva su 5 dispositivi (TV e Android). Per attivare questo dispositivo devi prima rimuoverne uno dal tuo account.",manage:"Gestisci i tuoi dispositivi",deviceLabel:"Dispositivo",lastSeen:"ultimo utilizzo"},
    en:{title:"Limit reached: 5 devices",body:"This license is already active on 5 devices (TV and Android). To activate this device, remove one from your account first.",manage:"Manage your devices",deviceLabel:"Device",lastSeen:"last seen"},
    de:{title:"Limit erreicht: 5 Geräte",body:"Diese Lizenz ist bereits auf 5 Geräten aktiv (TV und Android). Um dieses Gerät zu aktivieren, entferne zuerst ein Gerät aus deinem Konto.",manage:"Geräte verwalten",deviceLabel:"Gerät",lastSeen:"zuletzt aktiv"},
    es:{title:"Límite alcanzado: 5 dispositivos",body:"Esta licencia ya está activa en 5 dispositivos (TV y Android). Para activar este dispositivo, primero elimina uno de tu cuenta.",manage:"Administrar dispositivos",deviceLabel:"Dispositivo",lastSeen:"última actividad"},
    fr:{title:"Limite atteinte : 5 appareils",body:"Cette licence est déjà active sur 5 appareils (TV et Android). Pour activer cet appareil, supprimez d’abord un appareil de votre compte.",manage:"Gérer vos appareils",deviceLabel:"Appareil",lastSeen:"dernière activité"},
    pt:{title:"Limite atingido: 5 dispositivos",body:"Esta licença já está ativa em 5 dispositivos (TV e Android). Para ativar este dispositivo, primeiro remova um da sua conta.",manage:"Gerenciar seus dispositivos",deviceLabel:"Dispositivo",lastSeen:"último uso"},
    tr:{title:"Sınıra ulaşıldı: 5 cihaz",body:"Bu lisans zaten 5 cihazda etkin (TV ve Android). Bu cihazı etkinleştirmek için önce hesabından bir cihazı kaldır.",manage:"Cihazlarını yönet",deviceLabel:"Cihaz",lastSeen:"son kullanım"},
    nl:{title:"Limiet bereikt: 5 apparaten",body:"Deze licentie is al actief op 5 apparaten (tv en Android). Om dit apparaat te activeren, verwijder je eerst een apparaat uit je account.",manage:"Je apparaten beheren",deviceLabel:"Apparaat",lastSeen:"laatst gebruikt"},
    pl:{title:"Osiągnięto limit: 5 urządzeń",body:"Ta licencja jest już aktywna na 5 urządzeniach (TV i Android). Aby aktywować to urządzenie, najpierw usuń jedno ze swojego konta.",manage:"Zarządzaj swoimi urządzeniami",deviceLabel:"Urządzenie",lastSeen:"ostatnio używane"},
    ru:{title:"Достигнут лимит: 5 устройств",body:"Эта лицензия уже активна на 5 устройствах (ТВ и Android). Чтобы активировать это устройство, сначала удалите одно из своего аккаунта.",manage:"Управление устройствами",deviceLabel:"Устройство",lastSeen:"последнее использование"},
    ar:{title:"تم الوصول للحد الأقصى: 5 أجهزة",body:"هذا الترخيص نشط بالفعل على 5 أجهزة (تلفزيون وAndroid). لتفعيل هذا الجهاز أزل أولاً جهازًا من حسابك.",manage:"إدارة أجهزتك",deviceLabel:"جهاز",lastSeen:"آخر استخدام"}
};
function showDeviceLimitError(data){
    const t=DEVICE_LIMIT_I18N[currentLang]||DEVICE_LIMIT_I18N.it;
    const el=document.getElementById('errorMessage');
    const devs=Array.isArray(data&&data.devices)?data.devices:[];
    const list=devs.map((d,i)=>{
        const name=d.device_name||(t.deviceLabel+' '+(i+1));
        const date=d.last_active?new Date(d.last_active).toLocaleDateString():'';
        const safeName=name.replace(/[<>]/g,'');
        return `<li>${safeName}${date?` <span style="opacity:0.6">— ${t.lastSeen} ${date}</span>`:''}</li>`;
    }).join('');
    el.innerHTML=`<svg viewBox="0 0 24 24" style="width:16px;height:16px;stroke:currentColor;stroke-width:2;fill:none;flex-shrink:0;"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg><div><strong>${t.title}</strong><br><span>${t.body}</span>${list?`<ul style="margin-top:10px;padding-left:20px;font-size:14px;">${list}</ul>`:''}<a href="/login.html" style="display:inline-block;margin-top:12px;color:#d85aa3;text-decoration:underline;">${t.manage} →</a></div>`;
    el.classList.add('show');
    el.style.alignItems='flex-start';
}

function _initLang(){
    const RE=/^(it|en|de|es|fr|pt|tr|nl|pl|ru|ar)$/;
    const m=document.cookie.match(/burgtv_lang=([^;]+)/);
    if(m && RE.test(m[1])) return m[1];
    const sv=localStorage.getItem('preferredLanguage')||localStorage.getItem('preferredLang')||localStorage.getItem('lang'); if(sv && RE.test(sv)) return sv;
    const nv=((navigator.languages&&navigator.languages[0])||navigator.language||'').slice(0,2).toLowerCase(); if(RE.test(nv)) return nv;
    return 'en';
}
let currentLang=_initLang(),selectedPlan='annual';
const urlParams=new URLSearchParams(window.location.search),tvCode=urlParams.get('code'),planParam=urlParams.get('plan');
function changeLanguage(l){
    if(!translations[l])l='it';
    currentLang=l;
    localStorage.setItem('preferredLanguage',l);
    localStorage.setItem('preferredLang',l);
    localStorage.setItem('lang',l);
    const dom=location.hostname.endsWith('.burgtv.com')||location.hostname==='burgtv.com'?'; domain=.burgtv.com':'';
    document.cookie='burgtv_lang='+l+'; max-age=31536000; path=/'+dom+'; SameSite=Lax';
    document.querySelectorAll('.lang-btn').forEach(b=>b.classList.remove('active'));
    const b=document.getElementById('btn-'+l);if(b)b.classList.add('active');
    document.documentElement.dir=(l==='ar'?'rtl':'ltr');updateTexts();
}
function updateTexts(){showPayNote();const t=translations[currentLang];document.querySelectorAll('[data-i18n]').forEach(e=>{const k=e.getAttribute('data-i18n');if(t[k])e.textContent=t[k]});document.querySelectorAll('[data-i18n-html]').forEach(e=>{const k=e.getAttribute('data-i18n-html');if(t[k])e.innerHTML=t[k]});document.querySelectorAll('[data-i18n-attr]').forEach(e=>{const p=e.getAttribute('data-i18n-attr').split(':');if(t[p[1]])e.setAttribute(p[0],t[p[1]])});document.documentElement.lang=currentLang;if(t.pageTitle)document.title=t.pageTitle;const pb={it:'Popolare',en:'Popular',de:'Beliebt',es:'Popular',fr:'Populaire',pt:'Popular',tr:'Popüler',nl:'Populair',pl:'Popularny',ru:'Популярный',ar:'الأكثر شيوعًا'};const pc=document.getElementById('planPermanent');if(pc)pc.setAttribute('data-badge',pb[currentLang]||pb.en)}
// prezzo e rinnovo scritti vicino al pulsante, prima del pagamento
function showPayNote(){document.getElementById('payNote').textContent=translations[currentLang][selectedPlan==='permanent'?'payNotePermanent':'payNoteAnnual']}
function selectPlan(p){selectedPlan=p;showPayNote();const r=document.querySelector('input[name="plan"][value="'+p+'"]');if(r&&!r.checked)r.checked=true;document.getElementById('planAnnual').classList.toggle('selected',p==='annual');document.getElementById('planPermanent').classList.toggle('selected',p==='permanent')}
document.querySelectorAll('input[name="plan"]').forEach(r=>r.addEventListener('change',()=>{if(r.checked)selectPlan(r.value)}));
function togglePassword(i,ic,btn){const inp=document.getElementById(i),icon=document.getElementById(ic);if(btn)btn.setAttribute('aria-pressed',inp.type==='password'?'true':'false');if(inp.type==='password'){inp.type='text';icon.innerHTML='<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>'}else{inp.type='password';icon.innerHTML='<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>'}}
// Turnstile: caricato al primo uso del modulo (assets/js/bv-turnstile.js), token inviato a /register
function showError(m,focusId){const box=document.getElementById('errorMessage');box.classList.add('show');document.getElementById('errorText').textContent=m;if(focusId){const f=document.getElementById(focusId);if(f){f.setAttribute('aria-invalid','true');f.focus()}}}
function hideError(){document.getElementById('errorMessage').classList.remove('show');document.getElementById('errorText').textContent='';document.querySelectorAll('[aria-invalid]').forEach(e=>e.removeAttribute('aria-invalid'))}
function addLink(href,testo){const a=document.createElement('a');a.href=href;a.textContent=testo;a.style.cssText='color:inherit;font-weight:600;margin-inline-start:6px';document.getElementById('errorText').append(' ',a)}
function setLoading(l){const b=document.getElementById('payBtn'),t=document.getElementById('btnText');b.disabled=l;t.innerHTML=l?'<span class="spinner"></span>':translations[currentLang].payBtn}
async function handleSubmit(e){
    e.preventDefault();
    hideError();
    const email=document.getElementById('email').value.trim();
    const password=document.getElementById('password').value;
    const confirmPassword=document.getElementById('confirmPassword').value;
    const t=translations[currentLang];

    // 🔧 v1.1.30: TV code is OPTIONAL. Three sources, in priority order:
    //   1) ?code= URL parameter (set by the TV app when generating QR)
    //   2) Manually typed in tvCodeManual input
    //   3) None (registered directly from the website / Google Play marketing)
    // If typed manually we still validate the format to avoid silent typos,
    // but an empty manual field is perfectly accepted.
    let activeCode = tvCode;
    const manualEl = document.getElementById('tvCodeManual');
    if (!activeCode && manualEl) {
        const typed = (manualEl.value || '').trim().toUpperCase();
        if (typed) {
            if (!/^TV-[A-Z0-9]{4}$/.test(typed)) {
                showError(t.errors.invalidCode || 'Codice TV non valido (formato TV-XXXX)','tvCodeManual');
                return;
            }
            activeCode = typed;
        }
        // empty typed → activeCode stays null, signup-style flow
    }

    if(!email||!email.includes('@')){showError(t.errors.email,'email');return}
    if(password.length<8){showError(t.errors.password,'password');return}
    if(password!==confirmPassword){showError(t.errors.passwordMatch,'confirmPassword');return}

    setLoading(true);

    // Token anti-bot: se il widget non e' ancora pronto lo aspettiamo (max 20 s)
    const turnstileToken = window.BVTS ? await BVTS.token() : null;
    if(!turnstileToken){showError(t.errors.verify);setLoading(false);return}

    try{
        // 1. Prima crea l'account — passa activation_code solo se presente
        const regBody = {email, password, turnstile_token: turnstileToken, source: 'web'};
        if (activeCode) regBody.activation_code = activeCode;
        const regRes = await fetch(`${SUPABASE_URL}/functions/v1/register`,{
            method:'POST',
            headers:{'Content-Type':'application/json','Authorization':`Bearer ${SUPABASE_ANON_KEY}`},
            body:JSON.stringify(regBody)
        });
        const regData = await regRes.json();
        if (window.BVTS) BVTS.consume(); // il token vale una sola volta

        if(!regRes.ok){
            if(regData.error_code && String(regData.error_code).indexOf('turnstile')===0){
                showError(t.errors.verify);
            } else if(regData.error && regData.error.includes('esiste già')){
                showError(t.errors.emailExists || 'Un account con questa email esiste già');
                // 22/12 (W4): chi si e' gia' registrato paga dalla pagina dell'account
                addLink('login.html', t.loginLink);
            } else if (regRes.status === 429 && window.BVAccountTesti) {
                showError(BVAccountTesti.per(currentLang).eMany);
            } else {
                throw new Error(regData.error || 'Registration failed');
            }
            setLoading(false);
            return;
        }

        // Salva sessione
        localStorage.setItem('session_token', regData.session_token);
        localStorage.setItem('user_email', email);
        localStorage.setItem('user_id', regData.user.id);

        // 2. Vai al checkout Stripe — code solo se presente
        // revisione 29/10: la sessione appena creata serve al server per agganciare il TV a una licenza esistente
        const checkoutBody = {email, plan:selectedPlan, session_token: regData.session_token};
        if (activeCode) checkoutBody.code = activeCode;
        const r=await fetch(`${SUPABASE_URL}/functions/v1/create-checkout-session`,{
            method:'POST',
            headers:{'Content-Type':'application/json','Authorization':`Bearer ${SUPABASE_ANON_KEY}`},
            body:JSON.stringify(checkoutBody)
        });
        const d=await r.json();

        // 🔧 v1.1.12: 5-device limit (HTTP 409) — render the multilingual prompt
        // with the device list so the user can act on it (remove one + retry).
        if(r.status===409 && d && d.error_code==='device_limit_exceeded'){
            showDeviceLimitError(d);
            setLoading(false);
            return;
        }
        if(d.already_licensed){
            // 🔧 v1.1.30: if there's no TV code (signup-style flow), redirect to
            // account dashboard. Otherwise keep the legacy /attiva/success.html
            // page that knows how to render the device-already-active state.
            if (!activeCode) {
                window.location.href = 'account.html?welcome=existing';
                return;
            }
            const slotParam=d.slot?`&slot=${encodeURIComponent(d.slot)}`:'';
            const statusParam=d.status?`&s=${encodeURIComponent(d.status)}`:'';
            window.location.href=`attiva/success.html?already=true${slotParam}${statusParam}`;
            return;
        }
        // 🔧 v1.1.30: handle specific error codes from the backend before
        // falling through to the generic catch.
        if (!r.ok) {
            const backendMsg = (d.error || '').toLowerCase();
            if (backendMsg.includes('activation code') || backendMsg.includes('codice')) {
                // Invalid or expired TV code (format was OK but session doesn't exist)
                showError(t.errors.invalidOrExpiredCode || 'Codice TV non valido o scaduto. Genera un nuovo codice dalla TV oppure registrati senza codice.');
                setLoading(false);
                return;
            }
            // 22/12: il server risponde in italiano; qui il motivo si dice nella lingua della pagina
            const altri = window.BVAccountTesti ? BVAccountTesti.per(currentLang) : {};
            const chiave = {payment_received:'received', subscription_alive:'alive', try_later:'later', too_many:'eMany'}[d.error_code] || (r.status===429 ? 'eMany' : r.status>=500 ? 'later' : '');
            showError(altri[chiave] || t.errors.generic);
            if (d.error_code === 'payment_received' || d.error_code === 'subscription_alive') addLink('account.html', altri.goAccount);
            setLoading(false);
            return;
        }
        if(d.checkout_url)window.location.href=d.checkout_url;
        else throw new Error('No checkout URL');
    }catch(err){
        console.error('Error:',err);
        if (window.BVTS) BVTS.consume();
        showError(translations[currentLang].errors.generic);
        setLoading(false);
    }
}
document.addEventListener('DOMContentLoaded',function(){
    changeLanguage(currentLang);
    if(tvCode){
        document.getElementById('tvCode').textContent=tvCode;
        document.getElementById('tvCodeBox').style.display='flex';
    } else {
        // 🔧 v1.1.12: no ?code= in URL → let the user type it manually.
        document.getElementById('tvCodeManualBox').style.display='block';
    }
    if(planParam==='permanent')selectPlan('permanent');
    else if(planParam==='annual')selectPlan('annual');
});


// 22/12: gestori fuori dall'HTML, cosi' la CSP puo' vietare ogni script scritto nella pagina
document.querySelector('[data-ev="1"]').addEventListener('click', function (event) { changeLanguage('it'); });
document.querySelector('[data-ev="2"]').addEventListener('click', function (event) { changeLanguage('en'); });
document.querySelector('[data-ev="3"]').addEventListener('click', function (event) { changeLanguage('de'); });
document.querySelector('[data-ev="4"]').addEventListener('click', function (event) { changeLanguage('es'); });
document.querySelector('[data-ev="5"]').addEventListener('click', function (event) { changeLanguage('fr'); });
document.querySelector('[data-ev="6"]').addEventListener('click', function (event) { changeLanguage('pt'); });
document.querySelector('[data-ev="7"]').addEventListener('click', function (event) { changeLanguage('tr'); });
document.querySelector('[data-ev="8"]').addEventListener('click', function (event) { changeLanguage('nl'); });
document.querySelector('[data-ev="9"]').addEventListener('click', function (event) { changeLanguage('pl'); });
document.querySelector('[data-ev="10"]').addEventListener('click', function (event) { changeLanguage('ru'); });
document.querySelector('[data-ev="11"]').addEventListener('click', function (event) { changeLanguage('ar'); });
document.querySelector('[data-ev="12"]').addEventListener('submit', function (event) { handleSubmit(event); });
document.querySelector('[data-ev="13"]').addEventListener('click', function (event) { togglePassword('password','eyeIcon1',this); });
document.querySelector('[data-ev="14"]').addEventListener('click', function (event) { togglePassword('confirmPassword','eyeIcon2',this); });
