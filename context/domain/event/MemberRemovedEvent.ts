import {DomainEvent} from "@/lib/ddd/DomainEvent";
import {GameId} from "@/context/domain/GameId";
import {MemberName} from "@/context/domain/MemberName";

export class MemberRemovedEvent extends DomainEvent {

    public readonly gameId: string;
    public readonly memberName: string;

    constructor(gameId: GameId, memberName: MemberName) {
        super();
        this.gameId = gameId.toString();
        this.memberName = memberName.toString();
    }

}
