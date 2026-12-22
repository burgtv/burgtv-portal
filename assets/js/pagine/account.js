/* BurgTV · codice di account.html (22/12/2026: spostato qui senza cambiarlo, per la CSP senza 'unsafe-inline') */
const SUPABASE_URL='https://api.burgtv.com';
const ANON_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVnc3BtcWZkdWFiZm1mc294cW9jIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDQ1NTMyMDEsImV4cCI6MjA2MDEyOTIwMX0.1Xj4sa51Wi8U1Ebm4B3DE5JxCR3eTx2TQUxfV0TaA-I';

// 5-language dictionary used through data-i18n. Use data-i18n on the element
// for textContent, plus data-i18n-attr if you want to translate an attribute
// (e.g. placeholder) instead.
const T = {
    it:{title:"Account",dashboard:"Dashboard",sec_info:"Informazioni account",lbl_email:"Email",lbl_plan:"Piano",plan_permanent:"Licenza per sempre",plan_annual:"Abbonamento Annuale",plan_trial:"Prova gratuita (7 giorni)",sec_subscription:"Abbonamento",manage_sub:"Gestisci abbonamento",manage_sub_hint:"Modifica metodo di pagamento o annulla",sec_devices:"I tuoi dispositivi",devices_hint:"La licenza del sito vale su 5 dispositivi in totale tra TV (Fire TV, Google TV, Android TV) e telefoni o tablet Android. Su iPhone e iPad Premium si acquista nell’App Store, a parte.",no_devices:"Nessun dispositivo registrato",loading:"Caricamento…",load_error:"Errore nel caricamento",this_device:"Questo dispositivo",rename:"Rinomina",remove:"Rimuovi",rename_title:"Rinomina dispositivo",rename_hint:"Scegli un nome facile da riconoscere (es. Salotto)",rename_cancel:"Annulla",rename_save:"Salva",rename_too_short:"Il nome deve avere almeno 2 caratteri",rename_ok:"Dispositivo rinominato",remove_confirm:"Rimuovere \"{name}\" dai tuoi dispositivi?",sec_change_password:"Cambia password",cp_old:"Password attuale",cp_new:"Nuova password (almeno 8 caratteri)",cp_confirm:"Conferma nuova password",cp_submit:"Aggiorna password",cp_too_short:"La password deve avere almeno 8 caratteri",cp_no_match:"Le password non corrispondono",cp_same:"La nuova password deve essere diversa",cp_ok:"Password aggiornata",cp_forgot:"Hai dimenticato la password?",cp_reset_link:"Reimpostala via email",sec_session:"Sessione",logout:"Esci",sec_delete:"Cancellare l'account (eliminare tutti i dati)",delete_vs_cancel:"Vuoi solo non pagare più ma tenere accesso fino a fine periodo? Usa <strong>\"Gestisci abbonamento\"</strong> sopra (apre il portale Stripe).",error:"Errore. Contatta info@burgtv.com",footer_privacy:"Privacy Policy",footer_terms:"Termini di Servizio",device_main:"Dispositivo principale",device_added_manually:"Dispositivo aggiunto manualmente",device_unknown:"Sconosciuto"},
    en:{title:"Account",dashboard:"Dashboard",sec_info:"Account info",lbl_email:"Email",lbl_plan:"Plan",plan_permanent:"Lifetime license",plan_annual:"Annual subscription",plan_trial:"Free trial (7 days)",sec_subscription:"Subscription",manage_sub:"Manage subscription",manage_sub_hint:"Change payment method or cancel",sec_devices:"Your devices",devices_hint:"The website license works on 5 devices in total across TVs (Fire TV, Google TV, Android TV) and Android phones or tablets. On iPhone and iPad, Premium is purchased separately in the App Store.",no_devices:"No devices registered",loading:"Loading…",load_error:"Loading error",this_device:"This device",rename:"Rename",remove:"Remove",rename_title:"Rename device",rename_hint:"Pick a name that's easy to recognize (e.g. Living Room)",rename_cancel:"Cancel",rename_save:"Save",rename_too_short:"Name must be at least 2 characters",rename_ok:"Device renamed",remove_confirm:"Remove \"{name}\" from your devices?",sec_change_password:"Change password",cp_old:"Current password",cp_new:"New password (at least 8 characters)",cp_confirm:"Confirm new password",cp_submit:"Update password",cp_too_short:"Password must be at least 8 characters",cp_no_match:"Passwords do not match",cp_same:"New password must be different",cp_ok:"Password updated",cp_forgot:"Forgot your password?",cp_reset_link:"Reset via email",sec_session:"Session",logout:"Sign out",sec_delete:"Delete account (erase all data)",delete_vs_cancel:"Just want to stop paying but keep access until the period ends? Use <strong>\"Manage subscription\"</strong> above (opens the Stripe portal).",error:"Error. Contact info@burgtv.com",footer_privacy:"Privacy Policy",footer_terms:"Terms of Service",device_main:"Main device",device_added_manually:"Manually added device",device_unknown:"Unknown"},
    de:{title:"Konto",dashboard:"Dashboard",sec_info:"Kontoinformationen",lbl_email:"E-Mail",lbl_plan:"Plan",plan_permanent:"Lizenz für immer",plan_annual:"Jahresabonnement",plan_trial:"Kostenlose Testphase (7 Tage)",sec_subscription:"Abonnement",manage_sub:"Abonnement verwalten",manage_sub_hint:"Zahlungsmethode ändern oder kündigen",sec_devices:"Deine Geräte",devices_hint:"Die Lizenz der Website gilt für insgesamt 5 Geräte zwischen Fernsehern (Fire TV, Google TV, Android TV) und Android-Smartphones oder -Tablets. Auf iPhone und iPad kaufst du Premium separat im App Store.",no_devices:"Keine Geräte registriert",loading:"Wird geladen…",load_error:"Fehler beim Laden",this_device:"Dieses Gerät",rename:"Umbenennen",remove:"Entfernen",rename_title:"Gerät umbenennen",rename_hint:"Wähle einen Namen, den du leicht wiedererkennst (z. B. Wohnzimmer)",rename_cancel:"Abbrechen",rename_save:"Speichern",rename_too_short:"Name muss mindestens 2 Zeichen haben",rename_ok:"Gerät umbenannt",remove_confirm:"\"{name}\" aus deinen Geräten entfernen?",sec_change_password:"Passwort ändern",cp_old:"Aktuelles Passwort",cp_new:"Neues Passwort (mind. 8 Zeichen)",cp_confirm:"Neues Passwort bestätigen",cp_submit:"Passwort aktualisieren",cp_too_short:"Das Passwort muss mindestens 8 Zeichen haben",cp_no_match:"Passwörter stimmen nicht überein",cp_same:"Neues Passwort muss anders sein",cp_ok:"Passwort aktualisiert",cp_forgot:"Passwort vergessen?",cp_reset_link:"Per E-Mail zurücksetzen",sec_session:"Sitzung",logout:"Abmelden",sec_delete:"Konto löschen (alle Daten entfernen)",delete_vs_cancel:"Du möchtest nur nicht mehr zahlen, aber bis zum Ende des Zeitraums Zugang behalten? Nutze oben <strong>\"Abonnement verwalten\"</strong> (öffnet das Stripe-Portal).",error:"Fehler. Schreib an info@burgtv.com",footer_privacy:"Datenschutz",footer_terms:"Nutzungsbedingungen",device_main:"Hauptgerät",device_added_manually:"Manuell hinzugefügtes Gerät",device_unknown:"Unbekannt"},
    es:{title:"Cuenta",dashboard:"Panel",sec_info:"Información de cuenta",lbl_email:"Correo",lbl_plan:"Plan",plan_permanent:"Licencia para siempre",plan_annual:"Suscripción anual",plan_trial:"Prueba gratuita (7 días)",sec_subscription:"Suscripción",manage_sub:"Gestionar suscripción",manage_sub_hint:"Cambiar método de pago o cancelar",sec_devices:"Tus dispositivos",devices_hint:"La licencia del sitio vale en 5 dispositivos en total entre televisores (Fire TV, Google TV, Android TV) y móviles o tablets Android. En iPhone y iPad, Premium se compra aparte en el App Store.",no_devices:"Ningún dispositivo registrado",loading:"Cargando…",load_error:"Error al cargar",this_device:"Este dispositivo",rename:"Renombrar",remove:"Eliminar",rename_title:"Renombrar dispositivo",rename_hint:"Elige un nombre fácil de reconocer (ej. Salón)",rename_cancel:"Cancelar",rename_save:"Guardar",rename_too_short:"El nombre debe tener al menos 2 caracteres",rename_ok:"Dispositivo renombrado",remove_confirm:"¿Eliminar \"{name}\" de tus dispositivos?",sec_change_password:"Cambiar contraseña",cp_old:"Contraseña actual",cp_new:"Nueva contraseña (mín. 8 caracteres)",cp_confirm:"Confirmar nueva contraseña",cp_submit:"Actualizar contraseña",cp_too_short:"La contraseña debe tener al menos 8 caracteres",cp_no_match:"Las contraseñas no coinciden",cp_same:"La nueva contraseña debe ser diferente",cp_ok:"Contraseña actualizada",cp_forgot:"¿Olvidaste tu contraseña?",cp_reset_link:"Restablecer por correo",sec_session:"Sesión",logout:"Cerrar sesión",sec_delete:"Eliminar cuenta (borrar todos los datos)",delete_vs_cancel:"¿Solo quieres dejar de pagar pero mantener acceso hasta fin de período? Usa <strong>\"Gestionar suscripción\"</strong> arriba (abre el portal de Stripe).",error:"Error. Contacta info@burgtv.com",footer_privacy:"Política de Privacidad",footer_terms:"Términos del servicio",device_main:"Dispositivo principal",device_added_manually:"Dispositivo añadido manualmente",device_unknown:"Desconocido"},
    fr:{title:"Compte",dashboard:"Tableau de bord",sec_info:"Informations du compte",lbl_email:"E-mail",lbl_plan:"Plan",plan_permanent:"Licence à vie",plan_annual:"Abonnement annuel",plan_trial:"Essai gratuit (7 jours)",sec_subscription:"Abonnement",manage_sub:"Gérer l'abonnement",manage_sub_hint:"Changer le mode de paiement ou annuler",sec_devices:"Vos appareils",devices_hint:"La licence du site est valable sur 5 appareils au total entre TV (Fire TV, Google TV, Android TV) et téléphones ou tablettes Android. Sur iPhone et iPad, Premium s’achète séparément dans l’App Store.",no_devices:"Aucun appareil enregistré",loading:"Chargement…",load_error:"Erreur de chargement",this_device:"Cet appareil",rename:"Renommer",remove:"Supprimer",rename_title:"Renommer l'appareil",rename_hint:"Choisissez un nom facile à reconnaître (ex. Salon)",rename_cancel:"Annuler",rename_save:"Enregistrer",rename_too_short:"Le nom doit comporter au moins 2 caractères",rename_ok:"Appareil renommé",remove_confirm:"Supprimer « {name} » de vos appareils ?",sec_change_password:"Changer le mot de passe",cp_old:"Mot de passe actuel",cp_new:"Nouveau mot de passe (8 caractères min.)",cp_confirm:"Confirmer le nouveau mot de passe",cp_submit:"Mettre à jour le mot de passe",cp_too_short:"Le mot de passe doit comporter au moins 8 caractères",cp_no_match:"Les mots de passe ne correspondent pas",cp_same:"Le nouveau mot de passe doit être différent",cp_ok:"Mot de passe mis à jour",cp_forgot:"Mot de passe oublié ?",cp_reset_link:"Réinitialiser par email",sec_session:"Session",logout:"Déconnexion",sec_delete:"Supprimer le compte (effacer toutes les données)",delete_vs_cancel:"Vous voulez seulement arrêter de payer mais garder l'accès jusqu'à la fin de la période ? Utilisez <strong>« Gérer l'abonnement »</strong> ci-dessus (portail Stripe).",error:"Erreur. Contactez info@burgtv.com",footer_privacy:"Politique de confidentialité",footer_terms:"Conditions de service",device_main:"Appareil principal",device_added_manually:"Appareil ajouté manuellement",device_unknown:"Inconnu"},
    pt:{title:"Conta",dashboard:"Painel",sec_info:"Informações da conta",lbl_email:"Email",lbl_plan:"Plano",plan_permanent:"Licença para sempre",plan_annual:"Assinatura Anual",plan_trial:"Teste grátis (7 dias)",sec_subscription:"Assinatura",manage_sub:"Gerenciar assinatura",manage_sub_hint:"Alterar forma de pagamento ou cancelar",sec_devices:"Seus dispositivos",devices_hint:"A licença do site vale em 5 dispositivos no total entre TVs (Fire TV, Google TV, Android TV) e celulares ou tablets Android. No iPhone e no iPad, o Premium é comprado à parte na App Store.",no_devices:"Nenhum dispositivo registrado",loading:"Carregando…",load_error:"Erro ao carregar",this_device:"Este dispositivo",rename:"Renomear",remove:"Remover",rename_title:"Renomear dispositivo",rename_hint:"Escolha um nome fácil de reconhecer (ex. Sala)",rename_cancel:"Cancelar",rename_save:"Salvar",rename_too_short:"O nome deve ter pelo menos 2 caracteres",rename_ok:"Dispositivo renomeado",remove_confirm:"Remover \"{name}\" dos seus dispositivos?",sec_change_password:"Alterar senha",cp_old:"Senha atual",cp_new:"Nova senha (mín. 8 caracteres)",cp_confirm:"Confirmar nova senha",cp_submit:"Atualizar senha",cp_too_short:"A senha deve ter pelo menos 8 caracteres",cp_no_match:"As senhas não coincidem",cp_same:"A nova senha deve ser diferente",cp_ok:"Senha atualizada",cp_forgot:"Esqueceu a senha?",cp_reset_link:"Redefinir por e-mail",sec_session:"Sessão",logout:"Sair",sec_delete:"Excluir a conta (apagar todos os dados)",delete_vs_cancel:"Quer apenas parar de pagar, mas manter o acesso até o fim do período? Use <strong>\"Gerenciar assinatura\"</strong> acima (abre o portal Stripe).",error:"Erro. Entre em contato com info@burgtv.com",footer_privacy:"Política de Privacidade",footer_terms:"Termos de Serviço",device_main:"Dispositivo principal",device_added_manually:"Dispositivo adicionado manualmente",device_unknown:"Desconhecido"},
    tr:{title:"Hesap",dashboard:"Pano",sec_info:"Hesap bilgileri",lbl_email:"E-posta",lbl_plan:"Plan",plan_permanent:"Ömür boyu lisans",plan_annual:"Yıllık Abonelik",plan_trial:"Ücretsiz deneme (7 gün)",sec_subscription:"Abonelik",manage_sub:"Aboneliği yönet",manage_sub_hint:"Ödeme yöntemini değiştir veya iptal et",sec_devices:"Cihazların",devices_hint:"Sitedeki lisans, TV’ler (Fire TV, Google TV, Android TV) ile Android telefon veya tabletler arasında toplam 5 cihazda geçerlidir. iPhone ve iPad’de Premium, App Store’dan ayrıca satın alınır.",no_devices:"Kayıtlı cihaz yok",loading:"Yükleniyor…",load_error:"Yükleme hatası",this_device:"Bu cihaz",rename:"Yeniden adlandır",remove:"Kaldır",rename_title:"Cihazı yeniden adlandır",rename_hint:"Kolay tanınan bir ad seç (ör. Salon)",rename_cancel:"İptal",rename_save:"Kaydet",rename_too_short:"Ad en az 2 karakter olmalı",rename_ok:"Cihaz yeniden adlandırıldı",remove_confirm:"\"{name}\" cihazlarından kaldırılsın mı?",sec_change_password:"Şifre değiştir",cp_old:"Mevcut şifre",cp_new:"Yeni şifre (en az 8 karakter)",cp_confirm:"Yeni şifreyi onayla",cp_submit:"Şifreyi güncelle",cp_too_short:"Şifre en az 8 karakter olmalı",cp_no_match:"Şifreler eşleşmiyor",cp_same:"Yeni şifre farklı olmalı",cp_ok:"Şifre güncellendi",cp_forgot:"Şifreni mi unuttun?",cp_reset_link:"E-posta ile sıfırla",sec_session:"Oturum",logout:"Çıkış yap",sec_delete:"Hesabı sil (tüm verileri sil)",delete_vs_cancel:"Sadece ödemeyi durdurup dönem sonuna kadar erişimini korumak mı istiyorsun? Yukarıdaki <strong>\"Aboneliği yönet\"</strong> seçeneğini kullan (Stripe portalını açar).",error:"Hata. info@burgtv.com ile iletişime geç",footer_privacy:"Gizlilik Politikası",footer_terms:"Hizmet Şartları",device_main:"Ana cihaz",device_added_manually:"Manuel olarak eklenen cihaz",device_unknown:"Bilinmiyor"},
    nl:{title:"Account",dashboard:"Dashboard",sec_info:"Accountgegevens",lbl_email:"E-mail",lbl_plan:"Abonnement",plan_permanent:"Licentie voor altijd",plan_annual:"Jaarabonnement",plan_trial:"Gratis proefperiode (7 dagen)",sec_subscription:"Abonnement",manage_sub:"Abonnement beheren",manage_sub_hint:"Betaalmethode wijzigen of opzeggen",sec_devices:"Je apparaten",devices_hint:"De licentie van de website geldt op 5 apparaten in totaal tussen tv’s (Fire TV, Google TV, Android TV) en Android-telefoons of -tablets. Op iPhone en iPad koop je Premium apart in de App Store.",no_devices:"Geen apparaten geregistreerd",loading:"Laden…",load_error:"Laadfout",this_device:"Dit apparaat",rename:"Hernoemen",remove:"Verwijderen",rename_title:"Apparaat hernoemen",rename_hint:"Kies een naam die makkelijk te herkennen is (bijv. Woonkamer)",rename_cancel:"Annuleren",rename_save:"Opslaan",rename_too_short:"Naam moet minstens 2 tekens bevatten",rename_ok:"Apparaat hernoemd",remove_confirm:"\"{name}\" uit je apparaten verwijderen?",sec_change_password:"Wachtwoord wijzigen",cp_old:"Huidig wachtwoord",cp_new:"Nieuw wachtwoord (min. 8 tekens)",cp_confirm:"Bevestig nieuw wachtwoord",cp_submit:"Wachtwoord bijwerken",cp_too_short:"Het wachtwoord moet minstens 8 tekens hebben",cp_no_match:"Wachtwoorden komen niet overeen",cp_same:"Nieuw wachtwoord moet anders zijn",cp_ok:"Wachtwoord bijgewerkt",cp_forgot:"Wachtwoord vergeten?",cp_reset_link:"Reset via e-mail",sec_session:"Sessie",logout:"Uitloggen",sec_delete:"Account verwijderen (alle gegevens wissen)",delete_vs_cancel:"Wil je alleen stoppen met betalen maar toegang houden tot het einde van de periode? Gebruik hierboven <strong>\"Abonnement beheren\"</strong> (opent het Stripe-portaal).",error:"Fout. Neem contact op via info@burgtv.com",footer_privacy:"Privacybeleid",footer_terms:"Servicevoorwaarden",device_main:"Hoofdapparaat",device_added_manually:"Handmatig toegevoegd apparaat",device_unknown:"Onbekend"},
    pl:{title:"Konto",dashboard:"Panel",sec_info:"Informacje o koncie",lbl_email:"E-mail",lbl_plan:"Plan",plan_permanent:"Licencja na zawsze",plan_annual:"Subskrypcja roczna",plan_trial:"Bezpłatny okres próbny (7 dni)",sec_subscription:"Subskrypcja",manage_sub:"Zarządzaj subskrypcją",manage_sub_hint:"Zmień metodę płatności lub anuluj",sec_devices:"Twoje urządzenia",devices_hint:"Licencja ze strony działa łącznie na 5 urządzeniach: telewizorach (Fire TV, Google TV, Android TV) oraz telefonach lub tabletach z Androidem. Na iPhonie i iPadzie Premium kupujesz osobno w App Store.",no_devices:"Brak zarejestrowanych urządzeń",loading:"Ładowanie…",load_error:"Błąd ładowania",this_device:"To urządzenie",rename:"Zmień nazwę",remove:"Usuń",rename_title:"Zmień nazwę urządzenia",rename_hint:"Wybierz łatwą do rozpoznania nazwę (np. Salon)",rename_cancel:"Anuluj",rename_save:"Zapisz",rename_too_short:"Nazwa musi mieć co najmniej 2 znaki",rename_ok:"Nazwa urządzenia zmieniona",remove_confirm:"Usunąć \"{name}\" z twoich urządzeń?",sec_change_password:"Zmień hasło",cp_old:"Obecne hasło",cp_new:"Nowe hasło (min. 8 znaków)",cp_confirm:"Potwierdź nowe hasło",cp_submit:"Zaktualizuj hasło",cp_too_short:"Hasło musi mieć co najmniej 8 znaków",cp_no_match:"Hasła nie pasują do siebie",cp_same:"Nowe hasło musi być inne",cp_ok:"Hasło zaktualizowane",cp_forgot:"Nie pamiętasz hasła?",cp_reset_link:"Zresetuj przez e-mail",sec_session:"Sesja",logout:"Wyloguj się",sec_delete:"Usuń konto (skasuj wszystkie dane)",delete_vs_cancel:"Chcesz tylko przestać płacić, ale zachować dostęp do końca okresu? Użyj <strong>\"Zarządzaj subskrypcją\"</strong> powyżej (otwiera portal Stripe).",error:"Błąd. Skontaktuj się z info@burgtv.com",footer_privacy:"Polityka prywatności",footer_terms:"Warunki usługi",device_main:"Główne urządzenie",device_added_manually:"Ręcznie dodane urządzenie",device_unknown:"Nieznany"},
    ru:{title:"Аккаунт",dashboard:"Панель",sec_info:"Информация об аккаунте",lbl_email:"Email",lbl_plan:"Тариф",plan_permanent:"Бессрочная лицензия",plan_annual:"Годовая подписка",plan_trial:"Бесплатный период (7 дней)",sec_subscription:"Подписка",manage_sub:"Управление подпиской",manage_sub_hint:"Изменить способ оплаты или отменить",sec_devices:"Ваши устройства",devices_hint:"Лицензия с сайта действует в сумме на 5 устройствах: телевизорах (Fire TV, Google TV, Android TV) и Android-смартфонах или планшетах. На iPhone и iPad Premium покупается отдельно в App Store.",no_devices:"Нет зарегистрированных устройств",loading:"Загрузка…",load_error:"Ошибка загрузки",this_device:"Это устройство",rename:"Переименовать",remove:"Удалить",rename_title:"Переименовать устройство",rename_hint:"Выберите легко узнаваемое имя (напр. Гостиная)",rename_cancel:"Отмена",rename_save:"Сохранить",rename_too_short:"Имя должно содержать минимум 2 символа",rename_ok:"Устройство переименовано",remove_confirm:"Удалить \"{name}\" из ваших устройств?",sec_change_password:"Сменить пароль",cp_old:"Текущий пароль",cp_new:"Новый пароль (минимум 8 символов)",cp_confirm:"Подтвердите новый пароль",cp_submit:"Обновить пароль",cp_too_short:"Пароль должен содержать минимум 8 символов",cp_no_match:"Пароли не совпадают",cp_same:"Новый пароль должен отличаться",cp_ok:"Пароль обновлён",cp_forgot:"Забыли пароль?",cp_reset_link:"Сбросить по email",sec_session:"Сессия",logout:"Выйти",sec_delete:"Удалить аккаунт (стереть все данные)",delete_vs_cancel:"Просто хотите перестать платить, но сохранить доступ до конца периода? Используйте <strong>\"Управление подпиской\"</strong> выше (откроет портал Stripe).",error:"Ошибка. Свяжитесь с info@burgtv.com",footer_privacy:"Политика конфиденциальности",footer_terms:"Условия использования",device_main:"Главное устройство",device_added_manually:"Устройство добавлено вручную",device_unknown:"Неизвестно"},
    ar:{title:"الحساب",dashboard:"لوحة التحكم",sec_info:"معلومات الحساب",lbl_email:"البريد الإلكتروني",lbl_plan:"الخطة",plan_permanent:"ترخيص مدى الحياة",plan_annual:"اشتراك سنوي",plan_trial:"تجربة مجانية (7 أيام)",sec_subscription:"الاشتراك",manage_sub:"إدارة الاشتراك",manage_sub_hint:"تغيير طريقة الدفع أو الإلغاء",sec_devices:"أجهزتك",devices_hint:"ترخيص الموقع صالح على 5 أجهزة إجمالًا بين أجهزة التلفزيون (Fire TV وGoogle TV وAndroid TV) وهواتف Android أو أجهزتها اللوحية. أما على iPhone وiPad فيُشترى Premium بشكل منفصل من App Store.",no_devices:"لا توجد أجهزة مسجلة",loading:"جاري التحميل…",load_error:"خطأ في التحميل",this_device:"هذا الجهاز",rename:"إعادة تسمية",remove:"إزالة",rename_title:"إعادة تسمية الجهاز",rename_hint:"اختر اسماً سهل التعرف عليه (مثل غرفة المعيشة)",rename_cancel:"إلغاء",rename_save:"حفظ",rename_too_short:"يجب أن يحتوي الاسم على حرفين على الأقل",rename_ok:"تم تغيير اسم الجهاز",remove_confirm:"إزالة \"{name}\" من أجهزتك؟",sec_change_password:"تغيير كلمة المرور",cp_old:"كلمة المرور الحالية",cp_new:"كلمة المرور الجديدة (8 أحرف على الأقل)",cp_confirm:"تأكيد كلمة المرور الجديدة",cp_submit:"تحديث كلمة المرور",cp_too_short:"يجب أن تتكوّن كلمة المرور من 8 أحرف على الأقل",cp_no_match:"كلمات المرور غير متطابقة",cp_same:"يجب أن تكون كلمة المرور الجديدة مختلفة",cp_ok:"تم تحديث كلمة المرور",cp_forgot:"نسيت كلمة المرور؟",cp_reset_link:"إعادة التعيين عبر البريد الإلكتروني",sec_session:"الجلسة",logout:"تسجيل الخروج",sec_delete:"حذف الحساب (مسح جميع البيانات)",delete_vs_cancel:"تريد فقط التوقف عن الدفع مع الاحتفاظ بالوصول حتى نهاية الفترة؟ استخدم <strong>\"إدارة الاشتراك\"</strong> أعلاه (يفتح بوابة Stripe).",error:"خطأ. تواصل مع info@burgtv.com",footer_privacy:"سياسة الخصوصية",footer_terms:"شروط الخدمة",device_main:"الجهاز الرئيسي",device_added_manually:"جهاز مضاف يدوياً",device_unknown:"غير معروف"}
};
// Read initial lang from cookie (cross-subdomain) → localStorage → default IT
function _initLang(){
    const m = document.cookie.match(/burgtv_lang=([^;]+)/);
    if (m && /^(it|en|de|es|fr|pt|tr|nl|pl|ru|ar)$/.test(m[1])) return m[1];
    return localStorage.getItem('lang') || localStorage.getItem('preferredLang') || 'it';
}
let lang = _initLang();
let renameTarget = null; // {deviceId, currentName}

