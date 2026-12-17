'use client';

import {useState, useTransition} from "react";
import {Trash2} from "lucide-react";
import {removeMember} from "@/app/actions";
import {isError} from "@/lib/result";

/** Lets the owner remove someone, with an inline confirmation. */
export default function RemoveMemberButton({gameId, name}: { gameId: string, name: string }) {
    const [confirming, setConfirming] = useState(false);
    const [isPending, startTransition] = useTransition();

    const remove = () => startTransition(async () => {
        const result = await removeMember(gameId, name);
        if (isError(result)) {
            alert(result.errorMessage);
        }
        setConfirming(false);
    });

    if (!confirming) {
        return (
            <button type="button" onClick={() => setConfirming(true)} title={`Quitar a ${name}`} aria-label={`Quitar a ${name}`}
                    className="cursor-pointer rounded-full p-2 text-ink/30 transition-colors hover:bg-secondary/10 hover:text-secondary">
                <Trash2 className="size-4"/>
            </button>
        );
    }
    return (
        <span className="flex animate-fade-in items-center gap-1 text-sm">
            <button type="button" onClick={() => setConfirming(false)} disabled={isPending}
                    className="cursor-pointer rounded-full px-2.5 py-1 font-semibold text-ink/60 hover:bg-ink/5">
                No
            </button>
            <button type="button" onClick={remove} disabled={isPending}
                    className="cursor-pointer rounded-full bg-secondary px-2.5 py-1 font-semibold text-white hover:bg-secondary-dark disabled:opacity-60">
                {isPending ? '…' : 'Quitar'}
            </button>
        </span>
    );
}
