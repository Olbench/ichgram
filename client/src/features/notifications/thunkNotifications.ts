import { createAsyncThunk } from '@reduxjs/toolkit';
import { backendApi } from '../api/backendApi';
import { normalizeError } from '../api/apiClient';

export const fetchNotifications = createAsyncThunk(
  'notifications/fetchNotifications',
  async (_, { rejectWithValue }) => {
    try {
      return await backendApi.getNotifications();
    } catch (error) {
      return rejectWithValue(normalizeError(error, 'Failed to fetch notifications'));
    }
  }
);

export const fetchUnreadCount = createAsyncThunk(
  'notifications/fetchUnreadCount',
  async (_, { rejectWithValue }) => {
    try {
      const response = await backendApi.getUnreadNotificationCount();
      return response.count;
    } catch (error) {
      return rejectWithValue(normalizeError(error, 'Failed to fetch unread count'));
    }
  }
);

export const markAsRead = createAsyncThunk(
  'notifications/markAsRead',
  async (notificationId: string, { rejectWithValue }) => {
    try {
      await backendApi.markNotificationAsRead(notificationId);
      return notificationId;
    } catch (error) {
      return rejectWithValue(normalizeError(error, 'Failed to mark as read'));
    }
  }
);

export const markAllAsRead = createAsyncThunk(
  'notifications/markAllAsRead',
  async (_, { rejectWithValue }) => {
    try {
      await backendApi.markAllNotificationsAsRead();
    } catch (error) {
      return rejectWithValue(normalizeError(error, 'Failed to mark all as read'));
    }
  }
);
