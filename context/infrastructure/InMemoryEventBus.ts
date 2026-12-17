import {EventBus} from "@/lib/ddd/EventBus";
import {DomainEvent} from "@/lib/ddd/DomainEvent";

type Handler = (event: DomainEvent) => Promise<void> | void;
type EventType = abstract new (...args: never[]) => DomainEvent;

/**
 * Synchronous in-process bus.
 *
 * - Handlers are keyed by the event class itself (not by `constructor.name`, which can be
 *   mangled by minification and collide between classes).
 * - `publish` waits for every handler: on serverless platforms the function may be frozen as
 *   soon as the response is sent, so fire-and-forget work could be lost.
 * - A failing handler is logged but never breaks the use case that already persisted its changes.
 */
export class InMemoryEventBus implements EventBus {
    private readonly handlers = new Map<EventType, Handler[]>();

    public async publish(event: DomainEvent | DomainEvent[]): Promise<void> {
        const events = Array.isArray(event) ? event : [event];
        for (const e of events) {
            const handlers = this.handlers.get(e.constructor as EventType) ?? [];
            const results = await Promise.allSettled(handlers.map(async handler => handler(e)));
            for (const result of results) {
                if (result.status === 'rejected') {
                    console.error(`Error handling ${e.constructor.name}`, result.reason);
                }
            }
        }
    }

    public subscribe<T extends DomainEvent>(eventType: {
        new(...args: never[]): T
    }, handler: (event: T) => Promise<void> | void): void {
        const handlers = this.handlers.get(eventType) ?? [];
        handlers.push(handler as Handler);
        this.handlers.set(eventType, handlers);
    }
}
