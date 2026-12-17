import {describe, expect, Mocked, test, vi} from "vitest";
import {GameRepository} from "@/context/domain/GameRepository";
import {GameCreator} from "@/context/application/GameCreator";
import {generateUuid} from "@/lib/uuidUtil";
import {Game} from "@/context/domain/Game";
import {Member} from "@/context/domain/Member";
import {GameId} from "@/context/domain/GameId";
import {MemberName} from "@/context/domain/MemberName";
import {MemberSecret} from "@/context/domain/MemberSecret";

describe('Create game', () => {
    const gameRepositoryMock: Mocked<GameRepository> = {
        insert: vi.fn(),
        get: vi.fn(),
        update: vi.fn(),
    };
    const gameCreator = new GameCreator(gameRepositoryMock);

    describe('Given valid gameId, ownerName and ownerSecret', () => {
        const gameId = generateUuid();
        const ownerName = 'Test';
        const ownerSecret = generateUuid();
        const command = {gameId, ownerName, ownerSecret};

        test('When not exists a game with same id should create', async () => {
            gameRepositoryMock.get.mockResolvedValue(null);

            await gameCreator.createGame(command);

            const savedGame = gameRepositoryMock.insert.mock.calls[0][0];
            expect(savedGame.toPrimitives()).toStrictEqual({
                id: gameId,
                ownerName,
                members: [{name: ownerName, secret: ownerSecret, membersToAvoid: [], wishes: ''}],
                assigment: undefined,
                details: {title: undefined, budget: undefined, exchangeDate: undefined, singleCircle: false},
            });
        });

        test('When gameId already exists should throw exception', async () => {
            const existingGame = Game.create(GameId.create(gameId), Member.create(MemberName.create(ownerName), MemberSecret.create(ownerSecret)));
            gameRepositoryMock.get.mockResolvedValue(existingGame);

            await expect(gameCreator.createGame(command)).rejects.toThrow(`Game with id ${gameId} already exists`);
            expect(gameRepositoryMock.insert).not.toHaveBeenCalled();
        });
    });

    test('Owner name is trimmed and whitespace collapsed', async () => {
        gameRepositoryMock.get.mockResolvedValue(null);

        await gameCreator.createGame({gameId: generateUuid(), ownerName: '  Tía   Carmen ', ownerSecret: generateUuid()});

        expect(gameRepositoryMock.insert.mock.calls[0][0].toPrimitives().ownerName).toBe('Tía Carmen');
    });
});
