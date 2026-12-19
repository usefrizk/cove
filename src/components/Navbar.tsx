import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Bell,
  Bookmark,
  ChevronDown,
  House,
  LogOut,
  Settings,
  User,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getUnreadCount } from "../serives/NotificationServies";
import { cn } from "../utils/format";
import Avatar from "./Avatar";
import Logo from "./Logo";

const links = [
  { to: "/", label: "Feed", icon: House },
  { to: "/profile", label: "Profile", icon: User },
  { to: "/Notifications", label: "Notifications", icon: Bell },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [unread, setUnread] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let alive = true;

    getUnreadCount()
      .then((count) => {
        if (alive) setUnread(count);
      })
      .catch(() => {
        if (alive) setUnread(0);
      });

    return () => {
      alive = false;
    };
  }, [location.pathname]);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    }

    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-stone-300/50 bg-paper/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4">
          <Logo className="hidden sm:flex" />
          <Logo showWordmark={false} className="sm:hidden" />

          <nav className="mx-auto hidden items-center gap-1 rounded-2xl bg-stone-200/50 p-1.5 md:flex">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                className={({ isActive }) =>
                  cn(
                    "relative flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition",
                    isActive
                      ? "bg-white text-ink shadow-sm"
                      : "text-stone-500 hover:text-stone-800",
                  )
                }
              >
                <link.icon size={18} />
                {link.label}
                {link.label === "Notifications" && unread > 0 && (
                  <span className="grid h-5 min-w-5 place-items-center rounded-full bg-ember-600 px-1 text-[11px] font-semibold text-white">
                    {unread > 9 ? "9+" : unread}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="relative ml-auto md:ml-0" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              className="flex items-center gap-2 rounded-full border border-stone-200 bg-white py-1 pr-2 pl-1 transition hover:border-ember-200 hover:shadow-sm"
            >
              <Avatar src={user?.photo} name={user?.name} size={34} />
              <span className="hidden max-w-28 truncate text-sm font-bold text-stone-700 lg:block">
                {user?.name?.split(" ")[0] || "Account"}
              </span>
              <ChevronDown
                size={16}
                className={cn(
                  "text-stone-400 transition",
                  menuOpen && "rotate-180",
                )}
              />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-64 animate-pop overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-pop">
                <div className="flex items-center gap-3 border-b border-stone-100 px-4 py-3">
                  <Avatar src={user?.photo} name={user?.name} size={42} />

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-stone-900">
                      {user?.name || "Cove member"}
                    </p>
                    <p className="truncate text-xs text-stone-500">
                      @{user?.username || "username"}
                    </p>
                  </div>
                </div>

                <div className="p-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate("/profile");
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-50"
                  >
                    <User size={17} className="text-stone-400" />
                    My profile
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate("/profile?tab=saved");
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-50"
                  >
                    <Bookmark size={17} className="text-stone-400" />
                    Saved posts
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate("/profile?tab=settings");
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-50"
                  >
                    <Settings size={17} className="text-stone-400" />
                    Settings
                  </button>

                  <button
                    type="button"
                    onClick={logout}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
                  >
                    <LogOut size={17} />
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile bottom navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-stone-200 bg-white/95 backdrop-blur-xl md:hidden">
        <div className="flex items-stretch justify-around">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/"}
              className={({ isActive }) =>
                cn(
                  "relative flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-bold transition",
                  isActive ? "text-ember-600" : "text-stone-400",
                )
              }
            >
              <link.icon size={20} />
              {link.label === "Notifications" && unread > 0 && (
                <span className="absolute top-1.5 right-1/2 grid h-4 min-w-4 transtone-x-4 place-items-center rounded-full bg-ember-600 px-1 text-[10px] text-white">
                  {unread > 9 ? "9+" : unread}
                </span>
              )}
              {link.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  );
}
