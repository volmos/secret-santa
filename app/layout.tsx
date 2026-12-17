import type {Metadata, Viewport} from "next";
import localFont from "next/font/local";
import Image from "next/image";
import Link from "next/link";
import {ReactNode} from "react";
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
    themeColor: "#2c5f2d",
};

export default function RootLayout({children}: Readonly<{ children: ReactNode }>) {
    return (
        <html lang="es" className={`${montserrat.variable} ${yeseva.variable}`}>
        <body className="font-sans">
        <div
            className="mx-auto flex min-h-dvh max-w-xl flex-col overflow-hidden bg-white shadow-2xl sm:my-6 sm:min-h-[calc(100dvh-3rem)] sm:rounded-[2rem]">
            <header>
                <Image src="/socks.svg" alt="" width={752} height={343} priority className="w-full select-none"/>
                <Link href="/" className="-mt-2 block text-center">
                    <span className="font-display text-[2.75rem] text-secondary min-[400px]:text-5xl sm:text-6xl">Amigo invisible</span>
                </Link>
            </header>
            <div className="flex flex-1 flex-col px-5 pt-6 pb-4 sm:px-8">
                {children}
            </div>
            <footer className="flex flex-col items-center pb-6">
                <Image src="/sled.svg" alt="" width={753} height={765} className="w-56 select-none"/>
                <p className="mt-2 text-xs font-semibold tracking-[0.2em] text-primary/70 uppercase">
                    Víctor Olmos © {new Date().getFullYear()}
                </p>
            </footer>
        </div>
        </body>
        </html>
    );
}
