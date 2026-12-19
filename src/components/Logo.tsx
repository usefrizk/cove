import { useId } from "react";
import { Link } from "react-router-dom";
import { cn } from "../utils/format";

interface LogoProps {
  to?: string;
  className?: string;
  showWordmark?: boolean;
  size?: "sm" | "md";
}

/** The Cove mark: a warm gradient wave inside a dark rounded tile. */
export default function Logo({
  to = "/",
  className,
  showWordmark = true,
  size = "md",
}: LogoProps) {
  const tile = size === "sm" ? "h-9 w-9 rounded-xl" : "h-10 w-10 rounded-2xl";
  const gradientId = useId().replace(/:/g, "");

  return (
    <Link to={to} className={cn("flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "grid shrink-0 place-items-center bg-ink shadow-lg shadow-ink/15",
          tile,
        )}
      >
        <svg
          viewBox="0 0 64 64"
          className={size === "sm" ? "h-5 w-5" : "h-6 w-6"}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#e1502b" />
              <stop offset="1" stopColor="#f2a03d" />
            </linearGradient>
          </defs>
          <path
            d="M12 40c6.5-13 13-13 19.5 0S44.5 53 51 40"
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <circle cx="32" cy="22" r="4.5" fill={`url(#${gradientId})`} />
        </svg>
      </span>

      {showWordmark && (
        <span className="font-display text-2xl leading-none font-semibold tracking-tight text-ink">
          cove
        </span>
      )}
    </Link>
  );
}
