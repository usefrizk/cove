import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  BellOff,
  CheckCheck,
  Heart,
  MessageCircle,
  Share2,
  UserPlus,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../serives/NotificationServies";
import { getApiError } from "../serives/api";
import type { INotification } from "../types/postsType";
import { cn, timeAgo } from "../utils/format";
import Avatar from "../components/Avatar";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";

const typeMeta: Record<
  string,
  { text: string; icon: typeof Heart; tone: string }
> = {
  like_post: { text: "liked your post", icon: Heart, tone: "bg-rose-50 text-rose-500" },
  comment_post: {
    text: "commented on your post",
    icon: MessageCircle,
    tone: "bg-ember-50 text-ember-600",
  },
  reply_comment: {
    text: "replied to your comment",
    icon: MessageCircle,
    tone: "bg-ember-50 text-ember-600",
  },
  follow: {
    text: "started following you",
    icon: UserPlus,
    tone: "bg-emerald-50 text-emerald-600",
  },
  share_post: {
    text: "shared your post",
    icon: Share2,
    tone: "bg-amber-50 text-amber-600",
  },
};

function describe(type: string) {
  if (typeMeta[type]) return typeMeta[type];

  // the API uses both "follow" and "follow_user" style names
  if (type.includes("follow")) return typeMeta.follow;
  if (type.includes("reply")) return typeMeta.reply_comment;
  if (type.includes("comment")) return typeMeta.comment_post;
  if (type.includes("like")) return typeMeta.like_post;
  if (type.includes("share")) return typeMeta.share_post;

  return {
    text: type.replaceAll("_", " "),
    icon: Bell,
    tone: "bg-stone-100 text-stone-500",
  };
}

export default function Nitification() {
  const navigate = useNavigate();
  const [items, setItems] = useState<INotification[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [markingAll, setMarkingAll] = useState(false);

  const load = useCallback(async (nextPage: number) => {
    try {
      setLoading(true);
      const result = await getNotifications(nextPage, 10);
      setItems((current) =>
        nextPage === 1 ? result.notifications : [...current, ...result.notifications],
      );
      setPage(nextPage);
      setTotalPages(result.pagination?.numberOfPages || 1);
    } catch (error) {
      toast.error(getApiError(error, "Could not load your notifications."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(1);
  }, [load]);

  async function open(notification: INotification) {
    if (!notification.isRead) {
      try {
        await markNotificationRead(notification._id);
        setItems((current) =>
          current.map((item) =>
            item._id === notification._id ? { ...item, isRead: true } : item,
          ),
        );
      } catch {
        // opening the target still makes sense if the read receipt fails
      }
    }

    if (notification.entityType === "post" && notification.entityId) {
      navigate(`/postDetails/${notification.entityId}`);
    }
  }

  async function markAll() {
    try {
      setMarkingAll(true);
      await markAllNotificationsRead();
      setItems((current) => current.map((item) => ({ ...item, isRead: true })));
      toast.success("All notifications marked as read");
    } catch (error) {
      toast.error(getApiError(error, "Could not mark them as read."));
    } finally {
      setMarkingAll(false);
    }
  }

  const unread = items.filter((item) => !item.isRead).length;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">
            Notifications
          </h1>
          <p className="text-sm text-stone-500">
            {unread > 0 ? `${unread} unread` : "You are all caught up"}
          </p>
        </div>

        <button
          type="button"
          onClick={markAll}
          disabled={markingAll || unread === 0}
          className="ml-auto inline-flex items-center gap-2 rounded-xl border border-stone-200/70 bg-white px-3.5 py-2 text-sm font-bold text-stone-600 shadow-soft transition hover:text-ember-700 disabled:opacity-50"
        >
          <CheckCheck size={15} />
          Mark all read
        </button>
      </div>

      {loading && <Loader label="Loading notifications..." />}

      {!loading && items.length === 0 && (
        <EmptyState
          icon={BellOff}
          title="No notifications yet"
          description="Likes, comments and new followers will show up here."
        />
      )}

      <div className="overflow-hidden rounded-3xl border border-stone-200/70 bg-white shadow-soft">
        {items.map((item) => {
          const meta = describe(item.type);
          const Icon = meta.icon;

          return (
            <button
              key={item._id}
              type="button"
              onClick={() => void open(item)}
              className={cn(
                "flex w-full items-start gap-3 border-b border-stone-100 px-4 py-3.5 text-left transition last:border-0 hover:bg-stone-50",
                !item.isRead && "bg-ember-50/40",
              )}
            >
              <div className="relative shrink-0">
                <Avatar
                  src={item.actor?.photo}
                  name={item.actor?.name}
                  size={42}
                />
                <span
                  className={cn(
                    "absolute -right-1 -bottom-1 grid h-5 w-5 place-items-center rounded-full ring-2 ring-white",
                    meta.tone,
                  )}
                >
                  <Icon size={11} />
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm leading-6 text-stone-700">
                  <span className="font-semibold text-stone-900">
                    {item.actor?.name}
                  </span>{" "}
                  {meta.text}
                </p>

                {item.entity?.body && (
                  <p className="mt-0.5 line-clamp-1 text-xs text-stone-400">
                    {item.entity.body}
                  </p>
                )}

                <p className="mt-0.5 text-[11px] font-semibold text-stone-400">
                  {timeAgo(item.createdAt)}
                </p>
              </div>

              {!item.isRead && (
                <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-ember-600" />
              )}
            </button>
          );
        })}
      </div>

      {!loading && page < totalPages && (
        <button
          type="button"
          onClick={() => void load(page + 1)}
          className="w-full rounded-2xl border border-stone-200/70 bg-white py-3 text-sm font-semibold text-stone-600 shadow-soft transition hover:text-ember-700"
        >
          Load more
        </button>
      )}
    </div>
  );
}
