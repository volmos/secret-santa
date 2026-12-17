import {cn} from "@/lib/tailwindUtil";

const palettes = [
    'bg-primary text-white',
    'bg-secondary text-white',
    'bg-accent text-ink',
    'bg-primary-light text-primary-dark',
    'bg-secondary-dark text-accent-light',
    'bg-primary-dark text-accent-light',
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

export default function Avatar({name, className}: { name: string, className?: string }) {
    return (
        <span
            aria-hidden
            className={cn(
                'inline-flex size-11 shrink-0 items-center justify-center rounded-full font-display text-lg',
                palettes[hash(name) % palettes.length],
                className,
            )}>
            {initials(name)}
        </span>
    );
}
