/**
 * Remembers, in this browser only, the games the visitor has joined, so they can get back to
 * them from the home page even if they lose the link.
 */
export interface RecentGame {
    id: string;
    myName: string;
    title?: string;
    members: number;
    resolved: boolean;
    visitedAt: number;
}

export const STORAGE_KEY = 'secret-santa:recent-games';
const MAX_GAMES = 10;

export function getRecentGames(): RecentGame[] {
    try {
        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
        return Array.isArray(stored) ? stored : [];
    } catch {
        return [];
    }
}

export function rememberGame(game: Omit<RecentGame, 'visitedAt'>) {
    try {
        const others = getRecentGames().filter(g => g.id !== game.id);
        const games = [{...game, visitedAt: Date.now()}, ...others].slice(0, MAX_GAMES);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(games));
    } catch {
        // Storage disabled (private mode, quota…): it's only a convenience.
    }
}
