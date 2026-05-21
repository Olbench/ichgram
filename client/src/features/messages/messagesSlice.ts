import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Conversation, Message } from '../api/types';
import {
  fetchConversations,
  fetchConversation,
  sendMessage,
  fetchUnreadMessageCount,
  markConversationAsRead,
} from './thunkMessages';

type MessagesState = {
  conversations: Conversation[];
  currentConversation: Message[];
  currentUserId: string | null;
  unreadCount: number;
  isLoading: boolean;
  isSending: boolean;
  error: string | null;
};

const initialState: MessagesState = {
  conversations: [],
  currentConversation: [],
  currentUserId: null,
  unreadCount: 0,
  isLoading: false,
  isSending: false,
  error: null,
};

export const messagesSlice = createSlice({
  name: 'messages',
  initialState,
  reducers: {
    clearCurrentConversation: (state) => {
      state.currentConversation = [];
      state.currentUserId = null;
    },
    receiveMessage: (state, action: PayloadAction<Message>) => {
      const exists = state.currentConversation.some((message) => message._id === action.payload._id);

      if (!exists) {
        state.currentConversation.push(action.payload);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchConversations.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchConversations.fulfilled, (state, action) => {
        state.isLoading = false;
        state.conversations = action.payload;
      })
      .addCase(fetchConversations.rejected, (state, action) => {
        state.isLoading = false;
        state.error = String(action.payload ?? 'Failed to load conversations');
      })
      .addCase(fetchConversation.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchConversation.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentConversation = action.payload.messages;
        state.currentUserId = action.payload.userId;
      })
      .addCase(fetchConversation.rejected, (state, action) => {
        state.isLoading = false;
        state.error = String(action.payload ?? 'Failed to load conversation');
      })
      .addCase(sendMessage.pending, (state) => {
        state.isSending = true;
        state.error = null;
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.isSending = false;
        const exists = state.currentConversation.some((message) => message._id === action.payload._id);

        if (!exists) {
          state.currentConversation.push(action.payload);
        }
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.isSending = false;
        state.error = String(action.payload ?? 'Failed to send message');
      })
      .addCase(markConversationAsRead.fulfilled, (state, action) => {
        const conversation = state.conversations.find((item) => item.user._id === action.payload);

        if (conversation) {
          state.unreadCount = Math.max(0, state.unreadCount - conversation.unreadCount);
          conversation.unreadCount = 0;
        }

        if (state.currentUserId === action.payload) {
          state.currentConversation = state.currentConversation.map((message) => {
            const senderId = typeof message.sender === 'string' ? message.sender : message.sender._id;
            return senderId === action.payload ? { ...message, read: true } : message;
          });
        }
      })
      .addCase(fetchUnreadMessageCount.fulfilled, (state, action) => {
        state.unreadCount = action.payload;
      });
  },
});

export const { clearCurrentConversation, receiveMessage } = messagesSlice.actions;
export const messagesReducer = messagesSlice.reducer;
