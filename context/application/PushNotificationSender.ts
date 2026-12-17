import {EventBus} from "@/lib/ddd/EventBus";
import {NewMemberEvent} from "@/context/domain/event/NewMemberEvent";
import {GameResolvedEvent} from "@/context/domain/event/GameResolvedEvent";
import {MemberRemovedEvent} from "@/context/domain/event/MemberRemovedEvent";
import {PushSubscriptionRepository} from "@/context/domain/push/PushSubscriptionRepository";
import {PushMessage, PushSender} from "@/context/domain/push/PushSender";

/** Sends Web Push notifications, which arrive even when the game page is closed. */
export class PushNotificationSender {

    constructor(
        private readonly subscriptionRepository: PushSubscriptionRepository,
        private readonly pushSender: PushSender,
        eventBus: EventBus,
    ) {
        eventBus.subscribe(NewMemberEvent, e => this.sendToGame(e.gameId, {
            title: 'Nuevo participante 🎁',
            body: `¡${e.memberName} se ha apuntado al sorteo!`,
            url: `/${e.gameId}`,
        }, e.memberName));
        eventBus.subscribe(GameResolvedEvent, e => this.sendToGame(e.gameId, {
            title: '¡Sorteo hecho! 🎲',
            body: 'Entra para descubrir a quién le regalas.',
            url: `/${e.gameId}`,
        }));
        eventBus.subscribe(MemberRemovedEvent, e => this.subscriptionRepository.deleteByMember(e.gameId, e.memberName));
    }

    private async sendToGame(gameId: string, message: PushMessage, excludedMemberName?: string) {
        const subscriptions = await this.subscriptionRepository.findByGame(gameId);
        await Promise.all(subscriptions
            .filter(s => s.memberName !== excludedMemberName)
            .map(async ({subscription}) => {
                try {
                    if (await this.pushSender.send(subscription, message) === 'gone') {
                        await this.subscriptionRepository.deleteByEndpoint(subscription.endpoint);
                    }
                } catch (e) {
                    // One broken subscription must not prevent the others from being notified.
                    console.error('Error sending push notification', e);
                }
            }));
    }

}
