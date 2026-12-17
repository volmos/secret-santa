'use client';

import {FieldErrors, UseFormRegister} from "react-hook-form";
import Input from "@/components/Input";
import Toggle from "@/components/Toggle";
import type {GameDetailsPrimitives} from "@/context/domain/GameDetails";

export interface DetailsInputs {
    title: string;
    budget: string;
    exchangeDate: string;
    singleCircle: boolean;
}

export function toDetailsInputs(details?: GameDetailsPrimitives): DetailsInputs {
    return {
        title: details?.title ?? '',
        budget: details?.budget?.toString() ?? '',
        exchangeDate: details?.exchangeDate ?? '',
        singleCircle: details?.singleCircle ?? false,
    };
}

export function toDetails(inputs: DetailsInputs): GameDetailsPrimitives {
    return {
        title: inputs.title.trim() || undefined,
        budget: inputs.budget ? Number(inputs.budget) : undefined,
        exchangeDate: inputs.exchangeDate || undefined,
        singleCircle: inputs.singleCircle,
    };
}

/** Title, budget, date and draw mode fields, shared by "create game" and "edit details". */
export default function DetailsFields<T extends DetailsInputs>({register, errors, circleLocked = false, showTitle = true}: {
    register: UseFormRegister<T>,
    errors: FieldErrors<T>,
    circleLocked?: boolean,
    showTitle?: boolean,
}) {
    // react-hook-form's generics don't narrow well through a shared component.
    const reg = register as unknown as UseFormRegister<DetailsInputs>;
    const err = errors as FieldErrors<DetailsInputs>;
    return (
        <>
            {showTitle && (
                <Input
                    label="Nombre del sorteo (opcional)"
                    placeholder="Ej. Navidad en casa de los abuelos"
                    error={err.title?.message}
                    {...reg('title', {maxLength: {value: 60, message: 'Como mucho 60 caracteres'}})}
                />
            )}
            <div className="grid items-start gap-4 sm:grid-cols-2 sm:gap-3">
                <Input
                    label="Presupuesto (€)"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={10000}
                    step={1}
                    placeholder="Ej. 30"
                    error={err.budget?.message}
                    {...reg('budget', {
                        validate: value => !value || (/^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= 10000) || 'Entre 1 y 10.000 €',
                    })}
                />
                <Input
                    label="Día del intercambio"
                    type="date"
                    error={err.exchangeDate?.message}
                    {...reg('exchangeDate')}
                />
            </div>
            <Toggle
                label="Un solo círculo"
                description={circleLocked
                    ? 'El sorteo ya se hizo: esta opción ya no se puede cambiar.'
                    : 'Todos en una misma cadena (A → B → C → … → A). Así nadie se regala mutuamente.'}
                disabled={circleLocked}
                {...reg('singleCircle')}
            />
        </>
    );
}
