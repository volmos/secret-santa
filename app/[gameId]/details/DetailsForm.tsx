'use client';

import {useState} from "react";
import Link from "next/link";
import {SubmitHandler, useForm} from "react-hook-form";
import {ArrowLeft} from "lucide-react";
import {updateDetails} from "@/app/actions";
import DetailsFields, {DetailsInputs, toDetails, toDetailsInputs} from "@/app/DetailsFields";
import type {RetrieveGameResponse} from "@/context/application/GameRetriever";
import Button from "@/components/Button";
import Card from "@/components/Card";
import {isError} from "@/lib/result";

export default function DetailsForm({gameId, details, isResolved}: {
    gameId: string,
    details: RetrieveGameResponse['details'],
    isResolved: boolean,
}) {
    const [error, setError] = useState<string>();
    const {register, handleSubmit, formState: {errors, isSubmitting}} = useForm<DetailsInputs>({
        defaultValues: toDetailsInputs(details),
    });

    const onSubmit: SubmitHandler<DetailsInputs> = async (inputs) => {
        setError(undefined);
        // On success the action redirects back to the game.
        // A disabled field may be submitted as undefined: after the draw, keep the draw mode as it was.
        const singleCircle = isResolved ? details.singleCircle : inputs.singleCircle;
        const result = await updateDetails(gameId, toDetails({...inputs, singleCircle}));
        if (isError(result)) {
            setError(result.errorMessage);
        }
    };

    return (
        <Card className="animate-fade-in">
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5" noValidate>
                <Link href={`/${gameId}`} className="inline-flex w-fit items-center gap-1 text-sm font-semibold text-primary/70 hover:text-primary">
                    <ArrowLeft className="size-4" aria-hidden/> Volver al sorteo
                </Link>
                <div>
                    <h2 className="font-display text-3xl text-primary">Datos del sorteo</h2>
                    <p className="mt-1 text-ink/70">Todos los participantes los verán. Deja en blanco lo que no quieras indicar.</p>
                </div>
                <DetailsFields register={register} errors={errors} circleLocked={isResolved}/>
                {error && <p role="alert" className="rounded-xl bg-secondary/10 px-4 py-2 text-sm font-medium text-secondary">{error}</p>}
                <Button type="submit" size="lg" loading={isSubmitting} className="w-full">Guardar</Button>
            </form>
        </Card>
    );
}
