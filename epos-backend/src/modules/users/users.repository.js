import pool from '../../config/db.js';

const safeUserSelect = `
  SELECT user_id, role_id, full_name, email, is_active, created_at
  FROM users
`;

const findAllUsers = async () => {
  const [rows] = await pool.query(
    `
      ${safeUserSelect}
      ORDER BY user_id DESC
    `,
  );

  return rows;
};

const findUserById = async (userId) => {
  const [rows] = await pool.query(
    `
      ${safeUserSelect}
      WHERE user_id = ?
      LIMIT 1
    `,
    [userId],
  );

  return rows[0] || null;
};

const findUserByEmail = async (email) => {
  const [rows] = await pool.query(
    `
      SELECT user_id, role_id, full_name, email, is_active, created_at
      FROM users
      WHERE email = ?
      LIMIT 1
    `,
    [email],
  );

  return rows[0] || null;
};

const findUserAuthById = async (userId) => {
  const [rows] = await pool.query(
    `
      SELECT user_id, role_id, full_name, email, password_hash, is_active, created_at
      FROM users
      WHERE user_id = ?
      LIMIT 1
    `,
    [userId],
  );

  return rows[0] || null;
};

const createUser = async ({ roleId, fullName, email, passwordHash, isActive }) => {
  const [result] = await pool.query(
    `
      INSERT INTO users (role_id, full_name, email, password_hash, is_active)
      VALUES (?, ?, ?, ?, ?)
    `,
    [roleId, fullName, email, passwordHash, isActive],
  );

  return findUserById(result.insertId);
};

const updateUser = async (userId, { roleId, fullName, email, isActive }) => {
  await pool.query(
    `
      UPDATE users
      SET role_id = ?, full_name = ?, email = ?, is_active = ?
      WHERE user_id = ?
    `,
    [roleId, fullName, email, isActive, userId],
  );

  return findUserById(userId);
};

const updateUserStatus = async (userId, isActive) => {
  await pool.query(
    `
      UPDATE users
      SET is_active = ?
      WHERE user_id = ?
    `,
    [isActive, userId],
  );

  return findUserById(userId);
};

const updateUserPassword = async (userId, passwordHash) => {
  await pool.query(
    `
      UPDATE users
      SET password_hash = ?
      WHERE user_id = ?
    `,
    [passwordHash, userId],
  );

  return findUserById(userId);
};

const deleteUser = async (userId) => {
  const [result] = await pool.query(
    `
      DELETE FROM users
      WHERE user_id = ?
    `,
    [userId],
  );

  return result.affectedRows > 0;
};

const findRoleById = async (roleId) => {
  const [rows] = await pool.query(
    `
      SELECT role_id, role_name
      FROM roles
      WHERE role_id = ?
      LIMIT 1
    `,
    [roleId],
  );

  return rows[0] || null;
};

export {
  createUser,
  deleteUser,
  findAllUsers,
  findRoleById,
  findUserAuthById,
  findUserByEmail,
  findUserById,
  updateUser,
  updateUserPassword,
  updateUserStatus,
};
