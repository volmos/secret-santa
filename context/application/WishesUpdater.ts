import {GameRepository} from "@/context/domain/GameRepository";
import {GameId} from "@/context/domain/GameId";
import {MemberSecret} from "@/context/domain/MemberSecret";
import {EventBus} from "@/lib/ddd/EventBus";
import {GameFinder} from "@/context/domain/service/GameFinder";

export class WishesUpdater {

    private readonly gameFinder: GameFinder;

    constructor(private readonly gameRepository: GameRepository, private readonly eventBus: EventBus) {
        this.gameFinder = new GameFinder(gameRepository);
    }

    public async updateWishes(command: { gameId: string, memberSecret: string, wishes: string }) {
        const game = await this.gameFinder.getById(GameId.create(command.gameId));
        game.updateWishes(MemberSecret.create(command.memberSecret), command.wishes);
        await this.gameRepository.update(game);
        await this.eventBus.publish(game.pullDomainEvents());
    }

}
