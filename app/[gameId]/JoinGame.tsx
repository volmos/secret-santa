'use client';

import {useState} from "react";
import {SubmitHandler, useForm} from "react-hook-form";
import {addMember} from "@/app/actions";
import Card from "@/components/Card";
import Input from "@/components/Input";
import Button from "@/components/Button";
import {isError} from "@/lib/result";
import {nameRules} from "@/lib/nameRules";

type Inputs = { name: string };

export default function JoinGame({gameId, ownerName, title}: { gameId: string, ownerName: string, title?: string }) {
    const [error, setError] = useState<string>();
    const {register, handleSubmit, formState: {errors, isSubmitting}} = useForm<Inputs>();

    const onSubmit: SubmitHandler<Inputs> = async ({name}) => {
        setError(undefined);
        const result = await addMember(gameId, name);
        if (isError(result)) {
            setError(result.errorMessage);
        }
    };

    return (
        <Card>
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5" noValidate>
                <div>
                    <p className="text-sm font-bold tracking-[0.15em] text-secondary uppercase">Estás invitado</p>
                    <h2 className="mt-1 font-display text-3xl text-primary">
                        {title ? <>Únete a «{title}»</> : <>Únete al sorteo de {ownerName}</>}
                    </h2>
                    {title && <p className="mt-1 text-ink/60">Organiza {ownerName}.</p>}
                </div>
                <Input
                    label="Tu nombre"
                    placeholder="Como te conoce la familia"
                    autoComplete="given-name"
                    error={errors.name?.message ?? error}
                    {...register("name", nameRules)}
                />
                <Button type="submit" size="lg" loading={isSubmitting} className="w-full">
                    ¡Me apunto!
                </Button>
                <p className="text-center text-xs text-ink/50">
                    Te recordaremos en este navegador. Vuelve a entrar desde el mismo móvil para ver tu resultado.
                </p>
            </form>
        </Card>
    );
}
