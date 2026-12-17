import {cache} from "react";
import {notFound} from "next/navigation";
import {gameRetriever} from "@/context/context";
import {getMemberSecret} from "@/lib/memberSession";
import {isValidUuid} from "@/lib/uuidUtil";
import {GameNotFoundException} from "@/context/domain/exception/GameNotFoundException";

/**
 * Loads the game as seen by the current visitor. Server-only on purpose: it used to be a
 * server action, which made it callable from any client as a public endpoint.
 */
export const loadGame = cache(async (gameId: string) => {
    if (!isValidUuid(gameId)) {
        notFound();
    }
    try {
        return await gameRetriever.retrieveGame({gameId, memberSecret: await getMemberSecret()});
    } catch (e) {
        if (e instanceof GameNotFoundException) {
            notFound();
        }
        throw e;
    }
});
