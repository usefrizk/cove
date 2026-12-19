import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  CornerDownRight,
  ImagePlus,
  Loader2,
  MessageCircle,
  Pencil,
  Send,
  ThumbsUp,
  Trash2,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  createComment,
  createReply,
  deleteComment,
  getComments,
  getReplies,
  likeComment,
  updateComment,
} from "../serives/CommentServies";
import { getApiError } from "../serives/api";
import type { IComment } from "../types/postsType";
import { useAuth } from "../context/AuthContext";
import { autoGrow, cn, plural, timeAgo } from "../utils/format";
import Avatar from "./Avatar";
import ConfirmDialog from "./ConfirmDialog";

interface CommentItemProps {
  comment: IComment;
  postId: string;
  currentUserId?: string;
  onChanged: (comment: IComment) => void;
  onDeleted: (id: string, replies: number) => void;
}

function CommentItem({
  comment,
  postId,
  currentUserId,
  onChanged,
  onDeleted,
}: CommentItemProps) {
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(comment.content);
  const [saving, setSaving] = useState(false);
  const [liked, setLiked] = useState(
    Boolean(currentUserId && comment.likes?.includes(currentUserId)),
  );
  const [likesCount, setLikesCount] = useState(
    comment.likesCount ?? comment.likes?.length ?? 0,
  );
  const [busyLike, setBusyLike] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [replies, setReplies] = useState<IComment[]>([]);
  const [repliesOpen, setRepliesOpen] = useState(false);
  const [loadingReplies, setLoadingReplies] = useState(false);
  const [repliesLoaded, setRepliesLoaded] = useState(false);
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [repliesCount, setRepliesCount] = useState(comment.repliesCount ?? 0);
  const [replyToDelete, setReplyToDelete] = useState<IComment | null>(null);
  const [deletingReply, setDeletingReply] = useState(false);

  const isOwner = Boolean(currentUserId && comment.commentCreator?._id === currentUserId);
  const editRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    setEditText(comment.content);
    setLikesCount(comment.likesCount ?? comment.likes?.length ?? 0);
    setLiked(Boolean(currentUserId && comment.likes?.includes(currentUserId)));
    setRepliesCount(comment.repliesCount ?? 0);
  }, [comment, currentUserId]);

  useEffect(() => {
    if (editing) requestAnimationFrame(() => autoGrow(editRef.current));
  }, [editing]);

  async function toggleLike() {
    if (busyLike) return;

    const next = !liked;
    setLiked(next);
    setLikesCount((count) => Math.max(0, count + (next ? 1 : -1)));

    try {
      setBusyLike(true);
      const result = await likeComment(postId, comment._id);
      setLiked(result.liked);
      setLikesCount(result.likesCount);
    } catch (error) {
      setLiked(!next);
      setLikesCount((count) => Math.max(0, count + (next ? -1 : 1)));
      toast.error(getApiError(error, "Could not update the like."));
    } finally {
      setBusyLike(false);
    }
  }

  async function saveEdit() {
    if (!editText.trim()) {
      toast.error("The comment cannot be empty.");
      return;
    }

    try {
      setSaving(true);
      const updated = await updateComment(postId, comment._id, editText.trim());
      onChanged({ ...comment, ...updated, content: updated.content ?? editText.trim() });
      setEditing(false);
      toast.success("Comment updated");
    } catch (error) {
      toast.error(getApiError(error, "Could not update this comment."));
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    try {
      setDeleting(true);
      await deleteComment(postId, comment._id);
      toast.success("Comment deleted");
      onDeleted(comment._id, repliesLoaded ? replies.length : repliesCount);
    } catch (error) {
      toast.error(getApiError(error, "Could not delete this comment."));
    } finally {
      setDeleting(false);
      setConfirming(false);
    }
  }

  async function removeReply() {
    if (!replyToDelete) return;

    try {
      setDeletingReply(true);
      await deleteComment(postId, replyToDelete._id);
      setReplies((list) => list.filter((item) => item._id !== replyToDelete._id));
      setRepliesCount((count) => Math.max(0, count - 1));
      toast.success("Reply deleted");
      setReplyToDelete(null);
    } catch (error) {
      toast.error(getApiError(error, "Could not delete this reply."));
    } finally {
      setDeletingReply(false);
    }
  }

  async function loadReplies() {
    if (repliesOpen) {
      setRepliesOpen(false);
      return;
    }

    try {
      setLoadingReplies(true);
      const result = await getReplies(postId, comment._id);
      setReplies(result.replies);
      setRepliesLoaded(true);
      setRepliesOpen(true);
    } catch (error) {
      toast.error(getApiError(error, "Could not load the replies."));
    } finally {
      setLoadingReplies(false);
    }
  }

  async function sendReply() {
    if (!replyText.trim()) return;

    try {
      setSendingReply(true);
      const reply = await createReply(postId, comment._id, replyText.trim());
      setReplies((list) => [...list, reply]);
      setRepliesOpen(true);
      setRepliesLoaded(true);
      setRepliesCount((count) => count + 1);
      setReplyText("");
      setReplyOpen(false);
      toast.success("Reply added");
    } catch (error) {
      toast.error(getApiError(error, "Could not send the reply."));
    } finally {
      setSendingReply(false);
    }
  }

  return (
    <div className="flex gap-2.5">
      <Link
        to={
          isOwner ? "/profile" : `/profile/${comment.commentCreator?._id}`
        }
        className="shrink-0"
      >
        <Avatar
          src={comment.commentCreator?.photo}
          name={comment.commentCreator?.name}
          size={36}
        />
      </Link>

      <div className="min-w-0 flex-1">
        <div className="rounded-2xl bg-stone-50 px-3.5 py-2.5">
          <div className="flex items-center gap-2">
            <Link
              to={isOwner ? "/profile" : `/profile/${comment.commentCreator?._id}`}
              className="truncate text-xs font-semibold text-stone-900 hover:text-ember-700"
            >
              {comment.commentCreator?.name}
            </Link>
            <span className="text-[11px] text-stone-400">
              {timeAgo(comment.createdAt)}
            </span>
          </div>

          {editing ? (
            <div className="mt-2 space-y-2">
              <textarea
                ref={editRef}
                value={editText}
                onChange={(event) => {
                  setEditText(event.target.value);
                  autoGrow(event.target);
                }}
                rows={2}
                className="w-full resize-none rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm leading-6 text-stone-800 outline-none focus:border-ember-300 focus:ring-4 focus:ring-ember-100"
              />

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={saveEdit}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-ember-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-ember-700 disabled:opacity-60"
                >
                  {saving && <Loader2 size={13} className="animate-spin" />}
                  Save
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    setEditText(comment.content);
                  }}
                  className="rounded-lg px-3 py-1.5 text-xs font-bold text-stone-500 transition hover:bg-stone-100"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            comment.content && (
              <p className="mt-1 text-sm leading-6 whitespace-pre-line text-stone-700">
                {comment.content}
              </p>
            )
          )}

          {comment.image && (
            <img
              src={comment.image}
              alt="Comment"
              loading="lazy"
              className="mt-2 max-h-56 rounded-xl border border-stone-200 object-cover"
            />
          )}
        </div>

        <div className="mt-1 flex flex-wrap items-center gap-3 px-1 text-[11px] font-bold text-stone-500">
          <button
            type="button"
            onClick={toggleLike}
            className={cn(
              "inline-flex items-center gap-1 transition hover:text-ember-700",
              liked && "text-ember-600",
            )}
          >
            <ThumbsUp size={13} fill={liked ? "currentColor" : "none"} />
            {likesCount > 0 ? likesCount : "Like"}
          </button>

          <button
            type="button"
            onClick={() => setReplyOpen((open) => !open)}
            className="inline-flex items-center gap-1 transition hover:text-ember-700"
          >
            <CornerDownRight size={13} />
            Reply
          </button>

          {repliesCount > 0 && (
            <button
              type="button"
              onClick={loadReplies}
              className="inline-flex items-center gap-1 text-ember-600 transition hover:text-ember-800"
            >
              {loadingReplies && <Loader2 size={12} className="animate-spin" />}
              {repliesOpen ? "Hide replies" : `View ${plural(repliesCount, "reply", "replies")}`}
            </button>
          )}

          {isOwner && !editing && (
            <>
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="inline-flex items-center gap-1 transition hover:text-ember-700"
              >
                <Pencil size={12} />
                Edit
              </button>

              <button
                type="button"
                onClick={() => setConfirming(true)}
                className="inline-flex items-center gap-1 transition hover:text-rose-600"
              >
                <Trash2 size={12} />
                Delete
              </button>
            </>
          )}
        </div>

        {replyOpen && (
          <div className="mt-2 flex items-start gap-2">
            <textarea
              value={replyText}
              onChange={(event) => {
                setReplyText(event.target.value);
                autoGrow(event.target);
              }}
              rows={1}
              placeholder={`Reply to ${comment.commentCreator?.name || "this comment"}`}
              className="min-h-9 w-full resize-none rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm leading-6 text-stone-800 outline-none focus:border-ember-300 focus:ring-4 focus:ring-ember-100"
            />

            <button
              type="button"
              onClick={sendReply}
              disabled={sendingReply || !replyText.trim()}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-ember-600 text-white transition hover:bg-ember-700 disabled:opacity-50"
              aria-label="Send reply"
            >
              {sendingReply ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Send size={15} />
              )}
            </button>
          </div>
        )}

        {repliesOpen && replies.length > 0 && (
          <div className="mt-3 space-y-3 border-l-2 border-stone-100 pl-3">
            {replies.map((reply) => (
              <div key={reply._id} className="flex gap-2">
                <Avatar
                  src={reply.commentCreator?.photo}
                  name={reply.commentCreator?.name}
                  size={28}
                />

                <div className="min-w-0 flex-1">
                  <div className="rounded-2xl bg-stone-50 px-3 py-2">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-xs font-semibold text-stone-900">
                        {reply.commentCreator?.name}
                      </p>
                      <span className="text-[11px] text-stone-400">
                        {timeAgo(reply.createdAt)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm leading-6 whitespace-pre-line text-stone-700">
                      {reply.content}
                    </p>
                  </div>

                  {reply.commentCreator?._id === currentUserId && (
                    <button
                      type="button"
                      onClick={() => setReplyToDelete(reply)}
                      className="mt-1 inline-flex items-center gap-1 px-1 text-[11px] font-bold text-stone-500 transition hover:text-rose-600"
                    >
                      <Trash2 size={11} />
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirming}
        title="Delete this comment?"
        message="The comment and its replies will be removed for everyone."
        loading={deleting}
        onConfirm={remove}
        onClose={() => setConfirming(false)}
      />

      <ConfirmDialog
        open={Boolean(replyToDelete)}
        title="Delete this reply?"
        message="The reply will be removed for everyone."
        loading={deletingReply}
        onConfirm={removeReply}
        onClose={() => setReplyToDelete(null)}
      />
    </div>
  );
}

interface CommentSectionProps {
  postId: string;
  commentsCount: number;
  onCountChange?: (count: number) => void;
  compact?: boolean;
}

export default function CommentSection({
  postId,
  commentsCount,
  onCountChange,
  compact = false,
}: CommentSectionProps) {
  const { user } = useAuth();
  const [comments, setComments] = useState<IComment[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [text, setText] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [sending, setSending] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [count, setCount] = useState(commentsCount);

  useEffect(() => setCount(commentsCount), [commentsCount]);

  const load = useCallback(
    async (nextPage: number) => {
      try {
        if (nextPage === 1) setLoading(true);
        else setLoadingMore(true);

        const result = await getComments(postId, nextPage, 10);
        setComments((current) =>
          nextPage === 1 ? result.comments : [...current, ...result.comments],
        );
        setPage(nextPage);
        setTotalPages(result.pagination?.numberOfPages || 1);
      } catch (error) {
        toast.error(getApiError(error, "Could not load the comments."));
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [postId],
  );

  useEffect(() => {
    void load(1);
  }, [load]);

  function updateCount(value: number) {
    setCount(value);
    onCountChange?.(value);
  }

  async function send() {
    if (!text.trim() && !image) return;

    try {
      setSending(true);
      const comment = await createComment(postId, text.trim(), image);
      setComments((current) => [comment, ...current]);
      updateCount(count + 1);
      setText("");
      setImage(null);
      setPreview("");
      if (textareaRef.current) textareaRef.current.style.height = "auto";
      toast.success("Comment added");
    } catch (error) {
      toast.error(getApiError(error, "Could not send the comment."));
    } finally {
      setSending(false);
    }
  }

  return (
    <div className={cn("space-y-4", compact && "space-y-3")}>
      <div className="flex items-center gap-2">
        <MessageCircle size={18} className="text-ember-600" />
        <h3 className="text-sm font-semibold text-stone-900">
          Comments
          <span className="ml-1.5 rounded-full bg-stone-100 px-2 py-0.5 text-xs font-semibold text-stone-600">
            {count}
          </span>
        </h3>
      </div>

      <div className="rounded-2xl border border-stone-200 bg-white p-3">
        <div className="flex gap-2.5">
          <Avatar src={user?.photo} name={user?.name} size={36} />

          <div className="min-w-0 flex-1">
            <textarea
              ref={textareaRef}
              value={text}
              onChange={(event) => {
                setText(event.target.value);
                autoGrow(event.target);
              }}
              rows={1}
              placeholder="Write a comment..."
              className="w-full resize-none rounded-xl bg-stone-50 px-3.5 py-2.5 text-sm leading-6 text-stone-800 outline-none transition placeholder:text-stone-400 focus:bg-white focus:ring-2 focus:ring-ember-200"
            />

            {preview && (
              <div className="relative mt-2 w-fit">
                <img
                  src={preview}
                  alt="Comment attachment"
                  className="max-h-40 rounded-xl border border-stone-200"
                />
                <button
                  type="button"
                  onClick={() => {
                    setImage(null);
                    setPreview("");
                  }}
                  className="absolute -top-2 -right-2 grid h-6 w-6 place-items-center rounded-full bg-stone-900 text-white transition hover:bg-rose-500"
                  aria-label="Remove image"
                >
                  <X size={12} />
                </button>
              </div>
            )}

            <div className="mt-2 flex items-center justify-between">
              <label className="flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-bold text-stone-500 transition hover:bg-stone-50 hover:text-ember-700">
                <ImagePlus size={15} />
                Photo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (!file) return;
                    setImage(file);
                    setPreview(URL.createObjectURL(file));
                  }}
                />
              </label>

              <button
                type="button"
                onClick={send}
                disabled={sending || (!text.trim() && !image)}
                className="inline-flex items-center gap-2 rounded-xl bg-ember-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-ember-700 disabled:opacity-50"
              >
                {sending ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Send size={14} />
                )}
                Comment
              </button>
            </div>
          </div>
        </div>
      </div>

      {loading && (
        <div className="space-y-3">
          {[0, 1].map((row) => (
            <div key={row} className="flex gap-2.5">
              <div className="skeleton h-9 w-9 rounded-full" />
              <div className="flex-1 space-y-2 rounded-2xl bg-stone-50 p-3">
                <div className="skeleton h-3 w-24 rounded-full" />
                <div className="skeleton h-3 w-2/3 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && comments.length === 0 && (
        <p className="rounded-2xl bg-stone-50 px-4 py-6 text-center text-sm text-stone-500">
          No comments yet. Be the first to comment.
        </p>
      )}

      <div className="space-y-4">
        {comments.map((comment) => (
          <CommentItem
            key={comment._id}
            comment={comment}
            postId={postId}
            currentUserId={user?._id}
            onChanged={(updated) =>
              setComments((list) =>
                list.map((item) =>
                  item._id === updated._id ? { ...item, ...updated } : item,
                ),
              )
            }
            onDeleted={(id, removedReplies) => {
              setComments((list) => list.filter((item) => item._id !== id));
              updateCount(Math.max(0, count - 1 - removedReplies));
            }}
          />
        ))}
      </div>

      {page < totalPages && (
        <button
          type="button"
          onClick={() => void load(page + 1)}
          disabled={loadingMore}
          className="w-full rounded-2xl border border-stone-200 py-2.5 text-sm font-bold text-stone-600 transition hover:border-ember-200 hover:text-ember-700 disabled:opacity-60"
        >
          {loadingMore ? "Loading..." : "Load more comments"}
        </button>
      )}
    </div>
  );
}
