import api from './api.js';

export const resumeService = {
  parse: async (file) => {
    const formData = new FormData();
    formData.append('resume', file);

    const response = await api.post('/api/resume/parse', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  }
};
