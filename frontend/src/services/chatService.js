import { api } from './api';

export const chatService = {
  send: async (message, conversationId) => (await api.post('/chat', { message, conversationId })).data,
  conversations: async (limit = 20) => (await api.get('/chat/conversations', { params: { limit } })).data.conversations,
  messages: async (conversationId) => (await api.get(`/chat/${conversationId}`)).data.messages,
  remove: async (conversationId) => api.delete(`/chat/${conversationId}`),
};
