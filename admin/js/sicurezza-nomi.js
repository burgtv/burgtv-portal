// Sicurezza: che cosa vuol dire ogni evento della licenza dei dispositivi (tlic_ = TV, mlic_ = telefono Android) e che cosa fare. Presi uno per uno da
// quello che scrive il server (mobile-license.ts, android-attestation.ts). Qui si spiega soltanto: la gravita' del server resta nei dettagli tecnici.
const SEC_NIENTE = 'Niente.', SEC_RIPETE = 'Una volta sola, niente. Se torna molte volte in pochi giorni, manda una schermata a Claude.';
const SEC_LIC = {   // nome, che cosa vuol dire, che cosa fare
    app_mismatch: ['App non riconosciuta', 'L\'app che ha chiamato il server ha un nome o una firma diversi da BurgTV ufficiale: può essere una copia modificata.', 'Una volta sola, niente. Se torna più volte dalla stessa rete, manda una schermata a Claude.'],
    attest_invalid: ['Certificato del dispositivo non valido', 'Il certificato di sicurezza mandato dal dispositivo non è valido.', SEC_RIPETE],
    bad_challenge: ['Risposta del dispositivo arrivata tardi', 'Il dispositivo ha risposto a una domanda del server scaduta, già usata o non sua. Di solito è una connessione lenta. Il server ha rifiutato, l\'app può riprovare.', SEC_NIENTE],
    bad_signature: ['Firma del dispositivo sbagliata', 'Chi ha chiamato non ha dimostrato di essere quel dispositivo. Il server ha rifiutato la richiesta.', 'Una volta sola, niente. Se torna molte volte, manda una schermata a Claude. Non bloccare il dispositivo: il codice può essere di un cliente vero.'],
    bad_session: ['Accesso scaduto', 'Il dispositivo ha provato a collegarsi al Premium con un accesso scaduto o non valido. Basta entrare di nuovo con e-mail e password.', SEC_NIENTE],
    bad_tv_session: ['Accesso dal telefono non valido', 'Una TV ha provato a collegarsi con un "Accedi dal telefono" scaduto o non valido. Il server ha rifiutato: basta rifare il collegamento.', SEC_NIENTE],
    bootloader_unlocked: ['Dispositivo con il sistema sbloccato', 'Il proprietario può modificare il sistema del suo dispositivo. Non vuol dire che stia imbrogliando. Il server gli dà meno fiducia.', SEC_NIENTE],
    rate_limited: ['Troppe richieste in poco tempo', 'Il server ha detto di aspettare e poi riprovare. Può essere un\'app che insiste, o molti clienti dietro la stessa rete.', SEC_RIPETE],
    replay: ['Stessa richiesta mandata due volte', 'Una richiesta firmata è arrivata due volte. Può essere la connessione che ripete, o qualcuno che l\'ha copiata. La seconda è stata rifiutata.', SEC_RIPETE],
    key_many_ips: ['Stesso dispositivo da molte reti', 'La chiave di un dispositivo è stata usata da 25 indirizzi diversi nello stesso giorno. Può essere un telefono che si sposta molto, o una chiave copiata.', 'Se torna nei giorni dopo, manda una schermata a Claude.'],
    key_shared: ['Stesso dispositivo da più reti insieme', 'La chiave di una sola TV è stata usata da più di tre reti nella stessa ora: può essere stata copiata su altre TV.', 'Se torna, manda una schermata a Claude.'],
    downgrade: ['Dispositivo tornato con meno garanzie', 'Un dispositivo già noto ha una chiave nuova, meno sicura di quella di prima. Può essere un\'app reinstallata, o qualcuno che usa il suo codice. Per collegarla a una licenza serve l\'accesso.', SEC_RIPETE],
    rekey: ['App reinstallata', 'Un dispositivo già noto ha una chiave nuova: di solito l\'app è stata reinstallata.', SEC_NIENTE],
    rebound: ['Dispositivo ricollegato dopo una reinstallazione', 'Il cliente è entrato di nuovo e il suo dispositivo ha ripreso il posto.', SEC_NIENTE],
    rebind_storm: ['Troppi dispositivi collegati in pochi giorni', 'La stessa licenza ha raggiunto il limite di collegamenti nuovi in una settimana: i prossimi aspettano. Quelli già collegati funzionano. Può essere un account prestato.', 'Niente da subito. Se un cliente scrive che non riesce a collegare un dispositivo, apri la sua scheda e guarda i suoi dispositivi.'],
    takeover_refused: ['Tentativo di prendere il posto di un altro cliente', 'Qualcuno ha provato a collegare al suo account un dispositivo che sta nella licenza di un altro cliente. Il server ha rifiutato.', 'Di solito niente: può essere un dispositivo venduto o regalato. Se ti scrive il proprietario nuovo, il dispositivo deve toglierlo dal suo account il proprietario di prima. Non toglierlo tu solo perché te lo chiede chi scrive.'],
    device_moved: ['Dispositivo passato a un altro account', 'Un dispositivo è entrato in un altro account e ha liberato il posto in quello di prima.', SEC_NIENTE],
    migrated: ['TV passata al sistema nuovo', 'Una TV con l\'app vecchia è stata aggiornata e ha tenuto il suo posto nella licenza.', SEC_NIENTE],
    migration_conflict: ['TV vecchia ancora attiva dopo il passaggio', 'Una TV è passata al sistema nuovo, ma il suo vecchio codice è ancora usato. Possono essere due TV con lo stesso codice, o qualcuno che ha preso il posto.', 'Se il cliente scrive che la sua TV non ha più il Premium, si annulla dal pannello. Altrimenti niente.'],
    migration_shared_net: ['Passaggio fermato: rete usata da molti', 'Una TV voleva passare al sistema nuovo senza accesso, ma la sua rete è condivisa da più clienti. Il server ha chiesto di entrare con e-mail e password.', SEC_NIENTE],
    migration_other_net: ['Passaggio fermato: rete diversa dal solito', 'Una TV voleva passare al sistema nuovo senza accesso, da una rete mai vista per quella TV. Il server ha chiesto di entrare con e-mail e password.', SEC_NIENTE],
    notice_capped: ['Raggiunto il limite delle e-mail di avviso', 'Oggi il server ha mandato il massimo di avvisi di sicurezza ai clienti. Gli altri non partono fino a domani.', 'Se succede più giorni di fila, manda una schermata a Claude.'],
    notice_key_pending: ['Avviso al cliente: nuova installazione', '', ''], notice_device_in_other_account: ['Avviso al cliente: collegamento a un altro account rifiutato', '', ''], notice_too_many_rebinds: ['Avviso al cliente: troppi collegamenti nuovi', '', ''],
    notice_migration_undone: ['Avviso al cliente: TV rimessa a posto', '', ''], notice_migration_conflict: ['Avviso al cliente: TV vecchia ancora attiva', '', ''], notice_device_moved: ['Avviso al cliente: un dispositivo ha lasciato il suo account', '', '']
};
// Gli altri eventi: li dichiara l'app (i primi sette), li trova il controllo ogni 5 minuti o li scrive la sincronizzazione. Che cosa vuol dire, che cosa fare.
const SEC_MODIFICATA = 'Una volta sola, niente. Se lo stesso cliente torna più volte, apri la sua scheda e manda una schermata a Claude prima di bloccare.';
const SEC_ALTRI = {
    root: ['L\'app dice che il dispositivo è modificato: chi lo usa può cambiare tutto. Succede anche con box economici venduti già così, non vuol dire che imbrogli.', SEC_NIENTE],
    emulator: ['L\'app dice di girare su un computer che finge di essere un telefono o una TV. Lo fanno anche i controlli degli store e chi prova l\'app.', SEC_NIENTE],
    frida: ['L\'app ha visto uno strumento che serve a studiarla o a cambiarla mentre gira. Un cliente normale non lo usa.', SEC_MODIFICATA],
    xposed: ['L\'app ha visto uno strumento che cambia il comportamento delle app. Di solito è un dispositivo modificato dal suo proprietario.', SEC_MODIFICATA],
    tampered_signature: ['L\'app non ha la firma di BurgTV: è una copia modificata da altri, spesso scaricata da un sito che non è il nostro.', SEC_MODIFICATA + ' Se ti scrive, digli di reinstallare l\'app dallo store o da burgtv.com.'],
    pkg_renamed: ['L\'app ha un nome interno diverso da BurgTV: è una copia modificata da altri.', SEC_MODIFICATA + ' Se ti scrive, digli di reinstallare l\'app dallo store o da burgtv.com.'],
    debugger_attached: ['Qualcuno sta guardando l\'app da dentro con uno strumento per programmatori.', SEC_MODIFICATA],
    brute_login: ['Dalla stessa rete sono arrivati almeno 5 accessi sbagliati in 10 minuti. Può essere un cliente che non ricorda la password, o qualcuno che prova a indovinarla. Il server rallenta da solo chi insiste.', 'Se è un cliente, mandagli il link per la password nuova. Se sono tante e-mail diverse o l\'e-mail è la tua del pannello, manda una schermata a Claude.'],
    license_hammer: ['Un dispositivo ha chiesto se la licenza è valida almeno 100 volte in un\'ora. Di solito è un\'app che insiste.', SEC_RIPETE],
    cloned_device: ['Lo stesso dispositivo sta nelle licenze di due o più clienti. Può essere un dispositivo venduto o usato in famiglia, o un codice copiato.', 'Apri le schede dei clienti scritti nei dettagli tecnici. Se non si conoscono fra loro, manda una schermata a Claude.'],
    geo_anomaly: ['Lo stesso cliente è entrato da paesi lontani in poco tempo. Può essere una VPN, un viaggio, o qualcuno che ha la sua password.', 'Una volta sola, niente. Se torna, scrivi al cliente di cambiare la password.'],
    activate_burst: ['Almeno 5 attivazioni non riuscite in un\'ora per lo stesso cliente, dal pannello.', 'Se eri tu, niente. Se non eri tu, cambia la password del pannello e avvisa Claude.'],
    device_overlimit: ['Una licenza ha più dispositivi dei 5 permessi. Può essere un account prestato, o dispositivi vecchi mai tolti.', 'Apri la scheda del cliente e guarda i suoi dispositivi. Togli quelli che non usa più, dopo averglielo chiesto.'],
    legacy_shared: ['Una TV con l\'app vecchia ha chiamato da più di tre reti nella stessa ora: il suo codice può essere usato su più TV.', SEC_RIPETE],
    forgot_daily_cap: ['Oggi sono arrivate troppe richieste di "Password dimenticata": il server ha smesso di mandare quelle e-mail fino a domani.', 'Se un cliente aspetta il link, mandaglielo tu dalla sua scheda. Se succede più giorni di fila, manda una schermata a Claude.'],
    app_events_capped: ['Le app hanno mandato troppi avvisi in un\'ora: il server ha smesso di scriverli. Può essere qualcuno che ne manda di inventati per fare confusione.', SEC_RIPETE],
    sync_sandbox_created: ['Un\'app con un acquisto di prova di Apple ha creato un gruppo di sincronizzazione di prova. Lo fanno i nostri test e chi controlla l\'app da Apple. Sta separato da quelli dei clienti.', SEC_NIENTE],
    sync_sandbox_refused: ['Un acquisto di prova di Apple ha superato un limite dei gruppi di prova: troppi gruppi o troppi dispositivi. Il server ha rifiutato. Non riguarda i clienti che hanno pagato.', 'Di solito niente. Se un\'app è in revisione da Apple, manda una schermata a Claude: chi la controlla potrebbe non riuscire a sincronizzare.'],
    sync_ent_sandbox_mix: ['Un acquisto di prova di Apple ha provato a entrare in un gruppo di sincronizzazione vero, o uno vero in un gruppo di prova. Il server ha rifiutato.', SEC_RIPETE],
    sync_ent_gift_bound: ['Un regalo che hai creato è stato usato da un dispositivo per la prima volta: da adesso è legato a quello.', 'Se il regalo l\'hai dato tu a quella persona, niente.'],
    sync_ent_gift_bound_unnotified: ['Un regalo che hai creato è stato usato da un dispositivo, ma il messaggio su Telegram non è partito.', 'Controlla in Assistenza che il regalo sia della persona giusta. Se Telegram non arriva più, avvisa Claude.'],
    sync_ent_apple_many: ['Lo stesso acquisto Apple è già su 10 dispositivi nella sincronizzazione: il server ha rifiutato l\'undicesimo.', 'Una volta sola, niente. Se il cliente scrive, chiedigli di togliere un dispositivo che non usa.'],
    sync_ent_many_groups: ['La stessa licenza ha provato a entrare in un terzo gruppo di sincronizzazione: il server ne permette due.', 'Niente. Se il cliente scrive, digli di usare un gruppo che ha già.'],
    sync_ent_seat_moved: ['Un dispositivo reinstallato ha cambiato gruppo di sincronizzazione e ha lasciato quello di prima.', SEC_NIENTE],
    sync_ent_trial_seat_busy: ['Un dispositivo in prova ha provato a sincronizzare con una chiave diversa da quella di prima: di solito l\'app è stata reinstallata. Il server ha rifiutato.', 'Niente. Se il cliente scrive che la sincronizzazione non parte, manda una schermata a Claude.']
};
const SEC_FUNZIONA = ' Il server lo ha accettato senza garanzie: l\'app funziona, per il Premium serve l\'accesso.', SEC_RIFIUTATO = ' Il server ha rifiutato la registrazione.';
const SEC_CERT = {   // il motivo cambia tutto: un certificato scaduto non e' un certificato falso
    chain_expired: ['Certificato del dispositivo scaduto', 'Il certificato messo nel dispositivo da chi l\'ha costruito è scaduto. Succede con box economici o vecchi.', SEC_NIENTE],
    revoked: ['Certificato del dispositivo ritirato da Google', 'Google ha ritirato il certificato di questo chip, di solito perché è stato copiato. Può essere un box economico, o qualcuno che finge di avere un dispositivo sicuro.', SEC_RIPETE],
    challenge_mismatch: ['Certificato di un\'altra richiesta', 'Il certificato non risponde alla domanda appena fatta dal server: può essere copiato.', SEC_RIPETE],
    chain_signature_invalid: ['Certificato del dispositivo falso o rovinato', 'Le firme del certificato non tornano.', SEC_RIPETE]
};
SEC_CERT.chain_signature_error = SEC_CERT.chain_signature_invalid;
// Reti di Google per i suoi servizi. Mai quelle di Google Cloud, che sono dei clienti di Google: li' puo' esserci chiunque (gstatic.com/ipranges, 23/12/2026).
const SEC_GOOGLE = '64.233.160.0/19 66.102.0.0/20 66.249.64.0/19 72.14.192.0/18 74.125.0.0/16 108.177.0.0/17 142.250.0.0/15 172.217.0.0/16 172.253.0.0/16 173.194.0.0/16 192.178.0.0/15 209.85.128.0/17 216.58.192.0/19 216.239.32.0/19'.split(' ').map(x => x.split('/'));
const SEC_GOOGLE6 = /^(2001:4860|2404:6800|2607:f8b0|2800:3f0|2a00:1450|2c0f:fb50):/i;
function secDaGoogle(ip) {
    const s = String(ip || '').replace(/\/\d+$/, ''), n = x => x.split('.').reduce((a, b) => a * 256 + Number(b), 0);
    if (s.includes(':')) return SEC_GOOGLE6.test(s);
    return /^\d{1,3}(\.\d{1,3}){3}$/.test(s) && SEC_GOOGLE.some(([r, b]) => { const k = 2 ** (32 - b); return Math.floor(n(s) / k) === Math.floor(n(r) / k); });
}
const secBase = t => { const m = /^(tlic|mlic)_(.+)$/.exec(t || ''); return m && SEC_LIC[m[2]] ? { b: m[2], dove: m[1] === 'tlic' ? 'TV' : 'telefono Android' } : null; };
/** { nome, vuol, fare, innocuo } di un evento, null per un tipo mai visto. innocuo = gia' gestito dal server (registrato senza garanzie) E
 *  con una spiegazione normale: solo questi diventano "Informazione". Un certificato ritirato o un'app con la firma diversa no, anche se gestiti. */
