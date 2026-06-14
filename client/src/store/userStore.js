import { create } from 'zustand';

// Safely parse LocalStorage item
const getLocalItem = (key, defaultValue) => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error loading localStorage key: ${key}`, error);
    return defaultValue;
  }
};

const initialProfile = getLocalItem('ip_profile', {
  name: '',
  targetRole: '',
  experience: 'fresher',
  goals: ''
});

const initialResumeData = getLocalItem('ip_resume', null);

const initialSettings = getLocalItem('ip_settings', {
  aiVoiceEnabled: true,
  voiceInputEnabled: true,
  avatarEnabled: true,
  avatarType: 'default',
  voiceSpeed: 1.0,
  selectedVoice: 'alloy',
  personalityMode: 'friendly-hr',
  strictMode: false,
  saveHistory: true,
  theme: 'dark'
});

const initialHistory = getLocalItem('ip_sessions', []);

export const useUserStore = create((set) => ({
  profile: initialProfile,
  resumeData: initialResumeData,
  settings: initialSettings,
  sessionHistory: initialHistory,

  setProfile: (profile) => set((state) => {
    const updated = { ...state.profile, ...profile };
    localStorage.setItem('ip_profile', JSON.stringify(updated));
    return { profile: updated };
  }),

  setResumeData: (data) => set(() => {
    localStorage.setItem('ip_resume', JSON.stringify(data));
    return { resumeData: data };
  }),

  updateSettings: (settings) => set((state) => {
    const updated = { ...state.settings, ...settings };
    localStorage.setItem('ip_settings', JSON.stringify(updated));
    return { settings: updated };
  }),

  addSessionToHistory: (sessionSummary) => set((state) => {
    // Keep only last 50 session summaries
    const updatedHistory = [sessionSummary, ...state.sessionHistory].slice(0, 50);
    localStorage.setItem('ip_sessions', JSON.stringify(updatedHistory));
    return { sessionHistory: updatedHistory };
  }),

  clearAll: () => set(() => {
    localStorage.removeItem('ip_profile');
    localStorage.removeItem('ip_resume');
    localStorage.removeItem('ip_settings');
    localStorage.removeItem('ip_sessions');
    localStorage.removeItem('ip_active_session');
    
    // Prune individual session records
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith('ip_session_')) {
        localStorage.removeItem(key);
      }
    });

    return {
      profile: { name: '', targetRole: '', experience: 'fresher', goals: '' },
      resumeData: null,
      settings: {
        aiVoiceEnabled: true,
        voiceInputEnabled: true,
        avatarEnabled: true,
        avatarType: 'default',
        voiceSpeed: 1.0,
        selectedVoice: 'alloy',
        personalityMode: 'friendly-hr',
        strictMode: false,
        saveHistory: true,
        theme: 'dark'
      },
      sessionHistory: []
    };
  })
}));
