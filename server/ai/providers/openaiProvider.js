import OpenAI from 'openai';
import logger from '../../utils/logger.js';

let openaiClient = null;

function getClient() {
  if (!openaiClient && process.env.OPENAI_API_KEY) {
    openaiClient = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
  }
  return openaiClient;
}

export const openaiProvider = {
  chat: async (params) => {
    const client = getClient();
    if (!client) {
      throw new Error('OpenAI API key not configured');
    }

    const model = process.env.AI_MODEL || 'gpt-4o';
    const temperature = parseFloat(process.env.AI_TEMPERATURE || '0.7');
    const max_tokens = parseInt(process.env.MAX_TOKENS || '1500', 10);

    logger.info(`Sending chat request to OpenAI using model: ${model}`);

    const response = await client.chat.completions.create({
      model,
      messages: params.messages,
      temperature,
      max_tokens,
      response_format: params.jsonMode ? { type: "json_object" } : undefined
    });

    return {
      content: response.choices[0].message.content,
      raw: response
    };
  },

  stream: async (params, res) => {
    const client = getClient();
    if (!client) {
      res.status(500).json({ error: 'OpenAI API key not configured' });
      return;
    }

    const model = process.env.AI_MODEL || 'gpt-4o';
    const temperature = parseFloat(process.env.AI_TEMPERATURE || '0.7');
    const max_tokens = parseInt(process.env.MAX_TOKENS || '1500', 10);

    logger.info(`Starting OpenAI response stream using model: ${model}`);

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    try {
      const stream = await client.chat.completions.create({
        model,
        messages: params.messages,
        temperature,
        max_tokens,
        stream: true
      });

      for await (const chunk of stream) {
        const text = chunk.choices[0]?.delta?.content || '';
        if (text) {
          res.write(`data: ${JSON.stringify({ chunk: text })}\n\n`);
        }
      }

      res.write('data: [DONE]\n\n');
      res.end();
    } catch (err) {
      logger.error('Error in OpenAI stream:', err);
      res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
      res.end();
    }
  }
};
