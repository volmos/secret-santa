'use client';

import {CSSProperties, useState} from "react";
import {EyeOff, Mail} from "lucide-react";
import type {RetrieveGameResponse} from "@/context/application/GameRetriever";
import Button from "@/components/Button";
import Avatar from "@/components/Avatar";
import Card from "@/components/Card";
import GameSummary from "@/app/[gameId]/GameSummary";
import WishesCard from "@/app/[gameId]/WishesCard";
import PersonalLink from "@/app/[gameId]/PersonalLink";

const CONFETTI_COLORS = ['#c62828', '#2c5f2d', '#f2b705', '#97bc62', '#ef5350'];

/** Deterministic pseudo-random confetti, so render stays pure. */
const confetti = Array.from({length: 28}, (_, i) => {
    const angle = (i / 28) * Math.PI * 2;
    const distance = 110 + ((i * 37) % 70);
    return {
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        style: {
            '--dx': `${Math.cos(angle) * distance}px`,
            '--dy': `${Math.sin(angle) * distance - 40}px`,
            '--rot': `${(i * 97) % 540}deg`,
            animationDelay: `${(i % 5) * 30}ms`,
        } as CSSProperties,
        round: i % 3 === 0,
    };
});

interface RevealProps {
    gameId: string;
    myName: string;
    myWishes: string;
    receiver: { name: string, wishes: string };
    details: RetrieveGameResponse['details'];
}

/**
 * The result is hidden behind a gift box by default, so nobody sees it by peeking at your phone.
 */
export default function Reveal({gameId, myName, myWishes, receiver, details}: RevealProps) {
    const [open, setOpen] = useState(false);

    return (
        <div className="flex flex-1 animate-fade-in flex-col gap-8">
            <div className="flex flex-col items-center gap-6 py-4 text-center">
                <div>
                    <p className="text-sm font-bold tracking-[0.2em] text-secondary uppercase">
                        {details.title ?? '¡Sorteo hecho!'}
                    </p>
                    <h2 className="mt-1 font-display text-3xl text-primary">{myName}, te toca regalar a…</h2>
                </div>

                {open ? (
                    <div className="relative flex flex-col items-center gap-4" aria-live="polite">
                        <div aria-hidden className="pointer-events-none absolute top-16 left-1/2">
                            {confetti.map(({color, style, round}, i) => (
                                <span key={i}
                                      className={`absolute block size-2.5 animate-confetti ${round ? 'rounded-full' : 'rounded-[2px]'}`}
                                      style={{...style, backgroundColor: color}}/>
                            ))}
                        </div>
                        <div className="animate-pop">
                            <Avatar name={receiver.name} className="size-28 text-5xl shadow-card ring-8 ring-white"/>
                        </div>
                        <p className="animate-pop font-display text-5xl break-words text-secondary sm:text-6xl">{receiver.name}</p>
                        <p className="max-w-xs text-ink/70">¡Shhh! Es un secreto 🤫 Que no te pillen comprando el regalo.</p>
                        <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
                            <EyeOff className="size-4" aria-hidden/> Ocultar
                        </Button>
                    </div>
                ) : (
                    <button
                        type="button"
                        onClick={() => setOpen(true)}
                        className="group flex cursor-pointer flex-col items-center gap-3 rounded-3xl p-4 outline-none">
                        <span className="block animate-wiggle text-[8rem] leading-none drop-shadow-lg transition-transform group-hover:scale-110 group-focus-visible:scale-110" aria-hidden>
                            🎁
                        </span>
                        <span className="rounded-full bg-secondary px-6 py-3 font-semibold text-white shadow-button transition-colors group-hover:bg-secondary-dark">
                            Toca para abrir
                        </span>
                        <span className="text-sm text-ink/60">Asegúrate de que nadie está mirando 👀</span>
                    </button>
                )}

                <GameSummary details={{...details, singleCircle: false}} className="justify-center"/>
            </div>

            {open && (
                <Card className="flex animate-fade-in flex-col gap-3 bg-accent-light/30">
                    <h3 className="flex items-center gap-2 font-display text-2xl text-primary">
                        <Mail className="size-5 text-secondary" aria-hidden/> La carta de {receiver.name}
                    </h3>
                    {receiver.wishes ? (
                        <p className="font-medium whitespace-pre-line text-ink/80">{receiver.wishes}</p>
                    ) : (
                        <p className="text-ink/60">
                            Todavía no ha escrito su carta a Papá Noel. Si la escribe, la verás aquí (sin que sepa que eres tú).
                        </p>
                    )}
                </Card>
            )}

            <WishesCard gameId={gameId} wishes={myWishes}/>

            <PersonalLink gameId={gameId}/>
        </div>
    );
}
