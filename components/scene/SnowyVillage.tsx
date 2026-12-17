/** Pine tree whose base is at (x, y). */
function Tree({x, y, h, fill = '#1f4a3c', star = false}: { x: number, y: number, h: number, fill?: string, star?: boolean }) {
    const w = h * 0.6;
    const tiers = [
        {top: 0, bottom: 0.42, width: 0.5},
        {top: 0.22, bottom: 0.68, width: 0.78},
        {top: 0.45, bottom: 0.92, width: 1},
    ];
    return (
        <g>
            <rect x={x - w * 0.06} y={y - h * 0.1} width={w * 0.12} height={h * 0.12} fill="#4a2f22"/>
            {tiers.map(({top, bottom, width}, i) => {
                const tipY = y - h + top * h;
                const baseY = y - h + bottom * h;
                const half = (width * w) / 2;
                const snowY = tipY + (baseY - tipY) * 0.38;
                return (
                    <g key={i}>
                        <polygon points={`${x},${tipY} ${x - half},${baseY} ${x + half},${baseY}`} fill={fill}/>
                        <polygon points={`${x},${tipY} ${x - half * 0.4},${snowY} ${x - half * 0.15},${snowY - 2} ${x + half * 0.1},${snowY + 1} ${x + half * 0.4},${snowY}`} fill="#ffffff" opacity="0.92"/>
                        <path d={`M${x - half} ${baseY} Q${x - half * 0.5} ${baseY - 4} ${x} ${baseY} T${x + half} ${baseY}`} stroke="#ffffff" strokeWidth="3" fill="none" opacity="0.85"/>
                    </g>
                );
            })}
            {star && (
                <polygon
                    className="animate-twinkle"
                    transform={`translate(${x} ${y - h - 4}) scale(${h / 90})`}
                    points="0,-10 2.9,-3.1 9.5,-3.1 4.2,1.2 6.2,8 0,4 -6.2,8 -4.2,1.2 -9.5,-3.1 -2.9,-3.1"
                    fill="#ffd36b" filter="url(#glow)"/>
            )}
        </g>
    );
}

/** House whose bottom-left corner is at (x, y). */
function House({x, y, w, h, wall, roof}: { x: number, y: number, w: number, h: number, wall: string, roof: string }) {
    const top = y - h;
    const peak = top - h * 0.62;
    const windowSize = Math.min(w, h) * 0.24;
    return (
        <g>
            <rect x={x + w * 0.66} y={peak + h * 0.12} width={w * 0.12} height={h * 0.45} fill="#5b3a2e"/>
            <rect x={x + w * 0.64} y={peak + h * 0.08} width={w * 0.16} height={5} rx={2} fill="#ffffff"/>
            <rect x={x} y={top} width={w} height={h} fill={wall}/>
            <polygon points={`${x - 8},${top + 2} ${x + w / 2},${peak} ${x + w + 8},${top + 2}`} fill={roof}/>
            <polygon points={`${x - 11},${top + 1} ${x + w / 2},${peak - 6} ${x + w + 11},${top + 1} ${x + w + 4},${top + 5} ${x + w / 2},${peak + 6} ${x - 4},${top + 5}`} fill="#ffffff"/>
            <g filter="url(#glow)">
                <rect className="animate-twinkle [animation-duration:7s]" x={x + w * 0.14} y={top + h * 0.22} width={windowSize} height={windowSize} rx={2} fill="#ffd36b"/>
                <rect x={x + w * 0.86 - windowSize} y={top + h * 0.22} width={windowSize} height={windowSize} rx={2} fill="#ffc94a"/>
            </g>
            <rect x={x + w / 2 - w * 0.1} y={y - h * 0.42} width={w * 0.2} height={h * 0.42} rx={3} fill="#3b2418"/>
            <path d={`M${x - 4} ${y} h${w + 8}`} stroke="#ffffff" strokeWidth="4" strokeLinecap="round"/>
        </g>
    );
}

/** Snowman whose base is at (x, y). */
function Snowman({x, y}: { x: number, y: number }) {
    return (
        <g>
            <path d={`M${x - 10} ${y - 38} L${x - 26} ${y - 48} M${x - 22} ${y - 45} L${x - 25} ${y - 52} M${x + 10} ${y - 38} L${x + 25} ${y - 46}`}
                  stroke="#4a2f22" strokeWidth="2.5" strokeLinecap="round"/>
            <circle cx={x} cy={y - 14} r="16" fill="#ffffff"/>
            <circle cx={x} cy={y - 36} r="11.5" fill="#ffffff"/>
            <circle cx={x} cy={y - 53} r="8.5" fill="#ffffff"/>
            <path d={`M${x - 14} ${y - 6} A16 16 0 0 0 ${x + 14} ${y - 6}`} fill="#c7d7ea" opacity="0.7"/>
            <rect x={x - 8} y={y - 72} width="16" height="11" rx="1.5" fill="#1d2430"/>
            <rect x={x - 12} y={y - 62} width="24" height="3" rx="1.5" fill="#1d2430"/>
            <rect x={x - 8} y={y - 65} width="16" height="3" fill="#c62828"/>
            <path d={`M${x - 9} ${y - 46} Q${x} ${y - 42} ${x + 9} ${y - 46} L${x + 9} ${y - 42} Q${x} ${y - 38} ${x - 9} ${y - 42} Z`} fill="#c62828"/>
            <path d={`M${x + 4} ${y - 44} L${x + 8} ${y - 32} L${x + 11} ${y - 33} L${x + 8} ${y - 44} Z`} fill="#a51f1f"/>
            <circle cx={x - 3} cy={y - 55} r="1.3" fill="#1d2430"/>
            <circle cx={x + 3} cy={y - 55} r="1.3" fill="#1d2430"/>
            <path d={`M${x} ${y - 52} L${x + 9} ${y - 50.5} L${x} ${y - 50} Z`} fill="#f28c28"/>
            {[30, 24, 17].map(dy => <circle key={dy} cx={x} cy={y - dy - 4} r="1.4" fill="#1d2430"/>)}
        </g>
    );
}

