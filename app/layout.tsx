import type {Metadata, Viewport} from "next";
import localFont from "next/font/local";
import Link from "next/link";
import {ReactNode} from "react";
import NightSky from "@/components/scene/NightSky";
import Snowfall from "@/components/scene/Snowfall";
import ChristmasLights from "@/components/scene/ChristmasLights";
import HangingOrnaments from "@/components/scene/HangingOrnaments";
import SnowyVillage from "@/components/scene/SnowyVillage";
import "./globals.css";

const montserrat = localFont({
    src: "./fonts/Montserrat-VariableFont_wght.ttf",
    variable: "--font-montserrat",
    weight: "100 900",
});
const yeseva = localFont({
    src: "./fonts/YesevaOne-Regular.ttf",
    variable: "--font-yeseva",
    weight: "400",
});

export const metadata: Metadata = {
    title: {default: "Amigo invisible", template: "%s · Amigo invisible"},
    description: "Organiza el amigo invisible de la familia en un minuto: crea el sorteo, comparte el enlace y que cada uno descubra a quién le regala.",
    openGraph: {
        title: "Amigo invisible",
        description: "Crea el sorteo, comparte el enlace y descubre a quién le regalas.",
        locale: "es_ES",
        type: "website",
    },
};

export const viewport: Viewport = {
    themeColor: "#0b1d3a",
    colorScheme: "dark",
};

export default function RootLayout({children}: Readonly<{ children: ReactNode }>) {
    return (
        <html lang="es" className={`${montserrat.variable} ${yeseva.variable}`}>
        <body className="relative min-h-dvh overflow-x-hidden font-sans">
        <NightSky/>
        <Snowfall/>
        <div className="relative z-10 flex min-h-dvh flex-col">
            <header className="relative pt-9">
                <ChristmasLights/>
                <HangingOrnaments/>
                <div className="relative z-20 mx-auto max-w-xl px-2 pt-28 sm:pt-32">
                    <Link href="/" className="block text-center">
                        <span className="inline-block animate-shimmer font-display text-[2.9rem] leading-tight text-gold-foil drop-shadow-[0_2px_14px_rgba(242,193,78,0.35)] min-[400px]:text-[3.25rem] sm:text-7xl">
                            Amigo invisible
                        </span>
                    </Link>
                    <p className="mt-1 text-center text-xs font-semibold tracking-[0.35em] text-gold-light/70 uppercase text-on-sky">
                        ✦ Navidad en familia ✦
                    </p>
                </div>
            </header>
            <div className="mx-auto flex w-full max-w-xl flex-1 flex-col px-4 pt-8 sm:px-6">
                {children}
            </div>
            <SnowyVillage/>
        </div>
        </body>
        </html>
    );
}
