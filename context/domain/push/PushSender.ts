import {PushSubscriptionData} from "@/context/domain/push/PushSubscription";

export interface PushMessage {
    title: string;
    body: string;
    /** Path to open when the notification is clicked. */
    url: string;
}

export interface PushSender {

    /** Returns 'gone' when the subscription no longer exists and should be forgotten. */
    send(subscription: PushSubscriptionData, message: PushMessage): Promise<'sent' | 'gone'>;

}