/** Wrapped present whose bottom-left corner is at (x, y). */
function Present({x, y, w, h, fill}: { x: number, y: number, w: number, h: number, fill: string }) {
    return (
        <g>
            <rect x={x} y={y - h} width={w} height={h} rx="1.5" fill={fill}/>
            <rect x={x + w / 2 - 1.5} y={y - h} width="3" height={h} fill="#f2c14e"/>
            <rect x={x} y={y - h * 0.6} width={w} height="2.5" fill="#f2c14e"/>
            <path d={`M${x + w / 2} ${y - h} q-5 -6 -6 -1 q1 3 6 1 q5 -6 6 -1 q-1 3 -6 1`} fill="none" stroke="#f2c14e" strokeWidth="1.6"/>
        </g>
    );
}

/**
 * Snowy village at the bottom of every page: houses with lit windows, a starred tree with presents and a snowman.
 * The scene is wider than any screen and anchored to the bottom centre, so phones see the village
 * and desktops also get the forest at both sides.
 */
export default function SnowyVillage() {
    return (
        <footer className="relative z-10 mt-16 select-none">
            <svg viewBox="0 0 1440 320" preserveAspectRatio="xMidYMax slice" aria-hidden className="block h-[210px] w-full sm:h-[260px]">
                <defs>
                    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation="3.5" result="blur"/>
                        <feMerge>
                            <feMergeNode in="blur"/>
                            <feMergeNode in="SourceGraphic"/>
                        </feMerge>
                    </filter>
                    <linearGradient id="far-snow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#a9c0dc"/>
                        <stop offset="1" stopColor="#8aa6c8"/>
                    </linearGradient>
                    <linearGradient id="mid-snow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#e6eef8"/>
                        <stop offset="1" stopColor="#c7d7ea"/>
                    </linearGradient>
                </defs>

                {/* Far hills and forest */}
                <path d="M0 190 C180 150 380 175 560 160 C760 140 960 120 1160 158 C1300 182 1390 168 1440 172 L1440 320 L0 320 Z" fill="url(#far-snow)"/>
                {[60, 140, 230, 330, 1010, 1090, 1180, 1270, 1360].map((x, i) => (
                    <Tree key={x} x={x} y={182 - (i % 3) * 6} h={46 + (i % 3) * 10} fill="#1d3c3a"/>
                ))}

                {/* Village */}
                <path d="M0 238 C240 205 470 214 720 204 C960 194 1200 214 1440 206 L1440 320 L0 320 Z" fill="url(#mid-snow)"/>
                <Tree x={520} y={222} h={70} fill="#24503f"/>
                <House x={540} y={218} w={78} h={52} wall="#8c3b2f" roof="#5a2620"/>
                <Tree x={655} y={214} h={96} fill="#1f4a3c" star/>
                <Present x={622} y={216} w={16} h={12} fill="#c62828"/>
                <Present x={664} y={216} w={13} h={10} fill="#2f5fb3"/>
                <Present x={678} y={217} w={11} h={14} fill="#2c7a3f"/>
                <House x={700} y={212} w={96} h={64} wall="#2f5d50" roof="#1f3d35"/>
                <House x={822} y={214} w={70} h={48} wall="#b0773f" roof="#6b4426"/>
                <Tree x={925} y={216} h={78} fill="#24503f"/>
                <Tree x={965} y={220} h={56} fill="#1f4a3c"/>
                {[200, 290, 1150, 1250].map((x, i) => (
                    <Tree key={x} x={x} y={232 - (i % 2) * 8} h={88 + (i % 2) * 14} fill="#1f4a3c"/>
                ))}

                <Snowman x={484} y={232}/>

                {/* Near snow */}
                <path d="M0 278 C260 252 520 270 720 262 C930 254 1170 272 1440 256 L1440 320 L0 320 Z" fill="#ffffff"/>
                {[40, 110, 1330, 1400].map((x, i) => (
                    <Tree key={x} x={x} y={286} h={130 + (i % 2) * 20} fill="#17382f"/>
                ))}
            </svg>
            <div className="bg-white pt-2 pb-5 text-center">
                <p className="relative text-xs font-semibold tracking-[0.25em] text-night/50 uppercase">
                    Víctor Olmos © {new Date().getFullYear()}
                </p>
            </div>
        </footer>
    );
}
