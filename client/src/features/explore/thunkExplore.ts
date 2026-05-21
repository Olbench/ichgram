import { createAsyncThunk } from '@reduxjs/toolkit';
import { backendApi } from '../api/backendApi';
import { normalizeError } from '../api/apiClient';

export const fetchExplorePosts = createAsyncThunk(
  'explore/fetchExplorePosts',
  async (params: { limit?: number; cursor?: string } = {}, { rejectWithValue }) => {
    try {
      return await backendApi.getPosts(params.limit, params.cursor);
    } catch (error) {
      return rejectWithValue(normalizeError(error, 'Explore posts loading failed'));
    }
  },
);
