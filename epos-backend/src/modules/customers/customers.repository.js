import pool from '../../config/db.js';

const buildCustomerFilters = ({ search, phone, email }) => {
  const conditions = [];
  const values = [];

  if (search) {
    conditions.push('(full_name LIKE ? OR phone LIKE ? OR email LIKE ?)');
    values.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  if (phone) {
    conditions.push('phone = ?');
    values.push(phone);
  }

  if (email) {
    conditions.push('email = ?');
    values.push(email);
  }

  return {
    whereClause: conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '',
    values,
  };
};

const findAllCustomers = async (filters = {}) => {
  const { whereClause, values } = buildCustomerFilters(filters);

  const [rows] = await pool.query(
    `
      SELECT customer_id, full_name, phone, email, created_at
      FROM customers
      ${whereClause}
      ORDER BY customer_id DESC
    `,
    values,
  );

  return rows;
};

const findCustomerById = async (customerId) => {
  const [rows] = await pool.query(
    `
      SELECT customer_id, full_name, phone, email, created_at
      FROM customers
      WHERE customer_id = ?
      LIMIT 1
    `,
    [customerId],
  );

  return rows[0] || null;
};

const findCustomerByPhone = async (phone) => {
  const [rows] = await pool.query(
    `
      SELECT customer_id, full_name, phone, email, created_at
      FROM customers
      WHERE phone = ?
      LIMIT 1
    `,
    [phone],
  );

  return rows[0] || null;
};

const findCustomerByEmail = async (email) => {
  const [rows] = await pool.query(
    `
      SELECT customer_id, full_name, phone, email, created_at
      FROM customers
      WHERE email = ?
      LIMIT 1
    `,
    [email],
  );

  return rows[0] || null;
};

const createCustomer = async ({ fullName, phone, email }) => {
  const [result] = await pool.query(
    `
      INSERT INTO customers (full_name, phone, email)
      VALUES (?, ?, ?)
    `,
    [fullName, phone, email],
  );

  return findCustomerById(result.insertId);
};

const updateCustomer = async (customerId, { fullName, phone, email }) => {
  await pool.query(
    `
      UPDATE customers
      SET full_name = ?, phone = ?, email = ?
      WHERE customer_id = ?
    `,
    [fullName, phone, email, customerId],
  );

  return findCustomerById(customerId);
};

const deleteCustomer = async (customerId) => {
  const [result] = await pool.query(
    `
      DELETE FROM customers
      WHERE customer_id = ?
    `,
    [customerId],
  );

  return result.affectedRows > 0;
};

export {
  createCustomer,
  deleteCustomer,
  findAllCustomers,
  findCustomerByEmail,
  findCustomerById,
  findCustomerByPhone,
  updateCustomer,
};
