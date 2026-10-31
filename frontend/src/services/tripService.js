import { api } from './api';

// Trips and saved places share the same REST shape, so one factory builds both.
const crud = (path) => ({
  list: async (params) => (await api.get(path, { params })).data.items,
  create: async (body) => (await api.post(path, body)).data.item,
  update: async (id, body) => (await api.patch(`${path}/${id}`, body)).data.item,
  remove: async (id) => api.delete(`${path}/${id}`),
});

export const tripService = crud('/trips');
export const placeService = crud('/places');