function secSpiega(e) {
    const x = secBase(e.event_type), t = String(e.event_type); if (!x) return Object.hasOwn(SEC_ALTRI, t) ? { nome: secTipo(t), vuol: SEC_ALTRI[t][0], fare: SEC_ALTRI[t][1], innocuo: false } : null;
    const d = e.details && typeof e.details === 'object' ? e.details : {}, gestito = d.registered_as === 'none'; let [nome, vuol, fare] = SEC_LIC[x.b], innocuo = false;
    if (x.b === 'attest_invalid') { const c = Object.hasOwn(SEC_CERT, d.reason) ? SEC_CERT[d.reason] : null; if (c) [nome, vuol, fare] = c; vuol += gestito ? SEC_FUNZIONA : SEC_RIFIUTATO; innocuo = gestito && d.reason === 'chain_expired'; if (d.reason === 'chain_expired' && !gestito) fare = 'Niente: adesso il server accetta anche questi dispositivi.'; }
    if (x.b === 'app_mismatch' && gestito && d.unknown_package === true) { vuol = 'Questo dispositivo non sa dire quale app sta girando. Succede con TV e box di alcune marche.' + SEC_FUNZIONA; fare = SEC_NIENTE; innocuo = true; }
    else if (x.b === 'app_mismatch' && gestito && secDaGoogle(e.ip)) { vuol = 'La richiesta arriva da una rete di Google: di solito sono i controlli automatici di Google Play sulle app.'; fare = SEC_NIENTE; innocuo = true; }
    else if (x.b === 'app_mismatch') vuol += gestito ? SEC_FUNZIONA : SEC_RIFIUTATO;
    if (x.b.startsWith('notice_') && x.b !== 'notice_capped') { vuol = d.sent === false ? 'Il server voleva scrivere al titolare della licenza, ma l\'e-mail non è partita.' : 'Il server ha scritto al titolare della licenza per avvisarlo.'; fare = SEC_NIENTE; }
    return { nome: `${nome} (${x.dove})`, vuol, fare, innocuo };
}
