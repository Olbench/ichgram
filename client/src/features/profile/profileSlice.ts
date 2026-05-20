import { createSlice } from '@reduxjs/toolkit';
import type { User } from '../api/types';
import { fetchUserProfile, updateProfile, uploadAvatar } from './thunkProfile';

type ProfileState = {
  currentProfile: User | null;
  isLoading: boolean;
  error: string | null;
};

const initialState: ProfileState = {
  currentProfile: null,
  isLoading: false,
  error: null,
};

export const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.currentProfile = null;
      })
      .addCase(fetchUserProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentProfile = action.payload;
      })
      .addCase(fetchUserProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = String(action.payload ?? 'Profile not found');
        state.currentProfile = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.currentProfile = action.payload;
      })
      .addCase(uploadAvatar.fulfilled, (state, action) => {
        if (state.currentProfile?._id === action.payload._id) {
          state.currentProfile.avatar = action.payload.avatar;
        }
      });
  },
});

export const profileReducer = profileSlice.reducer;
