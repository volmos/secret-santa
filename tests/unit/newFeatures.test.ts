import {describe, expect, test, vi} from "vitest";
import {Game} from "@/context/domain/Game";
import {GameId} from "@/context/domain/GameId";
import {Member} from "@/context/domain/Member";
import {MemberName} from "@/context/domain/MemberName";
import {MemberSecret} from "@/context/domain/MemberSecret";
import {GameDetails} from "@/context/domain/GameDetails";
import {generateUuid} from "@/lib/uuidUtil";
import {GameRetriever} from "@/context/application/GameRetriever";
import {MemberAuthenticator} from "@/context/application/MemberAuthenticator";
import {PushNotificationSender} from "@/context/application/PushNotificationSender";
import {PushSubscriber} from "@/context/application/PushSubscriber";
import {MemoryGameRepository} from "@/context/infrastructure/MemoryGameRepository";
import {MemoryPushSubscriptionRepository} from "@/context/infrastructure/MemoryPushSubscriptionRepository";
import {InMemoryEventBus} from "@/context/infrastructure/InMemoryEventBus";
import {NewMemberEvent} from "@/context/domain/event/NewMemberEvent";
import {GameResolvedEvent} from "@/context/domain/event/GameResolvedEvent";
import {MemberRemovedEvent} from "@/context/domain/event/MemberRemovedEvent";
import {PushSender} from "@/context/domain/push/PushSender";

const member = (name: string) => Member.create(MemberName.create(name), MemberSecret.create(generateUuid()));

function gameWith(names: string[], details = GameDetails.empty()) {
    const [owner, ...rest] = names.map(member);
    const game = Game.create(GameId.create(generateUuid()), owner, details);
    rest.forEach(m => game.addMember(m));
    game.pullDomainEvents();
    return {game, owner, members: [owner, ...rest]};
}

/** giverName → receiverName */
function assignmentByName(game: Game, members: Member[]) {
    return Object.fromEntries(members.map(m => [m.name.toString(), game.getReceiverFor(m.secret)!.name.toString()]));
}

describe('Removing members', () => {
    test('The owner removes someone, who also disappears from everybody\'s exclusions', () => {
        const {game, owner, members: [, luis, marta, pepe]} = gameWith(['Ana', 'Luis', 'Marta', 'Pepe', 'Rosa']);
        game.updateMembersToAvoid(luis.secret, [marta.name, pepe.name]);
        game.pullDomainEvents();

        game.removeMember(owner.secret, marta.name);

        expect(game.getPublicMembers().map(m => m.name)).toEqual(['Ana', 'Luis', 'Pepe', 'Rosa']);
        expect(luis.membersToAvoid.map(String)).toEqual(['Pepe']);
        expect(game.pullDomainEvents()).toEqual([expect.any(MemberRemovedEvent)]);
    });

    test('Only the owner can remove, nobody can remove the owner, and not after the draw', () => {
        const {game, owner, members: [, luis, marta]} = gameWith(['Ana', 'Luis', 'Marta']);
        expect(() => game.removeMember(luis.secret, marta.name)).toThrow('Only the owner can remove members');
        expect(() => game.removeMember(owner.secret, owner.name)).toThrow('The owner cannot be removed');
        expect(() => game.removeMember(owner.secret, new MemberName('Nadie'))).toThrow('not found');
        game.resolve();
        expect(() => game.removeMember(owner.secret, marta.name)).toThrow('Game already resolved');
    });
});

