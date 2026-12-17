import {HTMLAttributes} from 'react';
import {cn} from "@/lib/tailwindUtil";

export default function Card({children, className, ...props}: HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            className={cn('rounded-3xl bg-white/95 p-5 shadow-card ring-1 ring-ink/5 sm:p-7', className)}
            {...props}
        >
            {children}
        </div>
    );
}
