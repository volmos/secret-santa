'use client';

import {useState, useTransition} from "react";
import {Check, Copy, Smartphone, X} from "lucide-react";
import {getPersonalLink} from "@/app/actions";
import Button from "@/components/Button";
import {isError} from "@/lib/result";
import {cn} from "@/lib/tailwindUtil";

/**
 * Shows, on demand, the member's personal link and its QR code, so they can open the game as
 * themselves on another device (or recover it if they change phone).
 */
export default function PersonalLink({gameId, className}: { gameId: string, className?: string }) {
    const [link, setLink] = useState<{ url: string, qrSvg: string }>();
    const [error, setError] = useState<string>();
    const [copied, setCopied] = useState(false);
    const [isPending, startTransition] = useTransition();

    const open = () => startTransition(async () => {
        const result = await getPersonalLink(gameId);
        if (isError(result)) {
            setError(result.errorMessage);
        } else {
            setLink(result.data);
        }
    });

    const copy = async () => {
        if (!link) return;
        await navigator.clipboard.writeText(link.url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (!link) {
        return (
            <div className={cn('flex flex-col items-center gap-1', className)}>
                <Button variant="ghost" size="sm" onClick={open} loading={isPending}>
                    <Smartphone className="size-4" aria-hidden/> Abrir en otro dispositivo
                </Button>
                {error && <p role="alert" className="text-sm text-secondary">{error}</p>}
            </div>
        );
    }

    return (
        <div className={cn('relative flex animate-fade-in flex-col items-center gap-4 rounded-3xl border-2 border-dashed border-primary/25 p-5 text-center', className)}>
            <button type="button" onClick={() => setLink(undefined)} aria-label="Cerrar"
                    className="absolute top-3 right-3 cursor-pointer rounded-full p-1.5 text-ink/50 hover:bg-ink/5 hover:text-ink">
                <X className="size-4"/>
            </button>
            <div>
                <h3 className="font-display text-xl text-primary">Tu enlace personal</h3>
                <p className="mx-auto mt-1 max-w-xs text-sm text-ink/70">
                    Escanéalo o ábrelo en tu otro móvil u ordenador para entrar como tú. <strong className="text-secondary">No lo compartas</strong>: quien lo abra verá tu resultado.
                </p>
            </div>
            <div
                className="size-44 rounded-2xl bg-white p-2 shadow-card ring-1 ring-ink/5 [&>svg]:size-full"
                role="img"
                aria-label="Código QR de tu enlace personal"
                dangerouslySetInnerHTML={{__html: link.qrSvg}}
            />
            <Button size="sm" variant={copied ? 'primary' : 'secondary'} onClick={copy}>
                {copied ? <><Check className="size-4" aria-hidden/> ¡Copiado!</> : <><Copy className="size-4" aria-hidden/> Copiar enlace</>}
            </Button>
        </div>
    );
}
