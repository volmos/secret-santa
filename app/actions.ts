'use server';

import {redirect} from "next/navigation";
import {revalidatePath} from "next/cache";
import {headers} from "next/headers";
import QRCode from "qrcode";
import {generateUuid} from "@/lib/uuidUtil";
import {
    gameCreator,
    gameDetailsUpdater,
    gameResolver,
    memberAdder,
    memberRemover,
    membersToAvoidUpdater,
    pushSubscriber,
    wishesUpdater
} from "@/context/context";
import {errorResult, Result, successResult, unknownErrorResult} from "@/lib/result";
import {getMemberSecret, setMemberSecret} from "@/lib/memberSession";
import {GameDetailsPrimitives} from "@/context/domain/GameDetails";
import {MemberAlreadyExistsException} from "@/context/domain/exception/MemberAlreadyExistsException";
import {GameNotFoundException} from "@/context/domain/exception/GameNotFoundException";
import {MemberNotFoundException} from "@/context/domain/exception/MemberNotFoundException";
import {TooManyMembersToAvoidException} from "@/context/domain/exception/TooManyMembersToAvoidException";
import {GameAlreadyResolvedException} from "@/context/domain/exception/GameAlreadyResolvedException";
import {NoSolutionFoundException} from "@/context/domain/exception/NoSolutionFoundException";
import {NoCircleFoundException} from "@/context/domain/exception/NoCircleFoundException";
import {NotOwnerMemberException} from "@/context/domain/exception/NotOwnerMemberException";
import {VeryFewMembersException} from "@/context/domain/exception/VeryFewMembersException";
import {ValidationException} from "@/context/domain/exception/ValidationException";
import {MemberAvoidItselfException} from "@/context/domain/exception/MemberAvoidItselfException";
import {CannotRemoveOwnerException} from "@/context/domain/exception/CannotRemoveOwnerException";

const NOT_A_MEMBER = errorResult('MEMBER_NOT_FOUND', 'No te encontramos entre los participantes.');

// Order matters: subclasses (NoCircleFound) before their parent class (NoSolutionFound).
const KNOWN_ERRORS: [new (...args: never[]) => Error, string, string][] = [
    [GameNotFoundException, 'GAME_NOT_FOUND', 'No encontramos este sorteo.'],
    [MemberNotFoundException, 'MEMBER_NOT_FOUND', 'No encontramos a esa persona entre los participantes.'],
    [MemberAlreadyExistsException, 'MEMBER_ALREADY_EXISTS', 'Ya hay alguien con ese nombre. Prueba a añadir la inicial del apellido.'],
    [GameAlreadyResolvedException, 'GAME_ALREADY_RESOLVED', 'El sorteo ya se ha realizado.'],
    [TooManyMembersToAvoidException, 'TOO_MANY_MEMBERS_TO_AVOID', 'Estás evitando a demasiadas personas.'],
    [MemberAvoidItselfException, 'MEMBER_AVOID_ITSELF', 'No puedes excluirte a ti mismo.'],
    [VeryFewMembersException, 'VERY_FEW_MEMBERS', 'Hacen falta al menos 3 participantes.'],
    [NotOwnerMemberException, 'NOT_OWNER', 'Solo quien organiza puede hacer esto.'],
    [CannotRemoveOwnerException, 'CANNOT_REMOVE_OWNER', 'Quien organiza no puede salir del sorteo.'],
    [NoCircleFoundException, 'NO_CIRCLE', 'Con las exclusiones actuales no se puede formar un único círculo. Desactiva esa opción en los datos del sorteo o pedid a alguien que quite alguna exclusión.'],
    [NoSolutionFoundException, 'NO_SOLUTION', 'Con las exclusiones actuales no hay forma de repartir. Pedid a alguien que quite alguna.'],
];

const VALIDATION_MESSAGES: Record<string, string> = {
    'Invalid member name': 'El nombre debe tener entre 2 y 100 caracteres.',
    'Invalid game title': 'El nombre del sorteo puede tener como mucho 60 caracteres.',
    'Invalid budget': 'El presupuesto debe ser un número entero de euros, entre 1 y 10.000.',
    'Invalid exchange date': 'La fecha no es válida.',
    'Wishes too long': 'Tu carta es demasiado larga (máximo 1.000 caracteres).',
    'Invalid push subscription': 'Tu navegador no ha podido activar los avisos.',
};

