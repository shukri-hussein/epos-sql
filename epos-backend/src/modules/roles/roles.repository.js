import pool from '../../config/db.js';

const getAllRoles = async () => {
  const [rows] = await pool.query(
    `
      SELECT role_id, role_name, created_at
      FROM roles
      ORDER BY role_id DESC
    `,
  );

  return rows;
};

const getRoleById = async (roleId) => {
  const [rows] = await pool.query(
    `
      SELECT role_id, role_name, created_at
      FROM roles
      WHERE role_id = ?
      LIMIT 1
    `,
    [roleId],
  );

  return rows[0] || null;
};

const getRoleByName = async (roleName) => {
  const [rows] = await pool.query(
    `
      SELECT role_id, role_name, created_at
      FROM roles
      WHERE role_name = ?
      LIMIT 1
    `,
    [roleName],
  );

  return rows[0] || null;
};

const createRole = async (roleName) => {
  const [result] = await pool.query(
    `
      INSERT INTO roles (role_name)
      VALUES (?)
    `,
    [roleName],
  );

  return getRoleById(result.insertId);
};

const updateRole = async (roleId, roleName) => {
  await pool.query(
    `
      UPDATE roles
      SET role_name = ?
      WHERE role_id = ?
    `,
    [roleName, roleId],
  );

  return getRoleById(roleId);
};

const deleteRole = async (roleId) => {
  const [result] = await pool.query(
    `
      DELETE FROM roles
      WHERE role_id = ?
    `,
    [roleId],
  );

  return result.affectedRows > 0;
};

export {
  createRole,
  deleteRole,
  getAllRoles,
  getRoleById,
  getRoleByName,
  updateRole,
};
