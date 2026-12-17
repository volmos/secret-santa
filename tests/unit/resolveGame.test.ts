import {beforeEach, describe, expect, Mocked, test, vi} from "vitest";
import {GameRepository} from "@/context/domain/GameRepository";
import {generateUuid} from "@/lib/uuidUtil";
import {Game} from "@/context/domain/Game";
import {Member} from "@/context/domain/Member";
import {GameId} from "@/context/domain/GameId";
import {MemberName} from "@/context/domain/MemberName";
import {MemberSecret} from "@/context/domain/MemberSecret";
import {GameResolver} from "@/context/application/GameResolver";
import {EventBus} from "@/lib/ddd/EventBus";
import {GameResolvedEvent} from "@/context/domain/event/GameResolvedEvent";

function createMembers(count: number) {
    return Array.from({length: count}, (_, i) =>
        Member.create(MemberName.create(`Test${i + 1}`), MemberSecret.create(generateUuid())));
}

/** Checks the assignment is a valid secret-santa: everybody gives once, receives once, never to themselves. */
function expectValidAssignment(game: Game, members: Member[]) {
    const assignment = game.toPrimitives().assigment ?? {};
    const nameBySecret = new Map(members.map(m => [m.secret.toString(), m.name.toString()]));
    expect(Object.keys(assignment).sort()).toEqual([...nameBySecret.keys()].sort());
    expect(Object.values(assignment).sort()).toEqual([...nameBySecret.values()].sort());
    for (const [giverSecret, receiverName] of Object.entries(assignment)) {
        expect(receiverName).not.toBe(nameBySecret.get(giverSecret));
    }
    return Object.fromEntries(Object.entries(assignment).map(([secret, receiver]) => [nameBySecret.get(secret)!, receiver]));
}

describe('Resolve game', () => {
    const gameRepositoryMock: Mocked<GameRepository> = {
        insert: vi.fn(),
        get: vi.fn(),
        update: vi.fn(),
    };
    const eventBusMock: Mocked<EventBus> = {
        publish: vi.fn(),
        subscribe: vi.fn(),
    };
    const gameResolver = new GameResolver(gameRepositoryMock, eventBusMock);
    const gameId = generateUuid();

    function mockGame(members: Member[]) {
        const [owner, ...rest] = members;
        const game = Game.create(GameId.create(gameId), owner);
        rest.forEach(member => game.addMember(member));
        game.pullDomainEvents();
        gameRepositoryMock.get.mockResolvedValueOnce(game);
        return game;
    }

    beforeEach(() => vi.resetAllMocks());

    describe('Given a game with more than 2 members and without exclusions', () => {
        const members = createMembers(6);
        const owner = members[0];

        test('When resolve by owner everybody gives and receives exactly once, never to themselves', async () => {
            mockGame(members);

            await gameResolver.resolveGame({gameId, memberSecret: owner.secret.toString()});

            const savedGame = gameRepositoryMock.update.mock.calls[0][0];
            expect(savedGame.isResolved()).toBeTruthy();
            expectValidAssignment(savedGame, members);
        });

        test('The published event does not leak the assignment', async () => {
            mockGame(members);

            await gameResolver.resolveGame({gameId, memberSecret: owner.secret.toString()});

            const [events] = eventBusMock.publish.mock.calls[0];
            expect(events).toEqual([expect.any(GameResolvedEvent)]);
            expect(JSON.stringify(events)).not.toContain(owner.secret.toString());
        });

        test('Each member can only read their own receiver', async () => {
            mockGame(members);

            await gameResolver.resolveGame({gameId, memberSecret: owner.secret.toString()});

            const savedGame = gameRepositoryMock.update.mock.calls[0][0];
            const byName = expectValidAssignment(savedGame, members);
            for (const member of members) {
                expect(savedGame.getReceiverFor(member.secret)?.name.toString()).toBe(byName[member.name.toString()]);
            }
        });

        test('When resolve by not owner member should throw exception', async () => {
            mockGame(members);

            await expect(gameResolver.resolveGame({gameId, memberSecret: generateUuid()}))
                .rejects.toThrow('Only the owner can resolve the game');
            expect(gameRepositoryMock.update).not.toHaveBeenCalled();
        });

        test('When already resolved should throw and keep the original result', async () => {
            const game = mockGame(members);
            game.resolve();
            const before = game.toPrimitives().assigment;
            gameRepositoryMock.get.mockResolvedValueOnce(game);

            await expect(gameResolver.resolveGame({gameId, memberSecret: owner.secret.toString()}))
                .rejects.toThrow('Game already resolved');
            expect(game.toPrimitives().assigment).toEqual(before);
        });
    });

    describe('Given a game with less than 3 members', () => {
        test('When resolve should throw exception', async () => {
            const members = createMembers(2);
            mockGame(members);

            await expect(gameResolver.resolveGame({gameId, memberSecret: members[0].secret.toString()}))
                .rejects.toThrow('Very few members for resolve game');
            expect(gameRepositoryMock.update).not.toHaveBeenCalled();
        });
    });

    describe('Given a game with exclusions', () => {
        test('When resolve the assignment respects every exclusion', async () => {
            for (let run = 0; run < 25; run++) {
                vi.resetAllMocks();
                const members = createMembers(6);
                members.forEach((member, i) => member.updateMembersToAvoid([members[(i + 1) % members.length].name]));
                mockGame(members);

                await gameResolver.resolveGame({gameId, memberSecret: members[0].secret.toString()});

                const byName = expectValidAssignment(gameRepositoryMock.update.mock.calls[0][0], members);
                members.forEach((member, i) =>
                    expect(byName[member.name.toString()]).not.toBe(members[(i + 1) % members.length].name.toString()));
            }
        });

        test('When exclusions make the draw impossible should throw', async () => {
            const members = createMembers(3);
            // Test1 can only give to Test2 and Test2 only to Test1, leaving Test3 with nobody.
            members[0].updateMembersToAvoid([members[2].name]);
            members[1].updateMembersToAvoid([members[2].name]);
            mockGame(members);

            await expect(gameResolver.resolveGame({gameId, memberSecret: members[0].secret.toString()}))
                .rejects.toThrow('No solution found');
        });
    });

});
