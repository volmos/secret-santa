'use client';

import {useState, useTransition} from "react";
import Link from "next/link";
import {ArrowLeft, Ban} from "lucide-react";
import {updateMembersToAvoid} from "@/app/actions";
import Button from "@/components/Button";
import Card from "@/components/Card";
import Avatar from "@/components/Avatar";
import {isError} from "@/lib/result";
import {cn} from "@/lib/tailwindUtil";

interface AvoidFormProps {
    gameId: string;
    others: string[];
    membersToAvoid: string[];
    maxMembersToAvoid: number;
}

export default function AvoidForm({gameId, others, membersToAvoid, maxMembersToAvoid}: AvoidFormProps) {
    const [selected, setSelected] = useState(() => new Set(membersToAvoid.filter(name => others.includes(name))));
    const [error, setError] = useState<string>();
    const [isPending, startTransition] = useTransition();
    const limitReached = selected.size >= maxMembersToAvoid;

    const toggle = (name: string) => setSelected(current => {
        const next = new Set(current);
        if (!next.delete(name)) {
            next.add(name);
        }
        return next;
    });

    const save = () => startTransition(async () => {
        setError(undefined);
        // On success the action redirects back to the game.
        const result = await updateMembersToAvoid(gameId, [...selected]);
        if (isError(result)) {
            setError(result.errorMessage);
        }
    });

    return (
        <Card className="flex animate-fade-in flex-col gap-5">
            <Link href={`/${gameId}`} className="inline-flex w-fit items-center gap-1 text-sm font-semibold text-primary/70 hover:text-primary">
                <ArrowLeft className="size-4" aria-hidden/> Volver al sorteo
            </Link>
            <div>
                <h2 className="font-display text-3xl text-primary">¿A quién no quieres regalar?</h2>
                <p className="mt-1 text-ink/70">
                    Marca a quien quieras evitar: tu pareja, alguien con quien vives… Puedes elegir
                    hasta <strong>{maxMembersToAvoid}</strong> {maxMembersToAvoid === 1 ? 'persona' : 'personas'}.
                    El resto verá tus exclusiones.
                </p>
            </div>

            <fieldset className="grid gap-2 sm:grid-cols-2">
                <legend className="sr-only">Personas a evitar</legend>
                {others.map(name => {
                    const checked = selected.has(name);
                    const disabled = !checked && limitReached;
                    return (
                        <label key={name}
                               className={cn(
                                   'flex cursor-pointer items-center gap-3 rounded-2xl p-3 ring-1 ring-ink/10 transition-all select-none',
                                   checked ? 'bg-secondary/5 ring-2 ring-secondary/50' : 'bg-white hover:ring-ink/20',
                                   disabled && 'cursor-not-allowed opacity-45',
                               )}>
                            <input type="checkbox" className="peer sr-only" checked={checked} disabled={disabled}
                                   onChange={() => toggle(name)}/>
                            <Avatar name={name} className={cn(checked && 'grayscale')}/>
                            <span className={cn('flex-1 truncate font-semibold', checked && 'text-secondary line-through decoration-2')}>
                                {name}
                            </span>
                            <Ban aria-hidden className={cn('size-5 text-secondary transition-opacity', checked ? 'opacity-100' : 'opacity-0')}/>
                        </label>
                    );
                })}
            </fieldset>

            <p className="text-center text-sm text-ink/60" aria-live="polite">
                {selected.size === 0 ? 'Le puedes regalar a cualquiera.' : `Evitas a ${selected.size} de ${maxMembersToAvoid}.`}
            </p>

            {error && <p role="alert" className="rounded-xl bg-secondary/10 px-4 py-2 text-center text-sm font-medium text-secondary">{error}</p>}

            <Button size="lg" className="w-full" onClick={save} loading={isPending}>Guardar</Button>
        </Card>
    );
}
