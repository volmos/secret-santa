import {HTMLAttributes} from 'react';
import {cn} from "@/lib/tailwindUtil";

/** Frosted-glass panel for secondary content sitting directly on the night sky. */
export default function GlassPanel({children, className, ...props}: HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            className={cn('rounded-3xl bg-[#0f2649]/85 text-snow shadow-[0_18px_40px_-20px_rgb(0_0_0/0.8)] ring-1 ring-white/15 backdrop-blur-md', className)}
            {...props}
        >
            {children}
        </div>
    );
}
