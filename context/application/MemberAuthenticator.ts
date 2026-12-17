import {GameRepository} from "@/context/domain/GameRepository";
import {GameId} from "@/context/domain/GameId";
import {MemberSecret} from "@/context/domain/MemberSecret";
import {isValidUuid} from "@/lib/uuidUtil";

/** Checks a personal access link: the secret must belong to a member of that game. */
export class MemberAuthenticator {

    constructor(private readonly gameRepository: GameRepository) {
    }

    public async isMember(query: { gameId: string, memberSecret: string }): Promise<boolean> {
        if (!isValidUuid(query.gameId) || !isValidUuid(query.memberSecret)) {
            return false;
        }
        const game = await this.gameRepository.get(GameId.create(query.gameId));
        return !!game && game.hasMemberWithSecret(MemberSecret.create(query.memberSecret));
    }

}
