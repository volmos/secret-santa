import type {Metadata} from "next";
import GameView from "@/app/[gameId]/GameView";
import {gameFingerprint, loadGame} from "@/app/[gameId]/loadGame";
import {getPushPublicKey} from "@/context/context";

type Props = { params: Promise<{ gameId: string }> };

export async function generateMetadata({params}: Props): Promise<Metadata> {
    const {gameId} = await params;
    const game = await loadGame(gameId);
    const owner = game.members.find(m => m.isOwner)?.name;
    return {
        title: game.details.title ?? (owner ? `Sorteo de ${owner}` : 'Sorteo'),
        description: owner ? `${owner} te invita a su amigo invisible. ¡Apúntate!` : undefined,
        robots: {index: false},
    };
}

export default async function GamePage({params}: Props) {
    const {gameId} = await params;
    const game = await loadGame(gameId);
    return (
        <main className="flex flex-1 flex-col">
            <GameView gameId={gameId} game={game} fingerprint={gameFingerprint(game)} pushPublicKey={getPushPublicKey()}/>
        </main>
    );
}
