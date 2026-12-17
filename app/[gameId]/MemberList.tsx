import {Crown, Mail} from "lucide-react";
import type {PublicMember} from "@/context/application/GameRetriever";
import Avatar from "@/components/Avatar";
import Card from "@/components/Card";
import RemoveMemberButton from "@/app/[gameId]/RemoveMemberButton";
import {cn} from "@/lib/tailwindUtil";

export default function MemberList({members, myName, removableIn}: {
    members: PublicMember[],
    myName?: string,
    /** Game id, when the viewer is the owner and can remove people. */
    removableIn?: string,
}) {
    // Show myself first, then everybody else in joining order.
    const sorted = [...members].sort((a, b) => Number(b.name === myName) - Number(a.name === myName));
    return (
        <Card role="region" aria-labelledby="members-title">
            <h2 id="members-title" className="mb-4 flex items-center justify-between">
                <span className="font-display text-2xl text-primary">Participantes</span>
                <span className="rounded-full bg-linear-to-b from-gold-light to-gold px-3 py-0.5 text-sm font-bold text-night ring-1 ring-gold-dark/40">{members.length}</span>
            </h2>
            <ul className="grid gap-2 sm:grid-cols-2">
                {sorted.map((member, i) => {
                    const isMe = member.name === myName;
                    const avoided = member.membersToAvoid.map(name => name === myName ? 'ti' : name);
                    return (
                        <li key={member.name}
                            style={{animationDelay: `${Math.min(i, 10) * 40}ms`}}
                            className={cn(
                                'flex animate-fade-in items-center gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-ink/5',
                                isMe && 'bg-gold-light/25 ring-2 ring-gold',
                            )}>
                            <Avatar name={member.name}/>
                            <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5">
                                    <span className="truncate font-semibold text-ink">{member.name}</span>
                                    {isMe && <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-white uppercase">Tú</span>}
                                    {member.isOwner && (
                                        <span title="Organiza el sorteo" className="text-gold-dark">
                                            <Crown className="size-4" aria-label="Organiza"/>
                                        </span>
                                    )}
                                    {member.hasWishes && (
                                        <span title="Ha escrito su carta a Papá Noel" className="text-secondary/70">
                                            <Mail className="size-4" aria-label="Carta escrita"/>
                                        </span>
                                    )}
                                </div>
                                {avoided.length > 0 && (
                                    <p className="truncate text-xs text-secondary/90">No le regala a {avoided.join(', ')}</p>
                                )}
                            </div>
                            {removableIn && !member.isOwner && <RemoveMemberButton gameId={removableIn} name={member.name}/>}
                        </li>
                    );
                })}
            </ul>
        </Card>
    );
}
