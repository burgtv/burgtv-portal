// Parole del pannello: da qui passano tutti i codici del server prima di arrivare a schermo.
const STATUS_IT = { active: 'Attiva', past_due: 'Pagamento in ritardo', cancelled: 'Annullata', canceled: 'Annullata', expired: 'Scaduta', refunded: 'Rimborsata', trial_expired: 'Prova scaduta' };
const PLAN_IT = { permanent: 'Per sempre', lifetime: 'Per sempre', annual: 'Annuale', subscription: 'Annuale', monthly: 'Mensile', trial: 'Prova' };
const MANO_IT = { regalo: 'Regalo', twint: 'TWINT', contanti: 'Contanti', bonifico: 'Bonifico', prova: 'Prova', altro: 'Altro, dato a mano' };
/** Come il cliente ha avuto la licenza */
function sourceIt(src) {
    if (!src) return '';
    if (src === 'stripe_abbonamento') return 'Stripe, abbonamento';
    if (src === 'stripe_una_tantum') return 'Stripe, una volta';
    if (src === 'prova') return 'Prova';
    const m = /^manuale_?(.*)$/.exec(src);
    return m ? (m[1] ? MANO_IT[m[1]] || m[1] : 'Data a mano, senza motivo') : src;
}
const PAGATE = new Set(['stripe_abbonamento', 'stripe_una_tantum', 'manuale_twint', 'manuale_contanti', 'manuale_bonifico']);
/** pagata | regalo | prova | altro: mai regali e prove in mezzo a chi paga */
function gruppoFonte(src) { return PAGATE.has(src) ? 'pagata' : src === 'manuale_regalo' ? 'regalo' : /prova/.test(src || '') ? 'prova' : 'altro'; }
const STRIPE_IT = { active: 'attivo', past_due: 'pagamento in ritardo', trialing: 'in prova', canceled: 'annullato', unpaid: 'non pagato', incomplete: 'non completato', incomplete_expired: 'mai pagato', paused: 'in pausa' };
const OGNI_IT = { year: 'all\'anno', month: 'al mese', week: 'a settimana', day: 'al giorno' };
const LINGUE = [['', 'Quella del cliente; se non si sa, italiano'], ['it', 'Italiano'], ['en', 'English'], ['de', 'Deutsch'], ['fr', 'Français'], ['es', 'Español'], ['pt', 'Português'], ['tr', 'Türkçe'], ['nl', 'Nederlands'], ['pl', 'Polski'], ['ru', 'Русский'], ['ar', 'العربية']];
/** Scelta della lingua per un cliente preciso: la prima voce dice quale sara' davvero. l = { lingua | lang, nota } dal server */
function lingueDi(l) {
    const k = l && (l.lingua || l.lang), nome = (LINGUE.find(x => x[0] === k) || [])[1];
    return nome ? [['', l.nota ? `Quella del cliente: ${nome}` : 'Non si sa quale parli: Italiano'], ...LINGUE.slice(1)] : LINGUE;
}
const COUNTRY_NAMES = { IT: 'Italia', CH: 'Svizzera', DE: 'Germania', FR: 'Francia', ES: 'Spagna', GB: 'Regno Unito', US: 'Stati Uniti', CA: 'Canada', BR: 'Brasile', AR: 'Argentina', PT: 'Portogallo', NL: 'Olanda',
    BE: 'Belgio', AT: 'Austria', PL: 'Polonia', RO: 'Romania', GR: 'Grecia', TR: 'Turchia', RU: 'Russia', UA: 'Ucraina', CN: 'Cina', JP: 'Giappone', KR: 'Corea del Sud', IN: 'India', AU: 'Australia', MX: 'Messico',
    ZA: 'Sudafrica', SE: 'Svezia', NO: 'Norvegia', DK: 'Danimarca', FI: 'Finlandia', IE: 'Irlanda', IL: 'Israele', AE: 'Emirati Arabi', SA: 'Arabia Saudita', SG: 'Singapore', XX: 'Non indicato' };
