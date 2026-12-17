'use client';

import {useSyncExternalStore} from "react";
import Link from "next/link";
import {ChevronRight} from "lucide-react";
import {getRecentGames, RecentGame, STORAGE_KEY} from "@/lib/recentGames";

const empty: RecentGame[] = [];
let cache: { raw: string | null, games: RecentGame[] } = {raw: null, games: empty};

function readGames() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw !== cache.raw) {
        cache = {raw, games: getRecentGames()};
    }
    return cache.games;
}

function subscribe(onChange: () => void) {
    window.addEventListener('storage', onChange);
    return () => window.removeEventListener('storage', onChange);
}

export default function RecentGames() {
    const games = useSyncExternalStore(subscribe, readGames, () => empty);
    if (games.length === 0) {
        return null;
    }
    return (
        <section aria-labelledby="recent-games" className="animate-fade-in">
            <h2 id="recent-games" className="mb-3 text-sm font-bold tracking-[0.2em] text-primary/70 uppercase">
                Tus sorteos
            </h2>
            <ul className="divide-y divide-ink/5 overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-ink/5">
                {games.map(game => (
                    <li key={game.id}>
                        <Link href={`/${game.id}`} className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-cream/40">
                            <span className="text-2xl" aria-hidden>{game.resolved ? '🎁' : '🎄'}</span>
                            <span className="flex-1">
                                <span className="block font-semibold text-ink">{game.title ?? `Como ${game.myName}`}</span>
                                <span className="block text-sm text-ink/60">
                                    {game.title && `${game.myName} · `}{game.members} participantes · {game.resolved ? 'sorteo hecho' : 'esperando el sorteo'}
                                </span>
                            </span>
                            <ChevronRight className="size-5 text-ink/30" aria-hidden/>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}
