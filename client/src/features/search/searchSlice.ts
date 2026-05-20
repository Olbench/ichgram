import { createSlice } from '@reduxjs/toolkit';
import type { User } from '../api/types';
import { searchUsers } from './thunkSearch';

type SearchState = {
  query: string;
  results: User[];
  isLoading: boolean;
  error: string | null;
};

const initialState: SearchState = {
  query: '',
  results: [],
  isLoading: false,
  error: null,
};

export const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {
    clearSearch: (state) => {
      state.query = '';
      state.results = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(searchUsers.pending, (state, action) => {
        state.query = action.meta.arg;
        state.isLoading = true;
        state.error = null;
      })
      .addCase(searchUsers.fulfilled, (state, action) => {
        state.isLoading = false;
        state.query = action.payload.query;
        state.results = action.payload.results;
      })
      .addCase(searchUsers.rejected, (state, action) => {
        state.isLoading = false;
        state.error = String(action.payload ?? 'Search failed');
      });
  },
});

export const { clearSearch } = searchSlice.actions;
export const searchReducer = searchSlice.reducer;
