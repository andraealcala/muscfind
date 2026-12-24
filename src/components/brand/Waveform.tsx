import { cn } from "@/lib/utils";

const BAR_HEIGHTS = [
  10, 18, 28, 16, 40, 26, 54, 34, 48, 22, 62, 74, 42, 86, 58, 96, 68, 88, 52,
  100, 72, 60, 82, 46, 34, 66, 48, 30, 56, 40, 76, 84, 54, 68, 42, 58, 32, 46,
  24, 38, 20, 14, 28, 16, 12,
];

interface WaveformProps {
  className?: string;
  barClassName?: string;
  bars?: number;
  inverted?: boolean;
}

export function Waveform({
  className,
  barClassName,
  bars = BAR_HEIGHTS.length,
  inverted = false,
}: WaveformProps) {
  const heights = BAR_HEIGHTS.slice(0, bars);
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-[3px] w-full",
        className
      )}
      aria-hidden="true"
    >
      {heights.map((h, i) => (
        <span
          key={i}
          style={{ height: `${h}%` }}
          className={cn(
            "w-[3px] min-w-[2px] rounded-full transition-transform duration-300",
            inverted ? "bg-[#2B124C]/80" : "bg-[#DFB6B2]",
            barClassName
          )}
        />
      ))}
    </div>
  );
}
