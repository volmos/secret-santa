import {redirect} from "next/navigation";
import DetailsForm from "@/app/[gameId]/detalles/DetailsForm";
import {loadGame} from "@/app/[gameId]/loadGame";

export const metadata = {title: 'Datos del sorteo', robots: {index: false}};

export default async function GameDetailsPage({params}: { params: Promise<{ gameId: string }> }) {
    const {gameId} = await params;
    const game = await loadGame(gameId);
    if (!game.me?.isOwner) {
        redirect(`/${gameId}`);
    }
    return (
        <main className="flex flex-1 flex-col">
            <DetailsForm gameId={gameId} details={game.details} isResolved={game.isResolved}/>
        </main>
    );
}
