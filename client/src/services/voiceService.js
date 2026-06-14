import api from './api.js';

export const voiceService = {
  tts: async (text, voice = 'alloy', speed = 1.0) => {
    const response = await api.post('/api/voice/tts', 
      { text, voice, speed },
      { responseType: 'blob' }
    );
    return response.data;
  },

  stt: async (audioBlob) => {
    const formData = new FormData();
    formData.append('audio', audioBlob, 'recording.webm');

    const response = await api.post('/api/voice/stt', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  }
};
