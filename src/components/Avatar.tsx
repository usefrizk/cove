import { useState } from "react";
import { cn, initials } from "../utils/format";

interface AvatarProps {
  src?: string;
  name?: string;
  size?: number;
  className?: string;
  ring?: boolean;
}

/** Profile picture with a coloured initials fallback when the image fails. */
export default function Avatar({
  src,
  name,
  size = 44,
  className,
  ring = false,
}: AvatarProps) {
  const [broken, setBroken] = useState(false);
  const showImage = Boolean(src) && !broken;

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-linear-to-br from-ember-500 to-amber-400 font-semibold text-white select-none",
        ring && "ring-2 ring-white shadow-sm",
        className,
      )}
      style={{ width: size, height: size, fontSize: Math.round(size / 2.6) }}
    >
      {showImage ? (
        <img
          src={src}
          alt={name || "avatar"}
          onError={() => setBroken(true)}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      ) : (
        initials(name)
      )}
    </span>
  );
}
