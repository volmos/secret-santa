import {GamePushSubscription} from "@/context/domain/push/PushSubscription";

export interface PushSubscriptionRepository {

    /** Inserts or replaces the subscription of that browser for that game. */
    save(subscription: GamePushSubscription): Promise<void>;

    findByGame(gameId: string): Promise<GamePushSubscription[]>;

    /** The browser unsubscribed or the subscription expired: forget it for every game. */
    deleteByEndpoint(endpoint: string): Promise<void>;

    deleteByMember(gameId: string, memberName: string): Promise<void>;

}
