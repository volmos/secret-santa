'use client';

import {useSyncExternalStore} from "react";
import {Bell, BellRing} from "lucide-react";
import {enableNotifications, getPermission, subscribeToPermission} from "@/lib/notifications";

/** Asks for notification permission only on an explicit click (browsers penalise automatic prompts). */
export default function NotificationsButton({gameId, pushPublicKey}: { gameId: string, pushPublicKey?: string }) {
    const permission = useSyncExternalStore(subscribeToPermission, getPermission, () => 'unsupported' as const);

    if (permission === 'granted') {
        return (
            <span title="Avisos activados" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <BellRing className="size-5" aria-label="Avisos activados"/>
            </span>
        );
    }
    if (permission !== 'default') {
        return null;
    }
    return (
        <button
            type="button"
            onClick={() => void enableNotifications(gameId, pushPublicKey)}
            title="Avisarme cuando se apunte alguien o se haga el sorteo"
            className="flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-accent-light px-3 text-sm font-semibold text-ink transition-colors hover:bg-accent">
            <Bell className="size-4" aria-hidden/> Avisarme
        </button>
    );
}
