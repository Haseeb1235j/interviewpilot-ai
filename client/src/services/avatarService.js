import api from './api.js';

export const avatarService = {
  getVisemes: async (text) => {
    const response = await api.post('/api/avatar/visemes', { text });
    return response.data;
  }
};
