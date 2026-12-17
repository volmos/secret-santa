/** A browser's Web Push subscription, as returned by `PushSubscription.toJSON()`. */
export interface PushSubscriptionData {
    endpoint: string;
    expirationTime?: number | null;
    keys: {
        p256dh: string;
        auth: string;
    };
}

/** One browser subscribed to the notifications of one game, on behalf of one member. */
export interface GamePushSubscription {
    gameId: string;
    memberName: string;
    subscription: PushSubscriptionData;
}

export function isValidPushSubscription(value: unknown): value is PushSubscriptionData {
    const s = value as PushSubscriptionData;
    return !!s && typeof s.endpoint === 'string' && s.endpoint.startsWith('https://')
        && typeof s.keys?.p256dh === 'string' && typeof s.keys?.auth === 'string';
}
