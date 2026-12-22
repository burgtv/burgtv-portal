// "Nuova licenza" (prima: scheda Attivazione). Per TV e telefoni Android, legata all'e-mail, 5 dispositivi.
// Con il codice TV la licenza si lega subito a quella TV (admin/activate); senza, al primo accesso dall'app (admin/activate-no-code).
const A_PAGAMENTO = new Set(['twint', 'contanti', 'bonifico']);
ACTIONS.nuovaLicenza = () => nuovaLicenza();
/** "24.90", "24,90" -> centesimi; vuoto -> null; altro -> NaN */
function centesimi(t) { const v = String(t || '').replace(/['\s]/g, '').replace(',', '.'); return !v ? null : /^\d{1,6}(\.\d{1,2})?$/.test(v) ? Math.round(Number(v) * 100) : NaN; }
async function nuovaLicenza() {
    const sa = await serverCapace(), importi = sa.nuovo === true; let corpo = null, rotta = '';
    if (sa.nuovo === null) { avviso('Non si sa quale server risponde, quindi la licenza non si può preparare adesso. ' + sa.error, 'Nuova licenza'); return; }
    const valori = [{ nome: 'email', etichetta: 'E-mail del cliente', tipo: 'email', segnaposto: 'nome@esempio.ch', valida: v => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) ? null : 'Scrivi l\'e-mail del cliente' },
        { nome: 'code', etichetta: 'Codice TV, solo se il cliente ce l\'ha sullo schermo', segnaposto: 'TV-XXXX', aiuto: 'Vuoto: il cliente riceve un\'e-mail con il link per la password e poi accede dall\'app.' },
        { nome: 'plan', etichetta: 'Piano', opzioni: [['permanent', 'Per sempre'], ['annual', 'Annuale (1 anno)']] },
        { nome: 'reason', etichetta: 'Perché', opzioni: [['', 'Scegli…'], ['regalo', 'Regalo'], ['twint', 'Pagato con TWINT'], ['contanti', 'Pagato in contanti'], ['bonifico', 'Pagato con bonifico'], ['prova', 'Prova'], ['altro', 'Altro']], valida: v => v ? null : 'Scegli il motivo della licenza' }];
    if (importi) valori.push({ nome: 'importo', etichetta: 'Quanto ha pagato, facoltativo', segnaposto: 'es. 24.90', aiuto: 'Per TWINT, contanti e bonifico: così l\'incasso compare in Numeri.',
        valida: (v, t) => { const c = centesimi(v); return c === null ? null : !(c >= 1) ? 'Scrivi un importo come 24.90, o lascia vuoto' : A_PAGAMENTO.has(t.reason) ? null : 'L\'importo vale solo per TWINT, contanti e bonifico'; } },
        { nome: 'valuta', etichetta: 'Valuta', opzioni: [['CHF', 'Franchi (CHF)'], ['EUR', 'Euro (EUR)'], ['USD', 'Dollari (USD)']] });
    valori.push({ nome: 'lang', etichetta: 'Lingua dell\'e-mail', opzioni: LINGUE }, { nome: 'reset', etichetta: 'Se ha già una password, annullala e mandagli un link per sceglierne una nuova (chiude i suoi accessi)', spunta: true });
    let r = await azione({ titolo: 'Nuova licenza', testo: 'Per TV e telefoni Android, fino a 5 dispositivi. Per un iPhone o una Apple TV usa "Regala" in Assistenza.', campi: valori, ok: 'Attiva', fai: v => {
        const code = v.code.toUpperCase(), cent = importi ? centesimi(v.importo) : null; rotta = code ? 'admin/activate' : 'admin/activate-no-code';
        corpo = { session_token: session, email: v.email.toLowerCase(), plan: v.plan, reason: v.reason, reset_password: v.reset, totp_code: v.totp_code, ...(v.lang ? { lang: v.lang } : {}), ...(code ? { code } : {}), ...(cent ? { importo_cents: cent, importo_valuta: v.valuta } : {}) };
        return api(rotta, corpo, NON_FAI);
    } });
    if (!r) return;
    if (r.require_confirm) {   // oltre 5 dispositivi, o licenza gia' presente: il server ricorda la richiesta e il codice appena dato
        r = await azione({ titolo: 'Attivare lo stesso?', testo: corpo.email, attenzione: r.message, codice: false, pericolo: true, ok: 'Attiva lo stesso', fai: () => api(rotta, { ...corpo, confirm: true }, NON_FAI) });
        if (!r) return;
    }
    const pagato = soldi(corpo.importo_cents, corpo.importo_valuta), importo = !corpo.importo_cents ? '' : r.importo_salvato ? ` Importo salvato: ${pagato}.`
        : `\n\nL'importo di ${pagato} non è ancora salvato${r.importo_salvato === null ? ': il database non ha risposto' : ', perché il cliente aveva già una licenza'}.`;
    const testo = `${r.message || 'Licenza attivata'}. ${r.old_password_disabled ? 'La vecchia password non vale più. ' : ''}${r.link_message || ''} ${corpo.code ? 'L\'app sulla TV si attiva da sola entro pochi secondi.' : 'Il cliente accede dall\'app con e-mail e password: il dispositivo si aggancia da solo.'}${importo}`;
    numeriMemoria = {}; if (paginaOra === 'clienti') CARICA.clienti();
    if (!corpo.importo_cents || r.importo_salvato) { avviso(testo, corpo.email); return; }
    // rinnovo o cambio pagato: l'importo si aggiunge alla licenza che c'e' gia'
    if (await askConfirm({ title: corpo.email, text: testo, ok: 'Aggiungi il pagamento', cancel: 'Chiudi' })) pagamentoFinestra(corpo.email, { importo_cents: corpo.importo_cents, valuta: corpo.importo_valuta, metodo: corpo.reason });
}
