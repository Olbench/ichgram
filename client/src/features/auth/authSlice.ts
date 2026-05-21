import { createSlice } from '@reduxjs/toolkit';
import type { AuthUser } from '../api/types';
import { tokenStorage } from '../api/tokenStorage';
import { updateProfile, uploadAvatar } from '../profile/thunkProfile';
import { loadCurrentUser, login, registerUser } from './thunkAuth';

type AuthState = {
  user: AuthUser | null;
  token: string | null;
  isInitialized: boolean;
  isLoading: boolean;
  error: string | null;
};

const initialState: AuthState = {
  user: null,
  token: tokenStorage.getToken(),
  isInitialized: false,
  isLoading: false,
  error: null,
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.error = null;
      state.isInitialized = true;
      tokenStorage.clearToken();
    },
    markAuthInitialized: (state) => {
      state.isInitialized = true;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.token = action.payload.token ?? tokenStorage.getToken();
        state.isInitialized = true;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error = String(action.payload ?? 'Login failed');
      })
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.token = action.payload.token ?? tokenStorage.getToken();
        state.isInitialized = true;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = String(action.payload ?? 'Registration failed');
      })
      .addCase(loadCurrentUser.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(loadCurrentUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.token = tokenStorage.getToken();
        state.isInitialized = true;
      })
      .addCase(loadCurrentUser.rejected, (state) => {
        state.isLoading = false;
        state.user = null;
        state.token = null;
        state.isInitialized = true;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        if (state.user?._id === action.payload._id) {
          state.user = { ...state.user, ...action.payload, token: state.user.token };
        }
      })
      .addCase(uploadAvatar.fulfilled, (state, action) => {
        if (state.user?._id === action.payload._id) {
          state.user.avatar = action.payload.avatar;
        }
      });
  },
});

export const { logout, markAuthInitialized } = authSlice.actions;
export const authReducer = authSlice.reducer;
