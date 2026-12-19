import { Loader2 } from "lucide-react";
import { cn } from "../utils/format";

export default function Loader({
  className,
  label,
}: {
  className?: string;
  label?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-center gap-2 py-8 text-sm font-semibold text-stone-500",
        className,
      )}
    >
      <Loader2 size={18} className="animate-spin text-ember-600" />
      {label || "Loading..."}
    </div>
  );
}
