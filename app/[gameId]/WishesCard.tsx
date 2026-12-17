'use client';

import {useState, useTransition} from "react";
import {Check, Mail} from "lucide-react";
import {updateWishes} from "@/app/actions";
import Card from "@/components/Card";
import Textarea from "@/components/Textarea";
import Button from "@/components/Button";
import {isError} from "@/lib/result";

const MAX_LENGTH = 1000;

/** The member's "letter to Santa": gift ideas that only whoever gets them in the draw will read. */
export default function WishesCard({gameId, wishes}: { gameId: string, wishes: string }) {
    const [value, setValue] = useState(wishes);
    const [saved, setSaved] = useState(false);
    const [error, setError] = useState<string>();
    const [isPending, startTransition] = useTransition();
    const dirty = value.trim() !== wishes;

    const save = () => startTransition(async () => {
        setError(undefined);
        const result = await updateWishes(gameId, value);
        if (isError(result)) {
            setError(result.errorMessage);
        } else {
            setSaved(true);
            setTimeout(() => setSaved(false), 2500);
        }
    });

    return (
        <Card className="flex flex-col gap-4">
            <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary/10 text-secondary">
                    <Mail className="size-5" aria-hidden/>
                </span>
                <div>
                    <h2 className="font-display text-2xl text-primary">Tu carta a Papá Noel</h2>
                    <p className="text-sm text-ink/60">Ideas, tallas, gustos… Solo la leerá quien te toque en el sorteo.</p>
                </div>
            </div>
            <Textarea
                label="Ideas de regalo"
                placeholder={'Ej. Me encantan las novelas de misterio.\nTalla M. Nada de colonias, por favor 😅'}
                value={value}
                maxLength={MAX_LENGTH}
                onChange={e => setValue(e.target.value)}
                error={error}
                hint={`${value.length}/${MAX_LENGTH}`}
            />
            <Button variant={saved && !dirty ? 'secondary' : 'primary'} onClick={save} loading={isPending} disabled={!dirty && !saved}
                    className="self-end">
                {saved && !dirty ? <><Check className="size-4" aria-hidden/> Guardada</> : 'Guardar carta'}
            </Button>
        </Card>
    );
}
