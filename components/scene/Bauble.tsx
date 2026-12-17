import {CSSProperties, useId} from "react";

export interface BaubleColors {
    base: string;
    light: string;
    dark: string;
}

export const BAUBLE_COLORS = {
    red: {base: '#c62828', light: '#ff7a7a', dark: '#6e0d0d'},
    green: {base: '#2c7a3f', light: '#7ad68f', dark: '#0f3a1b'},
    gold: {base: '#d9a21b', light: '#ffe8a0', dark: '#7d5404'},
    blue: {base: '#2f5fb3', light: '#8db3ff', dark: '#12295a'},
    purple: {base: '#8e3fae', light: '#dca2f5', dark: '#3f1452'},
    silver: {base: '#a3adb8', light: '#ffffff', dark: '#56616d'},
} satisfies Record<string, BaubleColors>;

type Pattern = 'plain' | 'band' | 'snowflake' | 'dots';

/** Glass Christmas bauble (60 × 72 viewBox, hook at the top centre). */
export default function Bauble({colors, pattern = 'plain', className, style}: {
    colors: BaubleColors,
    pattern?: Pattern,
    className?: string,
    style?: CSSProperties,
}) {
    const id = useId().replace(/:/g, '');
    const {base, light, dark} = colors;
    return (
        <svg viewBox="0 0 60 72" aria-hidden className={className} style={style}>
            <defs>
                <radialGradient id={`${id}-glass`} cx="0.36" cy="0.32" r="0.75">
                    <stop offset="0" stopColor="#ffffff" stopOpacity="0.95"/>
                    <stop offset="0.12" stopColor={light}/>
                    <stop offset="0.55" stopColor={base}/>
                    <stop offset="1" stopColor={dark}/>
                </radialGradient>
                <linearGradient id={`${id}-cap`} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#8a6418"/>
                    <stop offset="0.45" stopColor="#ffe9a8"/>
                    <stop offset="1" stopColor="#a8791f"/>
                </linearGradient>
                <clipPath id={`${id}-clip`}>
                    <circle cx="30" cy="44" r="26"/>
                </clipPath>
            </defs>
            <circle cx="30" cy="5" r="3.5" fill="none" stroke="#c99a2e" strokeWidth="2"/>
            <rect x="23" y="8" width="14" height="10" rx="2" fill={`url(#${id}-cap)`}/>
            <circle cx="30" cy="44" r="26" fill={`url(#${id}-glass)`}/>
            <g clipPath={`url(#${id}-clip)`}>
                {pattern === 'band' && (
                    <>
                        <rect x="0" y="38" width="60" height="9" fill={`url(#${id}-cap)`} opacity="0.95"/>
                        <rect x="0" y="50" width="60" height="2.5" fill="#ffe9a8" opacity="0.8"/>
                    </>
                )}
                {pattern === 'dots' && [[18, 32], [38, 30], [28, 46], [44, 50], [16, 54], [32, 62]].map(([cx, cy]) => (
                    <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2.6" fill="#ffffff" opacity="0.85"/>
                ))}
                {pattern === 'snowflake' && (
                    <g stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.9" transform="translate(30 46)">
                        {[0, 60, 120].map(angle => (
                            <g key={angle} transform={`rotate(${angle})`}>
                                <line x1="0" y1="-12" x2="0" y2="12"/>
                                <path d="M-3.5 -9 L0 -6 L3.5 -9 M-3.5 9 L0 6 L3.5 9" fill="none"/>
                            </g>
                        ))}
                    </g>
                )}
            </g>
            <ellipse cx="21" cy="32" rx="6" ry="9" fill="#ffffff" opacity="0.35" transform="rotate(30 21 32)"/>
            <circle cx="30" cy="44" r="26" fill="none" stroke="#000000" strokeOpacity="0.12"/>
        </svg>
    );
}
