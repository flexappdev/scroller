import { Dices } from "lucide-react";

/** The dice: the same icon as Random. */
export default function Logo({ size = 36 }: { size?: number }) {
  return (
    <span aria-hidden className="flex shrink-0 items-center justify-center rounded-xl" style={{ width: size, height: size, background: "var(--brand)", color: "#fff" }}>
      <Dices style={{ width: size * 0.6, height: size * 0.6 }} strokeWidth={2.1} />
    </span>
  );
}
