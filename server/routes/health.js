import express from 'express';
import { aiClient } from '../ai/aiClient.js';

const router = express.Router();

router.get('/', (req, res) => {
  res.json({
    server: "ok",
    timestamp: new Date().toISOString(),
    aiProvider: process.env.AI_PROVIDER || "mock",
    aiModel: process.env.AI_MODEL || "gpt-4o",
    realAI: aiClient.isReal(),
    demoMode: !aiClient.isReal(),
    voiceEnabled: process.env.ENABLE_VOICE === 'true',
    ttsProvider: process.env.TTS_PROVIDER || "openai",
    sttProvider: process.env.STT_PROVIDER || "openai",
    avatarEnabled: process.env.ENABLE_AVATAR === 'true',
    resumeParsingEnabled: true,
    version: "3.0.0"
  });
});

export default router;
