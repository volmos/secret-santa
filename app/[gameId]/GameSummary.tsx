import {CalendarDays, Link2, Wallet} from "lucide-react";
import type {RetrieveGameResponse} from "@/context/application/GameRetriever";
import {countdownText, formatBudget, formatExchangeDate} from "@/lib/format";
import {cn} from "@/lib/tailwindUtil";

/** Budget, date and draw mode as small chips. Renders nothing if there's nothing to show. */
export default function GameSummary({details, className}: {
    details: RetrieveGameResponse['details'],
    className?: string,
}) {
    const {budget, exchangeDate, singleCircle} = details;
    if (!budget && !exchangeDate && !singleCircle) {
        return null;
    }
    return (
        <ul className={cn('flex flex-wrap gap-2 text-sm', className)}>
            {budget && (
                <li className="inline-flex items-center gap-1.5 rounded-full bg-accent-light/70 px-3 py-1 font-semibold text-ink">
                    <Wallet className="size-4" aria-hidden/> {formatBudget(budget)}
                </li>
            )}
            {exchangeDate && (
                <li className="inline-flex items-center gap-1.5 rounded-full bg-secondary/10 px-3 py-1 font-semibold text-secondary-dark">
                    <CalendarDays className="size-4" aria-hidden/>
                    <span>
                        {formatExchangeDate(exchangeDate)}
                        {/* Depends on "today", which may differ between server and browser around midnight. */}
                        <span className="font-normal opacity-75" suppressHydrationWarning> · {countdownText(exchangeDate)}</span>
                    </span>
                </li>
            )}
            {singleCircle && (
                <li className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 font-semibold text-primary">
                    <Link2 className="size-4" aria-hidden/> Un solo círculo
                </li>
            )}
        </ul>
    );
}
