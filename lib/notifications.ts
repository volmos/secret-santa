/**
 * Browser notifications.
 *
 * - With push configured (VAPID keys), the browser subscribes through the service worker and the
 *   server sends Web Push messages: they arrive even with the page (or the browser) closed.
 * - Without it, the page shows local notifications while it's open in a background tab.
 *
 * Both go through the service worker because mobile Chrome doesn't support `new Notification()`.
 */
import {savePushSubscription} from "@/app/actions";

type Permission = NotificationPermission | 'unsupported';

const listeners = new Set<() => void>();

export function isSupported() {
    return typeof window !== 'undefined' && 'Notification' in window && 'serviceWorker' in navigator;
}

export function getPermission(): Permission {
    return isSupported() ? Notification.permission : 'unsupported';
}

export function subscribeToPermission(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

export async function registerServiceWorker() {
    if (isSupported()) {
        await navigator.serviceWorker.register('/sw.js').catch(err => console.warn('SW registration failed', err));
    }
}

/** Asks for permission (must be called from a click) and, if push is available, subscribes this browser to the game. */
export async function enableNotifications(gameId: string, pushPublicKey?: string) {
    if (!isSupported()) {
        return;
    }
    const result = await Notification.requestPermission();
    listeners.forEach(listener => listener());
    if (result !== 'granted') {
        return;
    }
    const pushed = pushPublicKey && await subscribeToPush(gameId, pushPublicKey);
    await notify('¡Avisos activados! 🔔', pushed
        ? 'Te avisaremos aunque tengas la página cerrada.'
        : 'Te avisaremos mientras tengas la página abierta.');
}

/**
 * Makes sure this browser's push subscription is registered for the game. Safe to call on every
 * visit once permission is granted (no prompt is shown); returns whether it succeeded.
 */
export async function subscribeToPush(gameId: string, pushPublicKey: string): Promise<boolean> {
    if (getPermission() !== 'granted' || !('PushManager' in window)) {
        return false;
    }
    try {
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription()
            ?? await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: urlBase64ToUint8Array(pushPublicKey),
            });
        const result = await savePushSubscription(gameId, subscription.toJSON());
        return result.success;
    } catch (e) {
        console.warn('Push subscription failed', e);
        return false;
    }
}

/** Local notification (used when push isn't configured). */
export async function notify(title: string, body: string) {
    if (getPermission() !== 'granted') {
        return;
    }
    const registration = await navigator.serviceWorker.ready;
    await registration.showNotification(title, {
        body,
        icon: '/icons/icon-192.png',
        badge: '/icons/icon-192.png',
        tag: `secret-santa-${location.pathname}`,
        data: {url: location.href},
    });
}

function urlBase64ToUint8Array(base64: string) {
    const padded = (base64 + '='.repeat((4 - base64.length % 4) % 4)).replace(/-/g, '+').replace(/_/g, '/');
    const raw = atob(padded);
    const bytes = new Uint8Array(new ArrayBuffer(raw.length));
    for (let i = 0; i < raw.length; i++) {
        bytes[i] = raw.charCodeAt(i);
    }
    return bytes;
}
