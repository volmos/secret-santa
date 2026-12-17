import {Link2, Wallet} from "lucide-react";
import type {RetrieveGameResponse} from "@/context/application/GameRetriever";
import Countdown from "@/app/[gameId]/Countdown";
import {formatBudget} from "@/lib/format";
import {cn} from "@/lib/tailwindUtil";

/** Exchange countdown plus budget and draw-mode chips. Renders nothing if there's nothing to show. */
export default function GameSummary({details, className}: {
    details: RetrieveGameResponse['details'],
    className?: string,
}) {
    const {budget, exchangeDate, singleCircle} = details;
    if (!budget && !exchangeDate && !singleCircle) {
        return null;
    }
    return (
        <div className={cn('flex flex-col gap-3', className)}>
            {exchangeDate && <Countdown date={exchangeDate}/>}
            {(budget || singleCircle) && (
                <ul className="flex flex-wrap gap-2 text-sm">
                    {budget && (
                        <li className="inline-flex items-center gap-1.5 rounded-full bg-linear-to-b from-gold-light to-gold px-3 py-1 font-bold text-night shadow-sm ring-1 ring-gold-dark/40">
                            <Wallet className="size-4" aria-hidden/> Hasta {formatBudget(budget)}
                        </li>
                    )}
                    {singleCircle && (
                        <li className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 font-semibold text-white shadow-sm ring-1 ring-primary-dark">
                            <Link2 className="size-4" aria-hidden/> Un solo círculo
                        </li>
                    )}
                </ul>
            )}
        </div>
    );
}
