import dotenv from 'dotenv';

dotenv.config();

const requiredVariables = [
  'DB_HOST',
  'DB_PORT',
  'DB_USER',
  'DB_NAME',
  'JWT_SECRET',
];

for (const variableName of requiredVariables) {
  if (!process.env[variableName]) {
    throw new Error(`Missing required environment variable: ${variableName}`);
  }
}

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number.parseInt(process.env.PORT || '5000', 10),
  db: {
    host: process.env.DB_HOST,
    port: Number.parseInt(process.env.DB_PORT || '3306', 10),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD || '',
    name: process.env.DB_NAME,
  },
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  },
  auth: {
    publicRegistrationEnabled:
      (process.env.PUBLIC_REGISTRATION_ENABLED || 'true').toLowerCase() === 'true',
    defaultRegisterRoleId: Number.parseInt(
      process.env.DEFAULT_REGISTER_ROLE_ID || '2',
      10,
    ),
  },
  security: {
    bcryptSaltRounds: Number.parseInt(process.env.BCRYPT_SALT_ROUNDS || '12', 10),
  },
};

if (Number.isNaN(env.port)) {
  throw new Error('PORT must be a valid number.');
}

if (Number.isNaN(env.db.port)) {
  throw new Error('DB_PORT must be a valid number.');
}

if (Number.isNaN(env.security.bcryptSaltRounds)) {
  throw new Error('BCRYPT_SALT_ROUNDS must be a valid number.');
}

if (Number.isNaN(env.auth.defaultRegisterRoleId)) {
  throw new Error('DEFAULT_REGISTER_ROLE_ID must be a valid number.');
}

export default env;
