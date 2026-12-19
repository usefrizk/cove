import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Bookmark,
  Globe,
  Loader2,
  Lock,
  MessageCircle,
  Share2,
  ThumbsUp,
  Users,
} from "lucide-react";
import toast from "react-hot-toast";
import { singlePost, likePost, bookmarkPost, sharePost } from "../serives/PostServies";
import { getApiError } from "../serives/api";
import type { IPost } from "../types/postsType";
import { cn, plural, timeAgo } from "../utils/format";
import Avatar from "../components/Avatar";
import CommentSection from "../components/Comments";
import PostDetailsSkeleton from "../Skealton/PostDetailsSkeleton";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";
import { useAuth } from "../context/AuthContext";

const privacyMeta: Record<string, { label: string; icon: typeof Globe }> = {
  public: { label: "Public", icon: Globe },
  following: { label: "Followers", icon: Users },
  only_me: { label: "Only me", icon: Lock },
};

export default function PostDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [post, setPost] = useState<IPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyLike, setBusyLike] = useState(false);
  const [busyBookmark, setBusyBookmark] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareText, setShareText] = useState("");
  const [sharing, setSharing] = useState(false);

  const loadPost = useCallback(async () => {
    if (!id) return;

    try {
      setLoading(true);
      setError("");
      const result = await singlePost(id);
      setPost(result);
    } catch (err) {
      setError(getApiError(err, "Could not load this post."));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadPost();
  }, [loadPost]);

  async function toggleLike() {
    if (!post || busyLike) return;

    const liked = Boolean(user?._id && post.likes?.includes(user._id));

    try {
      setBusyLike(true);
      const result = await likePost(post._id);
      setPost((current) =>
        current
          ? {
              ...current,
              likesCount: result.likesCount,
              likes: result.liked
                ? [...(current.likes || []), user?._id || ""]
                : (current.likes || []).filter((item) => item !== user?._id),
            }
          : current,
      );
      if (result.liked === liked) {
        // nothing to reconcile
      }
    } catch (err) {
      toast.error(getApiError(err, "Could not update the like."));
    } finally {
      setBusyLike(false);
    }
  }

  async function toggleBookmark() {
    if (!post || busyBookmark) return;

    try {
      setBusyBookmark(true);
      const result = await bookmarkPost(post._id);
      setPost((current) =>
        current ? { ...current, bookmarked: result.bookmarked } : current,
      );
      toast.success(
        result.bookmarked ? "Saved to your bookmarks" : "Removed from bookmarks",
      );
    } catch (err) {
      toast.error(getApiError(err, "Could not update the bookmark."));
    } finally {
      setBusyBookmark(false);
    }
  }

  async function confirmShare() {
    if (!post) return;

    try {
      setSharing(true);
      await sharePost(post._id, shareText.trim() || undefined);
      setPost((current) =>
        current ? { ...current, sharesCount: current.sharesCount + 1 } : current,
      );
      toast.success("Post shared on your profile");
      setShareOpen(false);
      setShareText("");
    } catch (err) {
      const message = getApiError(err, "Could not share this post.");
      toast.error(
        message.toLowerCase().includes("already")
          ? "You already shared this post."
          : message,
      );
    } finally {
      setSharing(false);
    }
  }

  if (loading) return <PostDetailsSkeleton />;

  if (error || !post) {
    return (
      <div className="mx-auto max-w-3xl">
        <EmptyState
          icon={MessageCircle}
          title="Post not available"
          description={error || "This post may have been deleted."}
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
      </div>
    );
  }

  const liked = Boolean(user?._id && post.likes?.includes(user._id));
  const privacy = privacyMeta[post.privacy] || privacyMeta.public;
  const PrivacyIcon = privacy.icon;
  const heroImage = post.image || post.sharedPost?.image;
  const heroText = post.body || post.sharedPost?.body || "";

  return (
    <div className="mx-auto max-w-5xl">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-3 inline-flex items-center gap-2 rounded-xl border border-stone-200/70 bg-white px-3.5 py-2 text-sm font-bold text-stone-600 shadow-soft transition hover:text-ember-700"
      >
        <ArrowLeft size={16} />
        Back
      </button>

      <div className="overflow-hidden rounded-3xl border border-stone-200/70 bg-white shadow-card lg:flex lg:min-h-[72vh]">
        {/* Media / body pane */}
        <div
          className={cn(
            "relative flex min-h-72 items-center justify-center overflow-hidden lg:w-1/2",
            heroImage
              ? "bg-stone-950"
              : "bg-linear-to-br from-stone-900 via-stone-900 to-ember-900",
          )}
        >
          {heroImage ? (
            <img
              src={heroImage}
              alt="Post"
              className="max-h-[70vh] w-full object-contain"
            />
          ) : (
            <>
              <span className="pointer-events-none absolute top-4 left-6 text-8xl leading-none font-black text-white/10 select-none">
                &ldquo;
              </span>
              <p className="max-w-xl px-10 py-14 text-center text-xl leading-relaxed font-semibold whitespace-pre-line text-white/95">
                {heroText || "Shared post"}
              </p>
            </>
          )}
        </div>

        {/* Details pane */}
        <div className="flex min-w-0 flex-1 flex-col lg:max-h-[80vh] lg:w-1/2">
          <header className="flex items-start gap-3 border-b border-stone-100 p-4">
            <Link
              to={
                post.user?._id === user?._id
                  ? "/profile"
                  : `/profile/${post.user?._id}`
              }
            >
              <Avatar src={post.user?.photo} name={post.user?.name} size={44} ring />
            </Link>

            <div className="min-w-0 flex-1">
              <Link
                to={
                  post.user?._id === user?._id
                    ? "/profile"
                    : `/profile/${post.user?._id}`
                }
                className="block truncate text-sm font-semibold text-stone-900 hover:text-ember-700"
              >
                {post.user?.name}
              </Link>

              <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-stone-400">
                <span>@{post.user?.username}</span>
                <span>·</span>
                <span>{timeAgo(post.createdAt)}</span>
                <span>·</span>
                <PrivacyIcon size={12} />
                <span>{privacy.label}</span>
              </div>
            </div>
          </header>

          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {post.image && post.body && (
              <p className="text-[15px] leading-7 whitespace-pre-line text-stone-800">
                {post.body}
              </p>
            )}

            {post.sharedPost && (
              <div className="overflow-hidden rounded-2xl border border-stone-200 bg-stone-50/60">
                <div className="flex items-center gap-2 p-3">
                  <Avatar
                    src={post.sharedPost.user?.photo}
                    name={post.sharedPost.user?.name}
                    size={32}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-stone-900">
                      {post.sharedPost.user?.name}
                    </p>
                    <p className="truncate text-xs text-stone-400">
                      @{post.sharedPost.user?.username}
                    </p>
                  </div>
                </div>

                {post.sharedPost.body && (
                  <p className="px-3 pb-3 text-sm leading-6 text-stone-700">
                    {post.sharedPost.body}
                  </p>
                )}

                {post.sharedPost.image && (
                  <img
                    src={post.sharedPost.image}
                    alt="Shared post"
                    className="max-h-72 w-full object-cover"
                  />
                )}
              </div>
            )}

            <div className="flex items-center justify-between text-sm font-semibold text-stone-500">
              <span className="flex items-center gap-1.5">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-linear-to-br from-ember-500 to-amber-500">
                  <ThumbsUp size={11} className="text-white" fill="white" />
                </span>
                {plural(post.likesCount, "like")}
              </span>

              <span className="flex gap-3">
                <span>{plural(post.commentsCount, "comment")}</span>
                <span>{plural(post.sharesCount, "share")}</span>
              </span>
            </div>

            <div className="flex items-center gap-1 border-y border-stone-100 py-1.5">
              <button
                type="button"
                onClick={toggleLike}
                disabled={busyLike}
                className={cn(
                  "flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition",
                  liked
                    ? "text-ember-600 hover:bg-ember-50"
                    : "text-stone-600 hover:bg-stone-50",
                )}
              >
                {busyLike ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <ThumbsUp size={17} fill={liked ? "currentColor" : "none"} />
                )}
                {liked ? "Liked" : "Like"}
              </button>

              <button
                type="button"
                onClick={() => setShareOpen(true)}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold text-stone-600 transition hover:bg-stone-50"
              >
                <Share2 size={17} />
                Share
              </button>

              <button
                type="button"
                onClick={toggleBookmark}
                disabled={busyBookmark}
                className={cn(
                  "flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition",
                  post.bookmarked
                    ? "text-amber-500 hover:bg-amber-50"
                    : "text-stone-600 hover:bg-stone-50",
                )}
              >
                {busyBookmark ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Bookmark
                    size={17}
                    fill={post.bookmarked ? "currentColor" : "none"}
                  />
                )}
                Save
              </button>
            </div>

            <CommentSection
              postId={post._id}
              commentsCount={post.commentsCount}
              onCountChange={(count) =>
                setPost((current) =>
                  current ? { ...current, commentsCount: count } : current,
                )
              }
            />
          </div>
        </div>
      </div>

      <Modal
        open={shareOpen}
        title="Share this post"
        description="It will appear on your profile as a shared post."
        onClose={() => setShareOpen(false)}
        footer={
          <>
            <button
              type="button"
              onClick={() => setShareOpen(false)}
              className="rounded-xl px-4 py-2 text-sm font-bold text-stone-600 transition hover:bg-stone-100"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={confirmShare}
              disabled={sharing}
              className="inline-flex items-center gap-2 rounded-xl bg-ember-600 px-5 py-2 text-sm font-bold text-white transition hover:bg-ember-700 disabled:opacity-60"
            >
              {sharing && <Loader2 size={16} className="animate-spin" />}
              Share now
            </button>
          </>
        }
      >
        <textarea
          value={shareText}
          onChange={(event) => setShareText(event.target.value)}
          rows={3}
          placeholder="Say something about this post (optional)"
          className="w-full resize-none rounded-2xl border border-stone-200 bg-stone-50 px-3.5 py-3 text-sm leading-6 text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-ember-300 focus:bg-white focus:ring-4 focus:ring-ember-100"
        />
      </Modal>
    </div>
  );
}