function countryName(c) { return COUNTRY_NAMES[String(c || '').toUpperCase()] || c || 'Non indicato'; }
/** Azioni del registro (admin_log) in italiano; quelle sconosciute si vedono col loro nome. */
const AZIONI_IT = { login: 'È entrato nel pannello', login_webauthn: 'È entrato con Face ID', webauthn_login: 'È entrato con Face ID', totp_enrolled: 'Ha collegato l\'app dei codici',
    change_password: 'Ha cambiato la sua password', change_password_failed: 'Cambio della password non riuscito', webauthn_register: 'Ha aggiunto Face ID', webauthn_delete: 'Ha tolto Face ID',
    activate: 'Ha attivato una licenza', activate_nocode: 'Ha attivato una licenza', activate_device_added: 'Ha aggiunto un dispositivo a una licenza', activate_already_licensed: 'Attivazione: il cliente aveva già una licenza',
    activate_nocode_already_licensed: 'Attivazione: il cliente aveva già una licenza', activation_password_link: 'Link per la password con la licenza nuova', activation_password_reset_link: 'Password annullata e link nuovo',
    rename_device: 'Ha rinominato un dispositivo', remove_device: 'Ha rimosso un dispositivo', password_reset: 'Ha impostato una password a mano', password_reset_link_sent: 'Ha inviato il link per la password',
    password_reset_link_failed: 'Link per la password non partito', password_reset_link_copied: 'Ha creato un link per la password', password_reset_link_copy_failed: 'Link per la password non creato',
    cancel_subscription_now: 'Ha annullato subito un abbonamento', cancel_subscription_period_end: 'Ha chiuso un abbonamento a fine periodo', plan_change: 'Ha cambiato piano', cleanup_account: 'Ha eliminato un account',
    users_export: 'Ha esportato i clienti', user_view: 'Ha aperto la scheda di un cliente', report_view: 'Ha letto una segnalazione', report_delete: 'Ha eliminato una segnalazione',
    admin_create: 'Ha aggiunto una persona al pannello', admin_delete: 'Ha tolto una persona dal pannello', admin_reset_totp: 'Ha rifatto i codici di sicurezza', analytics_refresh: 'Ha aggiornato i numeri',
    premium_ban_account: 'Ha bloccato un cliente', premium_unban_account: 'Ha sbloccato un cliente', premium_ban_apple: 'Ha bloccato un acquisto Apple', premium_unban_apple: 'Ha sbloccato un acquisto Apple',
    premium_tv_grant: 'Ha dato il permesso a una TV vecchia', premium_tv_migration_undo: 'Ha annullato il passaggio di una TV', premium_config_set: 'Ha cambiato la data per le app vecchie',
    gift_ios_create: 'Ha regalato il Premium a un iPhone', gift_ios_revoke: 'Ha revocato un regalo', gift_ios_seat_move: 'Ha spostato il posto di un regalo', support_lookup: 'Ha cercato un codice per il supporto',
    sync_lookup: 'Ha cercato un gruppo di sincronizzazione', sync_revoke_pending: 'Ha scollegato un dispositivo dalla sincronizzazione', sync_ban: 'Ha bloccato un gruppo', sync_unban: 'Ha sbloccato un gruppo',
    sync_delete: 'Ha cancellato un gruppo', sync_delete_cancel: 'Ha annullato la cancellazione di un gruppo', sync_seat_key_set: 'Ha registrato una chiave nuova', security_events_resolve_bulk: 'Ha segnato come visti più eventi',
    security_event_resolve: 'Ha chiuso un evento di sicurezza', security_ban_device: 'Ha bloccato un dispositivo', security_ban_ip: 'Ha bloccato una rete', security_unban: 'Ha tolto un blocco',
    importo_a_mano: 'Ha scritto un pagamento a mano', importo_a_mano_tolto: 'Ha tolto un pagamento a mano', avvisi_scelte: 'Ha cambiato gli avvisi', contratto_visto: 'Ha aperto un recesso o una disdetta' };
function azioneIt(a) { return AZIONI_IT[a] || String(a || '').replace(/_/g, ' '); }
