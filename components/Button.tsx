import {ButtonHTMLAttributes} from "react";
import {LoaderCircle} from "lucide-react";
import {cn} from "@/lib/tailwindUtil";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    loading?: boolean;
    /** primary: evergreen · festive: candy cane · secondary: outline · ghost: text · sky: for the night background */
    variant?: 'primary' | 'secondary' | 'festive' | 'ghost' | 'sky';
    size?: 'sm' | 'md' | 'lg';
}

const variants = {
    primary: 'bg-linear-to-b from-[#3d7d3f] to-primary-dark text-white shadow-button ring-1 ring-black/10 hover:brightness-110 [text-shadow:0_1px_1px_rgb(0_0_0/0.25)]',
    festive: 'candy-stripes text-white shadow-button ring-2 ring-gold/70 hover:animate-candy hover:brightness-110 [text-shadow:0_1px_2px_rgb(0_0_0/0.45)]',
    secondary: 'bg-white text-primary ring-1 ring-primary/25 hover:bg-primary/5 hover:ring-primary/40',
    ghost: 'text-primary hover:bg-primary/10',
    sky: 'bg-white/10 text-snow ring-1 ring-white/25 backdrop-blur hover:bg-white/20',
};

const sizes = {
    sm: 'h-9 px-4 text-sm',
    md: 'h-12 px-6 text-base',
    lg: 'h-14 px-8 text-lg',
};

export default function Button({
    children,
    className,
    loading = false,
    disabled,
    variant = 'primary',
    size = 'md',
    type = 'button',
    ...buttonProps
}: ButtonProps) {
    return (
        <button
            type={type}
            disabled={disabled || loading}
            aria-busy={loading || undefined}
            {...buttonProps}
            className={cn(
                'relative inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap',
                'transition-[background-color,box-shadow,transform,filter] duration-150 active:scale-[0.97] cursor-pointer',
                'disabled:pointer-events-none disabled:opacity-50 disabled:saturate-50',
                variants[variant],
                sizes[size],
                className,
            )}>
            {loading && <LoaderCircle className="absolute size-5 animate-spin" aria-hidden/>}
            <span className={cn('inline-flex items-center gap-2', loading && 'invisible')}>{children}</span>
        </button>
    );
}
