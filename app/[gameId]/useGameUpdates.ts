'use client';

import {useEffect, useRef} from "react";
import {useRouter} from "next/navigation";
import {notify} from "@/lib/notifications";

/** How often an open, visible page checks for changes. */
const VISIBLE_INTERVAL_MS = 10_000;
/** In a background tab (only when it has to show local notifications). Browsers throttle timers to ~1/min anyway. */
const HIDDEN_INTERVAL_MS = 60_000;

/**
 * Keeps the game page fresh by polling a tiny fingerprint of what this visitor sees, and only
 * refreshing the page (a full server render) when it changed. The server stays the single source
 * of truth and decides what this visitor may see (e.g. only their own result).
 *
 * Changes are rare (people join over days), so this costs a few small requests per open page
 * and needs no realtime service. Pages with the tab hidden stop polling, unless they must show
 * local notifications, and catch up as soon as they become visible again.
 */
export function useGameUpdates({gameId, fingerprint, enabled, pollInBackground}: {
    gameId: string,
    /** Fingerprint of the data currently rendered. */
    fingerprint: string,
    enabled: boolean,
    pollInBackground: boolean,
}) {
    const router = useRouter();
    const lastSeen = useRef(fingerprint);
    useEffect(() => {
        lastSeen.current = fingerprint;
    }, [fingerprint]);

    useEffect(() => {
        if (!enabled) {
            return;
        }
        let stopped = false;
        let checking = false;
        let timer: ReturnType<typeof setTimeout> | undefined;

        const check = async () => {
            if (checking) {
                return;
            }
            checking = true;
            try {
                const response = await fetch(`/${gameId}/status`, {cache: 'no-store'});
                if (!response.ok) {
                    return;
                }
                const {fingerprint: current} = await response.json() as { fingerprint: string };
                if (!stopped && current !== lastSeen.current) {
                    lastSeen.current = current;
                    router.refresh();
                }
            } catch {
                // Offline or a transient error: the next check will catch up.
            } finally {
                checking = false;
            }
        };

        const schedule = () => {
            clearTimeout(timer);
            const visible = document.visibilityState === 'visible';
            if (stopped || (!visible && !pollInBackground)) {
                return;
            }
            timer = setTimeout(async () => {
                await check();
                schedule();
            }, visible ? VISIBLE_INTERVAL_MS : HIDDEN_INTERVAL_MS);
        };

        // Phones suspend background tabs: check right away when the page becomes visible again.
        const onVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                void check();
            }
            schedule();
        };

        document.addEventListener('visibilitychange', onVisibilityChange);
        schedule();
        return () => {
            stopped = true;
            clearTimeout(timer);
            document.removeEventListener('visibilitychange', onVisibilityChange);
        };
    }, [gameId, enabled, pollInBackground, router]);
}

/**
 * Shows local notifications for changes that arrive while the tab is in the background
 * (only used when Web Push isn't configured, to avoid duplicates).
 */
export function useLocalChangeNotifications({memberNames, isResolved, myName, enabled}: {
    memberNames: string[],
    isResolved: boolean,
    myName?: string,
    enabled: boolean,
}) {
    const membersKey = memberNames.join('\n');
    const previous = useRef({membersKey, isResolved});

    useEffect(() => {
        const before = previous.current;
        previous.current = {membersKey, isResolved};
        if (!enabled || document.visibilityState === 'visible') {
            return;
        }
        const known = new Set(before.membersKey.split('\n'));
        for (const name of membersKey.split('\n')) {
            if (name && name !== myName && !known.has(name)) {
                void notify('Nuevo participante 🎁', `¡${name} se ha apuntado al sorteo!`);
            }
        }
        if (isResolved && !before.isResolved) {
            void notify('¡Sorteo hecho! 🎲', 'Entra para descubrir a quién le regalas.');
        }
    }, [membersKey, isResolved, myName, enabled]);
}