describe('Game details', () => {
    test('Validates and normalises title, budget and date', () => {
        const details = GameDetails.create({title: '  Navidad   2026 ', budget: 30, exchangeDate: '2026-12-24', singleCircle: true});
        expect(details.toPrimitives()).toEqual({title: 'Navidad 2026', budget: 30, exchangeDate: '2026-12-24', singleCircle: true});
        expect(GameDetails.create({title: '   '}).title).toBeUndefined();
        expect(() => GameDetails.create({budget: 0})).toThrow('Invalid budget');
        expect(() => GameDetails.create({budget: 12.5})).toThrow('Invalid budget');
        expect(() => GameDetails.create({exchangeDate: '2026-02-30'})).toThrow('Invalid exchange date');
        expect(() => GameDetails.create({title: 'x'.repeat(61)})).toThrow('Invalid game title');
    });

    test('Only the owner edits them; after the draw the draw mode is locked but the rest can change', () => {
        const {game, owner, members: [, luis]} = gameWith(['Ana', 'Luis', 'Marta']);
        expect(() => game.updateDetails(luis.secret, GameDetails.create({budget: 20}))).toThrow('Only the owner can edit the game');
        game.resolve();
        game.updateDetails(owner.secret, GameDetails.create({budget: 25, exchangeDate: '2026-12-24'}));
        expect(game.getDetails().budget).toBe(25);
        expect(() => game.updateDetails(owner.secret, GameDetails.create({singleCircle: true}))).toThrow('Game already resolved');
    });

    test('Games stored before details existed still load', () => {
        const game = Game.fromPrimitives({
            id: generateUuid(),
            ownerName: 'Ana',
            members: [{name: 'Ana', secret: generateUuid(), membersToAvoid: []}],
        });
        expect(game.getDetails().singleCircle).toBe(false);
        expect(game.getPublicMembers()[0].hasWishes).toBe(false);
    });
});

describe('Single circle', () => {
    test('Everybody ends up in one chain', () => {
        for (let run = 0; run < 30; run++) {
            const {game, members} = gameWith(['Ana', 'Luis', 'Marta', 'Pepe', 'Rosa', 'Juan', 'Eva'], GameDetails.create({singleCircle: true}));
            game.resolve();
            const next = assignmentByName(game, members);
            const visited = new Set<string>();
            let current = 'Ana';
            while (!visited.has(current)) {
                visited.add(current);
                current = next[current];
            }
            expect(current).toBe('Ana');
            expect(visited.size).toBe(members.length);
        }
    });

    test('Respects exclusions', () => {
        for (let run = 0; run < 30; run++) {
            const {game, members} = gameWith(['Ana', 'Luis', 'Marta', 'Pepe', 'Rosa'], GameDetails.create({singleCircle: true}));
            const [ana, luis, marta] = members;
            game.updateMembersToAvoid(ana.secret, [luis.name]);
            game.updateMembersToAvoid(luis.secret, [ana.name, marta.name]);
            game.resolve();
            const next = assignmentByName(game, members);
            expect(next.Ana).not.toBe('Luis');
            expect(['Ana', 'Marta']).not.toContain(next.Luis);
        }
    });

    test('Fails with a specific error when no circle is possible', () => {
        // Raw exclusions (bypassing the per-member limit) to build an impossible chain:
        // Ana and Marta both avoid Luis, so nobody can give to Luis.
        const circle = gameWith(['Ana', 'Luis', 'Marta'], GameDetails.create({singleCircle: true}));
        const [ana, luis, marta] = circle.members;
        ana.updateMembersToAvoid([luis.name]);
        marta.updateMembersToAvoid([luis.name]);
        expect(() => circle.game.resolve()).toThrow('No single circle found');

        const free = gameWith(['Ana', 'Luis', 'Marta']);
        free.members[0].updateMembersToAvoid([free.members[1].name]);
        free.members[2].updateMembersToAvoid([free.members[1].name]);
        expect(() => free.game.resolve()).toThrow('No solution found');
    });

    test('Avoids mutual pairs that a free draw would allow', () => {
        // With 4 people, a free draw can produce two pairs (A↔B, C↔D); a circle never does.
        for (let run = 0; run < 30; run++) {
            const {game, members} = gameWith(['Ana', 'Luis', 'Marta', 'Pepe'], GameDetails.create({singleCircle: true}));
            game.resolve();
            const next = assignmentByName(game, members);
            for (const [giver, receiver] of Object.entries(next)) {
                expect(next[receiver]).not.toBe(giver);
            }
        }
    });
});

describe('Wishes', () => {
    test('Only the member and whoever gives them a present can read them', async () => {
        const repository = new MemoryGameRepository();
        const {game, members} = gameWith(['Ana', 'Luis', 'Marta']);
        game.updateWishes(members[2].secret, '  Un libro de cocina  ');
        game.resolve();
        await repository.insert(game);
        const retriever = new GameRetriever(repository);

        const anonymous = await retriever.retrieveGame({gameId: game.id.toString()});
        expect(JSON.stringify(anonymous)).not.toContain('cocina');
        expect(anonymous.members.find(m => m.name === 'Marta')?.hasWishes).toBe(true);

        for (const viewer of members) {
            const response = await retriever.retrieveGame({gameId: game.id.toString(), memberSecret: viewer.secret.toString()});
            const isGiverOfMarta = response.me?.receiver?.name === 'Marta';
            const isMarta = viewer.name.toString() === 'Marta';
            expect(JSON.stringify(response).includes('Un libro de cocina')).toBe(isGiverOfMarta || isMarta);
        }
    });

    test('Rejects letters that are too long', () => {
        const {game, owner} = gameWith(['Ana', 'Luis', 'Marta']);
        expect(() => game.updateWishes(owner.secret, 'x'.repeat(1001))).toThrow('Wishes too long');
    });
});

