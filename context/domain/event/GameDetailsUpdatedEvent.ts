import {DomainEvent} from "@/lib/ddd/DomainEvent";
import {GameId} from "@/context/domain/GameId";

export class GameDetailsUpdatedEvent extends DomainEvent {

    public readonly gameId: string;

    constructor(gameId: GameId) {
        super();
        this.gameId = gameId.toString();
    }

}
