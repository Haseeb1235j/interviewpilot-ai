import { useState, useCallback } from 'react';

export function useStreaming() {
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamedText, setStreamedText] = useState('');
  const [streamError, setStreamError] = useState(null);
  const [abortController, setAbortController] = useState(null);

  const startStream = useCallback(async (endpoint, body, onChunk, onComplete) => {
    setIsStreaming(true);
    setStreamedText('');
    setStreamError(null);

    const controller = new AbortController();
    setAbortController(controller);

    try {
      const apiBase = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:3001' : '');
      const response = await fetch(`${apiBase}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Session-ID': localStorage.getItem('ip_active_session_id') || ''
        },
        body: JSON.stringify(body),
        signal: controller.signal
      });

      if (!response.ok) {
        throw new Error(`Stream request failed with status: ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let accumulated = '';
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        
        // Save the last incomplete line back to the buffer
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed.startsWith('data: ')) {
            const data = trimmed.slice(6);
            if (data === '[DONE]') {
              break;
            }
            try {
              const parsed = JSON.parse(data);
              if (parsed.chunk) {
                accumulated += parsed.chunk;
                setStreamedText(accumulated);
                if (onChunk) onChunk(parsed.chunk, accumulated);
              }
            } catch (err) {
              // Ignore partial JSON parsing errors during split streams
            }
          }
        }
      }

      setIsStreaming(false);
      if (onComplete) onComplete(accumulated);
      return accumulated;
    } catch (error) {
      if (error.name === 'AbortError') {
        setIsStreaming(false);
        return '';
      } else {
        setStreamError(error.message);
        setIsStreaming(false);
        throw error;
      }
    }
  }, []);

  const stopStream = useCallback(() => {
    if (abortController) {
      abortController.abort();
      setIsStreaming(false);
    }
  }, [abortController]);

  return { isStreaming, streamedText, streamError, startStream, stopStream };
}
