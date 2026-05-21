import { createSlice } from '@reduxjs/toolkit';
import type { Post } from '../api/types';
import { updateProfile, uploadAvatar } from '../profile/thunkProfile';
import { createPost, deletePost, fetchPosts, fetchUserPosts, togglePostLike, updatePost } from './thunkPosts';

const updateAuthorInPosts = (posts: Post[], userId: string, patch: { username?: string; avatar?: string }) => {
  posts.forEach((post) => {
    if (typeof post.author !== 'string' && post.author._id === userId) {
      post.author = { ...post.author, ...patch };
    }
  });
};

type PostsState = {
  items: Post[];
  userPosts: Post[];
  isLoading: boolean;
  isMutating: boolean;
  error: string | null;
  hasMore: boolean;
  nextCursor: string | null;
};

const initialState: PostsState = {
  items: [],
  userPosts: [],
  isLoading: false,
  isMutating: false,
  error: null,
  hasMore: true,
  nextCursor: null,
};

export const postsSlice = createSlice({
  name: 'posts',
  initialState,
  reducers: {
    resetFeed: (state) => {
      state.items = [];
      state.hasMore = true;
      state.nextCursor = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPosts.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchPosts.fulfilled, (state, action) => {
        state.isLoading = false;
        if ('posts' in action.payload) {
          // Paginated response
          const newPosts = action.payload.posts.filter(
            (newPost) => !state.items.some((existingPost) => existingPost._id === newPost._id),
          );
          state.items = [...state.items, ...newPosts];
          state.hasMore = action.payload.hasMore;
          state.nextCursor = action.payload.nextCursor;
        } else {
          // Legacy non-paginated response
          state.items = action.payload;
          state.hasMore = false;
          state.nextCursor = null;
        }
      })
      .addCase(fetchPosts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = String(action.payload ?? 'Posts loading failed');
      })
      .addCase(fetchUserPosts.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.userPosts = [];
      })
      .addCase(fetchUserPosts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.userPosts = action.payload;
      })
      .addCase(fetchUserPosts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = String(action.payload ?? 'User posts loading failed');
        state.userPosts = [];
      })
      .addCase(createPost.pending, (state) => {
        state.isMutating = true;
        state.error = null;
      })
      .addCase(createPost.fulfilled, (state, action) => {
        state.isMutating = false;
        state.items.unshift(action.payload);
      })
      .addCase(createPost.rejected, (state, action) => {
        state.isMutating = false;
        state.error = String(action.payload ?? 'Post creation failed');
      })
      .addCase(updatePost.pending, (state) => {
        state.isMutating = true;
        state.error = null;
      })
      .addCase(updatePost.fulfilled, (state, action) => {
        state.isMutating = false;
        const index = state.items.findIndex((post) => post._id === action.payload._id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
        const userPostIndex = state.userPosts.findIndex((post) => post._id === action.payload._id);
        if (userPostIndex !== -1) {
          state.userPosts[userPostIndex] = action.payload;
        }
      })
      .addCase(updatePost.rejected, (state, action) => {
        state.isMutating = false;
        state.error = String(action.payload ?? 'Post update failed');
      })
      .addCase(deletePost.fulfilled, (state, action) => {
        state.items = state.items.filter((post) => post._id !== action.payload);
        state.userPosts = state.userPosts.filter((post) => post._id !== action.payload);
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        updateAuthorInPosts(state.items, action.payload._id, {
          username: action.payload.username,
          avatar: action.payload.avatar,
        });
        updateAuthorInPosts(state.userPosts, action.payload._id, {
          username: action.payload.username,
          avatar: action.payload.avatar,
        });
      })
      .addCase(uploadAvatar.fulfilled, (state, action) => {
        updateAuthorInPosts(state.items, action.payload._id, { avatar: action.payload.avatar });
        updateAuthorInPosts(state.userPosts, action.payload._id, { avatar: action.payload.avatar });
      })
      .addCase(togglePostLike.fulfilled, (state, action) => {
        const post = state.items.find((item) => item._id === action.payload.postId);

        if (post) {
          post.likesCount = action.payload.result.likesCount;
          post.likedByMe = action.payload.result.liked;
        }

        const userPost = state.userPosts.find((item) => item._id === action.payload.postId);

        if (userPost) {
          userPost.likesCount = action.payload.result.likesCount;
          userPost.likedByMe = action.payload.result.liked;
        }
      });
  },
});

export const { resetFeed } = postsSlice.actions;
export const postsReducer = postsSlice.reducer;
