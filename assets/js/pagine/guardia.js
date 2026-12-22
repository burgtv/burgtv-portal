/* BurgTV · chi non e' entrato va subito alla pagina di accesso, prima che si veda qualcosa */
(function () {
  var t = localStorage.getItem('session_token');
  var e = localStorage.getItem('user_email');
  if (!t || !e) {
    // Hide immediately to prevent flash, then redirect
    document.documentElement.style.display = 'none';
    window.location.replace('login.html');
  }
})();
    
