import StarField from "@/components/scene/StarField";
import FlyingSleigh from "@/components/scene/FlyingSleigh";

/** Fixed winter-night backdrop: gradient sky, a soft aurora, twinkling stars and the moon. */
export default function NightSky() {
    return (
        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_120%_80%_at_50%_0%,#21497c_0%,#0b1d3a_55%,#060f22_100%)]"/>

            {/* Aurora */}
            <div className="absolute -top-1/4 left-[-20%] h-[60vh] w-[90vw] animate-aurora rounded-full bg-[#2f9c7a]/20 blur-[90px]"/>
            <div className="absolute -top-1/5 right-[-25%] h-[50vh] w-[70vw] animate-aurora rounded-full bg-[#3a6fd8]/20 blur-[100px] [animation-delay:-9s]"/>

            {/* Stars: two layers twinkling out of phase */}
            <StarField seed={7} tile={420} count={70} className="absolute inset-0 animate-twinkle opacity-90"/>
            <StarField seed={42} tile={300} count={30} className="absolute inset-0 animate-twinkle opacity-70 [animation-delay:-2s] [animation-duration:6s]"/>

            {/* Moon */}
            <div className="absolute top-[27vh] -right-10 size-24 rounded-full sm:top-[14vh] sm:right-[6%] sm:size-28 bg-[radial-gradient(circle_at_35%_35%,#fffbea_0%,#f4e9c8_55%,#d8c99e_100%)] shadow-[0_0_60px_18px_rgba(255,244,214,0.22),0_0_160px_60px_rgba(255,244,214,0.08)]">
                <span className="absolute top-[30%] left-[52%] size-[18%] rounded-full bg-[#d6c79c]/60"/>
                <span className="absolute top-[58%] left-[28%] size-[12%] rounded-full bg-[#d6c79c]/50"/>
                <span className="absolute top-[62%] left-[62%] size-[9%] rounded-full bg-[#d6c79c]/40"/>
            </div>

            <FlyingSleigh/>
        </div>
    );
}
