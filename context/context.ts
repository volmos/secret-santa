import {GameCreator} from "@/context/application/GameCreator";
import {GameRetriever} from "@/context/application/GameRetriever";
import {MemberAdder} from "@/context/application/MemberAdder";
import {GameResolver} from "@/context/application/GameResolver";
import {MembersToAvoidUpdater} from "@/context/application/MembersToAvoidUpdater";
import {MemberRemover} from "@/context/application/MemberRemover";
import {GameDetailsUpdater} from "@/context/application/GameDetailsUpdater";
import {WishesUpdater} from "@/context/application/WishesUpdater";
import {MemberAuthenticator} from "@/context/application/MemberAuthenticator";
import {FrontendBroadcaster} from "@/context/application/FrontendBroadcaster";
import {PushSubscriber} from "@/context/application/PushSubscriber";
import {PushNotificationSender} from "@/context/application/PushNotificationSender";
import {GameRepository} from "@/context/domain/GameRepository";
import {FrontendNotifier} from "@/context/domain/FrontendNotifier";
import {PushSubscriptionRepository} from "@/context/domain/push/PushSubscriptionRepository";
import {InMemoryEventBus} from "@/context/infrastructure/InMemoryEventBus";
import {MongoGameRepository} from "@/context/infrastructure/MongoGameRepository";
import {MemoryGameRepository} from "@/context/infrastructure/MemoryGameRepository";
import {MongoPushSubscriptionRepository} from "@/context/infrastructure/MongoPushSubscriptionRepository";
import {MemoryPushSubscriptionRepository} from "@/context/infrastructure/MemoryPushSubscriptionRepository";
import {AblyFrontendNotifier} from "@/context/infrastructure/AblyFrontendNotifier";
import {NoopFrontendNotifier} from "@/context/infrastructure/NoopFrontendNotifier";
import {WebPushSender} from "@/context/infrastructure/WebPushSender";
import {getMongoClient} from "@/context/infrastructure/mongodb";

const mongoUri = process.env.MONGODB_URI;
if (!mongoUri && process.env.NODE_ENV === 'production') {
    throw new Error('Invalid/Missing environment variable: "MONGODB_URI"');
}
if (!mongoUri) {
    console.warn('MONGODB_URI not set: using non-persistent in-memory repositories');
}

function createGameRepository(): GameRepository {
    return mongoUri ? new MongoGameRepository(getMongoClient(mongoUri)) : new MemoryGameRepository();
}

function createPushSubscriptionRepository(): PushSubscriptionRepository {
    return mongoUri ? new MongoPushSubscriptionRepository(getMongoClient(mongoUri)) : new MemoryPushSubscriptionRepository();
}

function createFrontendNotifier(): FrontendNotifier {
    const ablyApiKey = process.env.ABLY_API_KEY;
    return ablyApiKey ? new AblyFrontendNotifier(ablyApiKey) : new NoopFrontendNotifier();
}

function getVapidConfig() {
    const publicKey = process.env.VAPID_PUBLIC_KEY;
    const privateKey = process.env.VAPID_PRIVATE_KEY;
    if (!publicKey || !privateKey) {
        return undefined;
    }
    return {publicKey, privateKey, subject: process.env.VAPID_SUBJECT || 'mailto:noreply@example.com'};
}

/** Whether browsers can subscribe to live updates (otherwise they poll). */
export const isRealtimeEnabled = () => !!process.env.ABLY_API_KEY;

/** Public VAPID key browsers need to subscribe to push notifications, if push is configured. */
export const getPushPublicKey = () => getVapidConfig()?.publicKey;

const gameRepository = createGameRepository();
const pushSubscriptionRepository = createPushSubscriptionRepository();
const eventBus = new InMemoryEventBus();

new FrontendBroadcaster(createFrontendNotifier(), eventBus);

const vapid = getVapidConfig();
if (vapid) {
    new PushNotificationSender(pushSubscriptionRepository, new WebPushSender(vapid), eventBus);
}

export const gameCreator = new GameCreator(gameRepository);

export const gameRetriever = new GameRetriever(gameRepository);

export const memberAdder = new MemberAdder(gameRepository, eventBus);

export const memberRemover = new MemberRemover(gameRepository, eventBus);

export const memberAuthenticator = new MemberAuthenticator(gameRepository);

export const gameResolver = new GameResolver(gameRepository, eventBus);

export const gameDetailsUpdater = new GameDetailsUpdater(gameRepository, eventBus);

export const membersToAvoidUpdater = new MembersToAvoidUpdater(gameRepository, eventBus);

export const wishesUpdater = new WishesUpdater(gameRepository, eventBus);

export const pushSubscriber = new PushSubscriber(gameRepository, pushSubscriptionRepository);
