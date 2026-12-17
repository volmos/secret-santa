import {InputHTMLAttributes, ReactNode, useId} from "react";
import {cn} from "@/lib/tailwindUtil";

interface ToggleProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
    label: ReactNode;
    description?: ReactNode;
}

/** Accessible switch built on a native checkbox (works with react-hook-form's `register`). */
export default function Toggle({label, description, className, disabled, ...inputProps}: ToggleProps) {
    const id = useId();
    return (
        <label htmlFor={id} className={cn('flex cursor-pointer items-start gap-3', disabled && 'cursor-not-allowed opacity-50', className)}>
            <input id={id} type="checkbox" role="switch" className="peer sr-only" disabled={disabled} {...inputProps}/>
            <span aria-hidden
                  className="relative mt-0.5 h-6 w-11 shrink-0 rounded-full bg-ink/15 transition-colors peer-checked:bg-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-5"/>
            <span className="flex flex-col">
                <span className="font-semibold text-ink">{label}</span>
                {description && <span className="text-sm text-ink/60">{description}</span>}
            </span>
        </label>
    );
}
