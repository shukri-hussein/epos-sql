import pool from '../../config/db.js';

const findAllCategories = async () => {
  const [rows] = await pool.query(
    `
      SELECT category_id, category_name, description, created_at
      FROM categories
      ORDER BY category_id DESC
    `,
  );

  return rows;
};

const findCategoryById = async (categoryId) => {
  const [rows] = await pool.query(
    `
      SELECT category_id, category_name, description, created_at
      FROM categories
      WHERE category_id = ?
      LIMIT 1
    `,
    [categoryId],
  );

  return rows[0] || null;
};

const findCategoryByName = async (categoryName) => {
  const [rows] = await pool.query(
    `
      SELECT category_id, category_name, description, created_at
      FROM categories
      WHERE category_name = ?
      LIMIT 1
    `,
    [categoryName],
  );

  return rows[0] || null;
};

const createCategory = async ({ categoryName, description }) => {
  const [result] = await pool.query(
    `
      INSERT INTO categories (category_name, description)
      VALUES (?, ?)
    `,
    [categoryName, description],
  );

  return findCategoryById(result.insertId);
};

const updateCategory = async (categoryId, { categoryName, description }) => {
  await pool.query(
    `
      UPDATE categories
      SET category_name = ?, description = ?
      WHERE category_id = ?
    `,
    [categoryName, description, categoryId],
  );

  return findCategoryById(categoryId);
};

const deleteCategory = async (categoryId) => {
  const [result] = await pool.query(
    `
      DELETE FROM categories
      WHERE category_id = ?
    `,
    [categoryId],
  );

  return result.affectedRows > 0;
};

export {
  createCategory,
  deleteCategory,
  findAllCategories,
  findCategoryById,
  findCategoryByName,
  updateCategory,
};
