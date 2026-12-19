import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  Bookmark,
  CalendarDays,
  Camera,
  Check,
  FileText,
  Loader2,
  LogOut,
  Mail,
  Settings,
  ShieldCheck,
  UserPlus,
  UserRound,
  Users,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { followUser, getBookmarks, getMyProfile, getUserProfile, uploadPhoto } from "../serives/UserServies";
import { changePassword } from "../serives/UserServies";
import { userPosts } from "../serives/PostServies";
import { getApiError } from "../serives/api";
import type { IPost, IUser } from "../types/postsType";
import { cn, fullDate, plural } from "../utils/format";
import Avatar from "../components/Avatar";
import PostCard from "../components/PostCard";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";

const tabs = [
  { key: "posts", label: "Posts", icon: FileText },
  { key: "saved", label: "Saved", icon: Bookmark },
  { key: "about", label: "About", icon: UserRound },
  { key: "settings", label: "Settings", icon: Settings },
] as const;

type TabKey = (typeof tabs)[number]["key"];

const passwordSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/,
        "Use an uppercase letter, a lowercase letter, a number and a symbol",
      ),
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/,
        "Use an uppercase letter, a lowercase letter, a number and a symbol",
      ),
  })
  .refine((data) => data.password !== data.newPassword, {
    message: "The new password must be different",
    path: ["newPassword"],
  });

type PasswordForm = z.infer<typeof passwordSchema>;

