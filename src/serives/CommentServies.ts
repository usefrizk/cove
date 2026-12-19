import api from "./api";
import type {
  IApiResponse,
  IComment,
  ICommentLikeResult,
  ICommentsData,
  IPagination,
  IRepliesData,
} from "../types/postsType";

export interface ICommentsPage {
  comments: IComment[];
  pagination?: IPagination;
}

/** GET /posts/:id/comments */
export async function getComments(
  postId: string,
  page = 1,
  limit = 10,
): Promise<ICommentsPage> {
  const { data } = await api.get<IApiResponse<ICommentsData>>(
    `/posts/${postId}/comments`,
    { params: { page, limit } },
  );

  return { comments: data.data.comments, pagination: data.meta?.pagination };
}

/** POST /posts/:id/comments (multipart: content + optional image) */
export async function createComment(
  postId: string,
  content: string,
  image?: File | null,
): Promise<IComment> {
  const form = new FormData();
  form.append("content", content);
  if (image) form.append("image", image);

  const { data } = await api.post<IApiResponse<{ comment: IComment }>>(
    `/posts/${postId}/comments`,
    form,
  );

  return data.data.comment;
}

/** PUT /posts/:postId/comments/:commentId */
export async function updateComment(
  postId: string,
  commentId: string,
  content: string,
  image?: File | null,
): Promise<IComment> {
  const form = new FormData();
  form.append("content", content);
  if (image) form.append("image", image);

  const { data } = await api.put<IApiResponse<{ comment: IComment }>>(
    `/posts/${postId}/comments/${commentId}`,
    form,
  );

  return data.data.comment;
}

/** DELETE /posts/:postId/comments/:commentId */
export async function deleteComment(
  postId: string,
  commentId: string,
): Promise<void> {
  await api.delete(`/posts/${postId}/comments/${commentId}`);
}

/** PUT /posts/:postId/comments/:commentId/like */
export async function likeComment(
  postId: string,
  commentId: string,
): Promise<ICommentLikeResult> {
  const { data } = await api.put<IApiResponse<ICommentLikeResult>>(
    `/posts/${postId}/comments/${commentId}/like`,
  );

  return data.data;
}

/** GET /posts/:postId/comments/:commentId/replies */
export async function getReplies(
  postId: string,
  commentId: string,
  page = 1,
  limit = 10,
): Promise<ICommentsPage & { replies: IComment[] }> {
  const { data } = await api.get<IApiResponse<IRepliesData>>(
    `/posts/${postId}/comments/${commentId}/replies`,
    { params: { page, limit } },
  );

  return {
    comments: data.data.replies,
    replies: data.data.replies,
    pagination: data.meta?.pagination,
  };
}

/** POST /posts/:postId/comments/:commentId/replies */
export async function createReply(
  postId: string,
  commentId: string,
  content: string,
): Promise<IComment> {
  const form = new FormData();
  form.append("content", content);

  const { data } = await api.post<IApiResponse<{ reply: IComment }>>(
    `/posts/${postId}/comments/${commentId}/replies`,
    form,
  );

  return data.data.reply;
}
