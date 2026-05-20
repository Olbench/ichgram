import { createAsyncThunk } from '@reduxjs/toolkit';
import { backendApi } from '../api/backendApi';
import { normalizeError } from '../api/apiClient';

export const fetchPosts = createAsyncThunk(
  'posts/fetchPosts',
  async (params: { limit?: number; cursor?: string } = {}, { rejectWithValue }) => {
    try {
      return await backendApi.getPosts(params.limit, params.cursor);
    } catch (error) {
      return rejectWithValue(normalizeError(error, 'Posts loading failed'));
    }
  },
);

export const fetchUserPosts = createAsyncThunk(
  'posts/fetchUserPosts',
  async (username: string, { rejectWithValue }) => {
    try {
      return await backendApi.getUserPosts(username);
    } catch (error) {
      return rejectWithValue(normalizeError(error, 'User posts loading failed'));
    }
  },
);

export const createPost = createAsyncThunk(
  'posts/createPost',
  async (payload: { image: File; caption: string }, { rejectWithValue }) => {
    try {
      return await backendApi.createPost(payload);
    } catch (error) {
      return rejectWithValue(normalizeError(error, 'Post creation failed'));
    }
  },
);

export const updatePost = createAsyncThunk(
  'posts/updatePost',
  async (payload: { postId: string; caption: string }, { rejectWithValue }) => {
    try {
      return await backendApi.updatePost(payload.postId, payload.caption);
    } catch (error) {
      return rejectWithValue(normalizeError(error, 'Post update failed'));
    }
  },
);

export const deletePost = createAsyncThunk('posts/deletePost', async (postId: string, { rejectWithValue }) => {
  try {
    await backendApi.deletePost(postId);
    return postId;
  } catch (error) {
    return rejectWithValue(normalizeError(error, 'Post deletion failed'));
  }
});

export const togglePostLike = createAsyncThunk('posts/togglePostLike', async (postId: string, { rejectWithValue }) => {
  try {
    return { postId, result: await backendApi.togglePostLike(postId) };
  } catch (error) {
    return rejectWithValue(normalizeError(error, 'Like action failed'));
  }
});
