import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

type UiState = {
  globalMessage: string | null;
};

const initialState: UiState = {
  globalMessage: null,
};

export const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setGlobalMessage: (state, action: PayloadAction<string | null>) => {
      state.globalMessage = action.payload;
    },
  },
});

export const { setGlobalMessage } = uiSlice.actions;
export const uiReducer = uiSlice.reducer;
