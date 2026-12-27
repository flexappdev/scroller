import { Dices } from "lucide-react";

/** The one loader for the whole site: the rolling dice, and words saying what is loading. */
export function Loader({ label, className = "" }: { label: string; className?: string }) {
  return (
    <span role="status" className={`inline-flex items-center gap-2 text-sm font-medium ${className}`}>
      <Dices aria-hidden className="dice-loading h-5 w-5 shrink-0" />
      <span className="truncate">{label}</span>
    </span>
  );
}

export function Lines({ widths = ["45%", "90%", "70%"] }: { widths?: string[] }) {
  return (
    <span aria-hidden className="block space-y-2 py-1">
      {widths.map((width, index) => <span key={index} className="wikai-skeleton block h-3 rounded" style={{ width }} />)}
    </span>
  );
}
