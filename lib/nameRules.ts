import type {RegisterOptions} from "react-hook-form";

/** Client-side validation that mirrors MemberName on the server. */
export const nameRules = {
    required: '¿Cómo te llamas?',
    setValueAs: (value: string) => value.trim().replace(/\s+/g, ' '),
    minLength: {value: 2, message: 'Al menos 2 letras, por favor'},
    maxLength: {value: 100, message: 'Ese nombre es demasiado largo'},
} satisfies RegisterOptions<Record<string, string>, string>;
