import {calendarParts, daysUntil, formatLongDate} from "@/lib/format";
import {cn} from "@/lib/tailwindUtil";

/** Advent-calendar style tile with the exchange date and how many days are left. */
export default function Countdown({date, className}: { date: string, className?: string }) {
    const {day, month} = calendarParts(date);
    const days = daysUntil(date);
    const headline = days > 1 ? `Faltan ${days} días` : days === 1 ? '¡Es mañana!' : days === 0 ? '¡Hoy es el día!' : 'Ya fue el intercambio';
    return (
        <div className={cn(
            'flex items-center gap-4 rounded-2xl p-3 pr-5 text-white shadow-[0_10px_24px_-12px_rgb(0_0_0/0.6)] ring-1 ring-gold/50',
            days >= 0 ? 'bg-linear-to-br from-secondary to-secondary-dark' : 'bg-linear-to-br from-night-light to-night',
            className,
        )}>
            <div className="relative flex size-16 shrink-0 flex-col items-center justify-center overflow-hidden rounded-xl bg-snow text-secondary shadow-inner ring-2 ring-gold">
                <span className="absolute inset-x-0 top-0 bg-secondary-dark py-0.5 text-center text-[10px] font-bold tracking-widest text-gold-light uppercase">
                    {month}
                </span>
                <span className="mt-3 font-display text-3xl leading-none">{day}</span>
            </div>
            <div className="min-w-0">
                {/* "Today" may differ between server and browser around midnight. */}
                <p className="font-display text-2xl leading-tight" suppressHydrationWarning>{headline}</p>
                <p className="text-sm text-white/80 first-letter:uppercase">{formatLongDate(date)} · intercambio de regalos</p>
            </div>
        </div>
    );
}
