import {cn} from "@/lib/tailwindUtil";

/** Glass-bauble colours: base, highlight, shadow and text. */
const baubles = [
    {base: '#c62828', light: '#ff7a7a', dark: '#6e0d0d', text: '#ffffff'},
    {base: '#2c7a3f', light: '#7ad68f', dark: '#0f3a1b', text: '#ffffff'},
    {base: '#d9a21b', light: '#ffe8a0', dark: '#7d5404', text: '#3b2a05'},
    {base: '#2f5fb3', light: '#8db3ff', dark: '#12295a', text: '#ffffff'},
    {base: '#8e3fae', light: '#dca2f5', dark: '#3f1452', text: '#ffffff'},
    {base: '#a3adb8', light: '#ffffff', dark: '#56616d', text: '#1f2933'},
];

function hash(text: string) {
    let h = 0;
    for (const char of text) {
        h = (h * 31 + char.codePointAt(0)!) | 0;
    }
    return Math.abs(h);
}

export function initials(name: string) {
    const words = name.trim().split(/\s+/);
    const letters = words.length > 1 ? words[0][0] + words[1][0] : words[0].slice(0, 2);
    return letters.toUpperCase();
}

/** Each person is a Christmas bauble with their initials; the colour is stable for a given name. */
export default function Avatar({name, className}: { name: string, className?: string }) {
    const {base, light, dark, text} = baubles[hash(name) % baubles.length];
    return (
        <span
            aria-hidden
            className={cn('relative mt-[0.35em] inline-flex size-11 shrink-0 items-center justify-center rounded-full font-display text-lg', className)}
            style={{
                color: text,
                background: `radial-gradient(circle at 32% 28%, rgb(255 255 255 / 0.9) 0 6%, ${light} 20%, ${base} 55%, ${dark} 100%)`,
                boxShadow: 'inset -3px -5px 10px rgb(0 0 0 / 0.25), 0 6px 12px -6px rgb(0 0 0 / 0.5)',
                textShadow: text === '#ffffff' ? '0 1px 2px rgb(0 0 0 / 0.35)' : undefined,
            }}>
            {/* Hook and cap */}
            <span className="absolute -top-[26%] left-1/2 size-[16%] -translate-x-1/2 rounded-full border-2 border-gold-dark"/>
            <span className="absolute -top-[11%] left-1/2 h-[16%] w-[28%] -translate-x-1/2 rounded-[3px] bg-linear-to-b from-gold-light via-gold to-gold-dark"/>
            {initials(name)}
        </span>
    );
}
