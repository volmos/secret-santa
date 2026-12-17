'use client';

import {useState, useSyncExternalStore} from "react";
import {Check, Copy, Share2} from "lucide-react";
import Button from "@/components/Button";

const noopSubscribe = () => () => {};

export default function ShareLink({gameId, ownerName}: { gameId: string, ownerName: string }) {
    const [copied, setCopied] = useState(false);
    const host = useSyncExternalStore(noopSubscribe, () => location.host, () => '');
    const canShare = useSyncExternalStore(noopSubscribe, () => typeof navigator.share === 'function', () => false);

    const url = () => `${location.origin}/${gameId}`;
    const text = `🎁 ¡Apúntate al amigo invisible de ${ownerName}!`;

    const copy = async () => {
        await navigator.clipboard.writeText(url());
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const share = async () => {
        try {
            await navigator.share({title: 'Amigo invisible', text, url: url()});
        } catch {
            // The user closed the share sheet.
        }
    };

    return (
        <div className="flex flex-col gap-2 rounded-2xl bg-cream/60 p-2 sm:flex-row sm:items-center">
            <code className="min-w-0 flex-1 truncate px-3 py-1 font-sans text-sm text-ink/60" title={`${host}/${gameId}`}>
                {host}/{gameId}
            </code>
            <div className="flex gap-2">
                <Button size="sm" variant={copied ? 'primary' : 'secondary'} onClick={copy} className="flex-1" aria-live="polite">
                    {copied ? <><Check className="size-4" aria-hidden/> ¡Copiado!</> : <><Copy className="size-4" aria-hidden/> Copiar</>}
                </Button>
                {canShare ? (
                    <Button size="sm" onClick={share} className="flex-1">
                        <Share2 className="size-4" aria-hidden/> Compartir
                    </Button>
                ) : (
                    <a href={`https://wa.me/?text=${encodeURIComponent(`${text} https://${host}/${gameId}`)}`}
                       target="_blank" rel="noopener noreferrer"
                       className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 text-sm font-semibold text-white shadow-button transition-colors hover:bg-[#1da851]">
                        WhatsApp
                    </a>
                )}
            </div>
        </div>
    );
}
