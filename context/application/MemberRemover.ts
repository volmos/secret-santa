import {GameRepository} from "@/context/domain/GameRepository";
import {GameId} from "@/context/domain/GameId";
import {MemberSecret} from "@/context/domain/MemberSecret";
import {MemberName} from "@/context/domain/MemberName";
import {EventBus} from "@/lib/ddd/EventBus";
import {GameFinder} from "@/context/domain/service/GameFinder";

export class MemberRemover {

    private readonly gameFinder: GameFinder;

    constructor(private readonly gameRepository: GameRepository, private readonly eventBus: EventBus) {
        this.gameFinder = new GameFinder(gameRepository);
    }

    public async removeMember(command: { gameId: string, requesterSecret: string, memberName: string }) {
        const game = await this.gameFinder.getById(GameId.create(command.gameId));
        game.removeMember(MemberSecret.create(command.requesterSecret), new MemberName(command.memberName));
        await this.gameRepository.update(game);
        await this.eventBus.publish(game.pullDomainEvents());
    }

}
