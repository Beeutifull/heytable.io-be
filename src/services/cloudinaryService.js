const cloudinary = require('cloudinary').v2;
const env = require('../config/env');
const { AppError, ErrorCodes } = require('../utils/AppError');

// Konfiguracija Cloudinary
cloudinary.config({
  cloud_name: env.cloudinary.cloudName,
  api_key: env.cloudinary.apiKey,
  api_secret: env.cloudinary.apiSecret
});

const cloudinaryService = {
  /**
   * Upload slike na Cloudinary
   * @param {Buffer|string} file - Buffer ili base64 string slike
   * @param {string} folder - Folder na Cloudinary (npr. "menu-items")
   * @param {string} publicId - Opcioni custom ID za sliku
   * @returns {Promise<{url: string, publicId: string}>}
   */
  async uploadImage(file, folder = 'menu-items', publicId = null) {
    try {
      const uploadOptions = {
        folder: `heytable/${folder}`,
        resource_type: 'image',
        transformation: [
          { width: 800, height: 800, crop: 'limit' }, // Max dimenzije
          { quality: 'auto:good' }, // Automatska optimizacija kvaliteta
          { fetch_format: 'auto' } // WebP ako browser podržava
        ]
      };

      if (publicId) {
        uploadOptions.public_id = publicId;
        uploadOptions.overwrite = true;
      }

      // Ako je buffer, konvertuj u base64
      let uploadData = file;
      if (Buffer.isBuffer(file)) {
        uploadData = `data:image/jpeg;base64,${file.toString('base64')}`;
      }

      const result = await cloudinary.uploader.upload(uploadData, uploadOptions);

      return {
        url: result.secure_url,
        publicId: result.public_id
      };
    } catch (error) {
      console.error('Cloudinary upload error:', error);
      throw new AppError('Failed to upload image', 500, ErrorCodes.INTERNAL_ERROR);
    }
  },

  /**
   * Obriši sliku sa Cloudinary
   * @param {string} publicId - Public ID slike za brisanje
   */
  async deleteImage(publicId) {
    try {
      if (!publicId) {
        return;
      }
      await cloudinary.uploader.destroy(publicId);
    } catch (error) {
      console.error('Cloudinary delete error:', error);
      // Ne bacaj grešku - brisanje slike nije kritično
    }
  },

  /**
   * Izvuci public ID iz Cloudinary URL-a
   * @param {string} url - Cloudinary URL
   * @returns {string|null} Public ID ili null
   */
  extractPublicId(url) {
    if (!url || !url.includes('cloudinary')) {
      return null;
    }
    // URL format: https://res.cloudinary.com/CLOUD_NAME/image/upload/v123/heytable/menu-items/abc123.jpg
    const matches = url.match(/\/heytable\/([^.]+)/);
    return matches ? `heytable/${matches[1]}` : null;
  }
};

module.exports = cloudinaryService;
