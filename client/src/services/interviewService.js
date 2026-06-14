import api from './api.js';

export const interviewService = {
  getQuestion: async (payload) => {
    const response = await api.post('/api/ai/interview-question', payload);
    return response.data;
  },

  evaluateAnswer: async (payload) => {
    const response = await api.post('/api/ai/evaluate-answer', payload);
    return response.data;
  },

  generateStudyPlan: async (payload) => {
    const response = await api.post('/api/ai/generate-study-plan', payload);
    return response.data;
  },

  getSkillCoach: async (payload) => {
    const response = await api.post('/api/ai/skill-coach', payload);
    return response.data;
  },

  getProjectCoach: async (payload) => {
    const response = await api.post('/api/ai/project-coach', payload);
    return response.data;
  },

  generateReport: async (payload) => {
    const response = await api.post('/api/ai/generate-report', payload);
    return response.data;
  },

  checkHealth: async () => {
    const response = await api.get('/api/health');
    return response.data;
  }
};
