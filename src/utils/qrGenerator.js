const QRCode = require('qrcode');
const env = require('../config/env');

const generateQRCode = async (token, options = {}) => {
  const url = `${env.urls.app}/o/${token}`;

  const defaultOptions = {
    errorCorrectionLevel: 'M',
    type: 'png',
    width: 300,
    margin: 2
  };

  const qrOptions = { ...defaultOptions, ...options };

  return QRCode.toBuffer(url, qrOptions);
};

const generateQRCodeDataURL = async (token, options = {}) => {
  const url = `${env.urls.app}/o/${token}`;

  const defaultOptions = {
    errorCorrectionLevel: 'M',
    type: 'image/png',
    width: 300,
    margin: 2
  };

  const qrOptions = { ...defaultOptions, ...options };

  return QRCode.toDataURL(url, qrOptions);
};

module.exports = {
  generateQRCode,
  generateQRCodeDataURL
};
