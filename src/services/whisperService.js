const fs = require('fs');
const OpenAI = require('openai');
const env = require('../config/env');
const logger = require('../utils/logger');

const openai = new OpenAI({
  apiKey: env.openai.apiKey
});

const whisperService = {
  async transcribe(audioFilePath) {
    // Dodaj ekstenziju jer multer čuva bez nje
    const newPath = audioFilePath + '.webm';
    fs.renameSync(audioFilePath, newPath);

    try {
      const audioFile = fs.createReadStream(newPath);

      const response = await openai.audio.transcriptions.create({
        model: 'whisper-1',
        file: audioFile,
        language: 'sr' // Srpski jezik
      });

      logger.info(`Transcription completed: "${response.text}"`);

      return response.text;
    } finally {
      // UVEK obriši audio fajl (GDPR)
      if (fs.existsSync(newPath)) {
        fs.unlinkSync(newPath);
        logger.info('Audio file deleted');
      }
    }
  }
};

module.exports = whisperService;
