'use client';

import {useEffect, useRef} from "react";

interface Flake {
    x: number;
    y: number;
    radius: number;
    speed: number;
    phase: number;
    sway: number;
    opacity: number;
}

/**
 * Lightweight canvas snowfall behind the content. Static when the user prefers reduced motion,
 * and it naturally pauses in background tabs (requestAnimationFrame).
 */
export default function Snowfall() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const context = canvas?.getContext('2d');
        if (!canvas || !context) {
            return;
        }
        const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        let width = 0;
        let height = 0;
        let flakes: Flake[] = [];

        const makeFlake = (anywhere: boolean): Flake => ({
            x: Math.random() * width,
            y: anywhere ? Math.random() * height : -6,
            radius: 0.7 + Math.random() ** 2 * 2.8,
            speed: 0.35 + Math.random() * 0.9,
            phase: Math.random() * Math.PI * 2,
            sway: 0.2 + Math.random() * 0.8,
            opacity: 0.35 + Math.random() * 0.6,
        });

        const resize = () => {
            const widthChanged = window.innerWidth !== width;
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width * dpr;
            canvas.height = height * dpr;
            context.setTransform(dpr, 0, 0, dpr, 0, 0);
            // Mobile browsers resize the height while scrolling: only re-seed when the width changes.
            if (widthChanged) {
                const count = Math.min(200, Math.round((width * height) / 8000));
                flakes = Array.from({length: count}, () => makeFlake(true));
            }
        };

        let frame = 0;
        let last = performance.now();
        const draw = (now: number) => {
            const step = Math.min(50, now - last) / 16.67;
            last = now;
            context.clearRect(0, 0, width, height);
            context.fillStyle = '#ffffff';
            for (const flake of flakes) {
                if (!reduceMotion) {
                    flake.y += flake.speed * (0.6 + flake.radius * 0.35) * step;
                    flake.phase += 0.012 * step;
                    flake.x += Math.sin(flake.phase) * flake.sway * 0.5 * step;
                    if (flake.y > height + 6) Object.assign(flake, makeFlake(false));
                    if (flake.x > width + 6) flake.x = -6;
                    if (flake.x < -6) flake.x = width + 6;
                }
                context.globalAlpha = flake.opacity;
                context.beginPath();
                context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
                context.fill();
            }
            if (!reduceMotion) {
                frame = requestAnimationFrame(draw);
            }
        };

        resize();
        window.addEventListener('resize', resize);
        frame = requestAnimationFrame(draw);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('resize', resize);
        };
    }, []);

    return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-0 size-full"/>;
}
