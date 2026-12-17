import {GameRepository} from "@/context/domain/GameRepository";
import {GameId} from "@/context/domain/GameId";
import {MemberSecret} from "@/context/domain/MemberSecret";
import {GameDetails, GameDetailsPrimitives} from "@/context/domain/GameDetails";
import {EventBus} from "@/lib/ddd/EventBus";
import {GameFinder} from "@/context/domain/service/GameFinder";

export class GameDetailsUpdater {

    private readonly gameFinder: GameFinder;

    constructor(private readonly gameRepository: GameRepository, private readonly eventBus: EventBus) {
        this.gameFinder = new GameFinder(gameRepository);
    }

    public async updateDetails(command: { gameId: string, requesterSecret: string, details: GameDetailsPrimitives }) {
        const game = await this.gameFinder.getById(GameId.create(command.gameId));
        game.updateDetails(MemberSecret.create(command.requesterSecret), GameDetails.create(command.details));
        await this.gameRepository.update(game);
        await this.eventBus.publish(game.pullDomainEvents());
    }

}
