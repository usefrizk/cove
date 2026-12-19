export interface IUser {
  _id: string;
  name: string;
  username: string;
  photo: string;
  email?: string;
  cover?: string;
  dateOfBirth?: string;
  gender?: string;
  createdAt?: string;
  followersCount?: number;
  followingCount?: number;
  bookmarksCount?: number;
  followers?: IUser[];
  following?: IUser[];
}

export interface IComment {
  _id: string;
  content: string;
  image?: string;
  commentCreator: IUser;
  post: string;
  parentComment: string | null;
  likes: string[];
  likesCount?: number;
  repliesCount?: number;
  isReply?: boolean;
  createdAt: string;
}

export interface IPost {
  _id: string;
  id: string;
  body?: string;
  image?: string;
  privacy: string;
  user: IUser;
  sharedPost: IPost | null;
  likes: string[];
  createdAt: string;
  commentsCount: number;
  topComment: IComment | null;
  sharesCount: number;
  likesCount: number;
  isShare: boolean;
  bookmarked?: boolean;
}

export interface IPagination {
  currentPage: number;
  numberOfPages: number;
  limit: number;
  nextPage?: number | null;
  total: number;
}

export interface IApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: {
    pagination?: IPagination;
    feedMode?: string;
  };
}

export interface IPostsResponse {
  success: boolean;
  message: string;
  data: {
    posts: IPost[];
  };
  meta: {
    pagination: IPagination;
  };
}

export interface IPostsData {
  posts: IPost[];
}

export interface ICommentsData {
  comments: IComment[];
}

export interface IRepliesData {
  replies: IComment[];
}

export interface IProfileData {
  user: IUser;
  isFollowing?: boolean;
}

export interface ISuggestion extends IUser {
  mutualFollowersCount?: number;
}

export interface IAuthUser {
  _id: string;
  name: string;
  username: string;
  email: string;
  photo: string;
  cover?: string;
}

export interface IAuthData {
  token: string;
  tokenType: string;
  expiresIn: string;
  user: IAuthUser;
}

export interface INotification {
  _id: string;
  recipient: IUser;
  actor: IUser;
  type: string;
  entityType: string;
  entityId: string;
  isRead: boolean;
  createdAt: string;
  entity?: IPost;
}

export interface IPostLikeResult {
  liked: boolean;
  likesCount: number;
  post?: IPost;
}

export interface ICommentLikeResult {
  liked: boolean;
  likesCount: number;
  comment?: IComment;
}

export interface IFollowResult {
  following: boolean;
  followersCount: number;
}

export interface IBookmarkResult {
  bookmarked: boolean;
  bookmarksCount: number;
}

export interface IUnreadCount {
  unreadCount: number;
}
