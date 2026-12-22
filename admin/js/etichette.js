const STATUS_IT = { active: 'Attiva', past_due: 'In ritardo di pagamento', cancelled: 'Annullata', canceled: 'Annullata', expired: 'Scaduta', refunded: 'Rimborsata', trial_expired: 'Prova scaduta' };
const PLAN_IT = { permanent: 'Permanente', lifetime: 'A vita', annual: 'Annuale', subscription: 'Abbonamento' };
function sourceIt(src) {
    if (!src) return '';
    if (src === 'stripe_abbonamento') return 'Stripe (abbonamento)';
    if (src === 'stripe_una_tantum') return 'Stripe (una volta)';
    if (src === 'prova') return 'Prova';
    const m = /^manuale_?(.*)$/.exec(src);
    return m ? ('Manuale' + (m[1] ? ' · ' + ({ regalo: 'regalo', twint: 'TWINT', contanti: 'contanti', bonifico: 'bonifico', prova: 'prova', altro: 'altro' }[m[1]] || m[1]) : ' (motivo non indicato)')) : src;
}
