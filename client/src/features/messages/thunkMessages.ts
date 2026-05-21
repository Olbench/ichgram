import { createAsyncThunk } from '@reduxjs/toolkit';
import { backendApi } from '../api/backendApi';
import { normalizeError } from '../api/apiClient';

export const fetchConversations = createAsyncThunk(
  'messages/fetchConversations',
  async (_, { rejectWithValue }) => {
    try {
      const response = await backendApi.getConversations();
      return response;
    } catch (error) {
      return rejectWithValue(normalizeError(error, 'Failed to fetch conversations'));
    }
  }
);

export const fetchConversation = createAsyncThunk(
  'messages/fetchConversation',
  async (userId: string, { rejectWithValue }) => {
    try {
      const response = await backendApi.getConversation(userId);
      return { messages: response, userId };
    } catch (error) {
      return rejectWithValue(normalizeError(error, 'Failed to fetch conversation'));
    }
  }
);

export const sendMessage = createAsyncThunk(
  'messages/sendMessage',
  async (payload: { receiverId: string; text: string }, { rejectWithValue }) => {
    try {
      const response = await backendApi.sendMessage(payload.receiverId, payload.text);
      return response;
    } catch (error) {
      return rejectWithValue(normalizeError(error, 'Failed to send message'));
    }
  }
);


export const markConversationAsRead = createAsyncThunk(
  'messages/markConversationAsRead',
  async (userId: string, { rejectWithValue }) => {
    try {
      await backendApi.markConversationAsRead(userId);
      return userId;
    } catch (error) {
      return rejectWithValue(normalizeError(error, 'Failed to mark conversation as read'));
    }
  }
);

export const fetchUnreadMessageCount = createAsyncThunk(
  'messages/fetchUnreadMessageCount',
  async (_, { rejectWithValue }) => {
    try {
      const response = await backendApi.getUnreadMessageCount();
      return response.count;
    } catch (error) {
      return rejectWithValue(normalizeError(error, 'Failed to fetch unread count'));
    }
  }
);
