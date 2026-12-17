import {ButtonHTMLAttributes} from "react";
import {LoaderCircle} from "lucide-react";
import {cn} from "@/lib/tailwindUtil";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    loading?: boolean;
    variant?: 'primary' | 'secondary' | 'festive' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
}

const variants = {
    primary: 'bg-primary text-white shadow-button hover:bg-primary-dark',
    festive: 'bg-secondary text-white shadow-button hover:bg-secondary-dark',
    secondary: 'bg-white text-primary ring-1 ring-primary/25 hover:bg-primary/5 hover:ring-primary/40',
    ghost: 'text-primary hover:bg-primary/10',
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
                'transition-[background-color,box-shadow,transform] duration-150 active:scale-[0.97] cursor-pointer',
                'disabled:pointer-events-none disabled:opacity-50',
                variants[variant],
                sizes[size],
                className,
            )}>
            {loading && <LoaderCircle className="absolute size-5 animate-spin" aria-hidden/>}
            <span className={cn('inline-flex items-center gap-2', loading && 'invisible')}>{children}</span>
        </button>
    );
}
