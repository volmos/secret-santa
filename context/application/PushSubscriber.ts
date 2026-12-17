import {GameRepository} from "@/context/domain/GameRepository";
import {GameId} from "@/context/domain/GameId";
import {MemberSecret} from "@/context/domain/MemberSecret";
import {GameFinder} from "@/context/domain/service/GameFinder";
import {PushSubscriptionRepository} from "@/context/domain/push/PushSubscriptionRepository";
import {isValidPushSubscription} from "@/context/domain/push/PushSubscription";
import {ValidationException} from "@/context/domain/exception/ValidationException";

export class PushSubscriber {

    private readonly gameFinder: GameFinder;

    constructor(gameRepository: GameRepository, private readonly subscriptionRepository: PushSubscriptionRepository) {
        this.gameFinder = new GameFinder(gameRepository);
    }

    public async subscribe(command: { gameId: string, memberSecret: string, subscription: unknown }) {
        if (!isValidPushSubscription(command.subscription)) {
            throw new ValidationException('Invalid push subscription');
        }
        const {endpoint, expirationTime, keys} = command.subscription;
        const game = await this.gameFinder.getById(GameId.create(command.gameId));
        const member = game.getMemberBySecret(MemberSecret.create(command.memberSecret));
        await this.subscriptionRepository.save({
            gameId: game.id.toString(),
            memberName: member.name.toString(),
            subscription: {endpoint, expirationTime, keys: {p256dh: keys.p256dh, auth: keys.auth}},
        });
    }

}
