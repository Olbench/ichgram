import { createSlice, isRejected } from '@reduxjs/toolkit';
import type { FollowStatus, User } from '../api/types';
import { fetchFollowers, fetchFollowing, fetchFollowStatus, toggleFollow } from './thunkFollows';

type FollowsState = {
  followers: User[];
  following: User[];
  statusByUserId: Record<string, FollowStatus>;
  isLoading: boolean;
  error: string | null;
};

const initialState: FollowsState = {
  followers: [],
  following: [],
  statusByUserId: {},
  isLoading: false,
  error: null,
};

export const followsSlice = createSlice({
  name: 'follows',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchFollowers.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchFollowing.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchFollowers.fulfilled, (state, action) => {
        state.isLoading = false;
        state.followers = action.payload;
      })
      .addCase(fetchFollowing.fulfilled, (state, action) => {
        state.isLoading = false;
        state.following = action.payload;
      })
      .addCase(fetchFollowStatus.fulfilled, (state, action) => {
        state.statusByUserId[action.payload.userId] = action.payload.status;
      })
      .addCase(toggleFollow.fulfilled, (state, action) => {
        const status = state.statusByUserId[action.payload.userId];

        if (status) {
          status.isFollowing = action.payload.result.following;
          status.followersCount += action.payload.result.following ? 1 : -1;
        }
      })
      .addMatcher(isRejected(fetchFollowers, fetchFollowing, fetchFollowStatus, toggleFollow), (state, action) => {
        state.isLoading = false;
        state.error = String(action.payload ?? 'Follow request failed');
      });
  },
});

export const followsReducer = followsSlice.reducer;
