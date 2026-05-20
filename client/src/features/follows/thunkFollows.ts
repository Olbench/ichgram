import { createAsyncThunk } from '@reduxjs/toolkit';
import { backendApi } from '../api/backendApi';
import { normalizeError } from '../api/apiClient';

export const fetchFollowers = createAsyncThunk('follows/fetchFollowers', async (userId: string, { rejectWithValue }) => {
  try {
    return await backendApi.getFollowers(userId);
  } catch (error) {
    return rejectWithValue(normalizeError(error, 'Followers loading failed'));
  }
});

export const fetchFollowing = createAsyncThunk('follows/fetchFollowing', async (userId: string, { rejectWithValue }) => {
  try {
    return await backendApi.getFollowing(userId);
  } catch (error) {
    return rejectWithValue(normalizeError(error, 'Following loading failed'));
  }
});

export const fetchFollowStatus = createAsyncThunk(
  'follows/fetchFollowStatus',
  async (userId: string, { rejectWithValue }) => {
    try {
      return { userId, status: await backendApi.getFollowStatus(userId) };
    } catch (error) {
      return rejectWithValue(normalizeError(error, 'Follow status loading failed'));
    }
  },
);

export const toggleFollow = createAsyncThunk('follows/toggleFollow', async (userId: string, { rejectWithValue }) => {
  try {
    return { userId, result: await backendApi.toggleFollow(userId) };
  } catch (error) {
    return rejectWithValue(normalizeError(error, 'Follow action failed'));
  }
});
