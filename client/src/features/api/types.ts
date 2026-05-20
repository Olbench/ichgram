export type User = {
  _id: string;
  username: string;
  email?: string;
  fullName?: string;
  bio?: string;
  avatar?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type AuthUser = User & {
  email: string;
  token?: string;
};

export type Post = {
  _id: string;
  author: Pick<User, '_id' | 'username' | 'avatar'> | string;
  image: string;
  caption: string;
  likesCount: number;
  commentsCount: number;
  createdAt: string;
  updatedAt: string;
  likedByMe?: boolean;
};

export type Comment = {
  _id: string;
  post: string;
  author: Pick<User, '_id' | 'username' | 'avatar'> | string;
  text: string;
  likesCount: number;
  createdAt: string;
  updatedAt: string;
  likedByMe?: boolean;
};

export type FollowStatus = {
  isFollowing: boolean;
  followersCount: number;
  followingCount: number;
};

export type UpdateProfilePayload = {
  username?: string;
  fullName?: string;
  bio?: string;
  email?: string;
};


export type Notification = {
  _id: string;
  user: string;
  type: 'like' | 'comment' | 'follow';
  content: string;
  read: boolean;
  relatedUser?: Pick<User, '_id' | 'username' | 'avatar'>;
  relatedPost?: { _id: string; image: string };
  createdAt: string;
  updatedAt: string;
};

export type Message = {
  _id: string;
  sender: Pick<User, '_id' | 'username' | 'avatar'> | string;
  receiver: Pick<User, '_id' | 'username' | 'avatar'> | string;
  text: string;
  read: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Conversation = {
  user: Pick<User, '_id' | 'username' | 'avatar'>;
  lastMessage: Message;
  unreadCount: number;
};

export type PaginatedPosts = {
  posts: Post[];
  hasMore: boolean;
  nextCursor: string | null;
};
