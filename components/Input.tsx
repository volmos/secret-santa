import {InputHTMLAttributes, useId} from "react";
import {cn} from "@/lib/tailwindUtil";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label: string;
    error?: string;
}

export default function Input({className, label, error, id, ...inputProps}: InputProps) {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;
    return (
        <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
            <label htmlFor={inputId} className="text-sm font-semibold text-ink/80">{label}</label>
            <input
                id={inputId}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? errorId : undefined}
                {...inputProps}
                className={cn(
                    'h-13 w-full rounded-2xl border-2 border-ink/10 bg-paper px-4 text-lg font-medium text-ink',
                    'outline-none transition-colors placeholder:text-ink/35',
                    'focus:border-primary focus:bg-white',
                    error && 'border-secondary/60 focus:border-secondary',
                )}/>
            {error && <p id={errorId} className="text-sm font-medium text-secondary">{error}</p>}
        </div>
    );
}
