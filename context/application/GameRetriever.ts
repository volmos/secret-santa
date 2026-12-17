import {GameRepository} from "@/context/domain/GameRepository";
import {GameId} from "@/context/domain/GameId";
import {MemberSecret} from "@/context/domain/MemberSecret";
import {GameFinder} from "../domain/service/GameFinder";
import {Game} from "@/context/domain/Game";
import {GameDetailsPrimitives} from "@/context/domain/GameDetails";
import {MemberNotFoundException} from "@/context/domain/exception/MemberNotFoundException";

export interface PublicMember {
    name: string;
    membersToAvoid: string[];
    isOwner: boolean;
    /** Whether they wrote their letter to Santa (the content itself is private). */
    hasWishes: boolean;
}

export interface RetrieveGameResponse {
    /** Every member of the game, including the requester. */
    members: PublicMember[];
    details: Required<Pick<GameDetailsPrimitives, 'singleCircle'>> & Omit<GameDetailsPrimitives, 'singleCircle'>;
    isResolved: boolean;
    minMembers: number;
    maxMembersToAvoid: number;
    /** Present only when the requester is a member of the game. */
    me?: PublicMember & {
        wishes: string;
        /** Only the requester's own result, once the draw has been made. */
        receiver?: {
            name: string;
            wishes: string;
        };
    };
}

export class GameRetriever {

    private readonly gameFinder: GameFinder;

    constructor(gameRepository: GameRepository) {
        this.gameFinder = new GameFinder(gameRepository);
    }

    public async retrieveGame(query: { gameId: string, memberSecret?: string }): Promise<RetrieveGameResponse> {
        const gameId = GameId.create(query.gameId);
        const game = await this.gameFinder.getById(gameId);
        const details = game.getDetails();
        return {
            members: game.getPublicMembers(),
            details: {
                title: details.title,
                budget: details.budget,
                exchangeDate: details.exchangeDate,
                singleCircle: details.singleCircle,
            },
            isResolved: game.isResolved(),
            minMembers: Game.MIN_MEMBERS,
            maxMembersToAvoid: game.maxMembersToAvoid(),
            me: this.getMeInfo(game, query.memberSecret),
        };
    }

    private getMeInfo(game: Game, rawSecret?: string): RetrieveGameResponse['me'] {
        if (!rawSecret) {
            return undefined;
        }
        try {
            const secret = MemberSecret.create(rawSecret);
            const member = game.getMemberBySecret(secret);
            const {name, membersToAvoid, wishes} = member.toPrimitives();
            const receiver = game.getReceiverFor(secret);
            return {
                name,
                membersToAvoid,
                wishes,
                hasWishes: wishes.length > 0,
                isOwner: game.isOwnerSecret(secret),
                receiver: receiver && {name: receiver.name.toString(), wishes: receiver.wishes},
            };
        } catch (e) {
            // A stale or foreign cookie must not break the page: just treat the visitor as anonymous.
            if (e instanceof MemberNotFoundException) {
                return undefined;
            }
            throw e;
        }
    }

}
