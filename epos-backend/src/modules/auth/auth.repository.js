import pool from '../../config/db.js';

const userWithRoleSelect = `
  SELECT
    u.user_id,
    u.role_id,
    r.role_name,
    u.full_name,
    u.email,
    u.password_hash,
    u.is_active,
    u.created_at
  FROM users u
  INNER JOIN roles r ON r.role_id = u.role_id
`;

const findUserByEmail = async (email) => {
  const [rows] = await pool.query(
    `
      ${userWithRoleSelect}
      WHERE u.email = ?
      LIMIT 1
    `,
    [email],
  );

  return rows[0] || null;
};

const findUserWithRoleById = async (userId) => {
  const [rows] = await pool.query(
    `
      ${userWithRoleSelect}
      WHERE u.user_id = ?
      LIMIT 1
    `,
    [userId],
  );

  return rows[0] || null;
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

const createUser = async ({ roleId, fullName, email, passwordHash }) => {
  const [result] = await pool.query(
    `
      INSERT INTO users (role_id, full_name, email, password_hash)
      VALUES (?, ?, ?, ?)
    `,
    [roleId, fullName, email, passwordHash],
  );

  return findUserWithRoleById(result.insertId);
};

export { createUser, findRoleById, findUserByEmail, findUserWithRoleById };
