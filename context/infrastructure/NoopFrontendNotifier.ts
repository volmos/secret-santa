import {FrontendNotifier} from "@/context/domain/FrontendNotifier";

/** Used when Ably is not configured (local development): clients fall back to polling. */
export class NoopFrontendNotifier implements FrontendNotifier {

    public async notify(): Promise<void> {
    }

}
