import {DomainEvent} from "@/lib/ddd/DomainEvent";
import {GameId} from "@/context/domain/GameId";

/**
 * The draw has been made. On purpose it does not carry the assignment: each member
 * fetches only their own result from the server.
 */
export class GameResolvedEvent extends DomainEvent {

    public readonly gameId: string;

    constructor(gameId: GameId) {
        super();
        this.gameId = gameId.toString();
    }

}
