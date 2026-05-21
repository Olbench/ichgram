import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector, type TypedUseSelectorHook } from 'react-redux';
import { authReducer } from './auth/authSlice';
import { commentsReducer } from './comments/commentsSlice';
import { exploreReducer } from './explore/exploreSlice';
import { followsReducer } from './follows/followsSlice';
import { postsReducer } from './posts/postsSlice';
import { profileReducer } from './profile/profileSlice';
import { searchReducer } from './search/searchSlice';
import { uiReducer } from './ui/uiSlice';
import { notificationsReducer } from './notifications/notificationsSlice';
import { messagesReducer } from './messages/messagesSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    profile: profileReducer,
    posts: postsReducer,
    comments: commentsReducer,
    search: searchReducer,
    follows: followsReducer,
    ui: uiReducer,
    notifications: notificationsReducer,
    messages: messagesReducer,
    explore: exploreReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
