import express from 'express';
import multer from 'multer';
import OpenAI from 'openai';
import logger from '../utils/logger.js';

const router = express.Router();
const upload = multer({ limits: { fileSize: 10 * 1024 * 1024 } }); // 10MB max audio

function getOpenAIClient() {
  if (process.env.OPENAI_API_KEY && (process.env.TTS_PROVIDER === 'openai' || process.env.STT_PROVIDER === 'openai')) {
    return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return null;
}

// 1. POST /api/voice/tts
router.post('/tts', async (req, res, next) => {
  try {
    const { text, voice = 'alloy', speed = 1.0 } = req.body;
    
    if (!text) {
      return res.status(400).json({ error: 'Text parameter is required' });
    }

    const hasOpenAI = process.env.OPENAI_API_KEY && process.env.TTS_PROVIDER === 'openai' && process.env.ENABLE_VOICE === 'true';
    if (hasOpenAI) {
      try {
        const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
        const mp3 = await openai.audio.speech.create({
          model: 'tts-1',
          voice: ['alloy', 'echo', 'fable', 'onyx', 'nova', 'shimmer'].includes(voice) ? voice : 'alloy',
          input: text,
          speed: Math.max(0.25, Math.min(4.0, parseFloat(speed) || 1.0)),
          response_format: 'mp3'
        });

        const buffer = Buffer.from(await mp3.arrayBuffer());
        res.setHeader('Content-Type', 'audio/mpeg');
        res.setHeader('Content-Length', buffer.length);
        return res.send(buffer);
      } catch (err) {
        logger.error('[TTS] OpenAI error:', err.message);
        // Fall through to fallback
      }
    }

    logger.info('TTS falling back to browser SpeechSynthesis (Demo Mode)');
    return res.json({ fallback: true });
  } catch (err) {
    logger.error('Error during TTS generation. Falling back to browser SpeechSynthesis...', err);
    return res.json({ fallback: true });
  }
});

// 2. POST /api/voice/stt
router.post('/stt', upload.single('audio'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No audio file uploaded' });
    }

    const openai = getOpenAIClient();
    if (!openai || process.env.ENABLE_VOICE !== 'true') {
      logger.info('STT falling back to browser Web Speech API (Demo Mode)');
      return res.json({ fallback: true });
    }

    logger.info(`Transcribing audio file of size: ${req.file.size} bytes`);
    
    // Create a virtual file object with buffer & name for OpenAI upload
    const file = await OpenAI.toFile(req.file.buffer, 'recording.webm', {
      type: req.file.mimetype || 'audio/webm'
    });

    const response = await openai.audio.transcriptions.create({
      file,
      model: 'whisper-1',
      language: 'en'
    });

    return res.json({
      transcript: response.text,
      confidence: 0.95
    });
  } catch (err) {
    logger.error('Error during STT transcription. Falling back to browser SpeechRecognition...', err);
    return res.json({ fallback: true });
  }
});

export default router;
