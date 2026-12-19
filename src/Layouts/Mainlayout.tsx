import { NavLink, Outlet } from "react-router-dom";
import Authstatic from "../components/Authstatic";
import { cn } from "../utils/format";

export default function Mainlayout() {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-ink p-12 lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -top-32 -left-24 h-80 w-80 rounded-full bg-ember-500/25 blur-3xl" />
        <div className="absolute -right-20 -bottom-24 h-96 w-96 rounded-full bg-moss-500/20 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10 backdrop-blur-sm">
            <svg viewBox="0 0 64 64" className="h-6 w-6" aria-hidden="true">
              <path
                d="M12 40c6.5-13 13-13 19.5 0S44.5 53 51 40"
                fill="none"
                stroke="#f2a03d"
                strokeWidth="6.5"
                strokeLinecap="round"
              />
              <circle cx="32" cy="22" r="4.5" fill="#e1502b" />
            </svg>
          </span>
          <span className="font-display text-2xl font-semibold text-white">
            cove
          </span>
        </div>

        <div className="relative">
          <Authstatic />
        </div>

        <p className="relative text-xs font-medium text-white/40">
          Cove · a small social space for people who build things.
        </p>
      </aside>

      <main className="flex min-h-screen flex-col items-center justify-center px-5 py-10 sm:px-8">
        <div className="mb-7 flex items-center gap-2.5 lg:hidden">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-ink shadow-lg shadow-ink/20">
            <svg viewBox="0 0 64 64" className="h-6 w-6" aria-hidden="true">
              <path
                d="M12 40c6.5-13 13-13 19.5 0S44.5 53 51 40"
                fill="none"
                stroke="#f2a03d"
                strokeWidth="6.5"
                strokeLinecap="round"
              />
              <circle cx="32" cy="22" r="4.5" fill="#e1502b" />
            </svg>
          </span>
          <span className="font-display text-2xl font-semibold text-ink">
            cove
          </span>
        </div>

        <div className="mb-6 flex w-full max-w-md rounded-2xl border border-stone-200/70 bg-white p-1.5 shadow-soft">
          <NavLink
            to="/login"
            className={({ isActive }) =>
              cn(
                "flex-1 rounded-xl py-2 text-center text-sm font-semibold transition",
                isActive
                  ? "bg-ink text-white shadow-sm"
                  : "text-stone-500 hover:text-ink",
              )
            }
          >
            Sign in
          </NavLink>

          <NavLink
            to="/register"
            className={({ isActive }) =>
              cn(
                "flex-1 rounded-xl py-2 text-center text-sm font-semibold transition",
                isActive
                  ? "bg-ink text-white shadow-sm"
                  : "text-stone-500 hover:text-ink",
              )
            }
          >
            Register
          </NavLink>
        </div>

        <Outlet />
      </main>
    </div>
  );
}
