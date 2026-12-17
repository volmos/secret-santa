import {ValidationException} from "@/context/domain/exception/ValidationException";

export interface GameDetailsPrimitives {
    title?: string;
    /** Whole euros. */
    budget?: number;
    /** Day of the gift exchange, as YYYY-MM-DD. */
    exchangeDate?: string;
    /** Draw everybody in a single chain (A→B→C→…→A) instead of any valid combination. */
    singleCircle?: boolean;
}

/** Optional information about the game. Every field can be missing (also in games created before it existed). */
export class GameDetails {

    public static readonly MAX_TITLE_LENGTH = 60;
    public static readonly MAX_BUDGET = 10000;

    private constructor(
        public readonly title: string | undefined,
        public readonly budget: number | undefined,
        public readonly exchangeDate: string | undefined,
        public readonly singleCircle: boolean,
    ) {
    }

    public static empty() {
        return new GameDetails(undefined, undefined, undefined, false);
    }

    public static create(primitives: GameDetailsPrimitives) {
        const title = primitives.title?.trim().replace(/\s+/g, ' ') || undefined;
        if (title && title.length > GameDetails.MAX_TITLE_LENGTH) {
            throw new ValidationException('Invalid game title');
        }
        const budget = primitives.budget ?? undefined;
        if (budget !== undefined && (!Number.isInteger(budget) || budget < 1 || budget > GameDetails.MAX_BUDGET)) {
            throw new ValidationException('Invalid budget');
        }
        const exchangeDate = primitives.exchangeDate || undefined;
        if (exchangeDate !== undefined && !GameDetails.isValidDate(exchangeDate)) {
            throw new ValidationException('Invalid exchange date');
        }
        return new GameDetails(title, budget, exchangeDate, primitives.singleCircle ?? false);
    }

    public static fromPrimitives(primitives?: GameDetailsPrimitives) {
        return primitives
            ? new GameDetails(primitives.title, primitives.budget, primitives.exchangeDate, primitives.singleCircle ?? false)
            : GameDetails.empty();
    }

    public toPrimitives(): GameDetailsPrimitives {
        return {
            title: this.title,
            budget: this.budget,
            exchangeDate: this.exchangeDate,
            singleCircle: this.singleCircle,
        };
    }

    private static isValidDate(value: string) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
            return false;
        }
        const date = new Date(`${value}T00:00:00Z`);
        return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
    }

}
