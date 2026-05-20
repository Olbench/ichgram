import { createAsyncThunk } from '@reduxjs/toolkit';
import { backendApi } from '../api/backendApi';
import { normalizeError } from '../api/apiClient';
import { tokenStorage } from '../api/tokenStorage';

export const login = createAsyncThunk(
  'auth/login',
  async (payload: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const user = await backendApi.login(payload);

      if (user.token) {
        tokenStorage.setToken(user.token);
      }

      return user;
    } catch (error) {
      return rejectWithValue(normalizeError(error, 'Login failed'));
    }
  },
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async (payload: { username: string; fullName: string; email: string; password: string }, { rejectWithValue }) => {
    try {
      const user = await backendApi.register(payload);

      if (user.token) {
        tokenStorage.setToken(user.token);
      }

      return user;
    } catch (error) {
      return rejectWithValue(normalizeError(error, 'Registration failed'));
    }
  },
);

export const loadCurrentUser = createAsyncThunk('auth/loadCurrentUser', async (_, { rejectWithValue }) => {
  try {
    return await backendApi.getMe();
  } catch (error) {
    tokenStorage.clearToken();
    return rejectWithValue(normalizeError(error, 'Session expired'));
  }
});
