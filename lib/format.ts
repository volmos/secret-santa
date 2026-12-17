const dateFormatter = new Intl.DateTimeFormat('es-ES', {weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC'});
const currencyFormatter = new Intl.NumberFormat('es-ES', {style: 'currency', currency: 'EUR', maximumFractionDigits: 0});

/** "jue, 24 dic" for a YYYY-MM-DD date. */
export function formatExchangeDate(isoDate: string) {
    return dateFormatter.format(new Date(`${isoDate}T00:00:00Z`));
}

export function formatBudget(euros: number) {
    return currencyFormatter.format(euros);
}

/** Whole days from today (local time) until the given YYYY-MM-DD date. Negative if it already passed. */
export function daysUntil(isoDate: string, today = new Date()) {
    const [year, month, day] = isoDate.split('-').map(Number);
    const target = Date.UTC(year, month - 1, day);
    const now = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
    return Math.round((target - now) / 86_400_000);
}

export function countdownText(isoDate: string, today = new Date()) {
    const days = daysUntil(isoDate, today);
    if (days > 1) return `faltan ${days} días`;
    if (days === 1) return '¡es mañana!';
    if (days === 0) return '¡es hoy!';
    return 'ya pasó';
}
