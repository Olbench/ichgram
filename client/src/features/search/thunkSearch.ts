import { createAsyncThunk } from '@reduxjs/toolkit';
import { backendApi } from '../api/backendApi';
import { normalizeError } from '../api/apiClient';

export const searchUsers = createAsyncThunk('search/searchUsers', async (query: string, { rejectWithValue }) => {
  try {
    return { query, results: await backendApi.searchUsers(query) };
  } catch (error) {
    return rejectWithValue(normalizeError(error, 'Search failed'));
  }
});
