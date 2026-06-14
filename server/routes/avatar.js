import express from 'express';
import logger from '../utils/logger.js';

const router = express.Router();

// Rule-based text-to-viseme mapping for client lip sync
function generateVisemesFromText(text) {
  const cleanText = (text || '').trim().toLowerCase().replace(/[^a-z\s]/g, '');
  if (!cleanText) {
    return { visemes: [{ time: 0.0, value: "sil" }], duration: 1.0 };
  }

  const words = cleanText.split(/\s+/);
  const durationPerWord = 0.4; // Average 400ms per word
  const duration = words.length * durationPerWord;
  const visemes = [];

  let currentTime = 0;
  
  // Starting silent frame
  visemes.push({ time: 0.0, value: "sil" });
  currentTime += 0.05;

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const syllableCount = Math.max(1, Math.round(word.length / 3));
    const timePerSyllable = durationPerWord / syllableCount;

    for (let s = 0; s < syllableCount; s++) {
      const charIndex = Math.min(s * 3, word.length - 1);
      const char = word[charIndex];
      const nextChar = word[charIndex + 1] || '';
      
      let viseme = 'sil';
      
      // Basic phoneme patterns mapping to viseme codes
      if (char === 'p' || char === 'b' || char === 'm') {
        viseme = 'PP';
      } else if (char === 'f' || char === 'v') {
        viseme = 'FF';
      } else if (char === 't' && nextChar === 'h') {
        viseme = 'TH';
      } else if (char === 't' || char === 'd') {
        viseme = 'DD';
      } else if (char === 'k' || char === 'g') {
        viseme = 'kk';
      } else if (char === 'c' && nextChar === 'h' || char === 'j' || char === 's' && nextChar === 'h') {
        viseme = 'CH';
      } else if (char === 's' || char === 'z') {
        viseme = 'SS';
      } else if (char === 'n') {
        viseme = 'nn';
      } else if (char === 'r') {
        viseme = 'RR';
      } else if (char === 'a') {
        viseme = 'aa';
      } else if (char === 'e') {
        viseme = 'E';
      } else if (char === 'i') {
        viseme = 'ih';
      } else if (char === 'o') {
        viseme = 'oh';
      } else if (char === 'u' || char === 'w') {
        viseme = 'ou';
      } else {
        // Fallback open mouth shape for common vowels/consonants
        const randomVowel = ['aa', 'E', 'ih', 'oh', 'sil'][Math.floor(Math.random() * 5)];
        viseme = randomVowel;
      }

      visemes.push({
        time: parseFloat(currentTime.toFixed(3)),
        value: viseme
      });

      currentTime += timePerSyllable;
    }

    // Small micro-pause between words
    visemes.push({
      time: parseFloat(currentTime.toFixed(3)),
      value: "sil"
    });
    currentTime += 0.05;
  }

  // Cap the final duration and add ending silent viseme
  const finalDuration = parseFloat(currentTime.toFixed(3));
  visemes.push({
    time: finalDuration,
    value: "sil"
  });

  return { visemes, duration: finalDuration };
}

router.post('/visemes', (req, res) => {
  const { text } = req.body;
  
  if (!text) {
    return res.status(400).json({ error: 'Text parameter is required' });
  }

  const result = generateVisemesFromText(text);
  return res.json(result);
});

export default router;
