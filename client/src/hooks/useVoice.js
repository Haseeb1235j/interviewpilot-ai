import { useState, useEffect, useRef, useCallback } from 'react';
import { voiceService } from '../services/voiceService.js';

export function useVoice() {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [voiceError, setVoiceError] = useState(null);
  const [supported, setSupported] = useState(true);

  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const audioRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const sourceNodeRef = useRef(null);

  // Initialize Web Speech API Recognition if supported
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'en-US';

      rec.onresult = (event) => {
        const resultText = Array.from(event.results)
          .map(r => r[0].transcript)
          .join('');
        setTranscript(resultText);
      };

      rec.onerror = (event) => {
        console.error('Speech Recognition Error', event.error);
        if (event.error !== 'no-speech') {
          setVoiceError(`Speech Recognition error: ${event.error}`);
        }
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    } else {
      setSupported(false);
    }
  }, []);

  // Clean up audio assets on unmount
  useEffect(() => {
    return () => {
      stopSpeaking();
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
      }
    };
  }, []);

  const startListening = useCallback(async () => {
    setVoiceError(null);
    setTranscript('');
    setIsListening(true);

    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
        return;
      } catch (err) {
        console.warn('SpeechRecognition start failed, falling back to MediaRecorder:', err);
      }
    }

    // Fallback: MediaRecorder audio capture
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setIsListening(false);
        
        try {
          const response = await voiceService.stt(audioBlob);
          if (response.fallback) {
            setVoiceError('Whisper API not configured and browser SpeechRecognition failed.');
          } else {
            setTranscript(response.transcript || '');
          }
        } catch (error) {
          setVoiceError(`Transcription error: ${error.message}`);
        }

        // Release mic stream
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
    } catch (err) {
      setVoiceError('Microphone permission denied or device not found.');
      setIsListening(false);
    }
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // Already stopped
      }
    }
    
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsListening(false);
  }, []);

  const stopSpeaking = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const playBrowserSpeech = useCallback((textToSpeak, speakRate) => {
    if ('speechSynthesis' in window) {
      console.log('Initiating browser SpeechSynthesis fallback for text:', textToSpeak.slice(0, 40) + '...');
      
      // Stop and reset the speech engine in case it is stuck in a paused state
      window.speechSynthesis.cancel();
      window.speechSynthesis.resume();
      
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.rate = speakRate;
      
      utterance.onend = () => {
        console.log('SpeechSynthesis completed successfully');
        setIsSpeaking(false);
      };
      utterance.onerror = (e) => {
        console.error('SpeechSynthesis playback error:', e);
        setVoiceError(`TTS Error: ${e.error || 'Playback blocked or failed'}`);
        setIsSpeaking(false);
      };

      const setVoiceAndSpeak = () => {
        const voices = window.speechSynthesis.getVoices();
        if (voices.length > 0) {
          // Select an English voice if available, otherwise fallback to first system voice
          const enVoice = voices.find(v => v.lang.startsWith('en-US')) || 
                          voices.find(v => v.lang.startsWith('en')) || 
                          voices[0];
          utterance.voice = enVoice;
          console.log('Selected browser voice:', enVoice.name, `(${enVoice.lang})`);
        }
        window.speechSynthesis.speak(utterance);
      };

      // In some browsers, voices load asynchronously and require waiting for onvoiceschanged
      if (window.speechSynthesis.getVoices().length === 0) {
        window.speechSynthesis.onvoiceschanged = () => {
          // Unbind the listener so it doesn't trigger repeatedly
          window.speechSynthesis.onvoiceschanged = null;
          setVoiceAndSpeak();
        };
      } else {
        setVoiceAndSpeak();
      }
    } else {
      console.error('SpeechSynthesis API not supported in this browser');
      setVoiceError('Text-to-speech is not supported on this device/browser.');
      setIsSpeaking(false);
    }
  }, []);

  const speak = useCallback(async (text, options = {}) => {
    stopSpeaking();
    setIsSpeaking(true);
    setVoiceError(null);

    const voice = options.voice || 'alloy';
    const speed = options.speed || 1.0;

    try {
      const audioBlob = await voiceService.tts(text, voice, speed);
      
      // If server returned a fallback JSON response
      if (audioBlob.type && audioBlob.type.startsWith('application/json')) {
        const textData = await audioBlob.text();
        const parsed = JSON.parse(textData);
        if (parsed.fallback) {
          throw new Error('TTS Backend fallback requested');
        }
      }

      // Playing real audio file
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      audioRef.current = audio;

      // Setup audio context analyzer for Ready Player Me lip sync mouth bobs
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioContext();
        audioContextRef.current = ctx;

        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        analyserRef.current = analyser;

        const source = ctx.createMediaElementSource(audio);
        sourceNodeRef.current = source;

        source.connect(analyser);
        analyser.connect(ctx.destination);
      } catch (err) {
        console.warn('Could not initialize AudioContext analyzer for visemes:', err);
      }

      audio.onended = () => {
        setIsSpeaking(false);
      };

      audio.onerror = (e) => {
        console.warn('Audio element playback error, falling back to browser SpeechSynthesis', e);
        playBrowserSpeech(text, speed);
      };

      await audio.play();
    } catch (err) {
      console.warn('TTS server failed, using browser SpeechSynthesis fallback:', err);
      playBrowserSpeech(text, speed);
    }
  }, [stopSpeaking, playBrowserSpeech]);

  // Read voice amplitude for visemes lip sync
  const getAmplitude = useCallback(() => {
    if (!isSpeaking) return 0;

    if (analyserRef.current) {
      const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
      analyserRef.current.getByteFrequencyData(dataArray);
      
      const total = dataArray.reduce((acc, val) => acc + val, 0);
      return total / dataArray.length / 255;
    }
    
    // Fallback simulation: positive mouth movements during browser synthesis
    return 0.15 + Math.sin(Date.now() * 0.015) * 0.15;
  }, [isSpeaking]);

  return {
    isListening,
    isSpeaking,
    transcript,
    voiceError,
    supported,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
    getAmplitude
  };
}
