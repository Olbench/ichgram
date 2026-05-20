import { createAsyncThunk } from '@reduxjs/toolkit';
import { backendApi } from '../api/backendApi';
import { normalizeError } from '../api/apiClient';
import type { UpdateProfilePayload } from '../api/types';

export const fetchUserProfile = createAsyncThunk(
  'profile/fetchUserProfile',
  async (username: string, { rejectWithValue }) => {
    try {
      return await backendApi.getUserByUsername(username);
    } catch (error) {
      return rejectWithValue(normalizeError(error, 'Profile not found'));
    }
  },
);

export const updateProfile = createAsyncThunk(
  'profile/updateProfile',
  async (payload: UpdateProfilePayload, { rejectWithValue }) => {
    try {
      return await backendApi.updateProfile(payload);
    } catch (error) {
      return rejectWithValue(normalizeError(error, 'Profile update failed'));
    }
  },
);

export const uploadAvatar = createAsyncThunk('profile/uploadAvatar', async (image: File, { rejectWithValue }) => {
  try {
    return await backendApi.uploadAvatar(image);
  } catch (error) {
    return rejectWithValue(normalizeError(error, 'Avatar upload failed'));
  }
});
