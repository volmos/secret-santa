import {TextareaHTMLAttributes, useId} from "react";
import {cn} from "@/lib/tailwindUtil";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    label: string;
    error?: string;
    hint?: string;
}

export default function Textarea({className, label, error, hint, id, ...props}: TextareaProps) {
    const generatedId = useId();
    const textareaId = id ?? generatedId;
    const messageId = `${textareaId}-message`;
    return (
        <div className={cn('flex flex-col gap-1.5', className)}>
            <label htmlFor={textareaId} className="text-sm font-semibold text-ink/80">{label}</label>
            <textarea
                id={textareaId}
                aria-invalid={error ? true : undefined}
                aria-describedby={error || hint ? messageId : undefined}
                {...props}
                className={cn(
                    'min-h-28 w-full resize-y rounded-2xl border-2 border-ink/10 bg-paper px-4 py-3 text-base text-ink',
                    'outline-none transition-colors placeholder:text-ink/35 focus:border-primary focus:bg-white',
                    error && 'border-secondary/60 focus:border-secondary',
                )}/>
            {(error || hint) && (
                <p id={messageId} className={cn('text-sm', error ? 'font-medium text-secondary' : 'text-ink/50')}>{error ?? hint}</p>
            )}
        </div>
    );
}
