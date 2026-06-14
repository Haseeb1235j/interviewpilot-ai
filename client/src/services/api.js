import axios from 'axios';

// Safe local UUID generator
const generateUUID = () => {
  try {
    return crypto.randomUUID();
  } catch (e) {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }
};

// Load or generate a persistent session ID for request headers
let sessionId = localStorage.getItem('ip_active_session_id');
if (!sessionId) {
  sessionId = generateUUID();
  localStorage.setItem('ip_active_session_id', sessionId);
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:3001' : ''),
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'X-Session-ID': sessionId
  }
});

// Response interceptor to handle errors globally without crashing components
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const errorDetails = {
      message: 'Something went wrong. Please try again.',
      status: error.response?.status || 500,
      isRateLimited: false
    };

    if (error.response?.status === 429) {
      errorDetails.message = 'Too many requests. You have been rate-limited. Please wait 1 minute before retrying.';
      errorDetails.isRateLimited = true;
      
      // Dispatch custom event to notify components/toasts globally
      window.dispatchEvent(new CustomEvent('ip-rate-limited', { detail: errorDetails.message }));
    } else if (error.response?.data?.error?.message) {
      errorDetails.message = error.response.data.error.message;
    } else if (error.message) {
      errorDetails.message = error.message;
    }

    return Promise.reject(errorDetails);
  }
);

export default api;
