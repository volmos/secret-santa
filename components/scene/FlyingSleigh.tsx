const REINDEER_X = [70, 100, 130];

function Reindeer({x}: { x: number }) {
    return (
        <g transform={`translate(${x} 0)`}>
            <ellipse cx="13" cy="20" rx="10" ry="4.5"/>
            <path d="M20 18 L25 9" strokeWidth="3.2"/>
            <ellipse cx="27.5" cy="8" rx="4" ry="2.4"/>
            <path d="M25 6 L23 0.5 M24 3 L20.5 2 M26.5 6 L29 0 M28 2.5 L31 1.5" strokeWidth="1.2"/>
            <path d="M20 22 L27 27 M17 23 L23 30 M6 22 L-1 26 M8 23 L1 29" strokeWidth="1.8"/>
            <path d="M3 18 L0 16" strokeWidth="1.6"/>
        </g>
    );
}

/** Santa's sleigh and reindeer crossing the sky from time to time, leaving a trail of sparkles. */
export default function FlyingSleigh() {
    return (
        <div aria-hidden className="absolute top-[22vh] left-0 animate-sleigh motion-reduce:hidden [animation-delay:-2s]">
            <svg viewBox="-60 -6 230 50" className="w-44 drop-shadow-[0_0_6px_rgba(255,226,150,0.7)] sm:w-56">
                <g fill="#ffe9a8" stroke="#ffe9a8" strokeLinecap="round" opacity="0.92">
                    {/* Sparkle trail */}
                    {[[-55, 30, 0.7], [-44, 24, 1], [-34, 33, 1.2], [-22, 27, 1.5], [-12, 34, 1.8]].map(([x, y, r]) => (
                        <circle key={x} cx={x} cy={y} r={r} stroke="none" opacity={0.3 + (x + 60) / 90}/>
                    ))}
                    {/* Sleigh */}
                    <path d="M2 36 Q6 42 16 42 H50 Q58 42 58 34" fill="none" strokeWidth="2"/>
                    <path d="M14 36 L14 40 M44 36 L44 40" strokeWidth="1.6"/>
                    <path d="M8 22 Q6 34 18 35 H50 Q56 35 56 26 L52 26 Q50 31 44 30 L22 30 Q14 30 14 22 Z" stroke="none"/>
                    {/* Santa and his sack */}
                    <ellipse cx="36" cy="22" rx="7" ry="7" stroke="none"/>
                    <circle cx="38" cy="12" r="4.2" stroke="none"/>
                    <path d="M35 9 L41 9 L45 4 Z" stroke="none"/>
                    <ellipse cx="22" cy="21" rx="8" ry="9" stroke="none"/>
                    {/* Reins */}
                    <path d="M44 22 Q90 30 150 18" fill="none" strokeWidth="0.8"/>
                    {REINDEER_X.map(x => <Reindeer key={x} x={x}/>)}
                </g>
            </svg>
        </div>
    );
}
