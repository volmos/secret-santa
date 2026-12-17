import Ably from "ably";
import {NextResponse} from "next/server";
import {randomUUID} from "node:crypto";

/**
 * Issues Ably token requests for browsers. Tokens can only *subscribe*: publishing is reserved
 * to the server, so nobody can inject fake events (e.g. a fake "resolved") into a game.
 */
export async function GET() {
    const apiKey = process.env.ABLY_API_KEY;
    if (!apiKey) {
        return NextResponse.json({errorMessage: 'Realtime updates are not configured (missing ABLY_API_KEY)'}, {status: 503});
    }
    const client = new Ably.Rest(apiKey);
    const tokenRequest = await client.auth.createTokenRequest({
        clientId: randomUUID(),
        capability: {'*': ['subscribe']},
    });
    return NextResponse.json(tokenRequest);
}
