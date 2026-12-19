import api from "./api";
import type {
  IApiResponse,
  IBookmarkResult,
  IComment,
  IPost,
  IPostLikeResult,
  IPostsData,
  IPagination,
} from "../types/postsType";

export interface IPostsPage {
  posts: IPost[];
  pagination?: IPagination;
}

/** GET /posts - every post on the platform, newest first. */
export default async function allPosts(
  page = 1,
  limit = 10,
): Promise<IPostsPage> {
  const { data } = await api.get<IApiResponse<IPostsData>>("/posts", {
    params: { page, limit },
  });

  return { posts: data.data.posts, pagination: data.meta?.pagination };
}

/** GET /posts/feed - the home feed, optionally limited to who you follow. */
export async function feedPosts(
  only: "following" | "all" = "all",
  page = 1,
  limit = 10,
): Promise<IPostsPage> {
  const { data } = await api.get<IApiResponse<IPostsData>>("/posts/feed", {
    params: { only, page, limit },
  });

  return { posts: data.data.posts, pagination: data.meta?.pagination };
}

/** GET /posts/:id */
export async function singlePost(id: string): Promise<IPost> {
  const { data } = await api.get<IApiResponse<{ post: IPost }>>(`/posts/${id}`);

  return data.data.post;
}

/** POST /posts (multipart: body + optional image) */
export async function CreatePosts(dataform: FormData): Promise<IPost> {
  const { data } = await api.post<IApiResponse<{ post: IPost }>>(
    "/posts",
    dataform,
  );

  return data.data.post;
}

/** PUT /posts/:id (multipart: body + optional image) */
export async function updatePost(
  id: string,
  dataform: FormData,
): Promise<IPost> {
  const { data } = await api.put<IApiResponse<{ post: IPost }>>(
    `/posts/${id}`,
    dataform,
  );

  return data.data.post;
}

/** DELETE /posts/:id */
export async function deletePost(id: string): Promise<void> {
  await api.delete(`/posts/${id}`);
}

/** PUT /posts/:id/like - likes or un-likes depending on the current state. */
export async function likePost(id: string): Promise<IPostLikeResult> {
  const { data } = await api.put<IApiResponse<IPostLikeResult>>(
    `/posts/${id}/like`,
  );

  return data.data;
}

/** PUT /posts/:id/bookmark */
export async function bookmarkPost(id: string): Promise<IBookmarkResult> {
  const { data } = await api.put<IApiResponse<IBookmarkResult>>(
    `/posts/${id}/bookmark`,
  );

  return data.data;
}

/** POST /posts/:id/share */
export async function sharePost(id: string, body?: string): Promise<IPost> {
  const { data } = await api.post<IApiResponse<{ post: IPost }>>(
    `/posts/${id}/share`,
    { body },
  );

  return data.data.post;
}

/** GET /posts/:id/likes */
export async function getPostLikes(
  id: string,
  page = 1,
  limit = 20,
): Promise<{ likes: IPost["user"][]; pagination?: IPagination }> {
  const { data } = await api.get<
    IApiResponse<{ likes: IPost["user"][] }>
  >(`/posts/${id}/likes`, { params: { page, limit } });

  return { likes: data.data.likes, pagination: data.meta?.pagination };
}

/** GET /users/:id/posts - the posts written by one user. */
export async function userPosts(
  userId: string,
  page = 1,
  limit = 10,
): Promise<IPostsPage> {
  const { data } = await api.get<IApiResponse<IPostsData>>(
    `/users/${userId}/posts`,
    { params: { page, limit } },
  );

  return { posts: data.data.posts, pagination: data.meta?.pagination };
}

export type { IComment };
