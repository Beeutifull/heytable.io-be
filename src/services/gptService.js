const OpenAI = require('openai');
const env = require('../config/env');
const { buildSystemPrompt } = require('../prompts/orderParser');
const logger = require('../utils/logger');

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

      const result = JSON.parse(response.choices[0].message.content);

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
      logger.error('GPT parsing error:', err);
      throw err;
    }
  }
};

module.exports = gptService;
