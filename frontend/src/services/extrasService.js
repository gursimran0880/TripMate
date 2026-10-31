import { api } from './api';

export const extrasService = {
  tips: async (destination) => (await api.get('/ai/tips', { params: { destination } })).data.tips,
  recommendations: async () => (await api.get('/ai/recommendations')).data.recommendations,
  convert: async (from, to, amount) => (await api.get('/currency/convert', { params: { from, to, amount } })).data,
  profile: async () => (await api.get('/auth/me')).data,
  updateProfile: async (body) => (await api.put('/auth/profile', body)).data.profile,
};
