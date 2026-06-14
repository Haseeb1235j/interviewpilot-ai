import { useCallback } from 'react';

export function useStorage() {
  const save = useCallback((key, data) => {
    try {
      localStorage.setItem(key, typeof data === 'string' ? data : JSON.stringify(data));
      return true;
    } catch (error) {
      console.error(`LocalStorage save failed for key: ${key}`, error);
      return false;
    }
  }, []);

  const load = useCallback((key, defaultValue = null) => {
    try {
      const item = localStorage.getItem(key);
      if (!item) return defaultValue;
      
      // Try parsing if it looks like JSON
      if (item.startsWith('{') || item.startsWith('[') || item === 'true' || item === 'false') {
        return JSON.parse(item);
      }
      return item;
    } catch (error) {
      console.error(`LocalStorage read failed for key: ${key}`, error);
      return defaultValue;
    }
  }, []);

  const remove = useCallback((key) => {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`LocalStorage deletion failed for key: ${key}`, error);
      return false;
    }
  }, []);

  // Pruning strategy keeping only last 20 detailed sessions to conserve storage quota
  const saveDetailedSession = useCallback((sessionId, sessionPayload) => {
    try {
      save(`ip_session_${sessionId}`, sessionPayload);
      
      // Fetch details and sort
      const keys = Object.keys(localStorage)
        .filter(key => key.startsWith('ip_session_'))
        .map(key => ({
          key,
          id: key.replace('ip_session_', ''),
          timestamp: 0 // Will load from the session summary list or estimate
        }));

      // Load sessions summary meta
      const summaries = load('ip_sessions', []);
      
      keys.forEach(k => {
        const matchingSum = summaries.find(s => s.sessionId === k.id);
        if (matchingSum && matchingSum.timestamp) {
          k.timestamp = new Date(matchingSum.timestamp).getTime();
        }
      });

      // Sort keys (oldest first)
      keys.sort((a, b) => a.timestamp - b.timestamp);

      // Remove oldest if exceeding quota limit of 20
      if (keys.length > 20) {
        const toPrune = keys.slice(0, keys.length - 20);
        toPrune.forEach(item => {
          localStorage.removeItem(item.key);
          console.log(`Pruned old detailed session: ${item.key}`);
        });
      }
    } catch (error) {
      console.error('Failed to save detailed session / manage quota', error);
    }
  }, [save, load]);

  const clear = useCallback(() => {
    try {
      localStorage.clear();
      return true;
    } catch (error) {
      console.error('LocalStorage clear failed', error);
      return false;
    }
  }, []);

  return { save, load, remove, saveDetailedSession, clear };
}
