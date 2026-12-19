import api from "./api";
import type {
  IApiResponse,
  IBookmarkResult,
  IFollowResult,
  IPost,
  IProfileData,
  ISuggestion,
  IPagination,
} from "../types/postsType";

/** GET /users/profile-data - the signed-in user with counters. */
export async function getMyProfile(): Promise<IProfileData> {
  const { data } =
    await api.get<IApiResponse<IProfileData>>("/users/profile-data");

  return data.data;
}

/** GET /users/:id/profile - someone else's profile + follow state. */
export async function getUserProfile(userId: string): Promise<IProfileData> {
  const { data } = await api.get<IApiResponse<IProfileData>>(
    `/users/${userId}/profile`,
  );

  return data.data;
}

/** PUT /users/upload-photo (multipart field: photo) */
export async function uploadPhoto(
  photo: File,
): Promise<{ photo: string; postId?: string }> {
  const form = new FormData();
  form.append("photo", photo);

  const { data } = await api.put<
    IApiResponse<{ photo: string; postId?: string }>
  >("/users/upload-photo", form);

  return data.data;
}

/** PATCH /users/change-password - returns a fresh token. */
export async function changePassword(
  password: string,
  newPassword: string,
): Promise<{ token: string; tokenType: string; expiresIn: string }> {
  const { data } = await api.patch<
    IApiResponse<{ token: string; tokenType: string; expiresIn: string }>
  >("/users/change-password", { password, newPassword });

  return data.data;
}

/** GET /users/bookmarks */
export async function getBookmarks(
  page = 1,
  limit = 20,
): Promise<{ bookmarks: IPost[]; pagination?: IPagination }> {
  const { data } = await api.get<IApiResponse<{ bookmarks: IPost[] }>>(
    "/users/bookmarks",
    { params: { page, limit } },
  );

  return { bookmarks: data.data.bookmarks, pagination: data.meta?.pagination };
}

/** GET /users/suggestions - people you may want to follow. */
export async function getSuggestions(limit = 5): Promise<ISuggestion[]> {
  const { data } = await api.get<IApiResponse<{ suggestions: ISuggestion[] }>>(
    "/users/suggestions",
    { params: { limit } },
  );

  return data.data.suggestions;
}

/** PUT /users/:id/follow - follows or un-follows depending on the state. */
export async function followUser(userId: string): Promise<IFollowResult> {
  const { data } = await api.put<IApiResponse<IFollowResult>>(
    `/users/${userId}/follow`,
  );

  return data.data;
}

export type { IBookmarkResult };
