import { createSlice } from '@reduxjs/toolkit';
import type { Post } from '../api/types';
import { fetchExplorePosts } from './thunkExplore';

type ExploreState = {
  items: Post[];
  isLoading: boolean;
  error: string | null;
  hasMore: boolean;
  nextCursor: string | null;
};

const initialState: ExploreState = {
  items: [],
  isLoading: false,
  error: null,
  hasMore: true,
  nextCursor: null,
};

export const exploreSlice = createSlice({
  name: 'explore',
  initialState,
  reducers: {
    resetExplore: (state) => {
      state.items = [];
      state.hasMore = true;
      state.nextCursor = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchExplorePosts.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchExplorePosts.fulfilled, (state, action) => {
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
      .addCase(fetchExplorePosts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = String(action.payload ?? 'Explore posts loading failed');
      });
  },
});

export const { resetExplore } = exploreSlice.actions;
export const exploreReducer = exploreSlice.reducer;