function applyLang(l) {
    if (!T[l]) l = 'it';
    lang = l;
    localStorage.setItem('lang', l);
    localStorage.setItem('preferredLang', l);
    const dom = location.hostname.endsWith('.burgtv.com') || location.hostname === 'burgtv.com' ? '; domain=.burgtv.com' : '';
    document.cookie = 'burgtv_lang=' + l + '; max-age=31536000; path=/' + dom + '; SameSite=Lax';
    const d = T[l] || T.it;
    document.documentElement.lang = l; document.documentElement.dir = (l === "ar" ? "rtl" : "ltr");
    document.querySelectorAll('.lang-btn').forEach(b => b.classList.toggle('active', b.dataset.lang === l));
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const k = el.dataset.i18n;
        const attr = el.dataset.i18nAttr;
        if (d[k] != null) {
            if (attr) { el.setAttribute(attr, d[k]); if (attr === 'placeholder') el.setAttribute('aria-label', d[k]); }
            // If translation contains HTML tags, use innerHTML; else safer textContent.
            else if (typeof d[k] === 'string' && d[k].indexOf('<') !== -1) el.innerHTML = d[k];
            else el.textContent = d[k];
        }
    });
    document.title = (d.title || 'Account') + ' - BurgTV';
    // Re-render dynamic parts (devices + plan).
    renderState();
    renderSync();
}

