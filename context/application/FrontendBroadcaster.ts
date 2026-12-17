import {EventBus} from "@/lib/ddd/EventBus";
import {NewMemberEvent} from "@/context/domain/event/NewMemberEvent";
import {FrontendNotifier} from "@/context/domain/FrontendNotifier";
import {GameResolvedEvent} from "@/context/domain/event/GameResolvedEvent";
import {MemberUpdatedEvent} from "@/context/domain/event/MemberUpdatedEvent";
import {MemberRemovedEvent} from "@/context/domain/event/MemberRemovedEvent";
import {GameDetailsUpdatedEvent} from "@/context/domain/event/GameDetailsUpdatedEvent";
import {WishesUpdatedEvent} from "@/context/domain/event/WishesUpdatedEvent";

/**
 * Messages sent to the browsers watching a game. They only carry public data; clients
 * re-fetch the page from the server to get anything that depends on who they are.
 */
export type FrontendMessage =
    | { name: 'new-member', data: { name: string } }
    | { name: 'member-updated', data: { name: string } }
    | { name: 'member-removed', data: { name: string } }
    | { name: 'wishes-updated', data: { name: string } }
    | { name: 'details-updated', data: Record<string, never> }
    | { name: 'resolved', data: Record<string, never> };

export class FrontendBroadcaster {

    constructor(private readonly frontendNotifier: FrontendNotifier, eventBus: EventBus) {
        eventBus.subscribe(NewMemberEvent, e => this.notify(e.gameId, {name: 'new-member', data: {name: e.memberName}}));
        eventBus.subscribe(MemberUpdatedEvent, e => this.notify(e.gameId, {name: 'member-updated', data: {name: e.name}}));
        eventBus.subscribe(MemberRemovedEvent, e => this.notify(e.gameId, {name: 'member-removed', data: {name: e.memberName}}));
        eventBus.subscribe(WishesUpdatedEvent, e => this.notify(e.gameId, {name: 'wishes-updated', data: {name: e.memberName}}));
        eventBus.subscribe(GameDetailsUpdatedEvent, e => this.notify(e.gameId, {name: 'details-updated', data: {}}));
        eventBus.subscribe(GameResolvedEvent, e => this.notify(e.gameId, {name: 'resolved', data: {}}));
    }

    private notify(gameId: string, message: FrontendMessage) {
        return this.frontendNotifier.notify(gameId, message.name, message.data);
    }

}
