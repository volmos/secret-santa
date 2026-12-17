import {redirect} from "next/navigation";
import AvoidForm from "@/app/[gameId]/config/AvoidForm";
import {loadGame} from "@/app/[gameId]/loadGame";

export const metadata = {title: 'A quién no regalar', robots: {index: false}};

export default async function GameConfigPage({params}: { params: Promise<{ gameId: string }> }) {
    const {gameId} = await params;
    const game = await loadGame(gameId);
    if (!game.me || game.isResolved || game.maxMembersToAvoid === 0) {
        redirect(`/${gameId}`);
    }
    const others = game.members.filter(m => m.name !== game.me!.name).map(m => m.name);
    return (
        <main className="flex flex-1 flex-col">
            <AvoidForm
                gameId={gameId}
                others={others}
                membersToAvoid={game.me.membersToAvoid}
                maxMembersToAvoid={game.maxMembersToAvoid}
            />
        </main>
    );
}
