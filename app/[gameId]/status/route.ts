import {NextResponse} from "next/server";
import {findGameForVisitor, gameFingerprint} from "@/app/[gameId]/loadGame";

/**
 * Tiny endpoint the game page polls to find out whether it's stale. It lives under `/[gameId]`
 * so the browser sends the member cookie (scoped to that path) and the fingerprint matches
 * what this visitor sees.
 */
export async function GET(_request: Request, {params}: { params: Promise<{ gameId: string }> }) {
    const {gameId} = await params;
    const game = await findGameForVisitor(gameId);
    if (!game) {
        return NextResponse.json({errorMessage: 'Game not found'}, {status: 404, headers: {'Cache-Control': 'no-store'}});
    }
    return NextResponse.json({fingerprint: gameFingerprint(game)}, {headers: {'Cache-Control': 'no-store'}});
}
