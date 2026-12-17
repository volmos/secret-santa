import webpush, {WebPushError} from "web-push";
import {PushMessage, PushSender} from "@/context/domain/push/PushSender";
import {PushSubscriptionData} from "@/context/domain/push/PushSubscription";

export class WebPushSender implements PushSender {

    constructor(private readonly vapid: { subject: string, publicKey: string, privateKey: string }) {
    }

    public async send(subscription: PushSubscriptionData, message: PushMessage): Promise<'sent' | 'gone'> {
        try {
            await webpush.sendNotification(subscription, JSON.stringify(message), {
                vapidDetails: this.vapid,
                TTL: 60 * 60 * 24,
                urgency: 'normal',
            });
            return 'sent';
        } catch (e) {
            if (e instanceof WebPushError && (e.statusCode === 404 || e.statusCode === 410)) {
                return 'gone';
            }
            throw e;
        }
    }

}
