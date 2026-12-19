import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Loader2, Search, UserPlus, Users } from "lucide-react";
import toast from "react-hot-toast";
import { followUser, getSuggestions } from "../serives/UserServies";
import { getApiError } from "../serives/api";
import type { ISuggestion } from "../types/postsType";
import { cn } from "../utils/format";
import Avatar from "./Avatar";

export default function SuggestionsSidebar() {
  const [people, setPeople] = useState<ISuggestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [following, setFollowing] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let alive = true;

    getSuggestions(8)
      .then((list) => {
        if (alive) setPeople(list);
      })
      .catch(() => {
        if (alive) setPeople([]);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, []);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return people;

    return people.filter(
      (person) =>
        person.name?.toLowerCase().includes(term) ||
        person.username?.toLowerCase().includes(term),
    );
  }, [people, query]);

  async function toggleFollow(person: ISuggestion) {
    try {
      setPendingId(person._id);
      const result = await followUser(person._id);
      setFollowing((state) => ({ ...state, [person._id]: result.following }));
      toast.success(
        result.following ? `You follow ${person.name}` : `Unfollowed ${person.name}`,
      );
    } catch (error) {
      toast.error(getApiError(error, "Could not update this follow."));
    } finally {
      setPendingId(null);
    }
  }

  return (
    <div className="rounded-3xl border border-stone-200/70 bg-white p-4 shadow-soft">
      <div className="mb-4 flex items-center gap-2">
        <Users size={18} className="text-ember-600" />
        <h2 className="flex-1 text-sm font-semibold tracking-wide text-stone-900 uppercase">
          Suggested friends
        </h2>
        <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs font-semibold text-stone-600">
          {people.length}
        </span>
      </div>

      <div className="relative mb-4">
        <Search
          size={16}
          className="absolute top-1/2 left-3 -transtone-y-1/2 text-stone-400"
        />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search friends..."
          className="w-full rounded-2xl border border-stone-200 bg-stone-50 py-2.5 pr-3 pl-9 text-sm text-stone-700 outline-none transition placeholder:text-stone-400 focus:border-ember-300 focus:bg-white focus:ring-4 focus:ring-ember-100"
        />
      </div>

      {loading && (
        <div className="space-y-3">
          {[0, 1, 2].map((row) => (
            <div
              key={row}
              className="flex items-center gap-3 rounded-2xl border border-stone-100 p-3"
            >
              <div className="skeleton h-10 w-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-3 w-24 rounded-full" />
                <div className="skeleton h-3 w-16 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && visible.length === 0 && (
        <p className="rounded-2xl bg-stone-50 px-3 py-6 text-center text-sm text-stone-500">
          No suggestions right now.
        </p>
      )}

      <div className="space-y-2.5">
        {visible.map((person) => {
          const isFollowing = Boolean(following[person._id]);

          return (
            <div
              key={person._id}
              className="flex items-center gap-2.5 rounded-2xl border border-stone-100 p-2.5 transition hover:border-ember-100 hover:bg-ember-50/40"
            >
              <Link to={`/profile/${person._id}`} className="shrink-0">
                <Avatar src={person.photo} name={person.name} size={36} />
              </Link>

              <div className="min-w-0 flex-1">
                <Link
                  to={`/profile/${person._id}`}
                  className="block truncate text-sm font-bold text-stone-900 hover:text-ember-700"
                >
                  {person.name}
                </Link>
                <p className="truncate text-[11px] text-stone-400">
                  @{person.username}
                </p>
              </div>

              <button
                type="button"
                onClick={() => toggleFollow(person)}
                disabled={pendingId === person._id}
                aria-label={isFollowing ? `Unfollow ${person.name}` : `Follow ${person.name}`}
                className={cn(
                  "grid h-8 w-8 shrink-0 place-items-center rounded-full transition disabled:opacity-60",
                  isFollowing
                    ? "bg-stone-100 text-stone-500 hover:bg-stone-200"
                    : "bg-ember-50 text-ember-700 hover:bg-ember-100",
                )}
              >
                {pendingId === person._id ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : isFollowing ? (
                  <Check size={14} />
                ) : (
                  <UserPlus size={14} />
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
