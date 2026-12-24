import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Waveform } from "./Waveform";

/**
 * Signature vivid green technical poster panel modeled directly after
 * the Login & Sign up frames in Initial reference.png.
 */
export function BrandPoster() {
  return (
    <div className="relative flex h-full min-h-[460px] flex-col justify-between overflow-hidden rounded-2xl bg-[#1DB954] p-7 text-[#0C100E] sm:p-10">
      {/* Subtle hairline scanline texture */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, #0C100E 0px, #0C100E 1px, transparent 1px, transparent 4px)",
        }}
        aria-hidden="true"
      />

      {/* Top technical eyebrow */}
      <div className="relative flex items-center justify-between gap-4 font-mono text-[11px] font-semibold uppercase tracking-[0.18em]">
        <span>{siteConfig.signalCode}</span>
        <span className="hidden sm:inline opacity-80">
          {siteConfig.name.toUpperCase()}
        </span>
      </div>

      {/* Main bold wordmark */}
      <div className="relative my-10">
        <Link href="/" className="block group focus:outline-none">
          <div className="text-[clamp(3.25rem,7vw,5.5rem)] font-bold leading-[0.88] tracking-[-0.06em] text-[#0C100E]">
            {siteConfig.wordmark}
          </div>
          <p className="mt-3 text-sm font-semibold tracking-tight text-[#0C100E]/90">
            {siteConfig.name}
          </p>
        </Link>
      </div>

      {/* Center Audio Signal Visualizer */}
      <div className="relative space-y-3">
        <div className="flex items-center justify-between font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0C100E]/85">
          <span>FIG. 01 / AUDIO SIGNAL STR</span>
          <span>48 KHZ</span>
        </div>

        <div className="relative flex h-28 items-center py-2">
          <Waveform inverted bars={42} className="h-full" />
        </div>

        <div className="flex items-center justify-between font-mono text-[11px] font-medium tracking-[0.12em] text-[#0C100E]/80">
          <span>00:00</span>
          <span>00:08</span>
          <span>00:16</span>
          <span>00:24</span>
        </div>
      </div>

      {/* Footer technical strip */}
      <div className="relative mt-10 border-t border-[#0C100E]/20 pt-4 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0C100E]/90">
        {siteConfig.posterFooter}
      </div>
    </div>
  );
}
