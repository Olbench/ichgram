import { createSlice } from '@reduxjs/toolkit';
import type { Comment } from '../api/types';
import { addComment, deleteComment, fetchPostComments, toggleCommentLike } from './thunkComments';

type CommentsState = {
  byPostId: Record<string, Comment[]>;
  loadingPostIds: string[];
  error: string | null;
};

const initialState: CommentsState = {
  byPostId: {},
  loadingPostIds: [],
  error: null,
};

export const commentsSlice = createSlice({
  name: 'comments',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPostComments.pending, (state, action) => {
        state.loadingPostIds.push(action.meta.arg);
        state.error = null;
      })
      .addCase(fetchPostComments.fulfilled, (state, action) => {
        state.loadingPostIds = state.loadingPostIds.filter((postId) => postId !== action.payload.postId);
        state.byPostId[action.payload.postId] = action.payload.comments;
      })
      .addCase(fetchPostComments.rejected, (state, action) => {
        state.loadingPostIds = state.loadingPostIds.filter((postId) => postId !== action.meta.arg);
        state.error = String(action.payload ?? 'Comments loading failed');
      })
      .addCase(addComment.fulfilled, (state, action) => {
        state.byPostId[action.payload.postId] = [
          ...(state.byPostId[action.payload.postId] ?? []),
          action.payload.comment,
        ];
      })
      .addCase(deleteComment.fulfilled, (state, action) => {
        state.byPostId[action.payload.postId] = (state.byPostId[action.payload.postId] ?? []).filter(
          (comment) => comment._id !== action.payload.commentId,
        );
      })
      .addCase(toggleCommentLike.fulfilled, (state, action) => {
        const comments = state.byPostId[action.payload.postId] ?? [];
        const comment = comments.find((item) => item._id === action.payload.commentId);

        if (comment) {
          comment.likesCount = action.payload.result.likesCount;
          comment.likedByMe = action.payload.result.liked;
        }
      });
  },
});

export const commentsReducer = commentsSlice.reducer;