describe('Personal access link', () => {
    test('Accepts only the secret of a member of that game', async () => {
        const repository = new MemoryGameRepository();
        const {game, members} = gameWith(['Ana', 'Luis', 'Marta']);
        const other = gameWith(['Pepe', 'Rosa']);
        await repository.insert(game);
        await repository.insert(other.game);
        const authenticator = new MemberAuthenticator(repository);
        const gameId = game.id.toString();

        expect(await authenticator.isMember({gameId, memberSecret: members[1].secret.toString()})).toBe(true);
        expect(await authenticator.isMember({gameId, memberSecret: other.owner.secret.toString()})).toBe(false);
        expect(await authenticator.isMember({gameId, memberSecret: generateUuid()})).toBe(false);
        expect(await authenticator.isMember({gameId, memberSecret: 'not-a-uuid'})).toBe(false);
        expect(await authenticator.isMember({gameId: generateUuid(), memberSecret: members[1].secret.toString()})).toBe(false);
    });
});

describe('Push notifications', () => {
    const subscription = (id: string) => ({endpoint: `https://push.example/${id}`, keys: {p256dh: 'key', auth: 'auth'}});

    async function setup() {
        const games = new MemoryGameRepository();
        const subscriptions = new MemoryPushSubscriptionRepository();
        const bus = new InMemoryEventBus();
        const sent: string[] = [];
        const sender: PushSender = {
            send: vi.fn(async (s, message) => {
                if (s.endpoint.endsWith('gone')) return 'gone';
                sent.push(`${s.endpoint.split('/').pop()}: ${message.title}`);
                return 'sent';
            }),
        };
        new PushNotificationSender(subscriptions, sender, bus);
        const {game, members} = gameWith(['Ana', 'Luis', 'Marta']);
        await games.insert(game);
        const subscriber = new PushSubscriber(games, subscriptions);
        return {game, members, bus, subscriber, subscriptions, sent};
    }

    test('Subscriptions belong to a member of the game and are validated', async () => {
        const {game, members, subscriber} = await setup();
        const gameId = game.id.toString();
        await expect(subscriber.subscribe({gameId, memberSecret: generateUuid(), subscription: subscription('x')})).rejects.toThrow('not found');
        await expect(subscriber.subscribe({gameId, memberSecret: members[0].secret.toString(), subscription: {endpoint: 'http://evil'}}))
            .rejects.toThrow('Invalid push subscription');
    });

    test('New members notify everybody else; expired subscriptions are forgotten', async () => {
        const {game, members, bus, subscriber, subscriptions, sent} = await setup();
        const gameId = game.id.toString();
        await subscriber.subscribe({gameId, memberSecret: members[0].secret.toString(), subscription: subscription('ana')});
        await subscriber.subscribe({gameId, memberSecret: members[1].secret.toString(), subscription: subscription('luis')});
        await subscriber.subscribe({gameId, memberSecret: members[2].secret.toString(), subscription: subscription('gone')});

        await bus.publish(new NewMemberEvent(game.id, members[1]));

        expect(sent).toEqual(['ana: Nuevo participante 🎁']);
        expect((await subscriptions.findByGame(gameId)).map(s => s.memberName)).toEqual(['Ana', 'Luis']);

        await bus.publish(new GameResolvedEvent(game.id));
        expect(sent).toContain('luis: ¡Sorteo hecho! 🎲');
    });

    test('Removed members stop receiving notifications', async () => {
        const {game, members, bus, subscriber, subscriptions} = await setup();
        const gameId = game.id.toString();
        await subscriber.subscribe({gameId, memberSecret: members[2].secret.toString(), subscription: subscription('marta')});

        await bus.publish(new MemberRemovedEvent(game.id, members[2].name));

        expect(await subscriptions.findByGame(gameId)).toEqual([]);
    });
});
