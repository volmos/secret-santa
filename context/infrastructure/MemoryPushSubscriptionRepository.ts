import {PushSubscriptionRepository} from "@/context/domain/push/PushSubscriptionRepository";
import {GamePushSubscription} from "@/context/domain/push/PushSubscription";

/** Non-persistent repository for local development and tests. */
export class MemoryPushSubscriptionRepository implements PushSubscriptionRepository {

    private subscriptions: GamePushSubscription[] = [];

    public async save(subscription: GamePushSubscription): Promise<void> {
        this.subscriptions = this.subscriptions.filter(s =>
            !(s.gameId === subscription.gameId && s.subscription.endpoint === subscription.subscription.endpoint));
        this.subscriptions.push(structuredClone(subscription));
    }

    public async findByGame(gameId: string): Promise<GamePushSubscription[]> {
        return this.subscriptions.filter(s => s.gameId === gameId).map(s => structuredClone(s));
    }

    public async deleteByEndpoint(endpoint: string): Promise<void> {
        this.subscriptions = this.subscriptions.filter(s => s.subscription.endpoint !== endpoint);
    }

    public async deleteByMember(gameId: string, memberName: string): Promise<void> {
        this.subscriptions = this.subscriptions.filter(s => !(s.gameId === gameId && s.memberName === memberName));
    }

}
