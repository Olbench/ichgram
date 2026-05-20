import { createAsyncThunk } from '@reduxjs/toolkit';
import { backendApi } from '../api/backendApi';
import { normalizeError } from '../api/apiClient';

export const fetchPostComments = createAsyncThunk(
  'comments/fetchPostComments',
  async (postId: string, { rejectWithValue }) => {
    try {
      return { postId, comments: await backendApi.getPostComments(postId) };
    } catch (error) {
      return rejectWithValue(normalizeError(error, 'Comments loading failed'));
    }
  },
);

export const addComment = createAsyncThunk(
  'comments/addComment',
  async (payload: { postId: string; text: string }, { rejectWithValue }) => {
    try {
      return { postId: payload.postId, comment: await backendApi.addComment(payload.postId, payload.text) };
    } catch (error) {
      return rejectWithValue(normalizeError(error, 'Comment creation failed'));
    }
  },
);

export const deleteComment = createAsyncThunk(
  'comments/deleteComment',
  async (payload: { postId: string; commentId: string }, { rejectWithValue }) => {
    try {
      await backendApi.deleteComment(payload.commentId);
      return payload;
    } catch (error) {
      return rejectWithValue(normalizeError(error, 'Comment deletion failed'));
    }
  },
);

export const toggleCommentLike = createAsyncThunk(
  'comments/toggleCommentLike',
  async (payload: { postId: string; commentId: string }, { rejectWithValue }) => {
    try {
      return {
        ...payload,
        result: await backendApi.toggleCommentLike(payload.commentId),
      };
    } catch (error) {
      return rejectWithValue(normalizeError(error, 'Comment like failed'));
    }
  },
);
