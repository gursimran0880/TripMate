import { api } from './api';

// params: { destination } or { lat, lng }, plus optional maxPrice, minRating
export const hotelService = {
  search: async (params) => (await api.get('/hotels', { params })).data,
};
