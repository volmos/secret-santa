import {GameRepository} from "@/context/domain/GameRepository";
import {Game} from "@/context/domain/Game";
import {GameId} from "@/context/domain/GameId";

type GamePrimitives = ReturnType<Game['toPrimitives']>;

/**
 * Non-persistent repository for local development without MongoDB.
 * Data lives in a global so it survives hot reloads, and is lost when the server stops.
 */
export class MemoryGameRepository implements GameRepository {

    private readonly games: Map<string, GamePrimitives>;

    constructor() {
        const globalWithGames = globalThis as typeof globalThis & { _secretSantaGames?: Map<string, GamePrimitives> };
        globalWithGames._secretSantaGames ??= new Map();
        this.games = globalWithGames._secretSantaGames;
    }

    public async insert(game: Game): Promise<void> {
        this.games.set(game.id.toString(), structuredClone(game.toPrimitives()));
    }

    public async update(game: Game): Promise<void> {
        this.games.set(game.id.toString(), structuredClone(game.toPrimitives()));
    }

    public async get(id: GameId): Promise<Game | null> {
        const primitives = this.games.get(id.toString());
        return primitives ? Game.fromPrimitives(structuredClone(primitives)) : null;
    }

}