function toErrorResult(e: unknown) {
    if (e instanceof ValidationException) {
        return errorResult('VALIDATION', VALIDATION_MESSAGES[e.message] ?? 'Revisa los datos introducidos.');
    }
    const known = KNOWN_ERRORS.find(([type]) => e instanceof type);
    if (known) {
        return errorResult(known[1], known[2]);
    }
    console.error(e);
    return unknownErrorResult();
}

/** Runs a use case on behalf of the member identified by the game cookie. */
async function asMember(run: (memberSecret: string) => Promise<void>): Promise<Result<void>> {
    const memberSecret = await getMemberSecret();
    if (!memberSecret) {
        return NOT_A_MEMBER;
    }
    try {
        await run(memberSecret);
    } catch (e) {
        return toErrorResult(e);
    }
    return successResult();
}

export interface CreateGameInput extends GameDetailsPrimitives {
    ownerName: string;
}

export async function createGame({ownerName, ...details}: CreateGameInput): Promise<Result<void>> {
    const gameId = generateUuid();
    const ownerSecret = generateUuid();
    try {
        await gameCreator.createGame({gameId, ownerName, ownerSecret, details});
        await setMemberSecret(gameId, ownerSecret);
    } catch (e) {
        return toErrorResult(e);
    }
    redirect(`/${gameId}`);
}

export async function addMember(gameId: string, memberName: string): Promise<Result<void>> {
    if (await getMemberSecret()) {
        // Already part of this game in this browser: don't create a second identity.
        return successResult();
    }
    const memberSecret = generateUuid();
    try {
        await memberAdder.addMember({gameId, memberName, memberSecret});
        await setMemberSecret(gameId, memberSecret);
    } catch (e) {
        return toErrorResult(e);
    }
    revalidatePath(`/${gameId}`);
    return successResult();
}

export async function removeMember(gameId: string, memberName: string): Promise<Result<void>> {
    const result = await asMember(requesterSecret => memberRemover.removeMember({gameId, requesterSecret, memberName}));
    revalidatePath(`/${gameId}`);
    return result;
}

export async function resolveGame(gameId: string): Promise<Result<void>> {
    const result = await asMember(memberSecret => gameResolver.resolveGame({gameId, memberSecret}));
    revalidatePath(`/${gameId}`);
    return result;
}

export async function updateMembersToAvoid(gameId: string, membersToAvoid: string[]): Promise<Result<void>> {
    const result = await asMember(memberSecret => membersToAvoidUpdater.updateMembersToAvoid({gameId, memberSecret, membersToAvoid}));
    if (isOk(result)) {
        redirect(`/${gameId}`);
    }
    return result;
}

export async function updateDetails(gameId: string, details: GameDetailsPrimitives): Promise<Result<void>> {
    const result = await asMember(requesterSecret => gameDetailsUpdater.updateDetails({gameId, requesterSecret, details}));
    if (isOk(result)) {
        redirect(`/${gameId}`);
    }
    return result;
}

export async function updateWishes(gameId: string, wishes: string): Promise<Result<void>> {
    const result = await asMember(memberSecret => wishesUpdater.updateWishes({gameId, memberSecret, wishes}));
    revalidatePath(`/${gameId}`);
    return result;
}

export async function savePushSubscription(gameId: string, subscription: unknown): Promise<Result<void>> {
    return asMember(memberSecret => pushSubscriber.subscribe({gameId, memberSecret, subscription}));
}

/**
 * The member's personal access link, to use the game from another device. Generated on demand
 * so it's never part of the page HTML. Whoever opens it becomes that member: it must not be shared.
 */
export async function getPersonalLink(gameId: string): Promise<Result<{ url: string, qrSvg: string }>> {
    const memberSecret = await getMemberSecret();
    if (!memberSecret) {
        return NOT_A_MEMBER;
    }
    const requestHeaders = await headers();
    const host = requestHeaders.get('x-forwarded-host') ?? requestHeaders.get('host');
    const protocol = requestHeaders.get('x-forwarded-proto') ?? (host?.startsWith('localhost') ? 'http' : 'https');
    const url = `${protocol}://${host}/${gameId}/entrar/${memberSecret}`;
    const qrSvg = await QRCode.toString(url, {type: 'svg', margin: 1, color: {dark: '#24332a', light: '#ffffff'}});
    return successResult({url, qrSvg});
}

function isOk(result: Result<void>) {
    return result.success;
}
