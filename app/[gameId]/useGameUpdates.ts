'use client';

import {useEffect, useRef} from "react";
import {useRouter} from "next/navigation";
import type {FrontendMessage} from "@/context/application/FrontendBroadcaster";
import {notify} from "@/lib/notifications";

const POLLING_INTERVAL_MS = 5000;

/**
 * Keeps the game page fresh. Every message just triggers a server refresh: the server is the
 * single source of truth and decides what this visitor may see (e.g. only their own result).
 *
 * Uses Ably when configured, otherwise polls (handy for local development).
 */
export function useGameUpdates({gameId, realtime, myName, enabled, localNotifications}: {
    gameId: string,
    realtime: boolean,
    myName?: string,
    enabled: boolean,
    /** Show notifications from the page itself (only when Web Push isn't configured, to avoid duplicates). */
    localNotifications: boolean,
}) {
    const router = useRouter();
    const myNameRef = useRef(myName);
    useEffect(() => {
        myNameRef.current = myName;
    }, [myName]);

    useEffect(() => {
        if (!enabled) {
            return;
        }
        // Phones suspend background tabs: catch up when the page becomes visible again.
        const onVisible = () => document.visibilityState === 'visible' && router.refresh();
        document.addEventListener('visibilitychange', onVisible);

        const onMessage = (message: FrontendMessage) => {
            router.refresh();
            if (!localNotifications || document.visibilityState === 'visible') {
                return;
            }
            if (message.name === 'new-member' && message.data.name !== myNameRef.current) {
                void notify('Nuevo participante 🎁', `¡${message.data.name} se ha apuntado al sorteo!`);
            } else if (message.name === 'resolved') {
                void notify('¡Sorteo hecho! 🎲', 'Entra para descubrir a quién le regalas.');
            }
        };

        let cleanupTransport: () => void;
        if (realtime) {
            let cancelled = false;
            let close = () => {
                cancelled = true;
            };
            import('ably').then((ably) => {
                if (cancelled) {
                    return;
                }
                // The browser build is UMD: depending on the bundler interop, exports may live under `default`.
                const {Realtime} = 'Realtime' in ably ? ably : (ably as unknown as { default: typeof ably }).default;
                const client = new Realtime({authUrl: '/api/ably-auth'});
                client.channels.get(gameId).subscribe(message =>
                    onMessage({name: message.name, data: message.data} as FrontendMessage));
                close = () => client.close();
            });
            cleanupTransport = () => close();
        } else {
            const interval = setInterval(() => router.refresh(), POLLING_INTERVAL_MS);
            cleanupTransport = () => clearInterval(interval);
        }

        return () => {
            document.removeEventListener('visibilitychange', onVisible);
            cleanupTransport();
        };
    }, [gameId, realtime, enabled, localNotifications, router]);
}
