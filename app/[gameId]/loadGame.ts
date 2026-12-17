import {cache} from "react";
import {notFound} from "next/navigation";
import {createHash} from "node:crypto";
import {gameRetriever} from "@/context/context";
import type {RetrieveGameResponse} from "@/context/application/GameRetriever";
import {getMemberSecret} from "@/lib/memberSession";
import {isValidUuid} from "@/lib/uuidUtil";
import {GameNotFoundException} from "@/context/domain/exception/GameNotFoundException";

/** The game as seen by the current visitor, or `null` if it doesn't exist. */
export async function findGameForVisitor(gameId: string): Promise<RetrieveGameResponse | null> {
    if (!isValidUuid(gameId)) {
        return null;
    }
    try {
        return await gameRetriever.retrieveGame({gameId, memberSecret: await getMemberSecret()});
    } catch (e) {
        if (e instanceof GameNotFoundException) {
            return null;
        }
        throw e;
    }
}

/**
 * Loads the game as seen by the current visitor. Server-only on purpose: it used to be a
 * server action, which made it callable from any client as a public endpoint.
 */
export const loadGame = cache(async (gameId: string) => {
    return await findGameForVisitor(gameId) ?? notFound();
});

/**
 * Short hash of exactly what this visitor sees. Pages poll it to know when they are stale,
 * so it covers private data too (e.g. the wishes of the person you give a present to).
 */
export function gameFingerprint(game: RetrieveGameResponse) {
    return createHash('sha256').update(JSON.stringify(game)).digest('base64url').slice(0, 16);
}
