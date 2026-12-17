/** Small deterministic PRNG, so the server and the browser draw the same sky. */
function random(seed: number) {
    let state = seed;
    return () => {
        state = (state * 1664525 + 1013904223) % 4294967296;
        return state / 4294967296;
    };
}

interface Star {
    x: number;
    y: number;
    r: number;
    sparkle: boolean;
    gold: boolean;
}

function stars(seed: number, count: number, tile: number): Star[] {
    const next = random(seed);
    return Array.from({length: count}, () => ({
        x: next() * tile,
        y: next() * tile,
        r: 0.4 + next() ** 3 * 1.4,
        sparkle: next() < 0.08,
        gold: next() < 0.3,
    }));
}

const SPARKLE = 'M0 -1 L0.22 -0.22 L1 0 L0.22 0.22 L0 1 L-0.22 0.22 L-1 0 L-0.22 -0.22 Z';

/** A repeating tile of tiny stars and a few four-point sparkles. */
export default function StarField({seed, tile, count, className}: {
    seed: number,
    tile: number,
    count: number,
    className?: string,
}) {
    const id = `stars-${seed}`;
    return (
        <svg aria-hidden className={className} width="100%" height="100%">
            <defs>
                <pattern id={id} width={tile} height={tile} patternUnits="userSpaceOnUse">
                    {stars(seed, count, tile).map(({x, y, r, sparkle, gold}, i) => sparkle ? (
                        <path key={i} d={SPARKLE} fill={gold ? '#ffe9a8' : '#ffffff'}
                              transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(r * 5).toFixed(2)})`}/>
                    ) : (
                        <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={r.toFixed(2)} fill={gold ? '#ffe9a8' : '#ffffff'}/>
                    ))}
                </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#${id})`}/>
        </svg>
    );
}
