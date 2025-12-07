const { nanoid } = require('nanoid');

const generateTableToken = () => {
  return nanoid(12);
};

const generateSlug = (name) => {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Ukloni dijakritike
    .replace(/đ/g, 'dj')
    .replace(/ž/g, 'z')
    .replace(/č/g, 'c')
    .replace(/ć/g, 'c')
    .replace(/š/g, 's')
    .replace(/[^a-z0-9]+/g, '-') // Zameni non-alphanumeric sa -
    .replace(/^-+|-+$/g, '') // Ukloni - sa početka i kraja
    .substring(0, 50); // Max 50 karaktera
};

module.exports = {
  generateTableToken,
  generateSlug
};
