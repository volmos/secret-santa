import Bauble, {BAUBLE_COLORS, BaubleColors} from "@/components/scene/Bauble";
import {cn} from "@/lib/tailwindUtil";

type Pattern = 'plain' | 'band' | 'snowflake' | 'dots';

interface Ornament {
    left: string;
    string: number;
    size: number;
    colors: BaubleColors;
    pattern: Pattern;
    delay: string;
    /** Only on wider screens, to keep the title clear on phones. */
    wide?: boolean;
}

const ornaments: Ornament[] = [
    {left: '8%', string: 34, size: 46, colors: BAUBLE_COLORS.red, pattern: 'band', delay: '0s'},
    {left: '13%', string: 92, size: 40, colors: BAUBLE_COLORS.gold, pattern: 'snowflake', delay: '-1.2s', wide: true},
    {left: '20%', string: 70, size: 36, colors: BAUBLE_COLORS.blue, pattern: 'dots', delay: '-2.1s'},
    {left: '27%', string: 20, size: 34, colors: BAUBLE_COLORS.green, pattern: 'plain', delay: '-0.7s', wide: true},
    {left: '72%', string: 26, size: 34, colors: BAUBLE_COLORS.purple, pattern: 'dots', delay: '-1.6s', wide: true},
    {left: '79%', string: 76, size: 38, colors: BAUBLE_COLORS.green, pattern: 'snowflake', delay: '-0.4s'},
    {left: '86%', string: 100, size: 40, colors: BAUBLE_COLORS.silver, pattern: 'band', delay: '-2.6s', wide: true},
    {left: '92%', string: 40, size: 46, colors: BAUBLE_COLORS.gold, pattern: 'band', delay: '-1s'},
];

/** Baubles hanging from the garland at different heights, gently swinging. */
export default function HangingOrnaments() {
    return (
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-3 z-10 mx-auto h-48 max-w-3xl">
            {ornaments.map(({left, string, size, colors, pattern, delay, wide}) => (
                <div key={left}
                     className={cn('absolute top-0 flex origin-top -translate-x-1/2 animate-sway flex-col items-center', wide && 'hidden sm:flex')}
                     style={{left, animationDelay: delay}}>
                    <span className="w-px bg-linear-to-b from-[#1c2b1f] to-gold-dark/80" style={{height: string}}/>
                    <Bauble colors={colors} pattern={pattern} style={{width: size}}
                            className="-mt-0.5 drop-shadow-[0_8px_10px_rgba(0,0,0,0.45)]"/>
                </div>
            ))}

            {/* Tree-topper star in the middle */}
            <div className="absolute top-0 left-1/2 flex origin-top -translate-x-1/2 animate-sway flex-col items-center [animation-duration:6s]">
                <span className="h-5 w-px bg-[#1c2b1f]"/>
                <div className="relative">
                    <span className="absolute inset-0 m-auto size-24 -translate-y-1 animate-twinkle rounded-full bg-gold/35 blur-xl"/>
                    <svg viewBox="-50 -50 100 100" className="relative w-16 drop-shadow-[0_0_14px_rgba(255,214,107,0.8)]">
                        <defs>
                            <linearGradient id="topper-star" x1="0" y1="0" x2="1" y2="1">
                                <stop offset="0" stopColor="#fff6d6"/>
                                <stop offset="0.5" stopColor="#f2c14e"/>
                                <stop offset="1" stopColor="#b8862a"/>
                            </linearGradient>
                        </defs>
                        <polygon fill="url(#topper-star)" stroke="#fff3c4" strokeWidth="1.5" strokeLinejoin="round"
                                 points="0,-46 12,-15 45,-14 19,6 28,38 0,20 -28,38 -19,6 -45,-14 -12,-15"/>
                        <polygon fill="#ffffff" opacity="0.45" points="0,-46 12,-15 0,-8 -12,-15"/>
                    </svg>
                </div>
            </div>
        </div>
    );
}