document.querySelectorAll('.lang-btn').forEach(b => b.addEventListener('click', () => applyLang(b.dataset.lang)));

function requireSession() {
    const token = localStorage.getItem('session_token');
    const email = localStorage.getItem('user_email');
    if (!token || !email) {
        window.location.href = 'login.html';
        return null;
    }
    return { token, email };
}

let _state = null; // cached license + devices payload

async function loadAccount(silenzioso) {
    const s = requireSession();
    if (!s) return;
    document.getElementById('userEmail').textContent = s.email;
    document.getElementById('emailDisplay').textContent = s.email;
    if (!silenzioso) document.getElementById('devicesList').innerHTML = `<div class="no-devices">${T[lang].loading}</div>`;
    try {
        const res = await fetch(`${SUPABASE_URL}/functions/v1/get-devices`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${ANON_KEY}` },
            body: JSON.stringify({ email: s.email, session_token: s.token })
        });
        if (res.status === 401) {
            localStorage.removeItem('session_token');
            window.location.href = 'login.html';
            return;
        }
        const data = await res.json();
        // 404 = nessuna licenza (si puo' comprare); ogni altro errore non e' "nessun dispositivo"
        if (!res.ok && data.error_code !== 'no_license') throw new Error('HTTP ' + res.status);
        _state = data;
        renderState();
    } catch (e) {
        console.error(e);
        document.getElementById('devicesList').innerHTML = `<div class="no-devices">${T[lang].load_error}</div>`;
    }
}

function renderState() {
    const d = T[lang] || T.it;
    const state = _state;
    if (!state) return;
    if (window.BVAccount) BVAccount.mostra(state);

    // Plan label
    const lic = state.license;
    let planText = '-';
    if (lic) {
        if (lic.is_trial) planText = d.plan_trial;
        else if (lic.type === 'permanent' || lic.type === 'lifetime') planText = d.plan_permanent;
        else planText = d.plan_annual;
    }
    document.getElementById('planDisplay').textContent = planText;

    // Subscription section: only when there is a recurring plan to manage.
    const hasActiveSub = !!(lic && (lic.type === 'annual' || lic.is_trial));
    const subEl = document.getElementById('subscriptionSection');
    subEl.style.display = hasActiveSub ? 'block' : 'none';

    // Devices
    const list = document.getElementById('devicesList');
    const devices = state.devices || [];
    const slot = state.slot || `${devices.length}/5`;
    document.getElementById('deviceCount').textContent = slot;
    if (devices.length === 0) {
        list.innerHTML = `<div class="no-devices">${d.no_devices}</div>`;
        return;
    }
    list.innerHTML = devices.map((dev, n) => {
        function _tDevName(n){if(!n)return d.this_device||'Device';if(n==='Dispositivo principale')return d.device_main||n;if(n==='Dispositivo aggiunto manualmente')return d.device_added_manually||n;return n}
        const safeName = syEsc(_tDevName(dev.device_name));
        const code = dev.device_code ? `<div class="device-code">${syEsc(dev.device_code)}</div>` : '';
        return `
            <div class="device-card">
                <div class="device-info">
                    <div class="device-icon"><svg viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="15" rx="2" ry="2"/><polyline points="17 2 12 7 7 2"/></svg></div>
                    <div>
                        <div class="device-name">${safeName}</div>
                        ${code}
                    </div>
                </div>
                <div class="device-actions">
                    <button class="device-btn" data-azione="rinomina" data-n="${n}">
                        <svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>
                        ${d.rename}
                    </button>
                    <button class="device-btn danger" data-azione="togli" data-n="${n}">
                        <svg viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                        ${d.remove}
                    </button>
                </div>
            </div>`;
    }).join('');
    list.querySelectorAll('button[data-azione]').forEach(b => b.addEventListener('click', () => {
        const dev = devices[Number(b.dataset.n)];
        (b.dataset.azione === 'togli' ? confirmRemove : openRename)(dev.device_id, dev.device_name || '');
    }));
}

// ===== Device rename =====
function openRename(deviceId, currentName) {
    renameTarget = { deviceId, currentName };
    document.getElementById('renameInput').value = currentName;
    document.getElementById('renameMsg').textContent = '';
    document.getElementById('renameModal').classList.add('show');
    setTimeout(() => document.getElementById('renameInput').focus(), 50);
}
function closeRename() {
    document.getElementById('renameModal').classList.remove('show');
    renameTarget = null;
}
async function submitRename() {
    const s = requireSession(); if (!s || !renameTarget) return;
    const newName = document.getElementById('renameInput').value.trim();
    const d = T[lang] || T.it;
    if (newName.length < 2) {
        document.getElementById('renameMsg').textContent = d.rename_too_short;
        return;
    }
    const btn = document.getElementById('renameBtn'); btn.disabled = true;
    try {
        const res = await fetch(`${SUPABASE_URL}/functions/v1/rename-device`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${ANON_KEY}` },
            body: JSON.stringify({ email: s.email, session_token: s.token, device_id: renameTarget.deviceId, device_name: newName })
        });
        const data = await res.json();
        if (data.success) {
            closeRename();
            loadAccount();
        } else {
            document.getElementById('renameMsg').textContent = data.error || d.error;
        }
    } catch (e) {
        document.getElementById('renameMsg').textContent = d.error;
    }
    btn.disabled = false;
}

// ===== Device remove =====
async function confirmRemove(deviceId, deviceName) {
    const d = T[lang] || T.it;
    const safeName = (deviceName || 'Device').replace(/"/g, "'");
    if (!confirm(d.remove_confirm.replace('{name}', () => safeName))) return;
    const s = requireSession(); if (!s) return;
    try {
        const res = await fetch(`${SUPABASE_URL}/functions/v1/remove-device`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${ANON_KEY}` },
            body: JSON.stringify({ email: s.email, session_token: s.token, device_id: deviceId })
        });
        const data = await res.json();
        if (data.success) loadAccount();
        else alert(data.error || d.error);
    } catch (e) {
        alert(d.error);
    }
}

// ===== Change password (no OTP) =====
async function submitChangePassword(ev) {
    ev.preventDefault();
    const s = requireSession(); if (!s) return;
    const d = T[lang] || T.it;
    const oldP = document.getElementById('cpOld').value;
    const newP = document.getElementById('cpNew').value;
    const confP = document.getElementById('cpConfirm').value;
    const msg = document.getElementById('cpMsg');
    msg.style.color = '#fca5a5';
    if (newP.length < 8) { msg.textContent = d.cp_too_short; return; }
    if (newP !== confP)  { msg.textContent = d.cp_no_match; return; }
    if (newP === oldP)   { msg.textContent = d.cp_same; return; }
    const btn = document.getElementById('cpBtn'); btn.disabled = true;
    try {
        const res = await fetch(`${SUPABASE_URL}/functions/v1/change-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${ANON_KEY}` },
            body: JSON.stringify({ session_token: s.token, old_password: oldP, new_password: newP })
        });
        const data = await res.json();
        if (data.success) {
            msg.style.color = '#6ee7b7';
            msg.textContent = d.cp_ok;
            document.getElementById('cpOld').value = '';
            document.getElementById('cpNew').value = '';
            document.getElementById('cpConfirm').value = '';
        } else {
            msg.textContent = data.error || d.error;
        }
    } catch (e) {
        msg.textContent = d.error;
    }
    btn.disabled = false;
}

// ===== Stripe Customer Portal (for annual subscriptions only) =====
async function manageSubscription() {
    const s = requireSession(); if (!s) return;
    const btn = document.getElementById('manageSubBtn');
    btn.disabled = true;
    try {
        const res = await fetch(`${SUPABASE_URL}/functions/v1/create-portal-session`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${ANON_KEY}` },
            body: JSON.stringify({ email: s.email, session_token: s.token })
        });
        const data = await res.json();
        if (data.portal_url) {
            window.location.href = data.portal_url;
        } else {
            alert(data.error || (T[lang] || T.it).error);
            btn.disabled = false;
        }
    } catch (e) {
        alert((T[lang] || T.it).error);
        btn.disabled = false;
    }
}

