import { ApiError, apiClient } from './apiClient';
import type { AuthUser, Comment, Conversation, FollowStatus, Message, Notification, PaginatedPosts, Post, UpdateProfilePayload, User } from './types';

const fallbackGet = async <T>(primaryPath: string, fallbackPath: string): Promise<T> => {
  try {
    return await apiClient.get<T>(primaryPath);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return apiClient.get<T>(fallbackPath);
    }
    throw error;
  }
};

const filterPostsByUsername = (posts: Post[], username: string): Post[] =>
  posts.filter((post) => {
    if (typeof post.author === 'string') {
      return false;
    }
    return post.author.username === username;
  });

export const backendApi = {
  register: (payload: { username: string; fullName: string; email: string; password: string }) =>
    apiClient.post<AuthUser>('/auth/register', payload),
  login: (payload: { email: string; password: string }) => apiClient.post<AuthUser>('/auth/login', payload),
  getMe: () => apiClient.get<AuthUser>('/auth/me'),
  forgotPassword: (identifier: string) => apiClient.post<{ message: string; resetToken?: string; email?: string }>('/auth/forgot-password', { identifier }),
  resetPassword: (token: string, newPassword: string) => apiClient.post<{ message: string; token: string }>('/auth/reset-password', { token, newPassword }),
  updateProfile: (payload: UpdateProfilePayload) => apiClient.put<User>('/users/profile', payload),
  uploadAvatar: (image: File) => {
    const formData = new FormData();
    formData.append('image', image);
    return apiClient.postForm<Pick<User, '_id' | 'avatar'>>('/users/avatar', formData);
  },
  getUserByUsername: (username: string) =>
    fallbackGet<User>(`/users/by-username/${username}`, `/users/${username}`),
  getUserPosts: async (username: string) => {
    try {
      return await fallbackGet<Post[]>(`/users/by-username/${username}/posts`, `/users/${username}/posts`);
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        const feed = await apiClient.get<PaginatedPosts | Post[]>('/posts');
        const posts = Array.isArray(feed) ? feed : feed.posts;
        return filterPostsByUsername(posts, username);
      }
      throw error;
    }
  },
  getPostById: (postId: string) => apiClient.get<Post>(`/posts/${postId}`),
  getPosts: (limit?: number, cursor?: string) => {
    const params = new URLSearchParams();
    if (limit) params.append('limit', limit.toString());
    if (cursor) params.append('cursor', cursor);
    const query = params.toString();
    return apiClient.get<PaginatedPosts | Post[]>(`/posts${query ? `?${query}` : ''}`);
  },
  createPost: (payload: { image: File; caption: string }) => {
    const formData = new FormData();
    formData.append('image', payload.image);
    formData.append('caption', payload.caption);
    return apiClient.postForm<Post>('/posts', formData);
  },
  updatePost: (postId: string, caption: string) => apiClient.put<Post>(`/posts/${postId}`, { caption }),
  deletePost: (postId: string) => apiClient.delete<{ message: string }>(`/posts/${postId}`),
  togglePostLike: (postId: string) => apiClient.post<{ liked: boolean; likesCount: number }>(`/posts/${postId}/like`),
  getPostComments: (postId: string) => apiClient.get<Comment[]>(`/posts/${postId}/comments`),
  addComment: (postId: string, text: string) => apiClient.post<Comment>(`/posts/${postId}/comments`, { text }),
  deleteComment: (commentId: string) => apiClient.delete<{ message: string }>(`/comments/${commentId}`),
  toggleCommentLike: (commentId: string) =>
    apiClient.post<{ liked: boolean; likesCount: number }>(`/comments/${commentId}/like`),
  searchUsers: (query: string, limit = 10) =>
    apiClient.get<User[]>(`/search/users?q=${encodeURIComponent(query)}&limit=${limit}`),
  toggleFollow: (userId: string) => apiClient.post<{ following: boolean }>(`/follows/${userId}/toggle`),
  getFollowers: (userId: string) => apiClient.get<User[]>(`/follows/${userId}/followers`),
  getFollowing: (userId: string) => apiClient.get<User[]>(`/follows/${userId}/following`),
  getFollowStatus: (userId: string) => apiClient.get<FollowStatus>(`/follows/${userId}/status`),
  
  // Notifications
  getNotifications: () => apiClient.get<Notification[]>('/notifications'),
  getUnreadNotificationCount: () => apiClient.get<{ count: number }>('/notifications/unread-count'),
  markNotificationAsRead: (notificationId: string) => apiClient.put<Notification>(`/notifications/${notificationId}/read`),
  markAllNotificationsAsRead: () => apiClient.put<{ message: string }>('/notifications/read-all'),
  
  // Messages
  sendMessage: (receiverId: string, text: string) => apiClient.post<Message>('/messages', { receiverId, text }),
  getConversations: () => apiClient.get<Conversation[]>('/messages'),
  getConversation: (userId: string) => apiClient.get<Message[]>(`/messages/${userId}`),
  getUnreadMessageCount: () => apiClient.get<{ count: number }>('/messages/unread-count'),
  markMessageAsRead: (messageId: string) => apiClient.put<Message>(`/messages/${messageId}/read`),
  markConversationAsRead: (userId: string) =>
    apiClient.put<{ modifiedCount: number }>(`/messages/${userId}/read-all`),
};
