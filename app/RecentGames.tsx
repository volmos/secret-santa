'use client';

import {useSyncExternalStore} from "react";
import Link from "next/link";
import {ChevronRight} from "lucide-react";
import GlassPanel from "@/components/GlassPanel";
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
            <h2 id="recent-games" className="mb-3 text-sm font-bold tracking-[0.25em] text-gold-light/80 uppercase text-on-sky">
                Tus sorteos
            </h2>
            <GlassPanel className="overflow-hidden">
            <ul className="divide-y divide-white/10">
                {games.map(game => (
                    <li key={game.id}>
                        <Link href={`/${game.id}`} className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-white/10">
                            <span className="text-2xl" aria-hidden>{game.resolved ? '🎁' : '🎄'}</span>
                            <span className="flex-1">
                                <span className="block font-semibold text-snow">{game.title ?? `Como ${game.myName}`}</span>
                                <span className="block text-sm text-snow/65">
                                    {game.title && `${game.myName} · `}{game.members} participantes · {game.resolved ? 'sorteo hecho' : 'esperando el sorteo'}
                                </span>
                            </span>
                            <ChevronRight className="size-5 text-gold-light/60" aria-hidden/>
                        </Link>
                    </li>
                ))}
            </ul>
            </GlassPanel>
        </section>
    );
}
