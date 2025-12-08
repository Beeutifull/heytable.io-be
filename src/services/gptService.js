const OpenAI = require('openai');
const env = require('../config/env');
const { buildSystemPrompt } = require('../prompts/orderParser');
const logger = require('../utils/logger');
const { AppError, ErrorCodes } = require('../utils/AppError');

const openai = new OpenAI({
  apiKey: env.openai.apiKey
});

const gptService = {
  async parseOrder(transcript, menuItems) {
    const systemPrompt = buildSystemPrompt(menuItems);

    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-4o', // ili "gpt-4o-mini" za uštedu
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: transcript }
        ],
        response_format: { type: 'json_object' },
        temperature: 0.1 // Niska temperatura za konzistentnost
      });

      let result;
      try {
        result = JSON.parse(response.choices[0].message.content);
      } catch {
        logger.error('Failed to parse GPT response as JSON');
        throw new AppError(
          'Failed to process order. Please try again.',
          500,
          ErrorCodes.ORDER_PARSING_ERROR
        );
      }

      logger.info(`GPT parsing result: ${JSON.stringify(result)}`);

      // Transformiši u engleski format za konzistentnost
      return {
        items: (result.stavke || []).map((item) => ({
          id: item.id,
          name: item.naziv,
          quantity: item.kolicina,
          price: item.cena,
          note: item.napomena
        })),
        total: result.ukupno || 0,
        error: result.greska || null
      };
    } catch (err) {
      // If already an AppError, just re-throw
      if (err instanceof AppError) {
        throw err;
      }

      logger.error('GPT parsing error:', err);

      // Handle specific OpenAI API errors
      if (err.status === 429) {
        throw new AppError(
          'Service temporarily unavailable, please try again',
          503,
          ErrorCodes.AI_SERVICE_ERROR
        );
      }

      throw new AppError(
        'Failed to process order. Please try again.',
        500,
        ErrorCodes.ORDER_PARSING_ERROR
      );
    }
  }
};

module.exports = gptService;
