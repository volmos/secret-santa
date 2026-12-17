const COLORS = ['#ff4d4d', '#ffd166', '#4ade80', '#60a5fa', '#f472b6', '#ffb347'];
const SEGMENTS = 24;

/** A garland of blinking bulbs hanging across the top of the page. */
export default function ChristmasLights() {
    return (
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-20 flex h-12 justify-center overflow-hidden">
            {Array.from({length: SEGMENTS}, (_, i) => {
                const color = COLORS[i % COLORS.length];
                return (
                    <div key={i} className="relative h-12 w-[92px] shrink-0">
                        <svg viewBox="0 0 92 48" className="absolute inset-0 size-full" preserveAspectRatio="none">
                            <path d="M0 4 Q46 30 92 4" fill="none" stroke="#1c2b1f" strokeWidth="2"/>
                        </svg>
                        <span className="absolute top-[15px] left-1/2 flex -translate-x-1/2 flex-col items-center"
                              style={{rotate: `${(i % 3 - 1) * 8}deg`}}>
                            <span className="h-2 w-2.5 rounded-sm bg-[#3a3f3a]"/>
                            <span
                                className="h-5 w-3.5 animate-bulb rounded-[50%_50%_50%_50%/40%_40%_60%_60%]"
                                style={{
                                    color,
                                    background: `radial-gradient(circle at 35% 30%, #fff 0 12%, ${color} 45%)`,
                                    animationDelay: `${-(i * 0.37) % 3}s`,
                                    animationDuration: `${2.4 + (i % 4) * 0.4}s`,
                                }}/>
                        </span>
                    </div>
                );
            })}
        </div>
    );
}
