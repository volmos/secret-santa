import {Link2, PartyPopper, UserPlus} from "lucide-react";
import CreateGame from "@/app/CreateGame";
import RecentGames from "@/app/RecentGames";

const steps = [
    {icon: UserPlus, title: 'Crea el sorteo', text: 'Escribe tu nombre y ya tienes tu sorteo.'},
    {icon: Link2, title: 'Comparte el enlace', text: 'Por WhatsApp o por donde queráis. Cada uno se apunta con su nombre.'},
    {icon: PartyPopper, title: 'Haz el reparto', text: 'Cada persona descubre en su móvil a quién le regala. Nadie más lo sabe.'},
];

export default function Home() {
    return (
        <main className="flex animate-fade-in flex-col gap-8">
            <p className="text-center text-lg text-balance text-ink/75">
                El sorteo de toda la vida, sin papelitos ni trampas: <strong className="text-primary">cada uno solo ve a quién le regala</strong>.
            </p>

            <RecentGames/>

            <CreateGame/>

            <section aria-labelledby="how-it-works">
                <h2 id="how-it-works" className="mb-4 text-center text-sm font-bold tracking-[0.2em] text-primary/70 uppercase">
                    Cómo funciona
                </h2>
                <ol className="grid gap-3">
                    {steps.map(({icon: Icon, title, text}, i) => (
                        <li key={title} className="flex items-start gap-4 rounded-2xl bg-cream/60 p-4">
                            <span className="relative flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-secondary shadow-sm">
                                <Icon className="size-5" aria-hidden/>
                                <span className="absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-white">
                                    {i + 1}
                                </span>
                            </span>
                            <div>
                                <h3 className="font-semibold text-primary">{title}</h3>
                                <p className="text-sm text-ink/70">{text}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </section>
        </main>
    );
}
