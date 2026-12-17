import {Link2, PartyPopper, UserPlus} from "lucide-react";
import CreateGame from "@/app/CreateGame";
import RecentGames from "@/app/RecentGames";
import GlassPanel from "@/components/GlassPanel";

const steps = [
    {icon: UserPlus, title: 'Crea el sorteo', text: 'Escribe tu nombre y ya tienes tu sorteo.'},
    {icon: Link2, title: 'Comparte el enlace', text: 'Por WhatsApp o por donde queráis. Cada uno se apunta con su nombre.'},
    {icon: PartyPopper, title: 'Haz el reparto', text: 'Cada persona descubre en su móvil a quién le regala. Nadie más lo sabe.'},
];

export default function Home() {
    return (
        <main className="flex animate-fade-in flex-col gap-8">
            <p className="text-center text-lg text-balance text-snow/85 text-on-sky">
                El sorteo de toda la vida, sin papelitos ni trampas: <strong className="text-gold-light">cada uno solo ve a quién le regala</strong>.
            </p>

            <RecentGames/>

            <CreateGame/>

            <section aria-labelledby="how-it-works">
                <h2 id="how-it-works" className="mb-4 text-center text-sm font-bold tracking-[0.25em] text-gold-light/80 uppercase text-on-sky">
                    Cómo funciona
                </h2>
                <GlassPanel>
                    <ol className="divide-y divide-white/10">
                        {steps.map(({icon: Icon, title, text}, i) => (
                            <li key={title} className="flex items-start gap-4 p-4">
                                <span className="relative flex size-11 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-secondary to-secondary-dark text-gold-light shadow-md ring-2 ring-gold/50">
                                    <Icon className="size-5" aria-hidden/>
                                    <span className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-gold text-[11px] font-bold text-night">
                                        {i + 1}
                                    </span>
                                </span>
                                <div>
                                    <h3 className="font-semibold text-gold-light">{title}</h3>
                                    <p className="text-sm text-snow/75">{text}</p>
                                </div>
                            </li>
                        ))}
                    </ol>
                </GlassPanel>
            </section>
        </main>
    );
}
