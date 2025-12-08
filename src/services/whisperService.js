const fs = require('fs');
const OpenAI = require('openai');
const env = require('../config/env');
const logger = require('../utils/logger');
const { AppError, ErrorCodes } = require('../utils/AppError');

const openai = new OpenAI({
  apiKey: env.openai.apiKey
});

const whisperService = {
  async transcribe(audioFilePath) {
    // Dodaj ekstenziju jer multer čuva bez nje
    const newPath = `${audioFilePath}.webm`;

    try {
      fs.renameSync(audioFilePath, newPath);
    } catch (err) {
      logger.error('Failed to rename audio file:', err);
      throw new AppError('Failed to process audio file', 500, ErrorCodes.TRANSCRIPTION_ERROR);
    }

    try {
      const audioFile = fs.createReadStream(newPath);

      const response = await openai.audio.transcriptions.create({
        model: 'whisper-1',
        file: audioFile,
        language: 'sr' // Srpski jezik
      });

      logger.info(`Transcription completed: "${response.text}"`);

      return response.text;
    } catch (err) {
      logger.error('Whisper transcription error:', err);

      // Handle specific OpenAI API errors
      if (err.status === 400) {
        throw new AppError(
          'Invalid audio file format or corrupted file',
          400,
          ErrorCodes.TRANSCRIPTION_ERROR
        );
      }

      if (err.status === 429) {
        throw new AppError(
          'Service temporarily unavailable, please try again',
          503,
          ErrorCodes.AI_SERVICE_ERROR
        );
      }

      throw new AppError(
        'Failed to transcribe audio. Please try again.',
        500,
        ErrorCodes.TRANSCRIPTION_ERROR
      );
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
