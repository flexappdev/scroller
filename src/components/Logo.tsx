import { Bot } from "lucide-react";

export function Logo({ size = 32 }: { size?: number }) {
  const inner = Math.round(size * 0.55);
  return (
    <span
      className="inline-flex items-center justify-center rounded-full shrink-0"
      style={{ height: size, width: size, backgroundColor: "#006699", color: "#faf9f5" }}
      aria-label="Scroller"
    >
      <Bot style={{ height: inner, width: inner }} strokeWidth={2.25} />
    </span>
  );
}