// ===== Logout (l'eliminazione dell'account e' in assets/js/bv-account.js) =====
function logout() {
    localStorage.removeItem('session_token');
    localStorage.removeItem('user_email');
    localStorage.removeItem('user_id');
    localStorage.removeItem('license_type');
    localStorage.removeItem('license_status');
    window.location.href = 'login.html';
}

// ===== Sincronizzazione cifrata (12/11/2026) =====
// Rotte account/sync-* del server (SPEC_BTVSYNC1 12.5): solo metadati. "Togli" = revoca IN ATTESA (la chiave la
// cambia un dispositivo del gruppo, con conferma); "Cancella i dati dal server" = attesa di 7 giorni, annullabile.
// Le azioni che tolgono chiedono la password ogni volta. Se il server non ha ancora le rotte (404) o la licenza non
// ha gruppi, la sezione resta nascosta.
const TS_SY = {
    it:{sy_title:"Sincronizzazione",sy_intro:"I dispositivi collegati condividono profili, playlist, preferiti e visti. Contenuti e nomi dei dispositivi sono cifrati: qui vedi solo il tipo di dispositivo e le date.",sy_group:"Gruppo {n}",sy_created:"Creato il {date}",sy_ndev:"Dispositivi attivi: {n}",sy_space:"Spazio usato sul server: {used} di {max}",sy_st_premium:"Premium attivo",sy_st_nopremium:"Premium scaduto",sy_st_banned:"Bloccato",sy_st_deleting:"Cancellazione programmata",sy_a_pending_t:"Dispositivo tolto: manca un passaggio",sy_a_pending:"Apri BurgTV su un altro dispositivo del gruppo e conferma «Cambia chiave». Finché non lo fai, nessun nuovo dispositivo può entrare nel gruppo.",sy_a_pending_since:"Richiesta aperta dal {date}.",sy_a_del_t:"I dati sul server verranno cancellati il {date}",sy_a_del:"Fino ad allora puoi annullare. I dati sui tuoi dispositivi restano.",sy_del_cancel:"Annulla la cancellazione",sy_a_ban_t:"Sincronizzazione bloccata dal supporto",sy_a_ban:"Per informazioni scrivi a info@burgtv.com. Puoi comunque cancellare i dati dal server.",sy_a_nop_t:"Nessun dispositivo Premium dal {date}",sy_a_nop:"La sincronizzazione è ferma. La copia sul server si cancella il {date}, se nel frattempo nessun dispositivo torna Premium.",sy_p_android:"Telefono o tablet Android",sy_app:"app {v}",sy_founder:"Ha creato il gruppo il {date}",sy_added:"Aggiunto il {date} da {dev}",sy_added_unknown:"Aggiunto il {date}",sy_seen:"Ultimo accesso: {when}",sy_today:"oggi",sy_yesterday:"ieri",sy_e_android:"Premium (licenza)",sy_e_android_off:"Licenza non attiva",sy_e_android_gift:"Premium in regalo",sy_e_android_gift_off:"Regalo finito",sy_e_apple:"Premium (App Store)",sy_e_apple_off:"Acquisto App Store non attivo",sy_e_apple_trial:"Prova Premium",sy_e_apple_trial_off:"Prova finita",sy_e_none:"Senza Premium",sy_pending:"In attesa del cambio chiave",sy_left_n:"Usciti o tolti: {n}",sy_st_left:"Uscito",sy_st_revoked:"Tolto",sy_remove:"Togli",sy_delete:"Cancella i dati dal server",sy_rv_title:"Togliere «{dev}»?",sy_rv_body:"Il dispositivo smette subito di sincronizzare. Per chiudere l'accesso, poi apri BurgTV su un altro dispositivo del gruppo e conferma «Cambia chiave». I dati già presenti sul dispositivo tolto non vengono cancellati.",sy_rv_ok:"Togli dispositivo",sy_dl_title:"Cancellare i dati dal server?",sy_dl_body:"La copia cifrata sul server verrà cancellata tra 7 giorni. Fino ad allora puoi annullare da qui o da un dispositivo del gruppo. I dati sui tuoi dispositivi restano.",sy_dl_ok:"Cancella tra 7 giorni",sy_pw:"Password dell'account",sy_pw_hint:"Per sicurezza serve la password a ogni azione.",sy_cancel:"Annulla",sy_err_pw_empty:"Scrivi la password",sy_err_pw:"Password non corretta",sy_err_many:"Troppi tentativi: riprova tra 10 minuti",sy_err_gone:"Questo gruppo o dispositivo non c'è più: la pagina è stata aggiornata.",sy_err:"Errore. Riprova o scrivi a info@burgtv.com",sy_ok_removed:"Dispositivo tolto. Ora conferma «Cambia chiave» su un altro dispositivo del gruppo.",sy_ok_delete:"Cancellazione programmata.",sy_ok_cancel:"Cancellazione annullata."},
    en:{sy_title:"Sync",sy_intro:"Linked devices share profiles, playlists, favorites and watched items. Content and device names are encrypted: here you only see the device type and dates.",sy_group:"Group {n}",sy_created:"Created on {date}",sy_ndev:"Active devices: {n}",sy_space:"Space used on the server: {used} of {max}",sy_st_premium:"Premium active",sy_st_nopremium:"Premium expired",sy_st_banned:"Blocked",sy_st_deleting:"Deletion scheduled",sy_a_pending_t:"Device removed: one step left",sy_a_pending:"Open BurgTV on another device in the group and confirm “Change key”. Until you do, no new device can join the group.",sy_a_pending_since:"Request open since {date}.",sy_a_del_t:"The data on the server will be deleted on {date}",sy_a_del:"You can cancel until then. The data on your devices stays.",sy_del_cancel:"Cancel deletion",sy_a_ban_t:"Sync blocked by support",sy_a_ban:"For details write to info@burgtv.com. You can still delete the data from the server.",sy_a_nop_t:"No Premium device since {date}",sy_a_nop:"Sync is paused. The copy on the server will be deleted on {date} unless a device becomes Premium again.",sy_p_android:"Android phone or tablet",sy_app:"app {v}",sy_founder:"Created the group on {date}",sy_added:"Added on {date} by {dev}",sy_added_unknown:"Added on {date}",sy_seen:"Last seen: {when}",sy_today:"today",sy_yesterday:"yesterday",sy_e_android:"Premium (license)",sy_e_android_off:"License not active",sy_e_android_gift:"Premium gift",sy_e_android_gift_off:"Gift ended",sy_e_apple:"Premium (App Store)",sy_e_apple_off:"App Store purchase not active",sy_e_apple_trial:"Premium trial",sy_e_apple_trial_off:"Trial ended",sy_e_none:"No Premium",sy_pending:"Waiting for key change",sy_left_n:"Left or removed: {n}",sy_st_left:"Left",sy_st_revoked:"Removed",sy_remove:"Remove",sy_delete:"Delete data from the server",sy_rv_title:"Remove “{dev}”?",sy_rv_body:"The device stops syncing right away. To close its access, then open BurgTV on another device in the group and confirm “Change key”. Data already on the removed device is not deleted.",sy_rv_ok:"Remove device",sy_dl_title:"Delete the data from the server?",sy_dl_body:"The encrypted copy on the server will be deleted in 7 days. Until then you can cancel here or from a device in the group. The data on your devices stays.",sy_dl_ok:"Delete in 7 days",sy_pw:"Account password",sy_pw_hint:"For security, every action needs your password.",sy_cancel:"Cancel",sy_err_pw_empty:"Enter your password",sy_err_pw:"Wrong password",sy_err_many:"Too many attempts: try again in 10 minutes",sy_err_gone:"This group or device no longer exists: the page has been refreshed.",sy_err:"Error. Try again or write to info@burgtv.com",sy_ok_removed:"Device removed. Now confirm “Change key” on another device in the group.",sy_ok_delete:"Deletion scheduled.",sy_ok_cancel:"Deletion cancelled."},
    de:{sy_title:"Synchronisierung",sy_intro:"Verbundene Geräte teilen Profile, Playlists, Favoriten und Gesehenes. Inhalte und Gerätenamen sind verschlüsselt: Hier siehst du nur den Gerätetyp und die Datumsangaben.",sy_group:"Gruppe {n}",sy_created:"Erstellt am {date}",sy_ndev:"Aktive Geräte: {n}",sy_space:"Belegter Speicher auf dem Server: {used} von {max}",sy_st_premium:"Premium aktiv",sy_st_nopremium:"Premium abgelaufen",sy_st_banned:"Gesperrt",sy_st_deleting:"Löschung geplant",sy_a_pending_t:"Gerät entfernt: ein Schritt fehlt",sy_a_pending:"Öffne BurgTV auf einem anderen Gerät der Gruppe und bestätige „Schlüssel ändern“. Bis dahin kann kein neues Gerät der Gruppe beitreten.",sy_a_pending_since:"Anfrage offen seit {date}.",sy_a_del_t:"Die Daten auf dem Server werden am {date} gelöscht",sy_a_del:"Bis dahin kannst du abbrechen. Die Daten auf deinen Geräten bleiben erhalten.",sy_del_cancel:"Löschung abbrechen",sy_a_ban_t:"Synchronisierung vom Support gesperrt",sy_a_ban:"Für Informationen schreib an info@burgtv.com. Du kannst die Daten trotzdem vom Server löschen.",sy_a_nop_t:"Kein Premium-Gerät seit {date}",sy_a_nop:"Die Synchronisierung ist angehalten. Die Kopie auf dem Server wird am {date} gelöscht, falls bis dahin kein Gerät wieder Premium hat.",sy_p_android:"Android-Smartphone oder -Tablet",sy_app:"App {v}",sy_founder:"Hat die Gruppe am {date} erstellt",sy_added:"Am {date} hinzugefügt von {dev}",sy_added_unknown:"Am {date} hinzugefügt",sy_seen:"Zuletzt aktiv: {when}",sy_today:"heute",sy_yesterday:"gestern",sy_e_android:"Premium (Lizenz)",sy_e_android_off:"Lizenz nicht aktiv",sy_e_android_gift:"Premium-Geschenk",sy_e_android_gift_off:"Geschenk beendet",sy_e_apple:"Premium (App Store)",sy_e_apple_off:"App-Store-Kauf nicht aktiv",sy_e_apple_trial:"Premium-Testphase",sy_e_apple_trial_off:"Testphase beendet",sy_e_none:"Kein Premium",sy_pending:"Wartet auf Schlüsselwechsel",sy_left_n:"Ausgetreten oder entfernt: {n}",sy_st_left:"Ausgetreten",sy_st_revoked:"Entfernt",sy_remove:"Entfernen",sy_delete:"Daten vom Server löschen",sy_rv_title:"„{dev}“ entfernen?",sy_rv_body:"Das Gerät synchronisiert ab sofort nicht mehr. Um den Zugriff zu schließen, öffne danach BurgTV auf einem anderen Gerät der Gruppe und bestätige „Schlüssel ändern“. Daten, die schon auf dem entfernten Gerät sind, werden nicht gelöscht.",sy_rv_ok:"Gerät entfernen",sy_dl_title:"Daten vom Server löschen?",sy_dl_body:"Die verschlüsselte Kopie auf dem Server wird in 7 Tagen gelöscht. Bis dahin kannst du hier oder auf einem Gerät der Gruppe abbrechen. Die Daten auf deinen Geräten bleiben erhalten.",sy_dl_ok:"In 7 Tagen löschen",sy_pw:"Passwort des Kontos",sy_pw_hint:"Aus Sicherheitsgründen ist bei jeder Aktion das Passwort nötig.",sy_cancel:"Abbrechen",sy_err_pw_empty:"Gib dein Passwort ein",sy_err_pw:"Falsches Passwort",sy_err_many:"Zu viele Versuche: versuch es in 10 Minuten erneut",sy_err_gone:"Diese Gruppe oder dieses Gerät gibt es nicht mehr: Die Seite wurde aktualisiert.",sy_err:"Fehler. Versuch es erneut oder schreib an info@burgtv.com",sy_ok_removed:"Gerät entfernt. Bestätige jetzt „Schlüssel ändern“ auf einem anderen Gerät der Gruppe.",sy_ok_delete:"Löschung geplant.",sy_ok_cancel:"Löschung abgebrochen."},
    es:{sy_title:"Sincronización",sy_intro:"Los dispositivos vinculados comparten perfiles, listas, favoritos y lo ya visto. El contenido y los nombres de los dispositivos están cifrados: aquí solo ves el tipo de dispositivo y las fechas.",sy_group:"Grupo {n}",sy_created:"Creado el {date}",sy_ndev:"Dispositivos activos: {n}",sy_space:"Espacio usado en el servidor: {used} de {max}",sy_st_premium:"Premium activo",sy_st_nopremium:"Premium caducado",sy_st_banned:"Bloqueado",sy_st_deleting:"Eliminación programada",sy_a_pending_t:"Dispositivo quitado: falta un paso",sy_a_pending:"Abre BurgTV en otro dispositivo del grupo y confirma «Cambiar clave». Hasta entonces ningún dispositivo nuevo puede entrar en el grupo.",sy_a_pending_since:"Solicitud abierta desde el {date}.",sy_a_del_t:"Los datos del servidor se eliminarán el {date}",sy_a_del:"Hasta entonces puedes cancelar. Los datos de tus dispositivos se mantienen.",sy_del_cancel:"Cancelar la eliminación",sy_a_ban_t:"Sincronización bloqueada por el soporte",sy_a_ban:"Para más información escribe a info@burgtv.com. Aun así puedes eliminar los datos del servidor.",sy_a_nop_t:"Ningún dispositivo Premium desde el {date}",sy_a_nop:"La sincronización está detenida. La copia del servidor se eliminará el {date} si ningún dispositivo vuelve a ser Premium.",sy_p_android:"Móvil o tablet Android",sy_app:"app {v}",sy_founder:"Creó el grupo el {date}",sy_added:"Añadido el {date} por {dev}",sy_added_unknown:"Añadido el {date}",sy_seen:"Último acceso: {when}",sy_today:"hoy",sy_yesterday:"ayer",sy_e_android:"Premium (licencia)",sy_e_android_off:"Licencia no activa",sy_e_android_gift:"Premium de regalo",sy_e_android_gift_off:"Regalo terminado",sy_e_apple:"Premium (App Store)",sy_e_apple_off:"Compra de App Store no activa",sy_e_apple_trial:"Prueba Premium",sy_e_apple_trial_off:"Prueba terminada",sy_e_none:"Sin Premium",sy_pending:"Esperando el cambio de clave",sy_left_n:"Salidos o quitados: {n}",sy_st_left:"Salió",sy_st_revoked:"Quitado",sy_remove:"Quitar",sy_delete:"Eliminar los datos del servidor",sy_rv_title:"¿Quitar «{dev}»?",sy_rv_body:"El dispositivo deja de sincronizar en el acto. Para cerrar su acceso, abre después BurgTV en otro dispositivo del grupo y confirma «Cambiar clave». Los datos que ya están en el dispositivo quitado no se borran.",sy_rv_ok:"Quitar dispositivo",sy_dl_title:"¿Eliminar los datos del servidor?",sy_dl_body:"La copia cifrada del servidor se eliminará dentro de 7 días. Hasta entonces puedes cancelar aquí o desde un dispositivo del grupo. Los datos de tus dispositivos se mantienen.",sy_dl_ok:"Eliminar en 7 días",sy_pw:"Contraseña de la cuenta",sy_pw_hint:"Por seguridad, cada acción requiere la contraseña.",sy_cancel:"Cancelar",sy_err_pw_empty:"Escribe la contraseña",sy_err_pw:"Contraseña incorrecta",sy_err_many:"Demasiados intentos: vuelve a intentarlo en 10 minutos",sy_err_gone:"Este grupo o dispositivo ya no existe: la página se ha actualizado.",sy_err:"Error. Inténtalo de nuevo o escribe a info@burgtv.com",sy_ok_removed:"Dispositivo quitado. Ahora confirma «Cambiar clave» en otro dispositivo del grupo.",sy_ok_delete:"Eliminación programada.",sy_ok_cancel:"Eliminación cancelada."},
    fr:{sy_title:"Synchronisation",sy_intro:"Les appareils liés partagent profils, playlists, favoris et contenus vus. Le contenu et le nom des appareils sont chiffrés : ici, vous ne voyez que le type d’appareil et les dates.",sy_group:"Groupe {n}",sy_created:"Créé le {date}",sy_ndev:"Appareils actifs : {n}",sy_space:"Espace utilisé sur le serveur : {used} sur {max}",sy_st_premium:"Premium actif",sy_st_nopremium:"Premium expiré",sy_st_banned:"Bloqué",sy_st_deleting:"Suppression programmée",sy_a_pending_t:"Appareil retiré : il reste une étape",sy_a_pending:"Ouvrez BurgTV sur un autre appareil du groupe et confirmez « Changer la clé ». D’ici là, aucun nouvel appareil ne peut rejoindre le groupe.",sy_a_pending_since:"Demande ouverte depuis le {date}.",sy_a_del_t:"Les données du serveur seront supprimées le {date}",sy_a_del:"Vous pouvez annuler d’ici là. Les données de vos appareils sont conservées.",sy_del_cancel:"Annuler la suppression",sy_a_ban_t:"Synchronisation bloquée par le support",sy_a_ban:"Pour en savoir plus, écrivez à info@burgtv.com. Vous pouvez quand même supprimer les données du serveur.",sy_a_nop_t:"Aucun appareil Premium depuis le {date}",sy_a_nop:"La synchronisation est à l’arrêt. La copie sur le serveur sera supprimée le {date} si aucun appareil ne redevient Premium.",sy_p_android:"Téléphone ou tablette Android",sy_app:"app {v}",sy_founder:"A créé le groupe le {date}",sy_added:"Ajouté le {date} par {dev}",sy_added_unknown:"Ajouté le {date}",sy_seen:"Dernière activité : {when}",sy_today:"aujourd’hui",sy_yesterday:"hier",sy_e_android:"Premium (licence)",sy_e_android_off:"Licence inactive",sy_e_android_gift:"Premium offert",sy_e_android_gift_off:"Cadeau terminé",sy_e_apple:"Premium (App Store)",sy_e_apple_off:"Achat App Store inactif",sy_e_apple_trial:"Essai Premium",sy_e_apple_trial_off:"Essai terminé",sy_e_none:"Sans Premium",sy_pending:"En attente du changement de clé",sy_left_n:"Sortis ou retirés : {n}",sy_st_left:"Sorti",sy_st_revoked:"Retiré",sy_remove:"Retirer",sy_delete:"Supprimer les données du serveur",sy_rv_title:"Retirer « {dev} » ?",sy_rv_body:"L’appareil arrête aussitôt de se synchroniser. Pour fermer son accès, ouvrez ensuite BurgTV sur un autre appareil du groupe et confirmez « Changer la clé ». Les données déjà présentes sur l’appareil retiré ne sont pas effacées.",sy_rv_ok:"Retirer l’appareil",sy_dl_title:"Supprimer les données du serveur ?",sy_dl_body:"La copie chiffrée sur le serveur sera supprimée dans 7 jours. D’ici là, vous pouvez annuler ici ou depuis un appareil du groupe. Les données de vos appareils sont conservées.",sy_dl_ok:"Supprimer dans 7 jours",sy_pw:"Mot de passe du compte",sy_pw_hint:"Par sécurité, chaque action demande le mot de passe.",sy_cancel:"Annuler",sy_err_pw_empty:"Saisissez le mot de passe",sy_err_pw:"Mot de passe incorrect",sy_err_many:"Trop de tentatives : réessayez dans 10 minutes",sy_err_gone:"Ce groupe ou cet appareil n’existe plus : la page a été actualisée.",sy_err:"Erreur. Réessayez ou écrivez à info@burgtv.com",sy_ok_removed:"Appareil retiré. Confirmez maintenant « Changer la clé » sur un autre appareil du groupe.",sy_ok_delete:"Suppression programmée.",sy_ok_cancel:"Suppression annulée."},
    pt:{sy_title:"Sincronização",sy_intro:"Os dispositivos conectados compartilham perfis, playlists, favoritos e o que já foi assistido. O conteúdo e os nomes dos dispositivos são criptografados: aqui você vê só o tipo de dispositivo e as datas.",sy_group:"Grupo {n}",sy_created:"Criado em {date}",sy_ndev:"Dispositivos ativos: {n}",sy_space:"Espaço usado no servidor: {used} de {max}",sy_st_premium:"Premium ativo",sy_st_nopremium:"Premium expirado",sy_st_banned:"Bloqueado",sy_st_deleting:"Exclusão programada",sy_a_pending_t:"Dispositivo removido: falta um passo",sy_a_pending:"Abra o BurgTV em outro dispositivo do grupo e confirme “Trocar chave”. Até lá nenhum dispositivo novo pode entrar no grupo.",sy_a_pending_since:"Pedido aberto desde {date}.",sy_a_del_t:"Os dados no servidor serão excluídos em {date}",sy_a_del:"Até lá você pode cancelar. Os dados nos seus dispositivos continuam.",sy_del_cancel:"Cancelar a exclusão",sy_a_ban_t:"Sincronização bloqueada pelo suporte",sy_a_ban:"Para mais informações escreva para info@burgtv.com. Mesmo assim você pode excluir os dados do servidor.",sy_a_nop_t:"Nenhum dispositivo Premium desde {date}",sy_a_nop:"A sincronização está parada. A cópia no servidor será excluída em {date} se nenhum dispositivo voltar a ser Premium.",sy_p_android:"Celular ou tablet Android",sy_app:"app {v}",sy_founder:"Criou o grupo em {date}",sy_added:"Adicionado em {date} por {dev}",sy_added_unknown:"Adicionado em {date}",sy_seen:"Último acesso: {when}",sy_today:"hoje",sy_yesterday:"ontem",sy_e_android:"Premium (licença)",sy_e_android_off:"Licença inativa",sy_e_android_gift:"Premium de presente",sy_e_android_gift_off:"Presente encerrado",sy_e_apple:"Premium (App Store)",sy_e_apple_off:"Compra da App Store inativa",sy_e_apple_trial:"Teste Premium",sy_e_apple_trial_off:"Teste encerrado",sy_e_none:"Sem Premium",sy_pending:"Aguardando a troca de chave",sy_left_n:"Saíram ou removidos: {n}",sy_st_left:"Saiu",sy_st_revoked:"Removido",sy_remove:"Remover",sy_delete:"Excluir os dados do servidor",sy_rv_title:"Remover “{dev}”?",sy_rv_body:"O dispositivo para de sincronizar na hora. Para fechar o acesso, depois abra o BurgTV em outro dispositivo do grupo e confirme “Trocar chave”. Os dados que já estão no dispositivo removido não são apagados.",sy_rv_ok:"Remover dispositivo",sy_dl_title:"Excluir os dados do servidor?",sy_dl_body:"A cópia criptografada no servidor será excluída em 7 dias. Até lá você pode cancelar aqui ou em um dispositivo do grupo. Os dados nos seus dispositivos continuam.",sy_dl_ok:"Excluir em 7 dias",sy_pw:"Senha da conta",sy_pw_hint:"Por segurança, cada ação pede a senha.",sy_cancel:"Cancelar",sy_err_pw_empty:"Digite a senha",sy_err_pw:"Senha incorreta",sy_err_many:"Muitas tentativas: tente de novo em 10 minutos",sy_err_gone:"Este grupo ou dispositivo não existe mais: a página foi atualizada.",sy_err:"Erro. Tente de novo ou escreva para info@burgtv.com",sy_ok_removed:"Dispositivo removido. Agora confirme “Trocar chave” em outro dispositivo do grupo.",sy_ok_delete:"Exclusão programada.",sy_ok_cancel:"Exclusão cancelada."},
    tr:{sy_title:"Senkronizasyon",sy_intro:"Bağlı cihazlar profilleri, oynatma listelerini, favorileri ve izlenenleri paylaşır. İçerik ve cihaz adları şifrelidir: burada yalnızca cihaz türünü ve tarihleri görürsün.",sy_group:"Grup {n}",sy_created:"Oluşturulma: {date}",sy_ndev:"Etkin cihazlar: {n}",sy_space:"Sunucuda kullanılan alan: {used} / {max}",sy_st_premium:"Premium etkin",sy_st_nopremium:"Premium sona erdi",sy_st_banned:"Engellendi",sy_st_deleting:"Silme planlandı",sy_a_pending_t:"Cihaz kaldırıldı: bir adım kaldı",sy_a_pending:"Gruptaki başka bir cihazda BurgTV'yi aç ve “Anahtarı değiştir”i onayla. O zamana kadar gruba yeni cihaz katılamaz.",sy_a_pending_since:"İstek {date} tarihinden beri açık.",sy_a_del_t:"Sunucudaki veriler {date} tarihinde silinecek",sy_a_del:"O zamana kadar iptal edebilirsin. Cihazlarındaki veriler kalır.",sy_del_cancel:"Silmeyi iptal et",sy_a_ban_t:"Senkronizasyon destek ekibi tarafından engellendi",sy_a_ban:"Bilgi için info@burgtv.com adresine yaz. Verileri sunucudan yine de silebilirsin.",sy_a_nop_t:"{date} tarihinden beri Premium cihaz yok",sy_a_nop:"Senkronizasyon durdu. Hiçbir cihaz yeniden Premium olmazsa sunucudaki kopya {date} tarihinde silinir.",sy_p_android:"Android telefon veya tablet",sy_app:"uygulama {v}",sy_founder:"Grubu {date} tarihinde oluşturdu",sy_added:"{date} tarihinde {dev} tarafından eklendi",sy_added_unknown:"{date} tarihinde eklendi",sy_seen:"Son erişim: {when}",sy_today:"bugün",sy_yesterday:"dün",sy_e_android:"Premium (lisans)",sy_e_android_off:"Lisans etkin değil",sy_e_android_gift:"Hediye Premium",sy_e_android_gift_off:"Hediye sona erdi",sy_e_apple:"Premium (App Store)",sy_e_apple_off:"App Store satın alımı etkin değil",sy_e_apple_trial:"Premium deneme",sy_e_apple_trial_off:"Deneme sona erdi",sy_e_none:"Premium yok",sy_pending:"Anahtar değişikliği bekleniyor",sy_left_n:"Ayrılan veya kaldırılan: {n}",sy_st_left:"Ayrıldı",sy_st_revoked:"Kaldırıldı",sy_remove:"Kaldır",sy_delete:"Verileri sunucudan sil",sy_rv_title:"“{dev}” kaldırılsın mı?",sy_rv_body:"Cihaz senkronizasyonu hemen durdurur. Erişimini kapatmak için ardından gruptaki başka bir cihazda BurgTV'yi aç ve “Anahtarı değiştir”i onayla. Kaldırılan cihazda zaten bulunan veriler silinmez.",sy_rv_ok:"Cihazı kaldır",sy_dl_title:"Veriler sunucudan silinsin mi?",sy_dl_body:"Sunucudaki şifreli kopya 7 gün sonra silinecek. O zamana kadar buradan veya gruptaki bir cihazdan iptal edebilirsin. Cihazlarındaki veriler kalır.",sy_dl_ok:"7 gün sonra sil",sy_pw:"Hesap şifresi",sy_pw_hint:"Güvenlik için her işlemde şifre gerekir.",sy_cancel:"İptal",sy_err_pw_empty:"Şifreni yaz",sy_err_pw:"Şifre yanlış",sy_err_many:"Çok fazla deneme: 10 dakika sonra tekrar dene",sy_err_gone:"Bu grup veya cihaz artık yok: sayfa yenilendi.",sy_err:"Hata. Tekrar dene veya info@burgtv.com adresine yaz",sy_ok_removed:"Cihaz kaldırıldı. Şimdi gruptaki başka bir cihazda “Anahtarı değiştir”i onayla.",sy_ok_delete:"Silme planlandı.",sy_ok_cancel:"Silme iptal edildi."},
    nl:{sy_title:"Synchronisatie",sy_intro:"Gekoppelde apparaten delen profielen, playlists, favorieten en wat je hebt gezien. Inhoud en apparaatnamen zijn versleuteld: hier zie je alleen het type apparaat en de datums.",sy_group:"Groep {n}",sy_created:"Aangemaakt op {date}",sy_ndev:"Actieve apparaten: {n}",sy_space:"Gebruikte ruimte op de server: {used} van {max}",sy_st_premium:"Premium actief",sy_st_nopremium:"Premium verlopen",sy_st_banned:"Geblokkeerd",sy_st_deleting:"Verwijdering gepland",sy_a_pending_t:"Apparaat verwijderd: nog één stap",sy_a_pending:"Open BurgTV op een ander apparaat in de groep en bevestig ‘Sleutel wijzigen’. Tot die tijd kan geen nieuw apparaat de groep in.",sy_a_pending_since:"Verzoek open sinds {date}.",sy_a_del_t:"De gegevens op de server worden verwijderd op {date}",sy_a_del:"Tot dan kun je annuleren. De gegevens op je apparaten blijven bewaard.",sy_del_cancel:"Verwijdering annuleren",sy_a_ban_t:"Synchronisatie geblokkeerd door support",sy_a_ban:"Schrijf voor meer informatie naar info@burgtv.com. Je kunt de gegevens toch van de server verwijderen.",sy_a_nop_t:"Geen Premium-apparaat sinds {date}",sy_a_nop:"De synchronisatie staat stil. De kopie op de server wordt verwijderd op {date} als geen enkel apparaat weer Premium wordt.",sy_p_android:"Android-telefoon of -tablet",sy_app:"app {v}",sy_founder:"Heeft de groep aangemaakt op {date}",sy_added:"Toegevoegd op {date} door {dev}",sy_added_unknown:"Toegevoegd op {date}",sy_seen:"Laatst actief: {when}",sy_today:"vandaag",sy_yesterday:"gisteren",sy_e_android:"Premium (licentie)",sy_e_android_off:"Licentie niet actief",sy_e_android_gift:"Premium cadeau",sy_e_android_gift_off:"Cadeau afgelopen",sy_e_apple:"Premium (App Store)",sy_e_apple_off:"App Store-aankoop niet actief",sy_e_apple_trial:"Premium-proef",sy_e_apple_trial_off:"Proef afgelopen",sy_e_none:"Geen Premium",sy_pending:"Wacht op sleutelwijziging",sy_left_n:"Vertrokken of verwijderd: {n}",sy_st_left:"Vertrokken",sy_st_revoked:"Verwijderd",sy_remove:"Verwijderen",sy_delete:"Gegevens van de server verwijderen",sy_rv_title:"‘{dev}’ verwijderen?",sy_rv_body:"Het apparaat stopt meteen met synchroniseren. Om de toegang te sluiten, open je daarna BurgTV op een ander apparaat in de groep en bevestig je ‘Sleutel wijzigen’. Gegevens die al op het verwijderde apparaat staan, worden niet gewist.",sy_rv_ok:"Apparaat verwijderen",sy_dl_title:"Gegevens van de server verwijderen?",sy_dl_body:"De versleutelde kopie op de server wordt over 7 dagen verwijderd. Tot dan kun je hier of op een apparaat in de groep annuleren. De gegevens op je apparaten blijven bewaard.",sy_dl_ok:"Over 7 dagen verwijderen",sy_pw:"Wachtwoord van het account",sy_pw_hint:"Voor de veiligheid vraagt elke actie je wachtwoord.",sy_cancel:"Annuleren",sy_err_pw_empty:"Vul je wachtwoord in",sy_err_pw:"Onjuist wachtwoord",sy_err_many:"Te veel pogingen: probeer het over 10 minuten opnieuw",sy_err_gone:"Deze groep of dit apparaat bestaat niet meer: de pagina is vernieuwd.",sy_err:"Fout. Probeer opnieuw of schrijf naar info@burgtv.com",sy_ok_removed:"Apparaat verwijderd. Bevestig nu ‘Sleutel wijzigen’ op een ander apparaat in de groep.",sy_ok_delete:"Verwijdering gepland.",sy_ok_cancel:"Verwijdering geannuleerd."},
    pl:{sy_title:"Synchronizacja",sy_intro:"Połączone urządzenia współdzielą profile, playlisty, ulubione i obejrzane. Treści i nazwy urządzeń są zaszyfrowane: tutaj widzisz tylko typ urządzenia i daty.",sy_group:"Grupa {n}",sy_created:"Utworzono {date}",sy_ndev:"Aktywne urządzenia: {n}",sy_space:"Miejsce zajęte na serwerze: {used} z {max}",sy_st_premium:"Premium aktywne",sy_st_nopremium:"Premium wygasło",sy_st_banned:"Zablokowane",sy_st_deleting:"Usunięcie zaplanowane",sy_a_pending_t:"Urządzenie usunięte: został jeden krok",sy_a_pending:"Otwórz BurgTV na innym urządzeniu z grupy i potwierdź „Zmień klucz”. Do tego czasu żadne nowe urządzenie nie może dołączyć do grupy.",sy_a_pending_since:"Prośba otwarta od {date}.",sy_a_del_t:"Dane na serwerze zostaną usunięte {date}",sy_a_del:"Do tego czasu możesz anulować. Dane na twoich urządzeniach zostają.",sy_del_cancel:"Anuluj usunięcie",sy_a_ban_t:"Synchronizacja zablokowana przez pomoc techniczną",sy_a_ban:"Po informacje napisz na info@burgtv.com. Nadal możesz usunąć dane z serwera.",sy_a_nop_t:"Brak urządzenia Premium od {date}",sy_a_nop:"Synchronizacja jest wstrzymana. Kopia na serwerze zostanie usunięta {date}, jeśli żadne urządzenie nie odzyska Premium.",sy_p_android:"Telefon lub tablet z Androidem",sy_app:"aplikacja {v}",sy_founder:"Utworzyło grupę {date}",sy_added:"Dodane {date} przez {dev}",sy_added_unknown:"Dodane {date}",sy_seen:"Ostatnia aktywność: {when}",sy_today:"dzisiaj",sy_yesterday:"wczoraj",sy_e_android:"Premium (licencja)",sy_e_android_off:"Licencja nieaktywna",sy_e_android_gift:"Premium w prezencie",sy_e_android_gift_off:"Prezent zakończony",sy_e_apple:"Premium (App Store)",sy_e_apple_off:"Zakup w App Store nieaktywny",sy_e_apple_trial:"Okres próbny Premium",sy_e_apple_trial_off:"Okres próbny zakończony",sy_e_none:"Bez Premium",sy_pending:"Czeka na zmianę klucza",sy_left_n:"Opuściły grupę lub usunięte: {n}",sy_st_left:"Opuściło grupę",sy_st_revoked:"Usunięte",sy_remove:"Usuń",sy_delete:"Usuń dane z serwera",sy_rv_title:"Usunąć „{dev}”?",sy_rv_body:"Urządzenie od razu przestaje się synchronizować. Aby zamknąć mu dostęp, otwórz potem BurgTV na innym urządzeniu z grupy i potwierdź „Zmień klucz”. Dane, które już są na usuniętym urządzeniu, nie zostaną skasowane.",sy_rv_ok:"Usuń urządzenie",sy_dl_title:"Usunąć dane z serwera?",sy_dl_body:"Zaszyfrowana kopia na serwerze zostanie usunięta za 7 dni. Do tego czasu możesz anulować tutaj lub na urządzeniu z grupy. Dane na twoich urządzeniach zostają.",sy_dl_ok:"Usuń za 7 dni",sy_pw:"Hasło do konta",sy_pw_hint:"Ze względów bezpieczeństwa każda czynność wymaga hasła.",sy_cancel:"Anuluj",sy_err_pw_empty:"Wpisz hasło",sy_err_pw:"Nieprawidłowe hasło",sy_err_many:"Zbyt wiele prób: spróbuj ponownie za 10 minut",sy_err_gone:"Ta grupa lub to urządzenie już nie istnieje: strona została odświeżona.",sy_err:"Błąd. Spróbuj ponownie lub napisz na info@burgtv.com",sy_ok_removed:"Urządzenie usunięte. Teraz potwierdź „Zmień klucz” na innym urządzeniu z grupy.",sy_ok_delete:"Usunięcie zaplanowane.",sy_ok_cancel:"Usunięcie anulowane."},
    ru:{sy_title:"Синхронизация",sy_intro:"Связанные устройства делят профили, плейлисты, избранное и просмотренное. Содержимое и названия устройств зашифрованы: здесь видны только тип устройства и даты.",sy_group:"Группа {n}",sy_created:"Создана {date}",sy_ndev:"Активные устройства: {n}",sy_space:"Место на сервере: {used} из {max}",sy_st_premium:"Premium активен",sy_st_nopremium:"Premium истёк",sy_st_banned:"Заблокирована",sy_st_deleting:"Удаление запланировано",sy_a_pending_t:"Устройство удалено: остался один шаг",sy_a_pending:"Откройте BurgTV на другом устройстве группы и подтвердите «Сменить ключ». До этого новые устройства не смогут войти в группу.",sy_a_pending_since:"Запрос открыт с {date}.",sy_a_del_t:"Данные на сервере будут удалены {date}",sy_a_del:"До этого можно отменить. Данные на ваших устройствах сохраняются.",sy_del_cancel:"Отменить удаление",sy_a_ban_t:"Синхронизация заблокирована поддержкой",sy_a_ban:"Подробности — по адресу info@burgtv.com. Удалить данные с сервера всё равно можно.",sy_a_nop_t:"Нет устройств с Premium с {date}",sy_a_nop:"Синхронизация остановлена. Копия на сервере будет удалена {date}, если ни одно устройство снова не получит Premium.",sy_p_android:"Телефон или планшет Android",sy_app:"приложение {v}",sy_founder:"Создало группу {date}",sy_added:"Добавлено {date}, добавило: {dev}",sy_added_unknown:"Добавлено {date}",sy_seen:"Последний вход: {when}",sy_today:"сегодня",sy_yesterday:"вчера",sy_e_android:"Premium (лицензия)",sy_e_android_off:"Лицензия неактивна",sy_e_android_gift:"Premium в подарок",sy_e_android_gift_off:"Подарок закончился",sy_e_apple:"Premium (App Store)",sy_e_apple_off:"Покупка в App Store неактивна",sy_e_apple_trial:"Пробный Premium",sy_e_apple_trial_off:"Пробный период закончился",sy_e_none:"Без Premium",sy_pending:"Ожидает смены ключа",sy_left_n:"Вышли или удалены: {n}",sy_st_left:"Вышло",sy_st_revoked:"Удалено",sy_remove:"Удалить",sy_delete:"Удалить данные с сервера",sy_rv_title:"Удалить «{dev}»?",sy_rv_body:"Устройство сразу перестаёт синхронизироваться. Чтобы закрыть ему доступ, затем откройте BurgTV на другом устройстве группы и подтвердите «Сменить ключ». Данные, которые уже есть на удалённом устройстве, не стираются.",sy_rv_ok:"Удалить устройство",sy_dl_title:"Удалить данные с сервера?",sy_dl_body:"Зашифрованная копия на сервере будет удалена через 7 дней. До этого можно отменить здесь или на устройстве группы. Данные на ваших устройствах сохраняются.",sy_dl_ok:"Удалить через 7 дней",sy_pw:"Пароль аккаунта",sy_pw_hint:"Для безопасности каждое действие требует пароль.",sy_cancel:"Отмена",sy_err_pw_empty:"Введите пароль",sy_err_pw:"Неверный пароль",sy_err_many:"Слишком много попыток: повторите через 10 минут",sy_err_gone:"Этой группы или устройства больше нет: страница обновлена.",sy_err:"Ошибка. Повторите попытку или напишите на info@burgtv.com",sy_ok_removed:"Устройство удалено. Теперь подтвердите «Сменить ключ» на другом устройстве группы.",sy_ok_delete:"Удаление запланировано.",sy_ok_cancel:"Удаление отменено."},
    ar:{sy_title:"المزامنة",sy_intro:"تتشارك الأجهزة المرتبطة الملفات الشخصية وقوائم التشغيل والمفضلة وما تمت مشاهدته. المحتوى وأسماء الأجهزة مشفّرة: هنا ترى نوع الجهاز والتواريخ فقط.",sy_group:"المجموعة {n}",sy_created:"أُنشئت في {date}",sy_ndev:"الأجهزة النشطة: {n}",sy_space:"المساحة المستخدمة على الخادم: {used} من {max}",sy_st_premium:"Premium مفعّل",sy_st_nopremium:"انتهى Premium",sy_st_banned:"محظورة",sy_st_deleting:"الحذف مجدول",sy_a_pending_t:"تمت إزالة الجهاز: بقيت خطوة واحدة",sy_a_pending:"افتح BurgTV على جهاز آخر في المجموعة وأكّد «تغيير المفتاح». حتى ذلك الحين لا يمكن لأي جهاز جديد الانضمام إلى المجموعة.",sy_a_pending_since:"الطلب مفتوح منذ {date}.",sy_a_del_t:"ستُحذف البيانات على الخادم في {date}",sy_a_del:"يمكنك الإلغاء حتى ذلك الحين. تبقى البيانات على أجهزتك.",sy_del_cancel:"إلغاء الحذف",sy_a_ban_t:"المزامنة محظورة من قبل الدعم",sy_a_ban:"لمزيد من المعلومات راسل info@burgtv.com. لا يزال بإمكانك حذف البيانات من الخادم.",sy_a_nop_t:"لا يوجد جهاز Premium منذ {date}",sy_a_nop:"المزامنة متوقفة. ستُحذف النسخة على الخادم في {date} ما لم يعد أحد الأجهزة إلى Premium.",sy_p_android:"هاتف أو جهاز لوحي Android",sy_app:"التطبيق {v}",sy_founder:"أنشأ المجموعة في {date}",sy_added:"أُضيف في {date} بواسطة {dev}",sy_added_unknown:"أُضيف في {date}",sy_seen:"آخر استخدام: {when}",sy_today:"اليوم",sy_yesterday:"أمس",sy_e_android:"Premium (ترخيص)",sy_e_android_off:"الترخيص غير مفعّل",sy_e_android_gift:"Premium هدية",sy_e_android_gift_off:"انتهت الهدية",sy_e_apple:"Premium (App Store)",sy_e_apple_off:"شراء App Store غير مفعّل",sy_e_apple_trial:"تجربة Premium",sy_e_apple_trial_off:"انتهت التجربة",sy_e_none:"بدون Premium",sy_pending:"بانتظار تغيير المفتاح",sy_left_n:"غادرت أو أُزيلت: {n}",sy_st_left:"غادر",sy_st_revoked:"أُزيل",sy_remove:"إزالة",sy_delete:"حذف البيانات من الخادم",sy_rv_title:"إزالة «{dev}»؟",sy_rv_body:"يتوقف الجهاز عن المزامنة فورًا. لإغلاق وصوله، افتح بعد ذلك BurgTV على جهاز آخر في المجموعة وأكّد «تغيير المفتاح». لا تُحذف البيانات الموجودة أصلًا على الجهاز المُزال.",sy_rv_ok:"إزالة الجهاز",sy_dl_title:"حذف البيانات من الخادم؟",sy_dl_body:"ستُحذف النسخة المشفّرة على الخادم بعد 7 أيام. حتى ذلك الحين يمكنك الإلغاء من هنا أو من جهاز في المجموعة. تبقى البيانات على أجهزتك.",sy_dl_ok:"حذف بعد 7 أيام",sy_pw:"كلمة مرور الحساب",sy_pw_hint:"للأمان، يتطلب كل إجراء كلمة المرور.",sy_cancel:"إلغاء",sy_err_pw_empty:"اكتب كلمة المرور",sy_err_pw:"كلمة المرور غير صحيحة",sy_err_many:"محاولات كثيرة: أعد المحاولة بعد 10 دقائق",sy_err_gone:"هذه المجموعة أو هذا الجهاز لم يعد موجودًا: تم تحديث الصفحة.",sy_err:"خطأ. أعد المحاولة أو راسل info@burgtv.com",sy_ok_removed:"تمت إزالة الجهاز. أكّد الآن «تغيير المفتاح» على جهاز آخر في المجموعة.",sy_ok_delete:"تمت جدولة الحذف.",sy_ok_cancel:"تم إلغاء الحذف."}
};
Object.keys(TS_SY).forEach(l => { if (T[l]) Object.assign(T[l], TS_SY[l]); });
const SY_LOCALE = { it:'it-CH', en:'en-GB', de:'de-CH', es:'es-ES', fr:'fr-CH', pt:'pt-BR', tr:'tr-TR', nl:'nl-NL', pl:'pl-PL', ru:'ru-RU', ar:'ar' };
const SY_QUOTA = 3 * 1024 * 1024;           // SPEC 15: 3 MB per gruppo
const SY_NO_PREMIUM_DAYS = 90;              // SPEC 14: copia cancellata 90 giorni dopo l'ultimo dispositivo Premium
const SY_BRAND = { androidtv:'Android TV', firetv:'Fire TV', googletv:'Google TV', ios:'iPhone', ipados:'iPad', macos:'Mac', tvos:'Apple TV' };
const SY_ICON = {
    tv: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="13" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>',
    phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="2.5"/><line x1="11" y1="18" x2="13" y2="18"/></svg>',
    tablet: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="11" y1="18" x2="13" y2="18"/></svg>',
    laptop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="11" rx="1.5"/><path d="M2 19h20"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>',
    alert: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    trash: '<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
    remove: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><line x1="8" y1="12" x2="16" y2="12"/></svg>',
    undo: '<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/></svg>'
};
let _sync = null;          // risposta di account/sync-groups (null = sezione nascosta)
let _syAction = null;      // azione in corso nella finestra della password
let _syReturnFocus = null;

