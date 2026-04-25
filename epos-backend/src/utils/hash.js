import bcrypt from 'bcrypt';

import env from '../config/env.js';

const hashPassword = async (plainPassword) =>
  bcrypt.hash(plainPassword, env.security.bcryptSaltRounds);

const comparePassword = async (plainPassword, passwordHash) =>
  bcrypt.compare(plainPassword, passwordHash);

export { comparePassword, hashPassword };
