const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { nanoid } = require('nanoid');
const { AppError, ErrorCodes } = require('../utils/AppError');
const { generateSlug } = require('../utils/tokenGenerator');
const restaurantRepository = require('../repositories/restaurantRepository');
const pendingRegistrationRepository = require('../repositories/pendingRegistrationRepository');
const emailService = require('./emailService');
const env = require('../config/env');

const SALT_ROUNDS = 10;
const TOKEN_EXPIRY_HOURS = 24;

const authService = {
  async register({ name, email, password }) {
    // Proveri da li email postoji
    const emailExists = await restaurantRepository.existsByEmail(email);
    if (emailExists) {
      throw new AppError('Email already in use', 409, ErrorCodes.EMAIL_TAKEN);
    }

    // Generiši slug
    let slug = generateSlug(name);
    const slugExists = await restaurantRepository.existsBySlug(slug);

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

  /**
   * Inicira registraciju - kreira pending registraciju i šalje verifikacioni email
   */
  async initiateRegistration({ email, name }) {
    // Proveri da li email već postoji kao registrovan restoran
    const emailExists = await restaurantRepository.existsByEmail(email);
    if (emailExists) {
      throw new AppError('Email already in use', 409, ErrorCodes.EMAIL_TAKEN);
    }

    // Generiši verifikacioni token
    const token = nanoid(32);
    const expiresAt = new Date(Date.now() + TOKEN_EXPIRY_HOURS * 60 * 60 * 1000);

    // Upsert pending registraciju (ako već postoji za taj email, zameni je)
    await pendingRegistrationRepository.upsertByEmail(email, {
      name,
      token,
      expiresAt
    });

    // Pošalji verifikacioni email
    await emailService.sendVerificationEmail(email, name, token);

    return {
      message: 'Verification email sent. Please check your inbox.'
    };
  },

  /**
   * Završava registraciju - kreira restoran sa passwordom
   */
  async completeRegistration({ token, password }) {
    // Nađi pending registraciju
    const pending = await pendingRegistrationRepository.findByToken(token);

    if (!pending) {
      throw new AppError('Invalid or expired verification link', 400, ErrorCodes.INVALID_INPUT);
    }

    // Proveri da nije istekao
    if (new Date() > pending.expiresAt) {
      // Obriši isteklu registraciju
      await pendingRegistrationRepository.deleteByToken(token);
      throw new AppError(
        'Verification link has expired. Please register again.',
        400,
        ErrorCodes.TOKEN_EXPIRED
      );
    }

    // Ponovo proveri da email nije zauzet (možda se neko registrovao u međuvremenu)
    const emailExists = await restaurantRepository.existsByEmail(pending.email);
    if (emailExists) {
      await pendingRegistrationRepository.deleteByToken(token);
      throw new AppError('Email already in use', 409, ErrorCodes.EMAIL_TAKEN);
    }

    // Generiši slug
    let slug = generateSlug(pending.name);
    const slugExists = await restaurantRepository.existsBySlug(slug);

    if (slugExists) {
      slug = `${slug}-${Date.now().toString(36)}`;
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // Kreiraj restoran
    const restaurant = await restaurantRepository.create({
      name: pending.name,
      slug,
      email: pending.email,
      passwordHash
    });

    // Obriši pending registraciju
    await pendingRegistrationRepository.deleteByToken(token);

    // Očisti istekle pending registracije (background cleanup)
    pendingRegistrationRepository.deleteExpired().catch(() => {});

    // Generiši JWT token
    const jwtToken = this.generateToken(restaurant);

    return {
      restaurant: {
        id: restaurant.id,
        name: restaurant.name,
        slug: restaurant.slug,
        email: restaurant.email
      },
      token: jwtToken
    };
  },

  /**
   * Verifikuje token - proverava da li je validan i nije istekao
   */
  async verifyToken(token) {
    const pending = await pendingRegistrationRepository.findByToken(token);

    if (!pending) {
      throw new AppError('Invalid verification link', 400, ErrorCodes.INVALID_INPUT);
    }

    if (new Date() > pending.expiresAt) {
      throw new AppError('Verification link has expired', 400, ErrorCodes.TOKEN_EXPIRED);
    }

    return {
      valid: true,
      email: pending.email,
      name: pending.name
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
