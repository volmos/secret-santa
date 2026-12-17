import {Collection, MongoClient} from "mongodb";
import {PushSubscriptionRepository} from "@/context/domain/push/PushSubscriptionRepository";
import {GamePushSubscription} from "@/context/domain/push/PushSubscription";
import {onceIndexed} from "@/context/infrastructure/mongoIndexes";

type SubscriptionDocument = GamePushSubscription & { updatedAt: Date };

export class MongoPushSubscriptionRepository implements PushSubscriptionRepository {

    constructor(private readonly mongoClient: MongoClient) {
    }

    public async save({gameId, memberName, subscription}: GamePushSubscription): Promise<void> {
        await (await this.getCollection()).updateOne(
            {gameId, 'subscription.endpoint': subscription.endpoint},
            {$set: {gameId, memberName, subscription, updatedAt: new Date()}},
            {upsert: true},
        );
    }

    public async findByGame(gameId: string): Promise<GamePushSubscription[]> {
        const documents = await (await this.getCollection()).find({gameId}).toArray();
        return documents.map(({gameId, memberName, subscription}) => ({gameId, memberName, subscription}));
    }

    public async deleteByEndpoint(endpoint: string): Promise<void> {
        await (await this.getCollection()).deleteMany({'subscription.endpoint': endpoint});
    }

    public async deleteByMember(gameId: string, memberName: string): Promise<void> {
        await (await this.getCollection()).deleteMany({gameId, memberName});
    }

    private getCollection(): Promise<Collection<SubscriptionDocument>> {
        const collection = this.mongoClient.db('secret-santa').collection<SubscriptionDocument>('push_subscriptions');
        return onceIndexed(collection, () => collection.createIndexes([
            {key: {gameId: 1, 'subscription.endpoint': 1}, unique: true, name: 'game_endpoint_unique'},
            {key: {'subscription.endpoint': 1}, name: 'endpoint'},
            // Subscriptions are useless long after Christmas: let MongoDB clean them up.
            {key: {updatedAt: 1}, expireAfterSeconds: 60 * 60 * 24 * 180, name: 'updatedAt_ttl'},
        ]));
    }

}
