import Link from "next/link";
import Card from "@/components/Card";

export default function LateArrival() {
    return (
        <Card className="flex animate-fade-in flex-col items-center gap-4 text-center">
            <span className="text-6xl" aria-hidden>🛷</span>
            <h2 className="font-display text-3xl text-primary">¡Este trineo ya salió!</h2>
            <p className="text-ink/70">
                El sorteo ya se ha hecho. Si te habías apuntado, abre el enlace en el mismo móvil y navegador que usaste
                para apuntarte.
            </p>
            <Link href="/" className="font-semibold text-secondary underline underline-offset-4 hover:text-secondary-dark">
                Organizar otro sorteo
            </Link>
        </Card>
    );
}
