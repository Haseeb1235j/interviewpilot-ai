import Anthropic from '@anthropic-ai/sdk';
import logger from '../../utils/logger.js';

let anthropicClient = null;

function getClient() {
  if (!anthropicClient && process.env.ANTHROPIC_API_KEY) {
    anthropicClient = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY
    });
  }
  return anthropicClient;
}

// Convert OpenAI message format to Anthropic message format
function formatMessages(messages) {
  let system = '';
  const filtered = [];
  
  for (const msg of messages) {
    if (msg.role === 'system') {
      system = msg.content;
    } else {
      filtered.push({
        role: msg.role === 'assistant' ? 'assistant' : 'user',
        content: msg.content
      });
    }
  }
  return { system, messages: filtered };
}

export const anthropicProvider = {
  chat: async (params) => {
    const client = getClient();
    if (!client) {
      throw new Error('Anthropic API key not configured');
    }

    const { system, messages } = formatMessages(params.messages);
    const model = process.env.AI_MODEL || 'claude-3-5-sonnet-20240620';
    const temperature = parseFloat(process.env.AI_TEMPERATURE || '0.7');
    const max_tokens = parseInt(process.env.MAX_TOKENS || '1500', 10);

    logger.info(`Sending chat request to Anthropic using model: ${model}`);

    const response = await client.messages.create({
      model,
      max_tokens,
      system,
      messages,
      temperature
    });

    return {
      content: response.content[0].text,
      raw: response
    };
  },

  stream: async (params, res) => {
    const client = getClient();
    if (!client) {
      res.status(500).json({ error: 'Anthropic API key not configured' });
      return;
    }

    const { system, messages } = formatMessages(params.messages);
    const model = process.env.AI_MODEL || 'claude-3-5-sonnet-20240620';
    const temperature = parseFloat(process.env.AI_TEMPERATURE || '0.7');
    const max_tokens = parseInt(process.env.MAX_TOKENS || '1500', 10);

    logger.info(`Starting Anthropic response stream using model: ${model}`);

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    try {
      const stream = await client.messages.create({
        model,
        max_tokens,
        system,
        messages,
        temperature,
        stream: true
      });

      for await (const chunk of stream) {
        if (chunk.type === 'content_block_delta' && chunk.delta?.text) {
          res.write(`data: ${JSON.stringify({ chunk: chunk.delta.text })}\n\n`);
        }
      }

      res.write('data: [DONE]\n\n');
      res.end();
    } catch (err) {
      logger.error('Error in Anthropic stream:', err);
      res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
      res.end();
    }
  }
};
