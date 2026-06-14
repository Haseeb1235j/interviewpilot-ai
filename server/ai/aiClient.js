import { openaiProvider } from './providers/openaiProvider.js';
import { anthropicProvider } from './providers/anthropicProvider.js';
import { mockProvider } from './providers/mockProvider.js';
import dotenv from 'dotenv';
dotenv.config();

function getProvider() {
  const provider = process.env.AI_PROVIDER || 'mock';
  if (provider === 'openai' && process.env.OPENAI_API_KEY) return openaiProvider;
  if (provider === 'anthropic' && process.env.ANTHROPIC_API_KEY) return anthropicProvider;
  return mockProvider;
}

export const aiClient = {
  chat: (params) => getProvider().chat(params),
  stream: (params, res) => getProvider().stream(params, res),
  isReal: () => {
    const p = process.env.AI_PROVIDER;
    return (p === 'openai' && !!process.env.OPENAI_API_KEY) ||
           (p === 'anthropic' && !!process.env.ANTHROPIC_API_KEY);
  }
};
