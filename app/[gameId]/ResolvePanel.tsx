'use client';

import {useState, useTransition} from "react";
import {Dices} from "lucide-react";
import {resolveGame} from "@/app/actions";
import Button from "@/components/Button";
import Card from "@/components/Card";
import {isError} from "@/lib/result";

export default function ResolvePanel({gameId, memberCount, minMembers}: {
    gameId: string,
    memberCount: number,
    minMembers: number,
}) {
    const [confirming, setConfirming] = useState(false);
    const [error, setError] = useState<string>();
    const [isPending, startTransition] = useTransition();
    const missing = minMembers - memberCount;

    const resolve = () => startTransition(async () => {
        setError(undefined);
        const result = await resolveGame(gameId);
        if (isError(result)) {
            setError(result.errorMessage);
            setConfirming(false);
        }
    });

    return (
        <Card className="flex flex-col items-center gap-4 text-center ring-2 ring-gold/60">
            {confirming ? (
                <>
                    <div>
                        <h2 className="font-display text-2xl text-secondary">¿Está todo el mundo?</h2>
                        <p className="mt-1 text-sm text-ink/70">
                            Una vez hecho el sorteo no se puede repetir y ya no se podrá apuntar nadie más.
                        </p>
                    </div>
                    <div className="flex w-full gap-2">
                        <Button variant="secondary" className="flex-1" onClick={() => setConfirming(false)} disabled={isPending}>
                            Esperar
                        </Button>
                        <Button variant="festive" className="flex-1" onClick={resolve} loading={isPending}>
                            ¡Sortear!
                        </Button>
                    </div>
                </>
            ) : (
                <>
                    <h2 className="font-display text-2xl text-primary">¿Listos para el sorteo?</h2>
                    <Button variant="festive" size="lg" className="w-full" disabled={missing > 0} onClick={() => setConfirming(true)}>
                        <Dices className="size-5" aria-hidden/> Hacer el sorteo
                    </Button>
                    <p className="text-sm text-ink/60">
                        {missing > 0
                            ? `Faltan al menos ${missing} ${missing === 1 ? 'participante' : 'participantes'} para poder sortear.`
                            : `Sois ${memberCount}. ¡Cuando quieras!`}
                    </p>
                </>
            )}
            {error && <p role="alert" className="rounded-xl bg-secondary/10 px-4 py-2 text-sm font-medium text-secondary">{error}</p>}
        </Card>
    );
}
