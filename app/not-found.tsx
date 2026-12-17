import Link from "next/link";
import Card from "@/components/Card";

export default function NotFound() {
    return (
        <main className="flex flex-1 flex-col">
            <Card className="flex animate-fade-in flex-col items-center gap-4 text-center">
                <span className="text-6xl" aria-hidden>🧦</span>
                <h2 className="font-display text-3xl text-primary">Este calcetín está vacío</h2>
                <p className="text-ink/70">No encontramos ese sorteo. Revisa que el enlace esté completo.</p>
                <Link href="/" className="font-semibold text-secondary underline underline-offset-4 hover:text-secondary-dark">
                    Ir al inicio
                </Link>
            </Card>
        </main>
    );
}
