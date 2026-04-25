import jwt from 'jsonwebtoken';

import env from '../config/env.js';

const generateToken = (user) =>
  jwt.sign(
    {
      user_id: user.user_id,
      role_id: user.role_id,
      role_name: user.role_name ?? null,
      email: user.email,
      is_active: Boolean(user.is_active),
    },
    env.jwt.secret,
    { expiresIn: env.jwt.expiresIn },
  );

const verifyToken = (token) => jwt.verify(token, env.jwt.secret);

export { generateToken, verifyToken };
