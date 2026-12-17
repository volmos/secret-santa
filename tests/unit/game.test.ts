import {describe, expect, test, vi} from "vitest";
import {Game} from "@/context/domain/Game";
import {GameId} from "@/context/domain/GameId";
import {Member} from "@/context/domain/Member";
import {MemberName} from "@/context/domain/MemberName";
import {MemberSecret} from "@/context/domain/MemberSecret";
import {generateUuid} from "@/lib/uuidUtil";
import {GameRetriever} from "@/context/application/GameRetriever";
import {MemoryGameRepository} from "@/context/infrastructure/MemoryGameRepository";
import {InMemoryEventBus} from "@/context/infrastructure/InMemoryEventBus";
import {NewMemberEvent} from "@/context/domain/event/NewMemberEvent";
import {GameResolvedEvent} from "@/context/domain/event/GameResolvedEvent";

const member = (name: string) => Member.create(MemberName.create(name), MemberSecret.create(generateUuid()));

function gameWith(...names: string[]) {
    const [owner, ...rest] = names.map(member);
    const game = Game.create(GameId.create(generateUuid()), owner);
    rest.forEach(m => game.addMember(m));
    return {game, members: [owner, ...rest]};
}

describe('Game', () => {
    test('Rejects names that only differ in case or accents', () => {
        const {game} = gameWith('Ángel', 'Lucía');
        expect(() => game.addMember(member('angel'))).toThrow('already exists');
        expect(() => game.addMember(member('LUCIA'))).toThrow('already exists');
    });

    test('Nobody can join once the draw has been made', () => {
        const {game} = gameWith('Ana', 'Luis', 'Marta');
        game.resolve();
        expect(() => game.addMember(member('Pepe'))).toThrow('Game already resolved');
    });

    test('Exclusions cannot change once the draw has been made', () => {
        const {game, members} = gameWith('Ana', 'Luis', 'Marta', 'Pepe');
        game.resolve();
        expect(() => game.updateMembersToAvoid(members[0].secret, [members[1].name])).toThrow('Game already resolved');
    });

    test('Limits how many people a member can avoid', () => {
        const {game, members} = gameWith('Ana', 'Luis', 'Marta', 'Pepe', 'Rosa');
        expect(game.maxMembersToAvoid()).toBe(2);
        expect(() => game.updateMembersToAvoid(members[0].secret, [members[1].name, members[2].name, members[3].name]))
            .toThrow('Too many members to avoid');
        game.updateMembersToAvoid(members[0].secret, [members[1].name, members[2].name]);
    });
});

describe('Retrieve game', () => {
    async function savedGame(...names: string[]) {
        const repository = new MemoryGameRepository();
        const {game, members} = gameWith(...names);
        await repository.insert(game);
        return {repository, game, members, retriever: new GameRetriever(repository)};
    }

    test('Never exposes secrets nor other people\'s results', async () => {
        const {repository, game, members, retriever} = await savedGame('Ana', 'Luis', 'Marta');
        game.resolve();
        await repository.update(game);

        const response = await retriever.retrieveGame({gameId: game.id.toString(), memberSecret: members[1].secret.toString()});

        const serialized = JSON.stringify(response);
        members.forEach(m => expect(serialized).not.toContain(m.secret.toString()));
        expect(response.me?.name).toBe('Luis');
        expect(response.me?.receiver?.name).toBe(game.getReceiverFor(members[1].secret)?.name.toString());
        expect(response.members.map(m => m.name)).toEqual(['Ana', 'Luis', 'Marta']);
        expect(response.members[0].isOwner).toBe(true);
    });

    test('Anonymous visitors (or stale cookies) get no "me"', async () => {
        const {game, retriever} = await savedGame('Ana', 'Luis');

        expect((await retriever.retrieveGame({gameId: game.id.toString()})).me).toBeUndefined();
        expect((await retriever.retrieveGame({gameId: game.id.toString(), memberSecret: generateUuid()})).me).toBeUndefined();
    });
});

describe('InMemoryEventBus', () => {
    test('Dispatches by event class and waits for handlers', async () => {
        const bus = new InMemoryEventBus();
        const received: string[] = [];
        bus.subscribe(NewMemberEvent, async (e) => {
            await new Promise(resolve => setTimeout(resolve, 10));
            received.push(e.memberName);
        });
        bus.subscribe(GameResolvedEvent, () => {
            received.push('resolved');
        });

        await bus.publish(new NewMemberEvent(GameId.create(generateUuid()), member('Ana')));

        expect(received).toEqual(['Ana']);
    });

    test('A failing handler does not break the publisher', async () => {
        const bus = new InMemoryEventBus();
        const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
        bus.subscribe(GameResolvedEvent, () => {
            throw new Error('Push service down');
        });

        await expect(bus.publish(new GameResolvedEvent(GameId.create(generateUuid())))).resolves.toBeUndefined();
        expect(errors).toHaveBeenCalled();
    });
});
