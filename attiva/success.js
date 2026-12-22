/* BurgTV · fine attivazione (22/12/2026). Dall'indirizzo si accetta SOLO ?slot=n/5; tutto entra nella pagina con textContent.
 * Prima "slot" veniva scritto come HTML: un link preparato poteva rubare la sessione salvata nel browser. */
(function () {
  'use strict';
  var T = {
    it: ['Attivazione completata!', 'BurgTV Premium è attivo.', 'Dispositivo {n}', 'Cosa include il tuo piano', 'Playlist illimitate', 'Film e serie TV on demand', 'Guida TV estesa (14 giorni)', 'Multi-view e PiP', 'Fino a 5 dispositivi tra TV e Android', 'Torna al tuo dispositivo', 'BurgTV sul tuo dispositivo si attiva da solo entro pochi secondi. Non devi fare altro.', 'Vai al tuo account'],
    en: ['Activation complete!', 'BurgTV Premium is active.', 'Device {n}', 'What your plan includes', 'Unlimited playlists', 'Movies and TV series on demand', 'Extended TV guide (14 days)', 'Multi-view and PiP', 'Up to 5 devices across TV and Android', 'Go back to your device', 'BurgTV on your device activates by itself within a few seconds. There is nothing else to do.', 'Go to your account'],
    de: ['Aktivierung abgeschlossen!', 'BurgTV Premium ist aktiv.', 'Gerät {n}', 'Das ist in deinem Plan enthalten', 'Unbegrenzte Playlists', 'Filme und Serien auf Abruf', 'Erweiterter TV-Guide (14 Tage)', 'Multi-View und PiP', 'Bis zu 5 Geräte (TV und Android)', 'Zurück zu deinem Gerät', 'BurgTV aktiviert sich auf deinem Gerät in wenigen Sekunden von selbst. Du musst nichts weiter tun.', 'Zu deinem Konto'],
    es: ['¡Activación completada!', 'BurgTV Premium está activo.', 'Dispositivo {n}', 'Qué incluye tu plan', 'Listas ilimitadas', 'Películas y series a la carta', 'Guía de TV ampliada (14 días)', 'Multi-view y PiP', 'Hasta 5 dispositivos entre TV y Android', 'Vuelve a tu dispositivo', 'BurgTV se activa solo en tu dispositivo en unos segundos. No tienes que hacer nada más.', 'Ir a tu cuenta'],
    fr: ['Activation terminée !', 'BurgTV Premium est actif.', 'Appareil {n}', 'Ce que comprend votre offre', 'Playlists illimitées', 'Films et séries à la demande', 'Guide TV étendu (14 jours)', 'Multi-view et PiP', 'Jusqu\'à 5 appareils entre TV et Android', 'Retournez sur votre appareil', 'BurgTV s\'active tout seul sur votre appareil en quelques secondes. Vous n\'avez rien d\'autre à faire.', 'Aller à votre compte'],
    pt: ['Ativação concluída!', 'O BurgTV Premium está ativo.', 'Dispositivo {n}', 'O que seu plano inclui', 'Playlists ilimitadas', 'Filmes e séries sob demanda', 'Guia de TV estendido (14 dias)', 'Multi-view e PiP', 'Até 5 dispositivos entre TV e Android', 'Volte ao seu dispositivo', 'O BurgTV se ativa sozinho no seu dispositivo em poucos segundos. Você não precisa fazer mais nada.', 'Ir para sua conta'],
    tr: ['Etkinleştirme tamamlandı!', 'BurgTV Premium etkin.', 'Cihaz {n}', 'Planında neler var', 'Sınırsız oynatma listesi', 'İsteğe bağlı film ve diziler', 'Genişletilmiş TV rehberi (14 gün)', 'Çoklu görünüm ve PiP', 'TV ve Android arasında 5 cihaza kadar', 'Cihazına dön', 'BurgTV cihazında birkaç saniye içinde kendiliğinden etkinleşir. Başka bir şey yapman gerekmez.', 'Hesabına git'],
    nl: ['Activering voltooid!', 'BurgTV Premium is actief.', 'Apparaat {n}', 'Dit zit in je pakket', 'Onbeperkt playlists', 'Films en series on demand', 'Uitgebreide tv-gids (14 dagen)', 'Multi-view en PiP', 'Tot 5 apparaten: tv en Android', 'Ga terug naar je apparaat', 'BurgTV activeert zichzelf binnen enkele seconden op je apparaat. Je hoeft verder niets te doen.', 'Naar je account'],
    pl: ['Aktywacja zakończona!', 'BurgTV Premium jest aktywne.', 'Urządzenie {n}', 'Co obejmuje twój plan', 'Nielimitowane playlisty', 'Filmy i seriale na żądanie', 'Rozszerzony program TV (14 dni)', 'Multi-view i PiP', 'Do 5 urządzeń: telewizory i Android', 'Wróć do swojego urządzenia', 'BurgTV na twoim urządzeniu aktywuje się samo w kilka sekund. Nic więcej nie musisz robić.', 'Przejdź do konta'],
    ru: ['Активация завершена!', 'BurgTV Premium включён.', 'Устройство {n}', 'Что входит в ваш тариф', 'Неограниченные плейлисты', 'Фильмы и сериалы по запросу', 'Расширенная телепрограмма (14 дней)', 'Мультипросмотр и PiP', 'До 5 устройств: ТВ и Android', 'Вернитесь к своему устройству', 'BurgTV на вашем устройстве включится сам за несколько секунд. Больше ничего делать не нужно.', 'Перейти в аккаунт'],
    ar: ['اكتمل التفعيل!', 'BurgTV Premium مفعّل الآن.', 'الجهاز {n}', 'ما الذي تشمله خطتك', 'قوائم تشغيل غير محدودة', 'أفلام ومسلسلات عند الطلب', 'دليل تلفزيون موسّع (14 يوماً)', 'عرض متعدد وPiP', 'حتى 5 أجهزة بين التلفزيون وAndroid', 'عُد إلى جهازك', 'يتفعّل BurgTV على جهازك تلقائياً خلال ثوانٍ قليلة. لا يلزمك فعل أي شيء آخر.', 'اذهب إلى حسابك']
  };
  function lingua() {
    var m = document.cookie.match(/burgtv_lang=([a-z]{2})/), s = null;
    if (m && T[m[1]]) return m[1];
    try { s = localStorage.getItem('preferredLang') || localStorage.getItem('lang'); } catch (_) { /* memoria chiusa */ }
    if (s && T[s]) return s;
    s = (navigator.language || '').slice(0, 2).toLowerCase(); return T[s] ? s : 'en';
  }
  var l = lingua(), t = T[l];
  document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr'; document.title = t[0] + ' - BurgTV';
  document.querySelectorAll('[data-t]').forEach(function (e) { e.textContent = t[Number(e.dataset.t)]; });
  var slot = new URLSearchParams(location.search).get('slot') || '';
  if (/^[0-5]\/5$/.test(slot)) { var b = document.getElementById('slotBadge'); b.textContent = t[2].replace('{n}', slot); b.hidden = false; }
})();
