import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as hotelsApi from "../../api/hotels.js";

export const fetchHotels = createAsyncThunk(
  "hotels/fetchHotels",
  (params) => hotelsApi.getHotels(params),
);

export const fetchHotel = createAsyncThunk(
  "hotels/fetchHotel",
  (id) => hotelsApi.getHotel(id),
);

export const createHotel = createAsyncThunk(
  "hotels/createHotel",
  (formData) => hotelsApi.createHotel(formData),
);

export const updateHotel = createAsyncThunk(
  "hotels/updateHotel",
  (payload) => hotelsApi.updateHotel(payload),
);

export const deleteHotel = createAsyncThunk(
  "hotels/deleteHotel",
  (id) => hotelsApi.deleteHotel(id),
);

const hotelsSlice = createSlice({
  name: "hotels",
  initialState: {
    items: [],
    total: 0,
    selectedHotel: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearSelectedHotel(state) {
      state.selectedHotel = null;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchHotels.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchHotels.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.hotels;
        state.total = action.payload.total;
      })
      .addCase(fetchHotels.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(fetchHotel.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.selectedHotel = null;
      })
      .addCase(fetchHotel.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedHotel = action.payload.hotel;
      })
      .addCase(fetchHotel.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(createHotel.rejected, (state, action) => {
        state.error = action.error.message;
      })
      .addCase(updateHotel.rejected, (state, action) => {
        state.error = action.error.message;
      })
      .addCase(deleteHotel.rejected, (state, action) => {
        state.error = action.error.message;
      });
  },
});

export const { clearSelectedHotel, clearError } = hotelsSlice.actions;
export default hotelsSlice.reducer;