function syT(k, vars) {
    const d = T[lang] || T.it;
    let s = d[k] != null ? d[k] : (T.it[k] != null ? T.it[k] : k);
    if (vars) Object.keys(vars).forEach(v => { s = s.split('{' + v + '}').join(vars[v]); });
    return s;
}
function syEsc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c])); }
function syLoc() { return SY_LOCALE[lang] || 'it-CH'; }
// giorni = giorni UTC dal 1970 (come il server)
function syDay(day) { return new Date(day * 86400000).toLocaleDateString(syLoc(), { timeZone: 'UTC', day: '2-digit', month: '2-digit', year: 'numeric' }); }
function syWhen(ms) { return new Date(ms).toLocaleString(syLoc(), { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
function syToday() { return Math.floor(Date.now() / 86400000); }
function sySeen(day) { const t = syToday(); return day >= t ? syT('sy_today') : day === t - 1 ? syT('sy_yesterday') : syDay(day); }
function syBytes(n) {
    const nf = new Intl.NumberFormat(syLoc(), { maximumFractionDigits: 1 });
    return n < 1048576 ? nf.format(Math.max(1, Math.round((n || 0) / 1024))) + ' KB' : nf.format(n / 1048576) + ' MB';
}
function syPlat(p) { return p === 'android' ? syT('sy_p_android') : (SY_BRAND[p] || String(p || '?')); }
function syIconOf(p) { return { android:'phone', ios:'phone', ipados:'tablet', macos:'laptop' }[p] || 'tv'; }
function syActive(d) { return !d.revoked && !d.left; }
// Nome leggibile: il tipo di dispositivo; se nel gruppo ce ne sono due dello stesso tipo, un numero in ordine di ingresso
function syLabels(g) {
    const by = {}, out = {};
    (g.devices || []).forEach(d => { (by[d.platform] = by[d.platform] || []).push(d); });
    Object.keys(by).forEach(p => by[p].forEach((d, i) => { out[d.key_id] = syPlat(p) + (by[p].length > 1 ? ' ' + (i + 1) : ''); }));
    return out;
}
function syEntBadge(d) {
    const k = d.ent_kind;
    if (!k || !['android', 'android_gift', 'apple', 'apple_trial'].includes(k)) return `<span class="sy-chip off">${syEsc(syT('sy_e_none'))}</span>`;
    return d.premium ? `<span class="sy-chip ok">${SY_ICON.check}${syEsc(syT('sy_e_' + k))}</span>` : `<span class="sy-chip off">${syEsc(syT('sy_e_' + k + '_off'))}</span>`;
}
function syDevice(g, d, labels, canAct) {
    const added = d.added_by === null ? syT('sy_founder', { date: syDay(d.added_day) })
        : labels[d.added_by] ? syT('sy_added', { date: syDay(d.added_day), dev: labels[d.added_by] }) : syT('sy_added_unknown', { date: syDay(d.added_day) });
    const state = d.revoked ? `<span class="sy-chip off">${syEsc(syT('sy_st_revoked'))}</span>` : d.left ? `<span class="sy-chip off">${syEsc(syT('sy_st_left'))}</span>`
        : d.revoke_pending ? `<span class="sy-chip warn">${SY_ICON.clock}${syEsc(syT('sy_pending'))}</span>` : syEntBadge(d);
    const btn = canAct && syActive(d) && !d.revoke_pending
        ? `<div class="device-actions"><button type="button" class="device-btn danger" data-sy="revoke" data-g="${syEsc(g.group_id)}" data-k="${syEsc(d.key_id)}">${SY_ICON.remove}${syEsc(syT('sy_remove'))}</button></div>` : '';
    return `<div class="sy-dev" data-key="${syEsc(d.key_id)}">
        <div class="device-info">
            <div class="device-icon">${SY_ICON[syIconOf(d.platform)]}</div>
            <div class="sy-dev-main">
                <div class="device-name">${syEsc(labels[d.key_id])}${d.app_version ? ` <span class="sy-dev-meta">· ${syEsc(syT('sy_app', { v: d.app_version }))}</span>` : ''}</div>
                <div class="sy-dev-meta">${syEsc(added)}</div>
                <div class="sy-dev-meta">${syEsc(syT('sy_seen', { when: sySeen(d.last_seen_day) }))}</div>
                <div class="sy-dev-badges">${state}</div>
            </div>
        </div>${btn}
    </div>`;
}
function syGroup(g, n) {
    const labels = syLabels(g);
    const devs = g.devices || [];
    const act = devs.filter(syActive), gone = devs.filter(d => !syActive(d));
    const premium = act.some(d => d.premium);
    let chip = g.delete_after ? `<span class="sy-chip err">${SY_ICON.trash}${syEsc(syT('sy_st_deleting'))}</span>`
        : g.banned ? `<span class="sy-chip err">${SY_ICON.lock}${syEsc(syT('sy_st_banned'))}</span>`
        : premium ? `<span class="sy-chip ok">${SY_ICON.check}${syEsc(syT('sy_st_premium'))}</span>` : `<span class="sy-chip off">${syEsc(syT('sy_st_nopremium'))}</span>`;
    let alerts = '';
    if (g.delete_after) alerts += `<div class="sy-alert err">${SY_ICON.trash}<div><strong>${syEsc(syT('sy_a_del_t', { date: syWhen(g.delete_after) }))}</strong>${syEsc(syT('sy_a_del'))}
        <div class="sy-alert-act"><button type="button" class="device-btn" data-sy="cancel" data-g="${syEsc(g.group_id)}">${SY_ICON.undo}${syEsc(syT('sy_del_cancel'))}</button></div></div></div>`;
    if (g.revoke_requested_day != null) {
        const late = syToday() - g.revoke_requested_day >= 1;         // promemoria dopo 24 ore (SPEC 10.5)
        alerts += `<div class="sy-alert ${late ? 'err' : 'warn'}">${SY_ICON.alert}<div><strong>${syEsc(syT('sy_a_pending_t'))}</strong>${syEsc(syT('sy_a_pending'))} ${syEsc(syT('sy_a_pending_since', { date: syDay(g.revoke_requested_day) }))}</div></div>`;
    }
    if (g.banned) alerts += `<div class="sy-alert err">${SY_ICON.lock}<div><strong>${syEsc(syT('sy_a_ban_t'))}</strong>${syEsc(syT('sy_a_ban'))}</div></div>`;
    if (!premium && g.no_premium_since != null && !g.delete_after) alerts += `<div class="sy-alert info">${SY_ICON.clock}<div><strong>${syEsc(syT('sy_a_nop_t', { date: syDay(g.no_premium_since) }))}</strong>${syEsc(syT('sy_a_nop', { date: syDay(g.no_premium_since + SY_NO_PREMIUM_DAYS) }))}</div></div>`;
    const pct = Math.min(100, Math.round(100 * (g.bytes_used || 0) / SY_QUOTA));
    return `<div class="sy-group" data-group="${syEsc(g.group_id)}">
        <div class="sy-head">
            <div><div class="sy-gtitle">${syEsc(syT('sy_group', { n }))}</div>
            <div class="sy-gsub">${syEsc(syT('sy_created', { date: syDay(g.created_day) }))} · ${syEsc(syT('sy_ndev', { n: act.length }))}</div></div>
            ${chip}
        </div>
        ${alerts}
        <div class="sy-space"><div class="sy-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="${syEsc(syT('sy_space', { used: syBytes(g.bytes_used || 0), max: '3 MB' }))}"><div style="width:${pct}%"></div></div>
        <div class="sy-space-t">${syEsc(syT('sy_space', { used: syBytes(g.bytes_used || 0), max: '3 MB' }))}</div></div>
        ${act.map(d => syDevice(g, d, labels, true)).join('')}
        ${gone.length ? `<details class="sy-left"><summary>${syEsc(syT('sy_left_n', { n: gone.length }))}</summary>${gone.map(d => syDevice(g, d, labels, false)).join('')}</details>` : ''}
        ${g.delete_after ? '' : `<div class="sy-actions"><button type="button" class="btn btn-danger" data-sy="delete" data-g="${syEsc(g.group_id)}">${SY_ICON.trash}<span>${syEsc(syT('sy_delete'))}</span></button></div>`}
    </div>`;
}
function renderSync() {
    const sec = document.getElementById('syncSection');
    if (!sec) return;
    const groups = (_sync && Array.isArray(_sync.groups)) ? _sync.groups.slice() : [];
    if (!groups.length) { sec.style.display = 'none'; return; }
    // prima i gruppi con Premium attivo, poi per data di creazione (numerazione stabile tra un caricamento e l'altro)
    const live = g => (g.devices || []).some(d => d.premium && !d.revoked && !d.left) ? 0 : 1;
    groups.sort((a, b) => (live(a) - live(b)) || (a.created_day - b.created_day) || String(a.group_id).localeCompare(String(b.group_id)));
    sec.style.display = 'block';
    document.getElementById('syncGroups').innerHTML = groups.map((g, i) => syGroup(g, i + 1)).join('');
}
async function syApi(route, body) {
    const s = requireSession(); if (!s) return null;
    const res = await fetch(`${SUPABASE_URL}/${route}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${ANON_KEY}` },
        body: JSON.stringify(Object.assign({ session_token: s.token }, body || {}))
    });
    const data = await res.json().catch(() => ({}));
    return { status: res.status, data };
}
async function loadSync() {
    try {
        const r = await syApi('account/sync-groups', {});
        if (!r) return;
        // 404 = server senza le rotte della sincronizzazione; 401 = sessione scaduta (ci pensa loadAccount)
        _sync = (r.status === 200 && Array.isArray(r.data.groups)) ? r.data : null;
    } catch (e) { _sync = null; }
    renderSync();
}
function syMsg(text, isErr) {
    const m = document.getElementById('syncMsg');
    m.textContent = text || ''; m.classList.toggle('err', !!isErr);
}
function syIsSessionExpired(r) { return r.status === 401 && (r.data.code === 'session_expired' || /^Sessione/i.test(r.data.error || '')); }
function syOpenModal(action, trigger) {
    _syAction = action; _syReturnFocus = trigger || null;
    document.getElementById('syModalTitle').textContent = action.title;
    document.getElementById('syModalBody').textContent = action.text;
    const ok = document.getElementById('syModalOk');
    ok.textContent = action.okLabel; ok.disabled = false;
    document.getElementById('syPw').value = '';
    document.getElementById('syModalMsg').textContent = '';
    document.getElementById('syModal').classList.add('show');
    setTimeout(() => document.getElementById('syPw').focus(), 50);
}
function syCloseModal() {
    document.getElementById('syModal').classList.remove('show');
    document.getElementById('syPw').value = '';
    _syAction = null;
    if (_syReturnFocus && document.body.contains(_syReturnFocus)) _syReturnFocus.focus();
}
async function sySubmit(ev) {
    ev.preventDefault();
    if (!_syAction) return;
    const pw = document.getElementById('syPw').value;
    const msg = document.getElementById('syModalMsg');
    if (!pw) { msg.textContent = syT('sy_err_pw_empty'); document.getElementById('syPw').focus(); return; }
    const ok = document.getElementById('syModalOk'); ok.disabled = true;
    const a = _syAction;
    let r = null;
    try { r = await syApi(a.route, Object.assign({ password: pw }, a.req)); } catch (e) { r = null; }
    ok.disabled = false;
    if (!r) { msg.textContent = syT('sy_err'); return; }
    if (r.status === 200) { syCloseModal(); syMsg(syT(a.okMsg)); await loadSync(); return; }
    if (syIsSessionExpired(r)) { logout(); return; }
    if (r.status === 401) { msg.textContent = syT('sy_err_pw'); document.getElementById('syPw').value = ''; document.getElementById('syPw').focus(); return; }
    if (r.status === 429) { msg.textContent = syT('sy_err_many'); return; }
    if (r.status === 404) { syCloseModal(); syMsg(syT('sy_err_gone'), true); await loadSync(); return; }
    msg.textContent = syT('sy_err');
}
async function syCancelDelete(gid, btn) {
    btn.disabled = true;
    let r = null;
    try { r = await syApi('account/sync-delete-cancel', { group_id: gid }); } catch (e) { r = null; }
    btn.disabled = false;
    if (r && r.status === 200) { syMsg(syT('sy_ok_cancel')); await loadSync(); return; }
    if (r && syIsSessionExpired(r)) { logout(); return; }
    if (r && r.status === 404) { syMsg(syT('sy_err_gone'), true); await loadSync(); return; }
    syMsg(syT('sy_err'), true);
}
document.getElementById('syModalForm').addEventListener('submit', sySubmit);
document.getElementById('syModalCancel').addEventListener('click', syCloseModal);
document.getElementById('syModal').addEventListener('keydown', ev => { if (ev.key === 'Escape') syCloseModal(); });
document.getElementById('syncGroups').addEventListener('click', ev => {
    const b = ev.target.closest('[data-sy]');
    if (!b) return;
    const g = (_sync && _sync.groups || []).find(x => x.group_id === b.dataset.g);
    if (!g) return;
    syMsg('');
    if (b.dataset.sy === 'revoke') {
        const labels = syLabels(g);
        syOpenModal({ route: 'account/sync-revoke', req: { group_id: g.group_id, key_id: b.dataset.k }, okMsg: 'sy_ok_removed',
            title: syT('sy_rv_title', { dev: labels[b.dataset.k] || '?' }), text: syT('sy_rv_body'), okLabel: syT('sy_rv_ok') }, b);
    } else if (b.dataset.sy === 'delete') {
        syOpenModal({ route: 'account/sync-delete', req: { group_id: g.group_id }, okMsg: 'sy_ok_delete',
            title: syT('sy_dl_title'), text: syT('sy_dl_body'), okLabel: syT('sy_dl_ok') }, b);
    } else if (b.dataset.sy === 'cancel') {
        syCancelDelete(g.group_id, b);
    }
});

// ===== Idle timeout (auto-logout after 60 min of inactivity) =====
let _lastActivity = Date.now();
function _resetActivity() { _lastActivity = Date.now(); }
['mousemove','keydown','scroll','touchstart','click'].forEach(function(ev){
    document.addEventListener(ev, _resetActivity, { passive: true });
});
// Check every 30 seconds; if 60 min idle, logout.
setInterval(function(){
    if (Date.now() - _lastActivity > 60 * 60 * 1000) {
        logout();
    }
}, 30000);

// Init
document.addEventListener('DOMContentLoaded', function () {
    applyLang(lang);
    loadAccount();
    loadSync();
});


// 22/12: gestori fuori dall'HTML, cosi' la CSP puo' vietare ogni script scritto nella pagina
document.querySelector('[data-ev="1"]').addEventListener('click', function (event) { manageSubscription(); });
document.querySelector('[data-ev="2"]').addEventListener('submit', function (event) { submitChangePassword(event); });
document.querySelector('[data-ev="3"]').addEventListener('click', function (event) { logout(); });
document.querySelector('[data-ev="4"]').addEventListener('click', function (event) { closeRename(); });
document.querySelector('[data-ev="5"]').addEventListener('click', function (event) { submitRename(); });