export default function Profile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user: me, refreshUser, logout } = useAuth();

  const [profile, setProfile] = useState<IUser | null>(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [busyFollow, setBusyFollow] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [posts, setPosts] = useState<IPost[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [saved, setSaved] = useState<IPost[]>([]);
  const [loadingSaved, setLoadingSaved] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const isOwnProfile = !id || id === me?._id;
  const activeTab = (searchParams.get("tab") as TabKey) || "posts";

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
    mode: "all",
    defaultValues: { password: "", newPassword: "" },
  });

  const loadProfile = useCallback(async () => {
    try {
      setLoadingProfile(true);

      if (isOwnProfile) {
        const data = await getMyProfile();
        setProfile(data.user);
      } else if (id) {
        const data = await getUserProfile(id);
        setProfile(data.user);
        setIsFollowing(Boolean(data.isFollowing));
      }
    } catch (error) {
      toast.error(getApiError(error, "Could not load this profile."));
    } finally {
      setLoadingProfile(false);
    }
  }, [id, isOwnProfile]);

  const loadPosts = useCallback(
    async (nextPage: number) => {
      const userId = isOwnProfile ? me?._id : id;
      if (!userId) return;

      try {
        setLoadingPosts(nextPage === 1);
        const result = await userPosts(userId, nextPage, 10);
        setPosts((current) =>
          nextPage === 1 ? result.posts : [...current, ...result.posts],
        );
        setPage(nextPage);
        setTotalPages(result.pagination?.numberOfPages || 1);
      } catch (error) {
        toast.error(getApiError(error, "Could not load the posts."));
      } finally {
        setLoadingPosts(false);
      }
    },
    [id, isOwnProfile, me?._id],
  );

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  useEffect(() => {
    void loadPosts(1);
  }, [loadPosts]);

  useEffect(() => {
    if (activeTab !== "saved" || !isOwnProfile) return;

    let alive = true;
    setLoadingSaved(true);

    getBookmarks()
      .then((result) => {
        if (alive) setSaved(result.bookmarks);
      })
      .catch((error) => {
        if (alive) toast.error(getApiError(error, "Could not load your saved posts."));
      })
      .finally(() => {
        if (alive) setLoadingSaved(false);
      });

    return () => {
      alive = false;
    };
  }, [activeTab, isOwnProfile]);

  async function toggleFollow() {
    const targetId = id || profile?._id;
    if (!targetId) return;

    try {
      setBusyFollow(true);
      const result = await followUser(targetId);
      setIsFollowing(result.following);
      setProfile((current) =>
        current
          ? { ...current, followersCount: result.followersCount }
          : current,
      );
      toast.success(result.following ? "Following" : "Unfollowed");
    } catch (error) {
      toast.error(getApiError(error, "Could not update this follow."));
    } finally {
      setBusyFollow(false);
    }
  }

  async function onPickPhoto(file?: File) {
    if (!file) return;

    try {
      setUploading(true);
      const result = await uploadPhoto(file);
      setProfile((current) =>
        current ? { ...current, photo: result.photo } : current,
      );
      await refreshUser();
      toast.success("Profile photo updated");
    } catch (error) {
      toast.error(getApiError(error, "Could not upload the photo."));
    } finally {
      setUploading(false);
    }
  }

  async function onChangePassword(values: PasswordForm) {
    try {
      setSavingPassword(true);
      const result = await changePassword(values.password, values.newPassword);
      localStorage.setItem("UserToken", result.token);
      localStorage.setItem("TokenType", result.tokenType || "Bearer");
      reset();
      toast.success("Password changed");
    } catch (error) {
      toast.error(getApiError(error, "Could not change the password."));
    } finally {
      setSavingPassword(false);
    }
  }

  function goToTab(tab: TabKey) {
    setSearchParams(tab === "posts" ? {} : { tab });
  }

  const visibleTabs = tabs.filter((tab) =>
    isOwnProfile ? true : tab.key === "posts" || tab.key === "about",
  );

  if (loadingProfile) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="skeleton h-40 rounded-3xl" />
        <div className="skeleton h-24 rounded-3xl" />
        <Loader label="Loading profile..." />
      </div>
    );
  }

  if (!profile) {
    return (
      <EmptyState
        icon={UserRound}
        title="Profile not found"
        description="This account may have been removed."
        action={
          <button
            type="button"
            onClick={() => navigate("/")}
            className="rounded-xl bg-ember-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-ember-700"
          >
            Back to feed
          </button>
        }
      />
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <section className="overflow-hidden rounded-3xl border border-stone-200/70 bg-white shadow-soft">
        <div className="relative h-36 overflow-hidden bg-ink sm:h-44">
          <div className="absolute -top-20 -left-12 h-56 w-56 rounded-full bg-ember-500/40 blur-3xl" />
          <div className="absolute -right-12 -bottom-24 h-64 w-64 rounded-full bg-moss-500/30 blur-3xl" />
          <svg
            viewBox="0 0 720 80"
            preserveAspectRatio="none"
            className="absolute inset-x-0 bottom-0 h-14 w-full text-white/10"
            aria-hidden="true"
          >
            <path
              d="M0 46C90 14 180 74 270 46S450 14 540 46 690 70 720 44"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="M0 64C90 32 180 92 270 64S450 32 540 64 690 88 720 62"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            />
          </svg>
        </div>

        <div className="px-5 pb-5">
          <div className="-mt-12 flex flex-wrap items-end justify-between gap-3">
            <div className="relative">
              <Avatar
                src={profile.photo}
                name={profile.name}
                size={96}
                ring
                className="ring-4"
              />

              {isOwnProfile && (
                <>
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                    className="absolute right-0 bottom-0 grid h-8 w-8 place-items-center rounded-full bg-ember-600 text-white shadow-lg transition hover:bg-ember-700 disabled:opacity-60"
                    aria-label="Change profile photo"
                  >
                    {uploading ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (
                      <Camera size={15} />
                    )}
                  </button>

                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(event) => onPickPhoto(event.target.files?.[0])}
                  />
                </>
              )}
            </div>

            <div className="flex items-center gap-2">
              {isOwnProfile ? (
                <>
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-xl border border-stone-200 px-3.5 py-2 text-sm font-bold text-stone-600 transition hover:border-ember-200 hover:text-ember-700"
                  >
                    <Camera size={15} />
                    Change photo
                  </button>

                  <button
                    type="button"
                    onClick={() => goToTab("settings")}
                    className="inline-flex items-center gap-2 rounded-xl bg-ember-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-ember-700"
                  >
                    <Settings size={15} />
                    Settings
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={toggleFollow}
                  disabled={busyFollow}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition disabled:opacity-60",
                    isFollowing
                      ? "border border-stone-200 bg-white text-stone-600 hover:bg-stone-50"
                      : "bg-ember-600 text-white shadow-lg shadow-ember-600/20 hover:bg-ember-700",
                  )}
                >
                  {busyFollow ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : isFollowing ? (
                    <Check size={16} />
                  ) : (
                    <UserPlus size={16} />
                  )}
                  {isFollowing ? "Following" : "Follow"}
                </button>
              )}
            </div>
          </div>

          <div className="mt-4">
            <h1 className="font-display text-[1.95rem] leading-tight font-semibold text-ink">
              {profile.name}
            </h1>
            <p className="text-sm font-semibold text-stone-500">
              @{profile.username}
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-stone-500">
              {profile.createdAt && (
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays size={13} />
                  Joined {new Date(profile.createdAt).toLocaleDateString(undefined, {
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              )}

              {isOwnProfile && profile.email && (
                <span className="inline-flex items-center gap-1.5">
                  <Mail size={13} />
                  {profile.email}
                </span>
              )}
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-2xl bg-stone-50 px-3.5 py-2 text-xs font-bold text-stone-600">
                <FileText size={14} className="text-ember-600" />
                {plural(posts.length, "post")}
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-2xl bg-stone-50 px-3.5 py-2 text-xs font-bold text-stone-600">
                <Users size={14} className="text-ember-600" />
                {plural(profile.followersCount ?? 0, "follower")}
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-2xl bg-stone-50 px-3.5 py-2 text-xs font-bold text-stone-600">
                <UserPlus size={14} className="text-ember-600" />
                {profile.followingCount ?? 0} following
              </span>

              {isOwnProfile && (
                <span className="inline-flex items-center gap-1.5 rounded-2xl bg-stone-50 px-3.5 py-2 text-xs font-bold text-stone-600">
                  <Bookmark size={14} className="text-amber-500" />
                  {profile.bookmarksCount ?? saved.length} saved
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-1 rounded-2xl border border-stone-200/70 bg-white p-1.5 shadow-soft sm:flex">
        {visibleTabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => goToTab(tab.key)}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-[13px] font-semibold whitespace-nowrap transition sm:px-4 sm:text-sm",
              activeTab === tab.key
                ? "bg-ember-600 text-white shadow-sm"
                : "text-stone-500 hover:text-stone-800",
            )}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "posts" && (
        <div className="space-y-4">
          {loadingPosts && <Loader label="Loading posts..." />}

          {!loadingPosts && posts.length === 0 && (
            <EmptyState
              icon={FileText}
              title="No posts yet"
              description={
                isOwnProfile
                  ? "Share your first post from the feed."
                  : "This account has not posted anything yet."
              }
            />
          )}

          {posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              currentUserId={me?._id}
              onDeleted={(deletedId) =>
                setPosts((current) =>
                  current.filter((item) => item._id !== deletedId),
                )
              }
              onUpdated={(updated) =>
                setPosts((current) =>
                  current.map((item) =>
                    item._id === updated._id ? { ...item, ...updated } : item,
                  ),
                )
              }
            />
          ))}

          {!loadingPosts && page < totalPages && (
            <button
              type="button"
              onClick={() => void loadPosts(page + 1)}
              className="w-full rounded-2xl border border-stone-200/70 bg-white py-3 text-sm font-semibold text-stone-600 shadow-soft transition hover:text-ember-700"
            >
              Load more posts
            </button>
          )}
        </div>
      )}

      {activeTab === "saved" && (
        <div className="space-y-4">
          {loadingSaved && <Loader label="Loading saved posts..." />}

          {!loadingSaved && saved.length === 0 && (
            <EmptyState
              icon={Bookmark}
              title="Nothing saved yet"
              description="Tap the bookmark icon on any post to keep it here."
            />
          )}

          {saved.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              currentUserId={me?._id}
              onDeleted={(deletedId) =>
                setSaved((current) =>
                  current.filter((item) => item._id !== deletedId),
                )
              }
            />
          ))}
        </div>
      )}

      {activeTab === "about" && (
        <section className="space-y-2 rounded-3xl border border-stone-200/70 bg-white p-5 shadow-soft">
          <h2 className="mb-3 text-sm font-semibold tracking-wide text-stone-900 uppercase">
            About
          </h2>

          <Row label="Full name" value={profile.name} />
          <Row label="Username" value={`@${profile.username}`} />
          {isOwnProfile && <Row label="Email" value={profile.email || "-"} />}
          {profile.gender && (
            <Row
              label="Gender"
              value={profile.gender === "male" ? "Male" : "Female"}
            />
          )}
          {profile.dateOfBirth && (
            <Row
              label="Date of birth"
              value={new Date(profile.dateOfBirth).toLocaleDateString(undefined, {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            />
          )}
          {profile.createdAt && (
            <Row label="Joined" value={fullDate(profile.createdAt)} />
          )}
          <Row label="Followers" value={String(profile.followersCount ?? 0)} />
          <Row label="Following" value={String(profile.followingCount ?? 0)} />
        </section>
      )}

      {activeTab === "settings" && isOwnProfile && (
        <div className="space-y-4">
          <section className="rounded-3xl border border-stone-200/70 bg-white p-5 shadow-soft">
            <div className="mb-4 flex items-center gap-2">
              <ShieldCheck size={18} className="text-ember-600" />
              <h2 className="text-sm font-semibold tracking-wide text-stone-900 uppercase">
                Change password
              </h2>
            </div>

            <form
              className="space-y-3"
              onSubmit={handleSubmit(onChangePassword)}
            >
              <label className="block">
                <span className="mb-1 block text-xs font-bold text-stone-600">
                  Current password
                </span>
                <input
                  {...register("password")}
                  type="password"
                  autoComplete="current-password"
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-800 outline-none transition focus:border-ember-300 focus:bg-white focus:ring-4 focus:ring-ember-100"
                />
                {errors.password && (
                  <span className="mt-1 block text-xs font-semibold text-rose-600">
                    {errors.password.message}
                  </span>
                )}
              </label>

              <label className="block">
                <span className="mb-1 block text-xs font-bold text-stone-600">
                  New password
                </span>
                <input
                  {...register("newPassword")}
                  type="password"
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-800 outline-none transition focus:border-ember-300 focus:bg-white focus:ring-4 focus:ring-ember-100"
                />
                {errors.newPassword && (
                  <span className="mt-1 block text-xs font-semibold text-rose-600">
                    {errors.newPassword.message}
                  </span>
                )}
              </label>

              <button
                type="submit"
                disabled={savingPassword}
                className="inline-flex items-center gap-2 rounded-xl bg-ember-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-ember-700 disabled:opacity-60"
              >
                {savingPassword && <Loader2 size={16} className="animate-spin" />}
                Update password
              </button>
            </form>
          </section>

          <section className="flex items-center justify-between rounded-3xl border border-stone-200/70 bg-white p-5 shadow-soft">
            <div>
              <p className="text-sm font-semibold text-stone-900">Sign out</p>
              <p className="text-xs text-stone-500">
                You will need to sign in again on this device.
              </p>
            </div>

            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-200 px-4 py-2 text-sm font-bold text-rose-600 transition hover:bg-rose-50"
            >
              <LogOut size={15} />
              Sign out
            </button>
          </section>
        </div>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl px-3 py-2.5 text-sm transition hover:bg-stone-50">
      <span className="font-semibold text-stone-500">{label}</span>
      <span className="truncate font-bold text-stone-800">{value}</span>
    </div>
  );
}
