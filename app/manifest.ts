import type {MetadataRoute} from "next";

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: "Amigo invisible",
        short_name: "Amigo invisible",
        description: "Organiza el amigo invisible de la familia en un minuto.",
        start_url: "/",
        display: "standalone",
        background_color: "#060f22",
        theme_color: "#0b1d3a",
        lang: "es",
        icons: [
            {src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any"},
            {src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any"},
            {src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable"},
            {src: "/icons/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any"},
        ],
    };
}
