import {DomainEvent} from "@/lib/ddd/DomainEvent";
import {GameId} from "@/context/domain/GameId";
import {MemberName} from "@/context/domain/MemberName";

/** Carries who updated their wishes, never the wishes themselves. */
export class WishesUpdatedEvent extends DomainEvent {

    public readonly gameId: string;
    public readonly memberName: string;

    constructor(gameId: GameId, memberName: MemberName) {
        super();
        this.gameId = gameId.toString();
        this.memberName = memberName.toString();
    }

}
