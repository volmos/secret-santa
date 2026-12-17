import {FrontendNotifier} from "@/context/domain/FrontendNotifier";
import Ably from "ably";

export class AblyFrontendNotifier implements FrontendNotifier {

    private readonly client: Ably.Rest;

    constructor(apiKey: string) {
        this.client = new Ably.Rest(apiKey);
    }

    public async notify<T>(channel: string, name: string, event: T): Promise<void> {
        await this.client.channels.get(channel).publish(name, event);
    }

}
