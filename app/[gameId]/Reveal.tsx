'use client';

import {CSSProperties, useEffect, useRef, useState} from "react";
import {EyeOff, Mail} from "lucide-react";
import type {RetrieveGameResponse} from "@/context/application/GameRetriever";
import Button from "@/components/Button";
import Avatar from "@/components/Avatar";
import Card from "@/components/Card";
import GameSummary from "@/app/[gameId]/GameSummary";
import WishesCard from "@/app/[gameId]/WishesCard";
import PersonalLink from "@/app/[gameId]/PersonalLink";
import GiftBox from "@/app/[gameId]/GiftBox";
import {cn} from "@/lib/tailwindUtil";

const CONFETTI_COLORS = ['#ef5350', '#f2c14e', '#ffe9a8', '#6fcf86', '#ffffff', '#8db3ff'];
const CONFETTI_COUNT = 40;
const SHAKE_MS = 700;

/** Deterministic pseudo-random confetti, so render stays pure. */
const confetti = Array.from({length: CONFETTI_COUNT}, (_, i) => {
    const angle = (i / CONFETTI_COUNT) * Math.PI * 2;
    const distance = 120 + ((i * 37) % 90);
    return {
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        style: {
            '--dx': `${Math.cos(angle) * distance}px`,
            '--dy': `${Math.sin(angle) * distance - 50}px`,
            '--rot': `${(i * 97) % 540}deg`,
            animationDelay: `${(i % 6) * 35}ms`,
        } as CSSProperties,
        shape: i % 4,
    };
});

/** Little twinkling stars around the closed present. */
const sparkles = [
    {className: 'top-2 left-6 text-2xl', delay: '0s'},
    {className: 'top-10 right-4 text-lg', delay: '-1.3s'},
    {className: 'bottom-14 left-0 text-base', delay: '-2.1s'},
    {className: 'bottom-24 right-0 text-xl', delay: '-0.6s'},
];

type Phase = 'closed' | 'opening' | 'open';

interface RevealProps {
    gameId: string;
    myName: string;
    myWishes: string;
    receiver: { name: string, wishes: string };
    details: RetrieveGameResponse['details'];
}

/**
 * The result is hidden inside a present by default, so nobody sees it by peeking at your phone.
 * Opening it shakes the box, the lid flies off and the receiver rises out of it.
 */
export default function Reveal({gameId, myName, myWishes, receiver, details}: RevealProps) {
    const [phase, setPhase] = useState<Phase>('closed');
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
    useEffect(() => () => clearTimeout(timer.current), []);

    const unwrap = () => {
        if (phase !== 'closed') return;
        const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
        setPhase('opening');
        timer.current = setTimeout(() => setPhase('open'), reduceMotion ? 0 : SHAKE_MS);
    };

    return (
        <div className="flex flex-1 animate-fade-in flex-col gap-8">
            <div className="flex flex-col items-center gap-2 text-center text-on-sky">
                <p className="text-sm font-bold tracking-[0.25em] text-gold-light uppercase">
                    {details.title ?? '¡Sorteo hecho!'}
                </p>
                <h2 className="font-display text-3xl text-snow sm:text-4xl">{myName}, te toca regalar a…</h2>
            </div>

            {phase === 'open' ? (
                <div className="flex flex-col items-center gap-3 text-center" aria-live="polite">
                    <div className="relative h-72 w-72">
                        {/* Light rays */}
                        <div aria-hidden className="absolute top-32 left-1/2 size-[26rem] -translate-x-1/2 -translate-y-1/2 animate-fade-in">
                            <div className="size-full animate-rays rounded-full bg-[repeating-conic-gradient(rgb(255_225_140/0.38)_0deg_7deg,transparent_7deg_22deg)] mask-[radial-gradient(circle,black_15%,transparent_68%)]"/>
                        </div>
                        <div aria-hidden className="absolute top-32 left-1/2 size-52 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/30 blur-2xl"/>

                        {/* Confetti burst */}
                        <div aria-hidden className="pointer-events-none absolute top-32 left-1/2 z-20">
                            {confetti.map(({color, style, shape}, i) => (
                                <span key={i}
                                      className={cn(
                                          'absolute block animate-confetti',
                                          shape === 0 && 'size-2.5 rounded-full',
                                          shape === 1 && 'h-3 w-1.5 rounded-[1px]',
                                          shape === 2 && 'size-2 rotate-45',
                                          shape === 3 && 'h-1.5 w-3.5 rounded-full',
                                      )}
                                      style={{...style, backgroundColor: color}}/>
                            ))}
                        </div>

                        {/* The receiver rises out of the open box */}
                        <div className="absolute top-[4.25rem] left-1/2 -translate-x-1/2 animate-rise">
                            <Avatar name={receiver.name} className="size-28 text-5xl shadow-glow"/>
                        </div>
                        <GiftBox lidOff className="absolute bottom-0 left-1/2 w-44 -translate-x-1/2"/>
                    </div>

                    <p className="max-w-full animate-pop font-display text-5xl break-words text-gold-foil drop-shadow-[0_2px_16px_rgba(242,193,78,0.45)] sm:text-6xl">
                        {receiver.name}
                    </p>
                    <p className="max-w-xs text-snow/80 text-on-sky">¡Shhh! Es un secreto 🤫 Que no te pillen comprando el regalo.</p>
                    <Button variant="sky" size="sm" onClick={() => setPhase('closed')}>
                        <EyeOff className="size-4" aria-hidden/> Volver a envolver
                    </Button>
                </div>
            ) : (
                <button
                    type="button"
                    onClick={unwrap}
                    aria-label="Abrir el regalo para ver a quién le regalas"
                    className="group relative mx-auto flex cursor-pointer flex-col items-center gap-5 rounded-3xl p-4 outline-none">
                    {sparkles.map(({className, delay}) => (
                        <span key={className} aria-hidden
                              className={cn('absolute animate-twinkle text-gold-light drop-shadow-[0_0_6px_rgba(255,220,120,0.9)]', className)}
                              style={{animationDelay: delay}}>✦</span>
                    ))}
                    <span aria-hidden className="absolute top-20 left-1/2 size-48 -translate-x-1/2 rounded-full bg-gold/15 blur-2xl transition-colors group-hover:bg-gold/30"/>
                    <GiftBox className={cn(
                        'relative w-56 transition-transform duration-300 group-hover:scale-105 group-focus-visible:scale-105',
                        phase === 'opening' ? 'animate-shake' : 'animate-wiggle',
                    )}/>
                    <span className="candy-stripes rounded-full px-7 py-3 font-semibold text-white shadow-button ring-2 ring-gold/70 [text-shadow:0_1px_2px_rgb(0_0_0/0.45)] group-hover:animate-candy">
                        {phase === 'opening' ? '¡Abriendo…!' : 'Toca para abrir'}
                    </span>
                    <span className="text-sm text-snow/70 text-on-sky">Asegúrate de que nadie está mirando 👀</span>
                </button>
            )}

            <GameSummary details={{...details, singleCircle: false}}/>

            {phase === 'open' && (
                <Card className="flex animate-fade-in flex-col gap-3 bg-[linear-gradient(transparent_0_31px,rgb(198_40_40/0.12)_31px_32px)] bg-size-[100%_32px]">
                    <h3 className="flex items-center gap-2 font-display text-2xl text-secondary">
                        <Mail className="size-5" aria-hidden/> La carta de {receiver.name}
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
