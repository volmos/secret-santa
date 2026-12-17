'use client';

import {useEffect} from "react";
import Link from "next/link";
import {Hourglass, Pencil, UserX} from "lucide-react";
import type {RetrieveGameResponse} from "@/context/application/GameRetriever";
import {useGameUpdates, useLocalChangeNotifications} from "@/app/[gameId]/useGameUpdates";
import {rememberGame} from "@/lib/recentGames";
import {registerServiceWorker, subscribeToPush} from "@/lib/notifications";
import Card from "@/components/Card";
import JoinGame from "@/app/[gameId]/JoinGame";
import MemberList from "@/app/[gameId]/MemberList";
import ShareLink from "@/app/[gameId]/ShareLink";
import ResolvePanel from "@/app/[gameId]/ResolvePanel";
import Reveal from "@/app/[gameId]/Reveal";
import LateArrival from "@/app/[gameId]/LateArrival";
import NotificationsButton from "@/app/[gameId]/NotificationsButton";
import GameSummary from "@/app/[gameId]/GameSummary";
import WishesCard from "@/app/[gameId]/WishesCard";
import PersonalLink from "@/app/[gameId]/PersonalLink";

interface GameViewProps {
    gameId: string;
    game: RetrieveGameResponse;
    /** Fingerprint of `game`, to detect when it's stale. */
    fingerprint: string;
    pushPublicKey?: string;
}

export default function GameView({gameId, game, fingerprint, pushPublicKey}: GameViewProps) {
    const {me, members, details, isResolved, minMembers, maxMembersToAvoid} = game;
    const ownerName = members.find(m => m.isOwner)?.name ?? 'quien organiza';

    // After the draw only wishes can change, and only the giver cares: keep checking while there's a result to show.
    const watching = !isResolved || !!me;
    // Without Web Push, the page itself shows the notifications, so it keeps checking in the background.
    const localNotifications = watching && !pushPublicKey;
    useGameUpdates({gameId, fingerprint, enabled: watching, pollInBackground: localNotifications});
    useLocalChangeNotifications({memberNames: members.map(m => m.name), isResolved, myName: me?.name, enabled: localNotifications});

    useEffect(() => {
        void registerServiceWorker().then(() => {
            // Already allowed in this browser (e.g. for another game): subscribe to this one silently.
            if (me && pushPublicKey) {
                void subscribeToPush(gameId, pushPublicKey);
            }
        });
    }, [gameId, me, pushPublicKey]);

    useEffect(() => {
        if (me) {
            rememberGame({id: gameId, myName: me.name, title: details.title, members: members.length, resolved: isResolved});
        }
    }, [gameId, me, members.length, isResolved, details.title]);

    if (isResolved) {
        return me?.receiver
            ? <Reveal gameId={gameId} myName={me.name} myWishes={me.wishes} receiver={me.receiver} details={details}/>
            : <LateArrival/>;
    }

    if (!me) {
        return (
            <div className="flex animate-fade-in flex-col gap-8">
                <JoinGame gameId={gameId} ownerName={ownerName} title={details.title}/>
                <GameSummary details={details}/>
                <MemberList members={members}/>
            </div>
        );
    }

    return (
        <div className="flex animate-fade-in flex-col gap-6">
            <Card className="flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        {details.title && <p className="text-sm font-bold tracking-[0.2em] text-secondary uppercase">{details.title}</p>}
                        <h2 className="font-display text-3xl text-primary">¡Hola, {me.name}!</h2>
                        <p className="mt-1 text-ink/70">
                            {me.isOwner
                                ? 'Comparte el enlace con la familia. Cuando estéis todos, haz el sorteo.'
                                : <>Ya estás dentro. Ahora toca esperar a que <strong>{ownerName}</strong> haga el sorteo.</>}
                        </p>
                    </div>
                    <NotificationsButton gameId={gameId} pushPublicKey={pushPublicKey}/>
                </div>
                <GameSummary details={details}/>
                {me.isOwner && (
                    <Link href={`/${gameId}/details`}
                          className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-primary/70 hover:text-primary">
                        <Pencil className="size-4" aria-hidden/>
                        {details.title || details.budget || details.exchangeDate ? 'Editar datos del sorteo' : 'Añadir nombre, presupuesto o fecha'}
                    </Link>
                )}
                <ShareLink gameId={gameId} ownerName={ownerName}/>
            </Card>

            <MemberList members={members} myName={me.name} removableIn={me.isOwner ? gameId : undefined}/>

            {maxMembersToAvoid > 0 && (
                <Link href={`/${gameId}/config`}
                      className="flex items-center gap-3 rounded-3xl bg-[#0f2649]/85 p-4 text-snow ring-1 ring-white/15 backdrop-blur-md transition-colors hover:bg-[#163461]/90">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-gold-light ring-2 ring-gold/50"><UserX className="size-5" aria-hidden/></span>
                    <span className="flex-1">
                        <span className="block font-semibold text-gold-light">¿Hay alguien a quien no quieras regalar?</span>
                        <span className="block text-sm text-snow/70">
                            {me.membersToAvoid.length > 0
                                ? `Ahora mismo evitas a ${me.membersToAvoid.join(', ')}.`
                                : 'Tu pareja, alguien con quien compartes casa… Puedes excluirle.'}
                        </span>
                    </span>
                </Link>
            )}

            <WishesCard gameId={gameId} wishes={me.wishes}/>

            {me.isOwner ? (
                <ResolvePanel gameId={gameId} memberCount={members.length} minMembers={minMembers}/>
            ) : (
                <p className="flex items-center justify-center gap-2 text-center text-sm text-snow/70 text-on-sky">
                    <Hourglass className="size-4" aria-hidden/> Esperando al sorteo…
                </p>
            )}

            <PersonalLink gameId={gameId}/>
        </div>
    );
}
