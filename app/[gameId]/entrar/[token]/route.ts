import {NextResponse} from "next/server";
import {memberAuthenticator} from "@/context/context";
import {setMemberSecret} from "@/lib/memberSession";

/**
 * Personal access link: signs this browser in as the member the token belongs to,
 * then sends them to the game. An invalid token just lands on the game as a visitor.
 */
export async function GET(request: Request, {params}: { params: Promise<{ gameId: string, token: string }> }) {
    const {gameId, token} = await params;
    if (await memberAuthenticator.isMember({gameId, memberSecret: token})) {
        await setMemberSecret(gameId, token);
    }
    const response = NextResponse.redirect(new URL(`/${gameId}`, request.url), 303);
    // Keep the secret out of caches and of the Referer sent to other sites.
    response.headers.set('Cache-Control', 'no-store');
    response.headers.set('Referrer-Policy', 'no-referrer');
    return response;
}
