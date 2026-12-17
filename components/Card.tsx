import {HTMLAttributes} from 'react';
import {cn} from "@/lib/tailwindUtil";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
    /** Snow settled on the top edge. */
    snowy?: boolean;
}

/** A snow-white card standing out on the night sky. */
export default function Card({children, className, snowy = true, ...props}: CardProps) {
    return (
        <div
            className={cn(
                'relative rounded-[1.75rem] bg-snow p-5 text-ink shadow-card ring-1 ring-white/60 sm:p-7',
                'bg-[radial-gradient(120%_60%_at_50%_0%,#ffffff_0%,#fbfaf6_60%,#f3efe4_100%)]',
                snowy && 'pt-8 sm:pt-9',
                className,
            )}
            {...props}
        >
            {snowy && <SnowCap/>}
            {children}
        </div>
    );
}

/*
 * The snow is drawn in three pieces so it never stretches: two corner pieces that wrap the card's
 * rounded corners (radius 28px) and hang a little over the sides, and a middle strip that repeats.
 * All pieces share the same coordinates: 40px tall, the card's top edge at y = 10, and they join
 * at y = 6 (top of the snow) and y = 22 (bottom of the snow).
 */
const CORNER_PATH = 'M0.5 38 C0 30 2 20 8 14 C12 6 22 3 32 5 C38 6 41 6 44 6 L44 22 C36 22 28 23 22 25 C16 27 12 30 10 35 C9 40 6 41 5 37 C4 35 2 40 0.5 38 Z';
const MIDDLE_PATH = 'M0 6 C14 6 20 2 34 3 C48 4 52 8 66 7 C80 6 86 1 102 2 C118 3 122 7 136 7 C148 7 152 6 160 6 L160 22 C150 22 146 21 138 22 C132 23 130 30 126 31 C122 32 121 26 116 24 C104 22 90 23 76 22 C66 21 62 22 56 23 C52 24 51 28 48 28 C45 28 45 24 40 23 C28 21 12 22 0 22 Z';

/** Soft blue shade under the snow (it sits on the card), then the snow itself, whiter on top. */
function snowLayers(path: string, gradientId: string) {
    return `<defs><linearGradient id="${gradientId}" gradientUnits="userSpaceOnUse" x1="0" y1="2" x2="0" y2="30">`
        + `<stop offset="0.3" stop-color="#ffffff"/><stop offset="1" stop-color="#e9f0f8"/></linearGradient></defs>`
        + `<path d="${path}" fill="rgb(40 70 110 / 0.12)" transform="translate(0 2.5)"/>`
        + `<path d="${path}" fill="url(#${gradientId})"/>`;
}

const middleTile = `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 40" width="160" height="40" preserveAspectRatio="none">${snowLayers(MIDDLE_PATH, 'g')}</svg>`,
)}")`;

function Corner({className}: { className?: string }) {
    return (
        <svg viewBox="0 0 44 40" className={cn('h-10 w-11 shrink-0 overflow-visible', className)}
             dangerouslySetInnerHTML={{__html: snowLayers(CORNER_PATH, 'snow-corner')}}/>
    );
}

function SnowCap() {
    return (
        <div aria-hidden className="pointer-events-none absolute -inset-x-0.5 -top-2.5 flex h-10 drop-shadow-[0_-1px_1px_rgba(6,15,34,0.25)]">
            <Corner/>
            {/* "round" fits a whole number of tiles (stretched only horizontally), so the strip always meets both corners cleanly. */}
            <div className="-mx-px flex-1" style={{backgroundImage: middleTile, backgroundSize: '160px 40px', backgroundRepeat: 'round no-repeat'}}/>
            <Corner className="-scale-x-100"/>
        </div>
    );
}
