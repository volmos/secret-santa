import {cn} from "@/lib/tailwindUtil";

/**
 * Wrapped present drawn in SVG, so the lid can fly off on its own when it's opened.
 * Pass `lidOff` to play that animation (once, on mount of the lid's state).
 */
export default function GiftBox({lidOff = false, className}: { lidOff?: boolean, className?: string }) {
    return (
        <svg viewBox="0 0 200 200" aria-hidden className={cn('overflow-visible', className)}>
            <defs>
                <linearGradient id="gift-body" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#e53935"/>
                    <stop offset="1" stopColor="#8e1b1b"/>
                </linearGradient>
                <linearGradient id="gift-lid" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#ef5350"/>
                    <stop offset="1" stopColor="#b71c1c"/>
                </linearGradient>
                <linearGradient id="gift-ribbon" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#b8862a"/>
                    <stop offset="0.45" stopColor="#ffe9a8"/>
                    <stop offset="1" stopColor="#c99a2e"/>
                </linearGradient>
                <pattern id="gift-dots" width="22" height="22" patternUnits="userSpaceOnUse">
                    <circle cx="5" cy="5" r="2.4" fill="#ffffff" opacity="0.35"/>
                    <circle cx="16" cy="16" r="2.4" fill="#ffffff" opacity="0.35"/>
                </pattern>
            </defs>

            {/* Shadow */}
            <ellipse cx="100" cy="192" rx="78" ry="7" fill="#000" opacity="0.3"/>

            {/* Body */}
            <rect x="30" y="92" width="140" height="98" rx="6" fill="url(#gift-body)"/>
            <rect x="30" y="92" width="140" height="98" rx="6" fill="url(#gift-dots)"/>
            <rect x="30" y="92" width="140" height="12" fill="#000" opacity="0.18"/>
            <rect x="89" y="92" width="22" height="98" fill="url(#gift-ribbon)"/>

            {/* Lid and bow */}
            <g className={cn(lidOff && 'animate-lid-off')} style={{transformBox: 'fill-box', transformOrigin: 'center'}}>
                <rect x="22" y="70" width="156" height="28" rx="6" fill="url(#gift-lid)"/>
                <rect x="22" y="70" width="156" height="28" rx="6" fill="url(#gift-dots)"/>
                <rect x="87" y="70" width="26" height="28" fill="url(#gift-ribbon)"/>
                <path d="M100 70 C80 40 52 44 58 62 C62 74 84 72 100 70 Z" fill="url(#gift-ribbon)" stroke="#9c7020" strokeWidth="1.5"/>
                <path d="M100 70 C120 40 148 44 142 62 C138 74 116 72 100 70 Z" fill="url(#gift-ribbon)" stroke="#9c7020" strokeWidth="1.5"/>
                <path d="M96 72 L84 92 L92 90 L96 98 Z M104 72 L116 92 L108 90 L104 98 Z" fill="#c99a2e"/>
                <circle cx="100" cy="70" r="8" fill="url(#gift-ribbon)" stroke="#9c7020" strokeWidth="1.5"/>
            </g>
        </svg>
    );
}
