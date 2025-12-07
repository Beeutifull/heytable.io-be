const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { AppError, ErrorCodes } = require('../utils/AppError');
const { generateSlug } = require('../utils/tokenGenerator');
const restaurantRepository = require('../repositories/restaurantRepository');
const env = require('../config/env');

const SALT_ROUNDS = 10;

const authService = {
  async register({ name, email, password }) {
    // Proveri da li email postoji
    const emailExists = await restaurantRepository.existsByEmail(email);
    if (emailExists) {
      throw new AppError('Email already in use', 409, ErrorCodes.EMAIL_TAKEN);
    }

    // Generiši slug
    let slug = generateSlug(name);
    let slugExists = await restaurantRepository.existsBySlug(slug);

    // Ako slug postoji, dodaj random suffix
    if (slugExists) {
      slug = `${slug}-${Date.now().toString(36)}`;
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // Kreiraj restoran
    const restaurant = await restaurantRepository.create({
      name,
      slug,
      email,
      passwordHash
    });

    // Generiši token
    const token = this.generateToken(restaurant);

    return {
      restaurant: {
        id: restaurant.id,
        name: restaurant.name,
        slug: restaurant.slug,
        email: restaurant.email
      },
      token
    };
  },

  async login({ email, password }) {
    // Nađi restoran
    const restaurant = await restaurantRepository.findByEmail(email);

    if (!restaurant) {
      throw new AppError('Invalid email or password', 401, ErrorCodes.INVALID_CREDENTIALS);
    }

    if (!restaurant.isActive) {
      throw new AppError('Account is deactivated', 403, ErrorCodes.FORBIDDEN);
    }

    // Proveri password
    const isPasswordValid = await bcrypt.compare(password, restaurant.passwordHash);

    if (!isPasswordValid) {
      throw new AppError('Invalid email or password', 401, ErrorCodes.INVALID_CREDENTIALS);
    }

    // Generiši token
    const token = this.generateToken(restaurant);

    return {
      restaurant: {
        id: restaurant.id,
        name: restaurant.name,
        slug: restaurant.slug,
        email: restaurant.email
      },
      token
    };
  },

  async getMe(restaurantId) {
    const restaurant = await restaurantRepository.findById(restaurantId);

    if (!restaurant) {
      throw AppError.notFound('Restaurant not found', ErrorCodes.RESTAURANT_NOT_FOUND);
    }

    return {
      id: restaurant.id,
      name: restaurant.name,
      slug: restaurant.slug,
      email: restaurant.email,
      isActive: restaurant.isActive,
      createdAt: restaurant.createdAt
    };
  },

  generateToken(restaurant) {
    return jwt.sign(
      {
        restaurantId: restaurant.id,
        email: restaurant.email
      },
      env.jwt.secret,
      { expiresIn: env.jwt.expiresIn }
    );
  }
};

module.exports = authService;
