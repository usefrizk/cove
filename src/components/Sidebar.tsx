import { NavLink } from "react-router-dom";
import { Bookmark, Newspaper, Settings, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { cn } from "../utils/format";
import Avatar from "./Avatar";

const items = [
  { label: "Feed", to: "/", icon: Newspaper, end: true },
  { label: "My Posts", to: "/profile", icon: Sparkles, end: true },
  { label: "Saved", to: "/profile?tab=saved", icon: Bookmark, end: false },
  { label: "Settings", to: "/profile?tab=settings", icon: Settings, end: false },
];

export default function Sidebar() {
  const { user } = useAuth();

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-3xl border border-stone-200/70 bg-white shadow-soft">
        <div className="h-20 bg-linear-to-br from-ember-100 via-amber-50 to-paper" />

        <div className="-mt-8 px-4 pb-4">
          <Avatar
            src={user?.photo}
            name={user?.name}
            size={64}
            ring
            className="ring-4"
          />

          <p className="mt-2 truncate text-base font-semibold text-stone-900">
            {user?.name || "Cove member"}
          </p>
          <p className="truncate text-sm text-stone-500">
            @{user?.username || "username"}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2 text-center">
            <div className="rounded-2xl bg-stone-50 py-2">
              <p className="text-sm font-semibold text-stone-900">
                {user?.followingCount ?? 0}
              </p>
              <p className="text-[11px] font-semibold tracking-wide text-stone-500 uppercase">
                Following
              </p>
            </div>

            <div className="rounded-2xl bg-stone-50 py-2">
              <p className="text-sm font-semibold text-stone-900">
                {user?.followersCount ?? 0}
              </p>
              <p className="text-[11px] font-semibold tracking-wide text-stone-500 uppercase">
                Followers
              </p>
            </div>
          </div>
        </div>
      </div>

      <nav className="rounded-3xl border border-stone-200/70 bg-white p-2 shadow-soft">
        {items.map((item) => (
          <NavLink
            key={item.label}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                "flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-bold transition",
                isActive
                  ? "bg-ember-50 text-ember-700"
                  : "text-stone-600 hover:bg-stone-50 hover:text-stone-900",
              )
            }
          >
            <item.icon size={19} />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="rounded-3xl border border-stone-200/70 bg-white p-4 shadow-soft">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-ember-500" />
          <p className="font-display text-base font-semibold text-ink">cove</p>
        </div>
        <p className="mt-2 text-xs leading-5 text-stone-500">
          A calm place to share what you are building, comment on other people's
          work and follow the ones you learn from.
        </p>
      </div>
    </div>
  );
}
