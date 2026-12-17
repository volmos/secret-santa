'use client';

import {useState} from "react";
import {SubmitHandler, useForm} from "react-hook-form";
import {ChevronDown, Gift} from "lucide-react";
import {createGame} from "@/app/actions";
import DetailsFields, {DetailsInputs, toDetails, toDetailsInputs} from "@/app/DetailsFields";
import Button from "@/components/Button";
import Input from "@/components/Input";
import Card from "@/components/Card";
import {isError} from "@/lib/result";
import {nameRules} from "@/lib/nameRules";

type Inputs = DetailsInputs & { owner: string };

export default function CreateGame() {
    const [error, setError] = useState<string>();
    const {register, handleSubmit, formState: {errors, isSubmitting}} = useForm<Inputs>({
        defaultValues: {owner: '', ...toDetailsInputs()},
    });

    const onSubmit: SubmitHandler<Inputs> = async ({owner, ...details}) => {
        setError(undefined);
        // On success the action redirects to the new game, so we only get here on failure.
        const result = await createGame({ownerName: owner, ...toDetails(details)});
        if (isError(result)) {
            setError(result.errorMessage);
        }
    };

    return (
        <Card>
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5" noValidate>
                <div>
                    <h2 className="font-display text-2xl text-primary">Organiza un sorteo</h2>
                    <p className="mt-1 text-ink/70">Tú también participas. Luego solo tienes que compartir el enlace.</p>
                </div>
                <Input
                    label="Tu nombre"
                    placeholder="Ej. Tía Carmen"
                    autoComplete="given-name"
                    error={errors.owner?.message}
                    {...register("owner", nameRules)}
                />
                <details className="group rounded-2xl bg-cream/50 open:bg-cream/70">
                    <summary className="flex cursor-pointer list-none items-center justify-between rounded-2xl px-4 py-3 font-semibold text-primary select-none [&::-webkit-details-marker]:hidden">
                        Nombre, presupuesto y fecha
                        <ChevronDown className="size-5 transition-transform group-open:rotate-180" aria-hidden/>
                    </summary>
                    <div className="flex flex-col gap-4 px-4 pt-1 pb-4">
                        <DetailsFields register={register} errors={errors}/>
                        <p className="text-xs text-ink/50">Todo es opcional y lo puedes cambiar más tarde.</p>
                    </div>
                </details>
                {error && <p role="alert" className="rounded-xl bg-secondary/10 px-4 py-2 text-sm font-medium text-secondary">{error}</p>}
                <Button type="submit" size="lg" loading={isSubmitting} className="w-full">
                    <Gift className="size-5" aria-hidden/> Crear sorteo
                </Button>
            </form>
        </Card>
    );
}
