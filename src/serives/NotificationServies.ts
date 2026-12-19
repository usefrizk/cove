import api from "./api";
import type {
  IApiResponse,
  INotification,
  IPagination,
  IUnreadCount,
} from "../types/postsType";

export interface INotificationsPage {
  notifications: INotification[];
  pagination?: IPagination;
}

/** GET /notifications */
export async function getNotifications(
  page = 1,
  limit = 10,
): Promise<INotificationsPage> {
  const { data } = await api.get<
    IApiResponse<{ notifications: INotification[] }>
  >("/notifications", { params: { page, limit, unread: false } });

  return {
    notifications: data.data.notifications,
    pagination: data.meta?.pagination,
  };
}

/** GET /notifications/unread-count */
export async function getUnreadCount(): Promise<number> {
  const { data } =
    await api.get<IApiResponse<IUnreadCount>>("/notifications/unread-count");

  return data.data.unreadCount;
}

/** PATCH /notifications/:id/read */
export async function markNotificationRead(id: string): Promise<void> {
  await api.patch(`/notifications/${id}/read`);
}

/** PATCH /notifications/read-all */
export async function markAllNotificationsRead(): Promise<void> {
  await api.patch("/notifications/read-all");
}
