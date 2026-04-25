import pool from '../../config/db.js';

const productSelect = `
  SELECT
    p.product_id,
    p.category_id,
    c.category_name,
    p.product_name,
    p.sku,
    p.qr_code,
    p.unit_price,
    p.stock_quantity,
    p.low_stock_threshold,
    p.is_active,
    p.created_at
  FROM products p
  INNER JOIN categories c ON c.category_id = p.category_id
`;

const buildProductFilters = ({ search, categoryId, isActive }) => {
  const conditions = [];
  const values = [];

  if (search) {
    conditions.push('(p.product_name LIKE ? OR p.sku LIKE ? OR p.qr_code LIKE ?)');
    values.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  if (categoryId !== null) {
    conditions.push('p.category_id = ?');
    values.push(categoryId);
  }

  if (isActive !== null) {
    conditions.push('p.is_active = ?');
    values.push(isActive);
  }

  return {
    whereClause: conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '',
    values,
  };
};

const findAllProducts = async (filters = {}) => {
  const { whereClause, values } = buildProductFilters(filters);

  const [rows] = await pool.query(
    `
      ${productSelect}
      ${whereClause}
      ORDER BY p.product_id DESC
    `,
    values,
  );

  return rows;
};

const findProductById = async (productId) => {
  const [rows] = await pool.query(
    `
      ${productSelect}
      WHERE p.product_id = ?
      LIMIT 1
    `,
    [productId],
  );

  return rows[0] || null;
};

const findProductBySku = async (sku) => {
  const [rows] = await pool.query(
    `
      ${productSelect}
      WHERE p.sku = ?
      LIMIT 1
    `,
    [sku],
  );

  return rows[0] || null;
};

const findProductByQrCode = async (qrCode) => {
  const [rows] = await pool.query(
    `
      ${productSelect}
      WHERE p.qr_code = ?
      LIMIT 1
    `,
    [qrCode],
  );

  return rows[0] || null;
};

const findProductsByCategoryId = async (categoryId) =>
  findAllProducts({ categoryId, search: null, isActive: null });

const findCategoryById = async (categoryId) => {
  const [rows] = await pool.query(
    `
      SELECT category_id, category_name
      FROM categories
      WHERE category_id = ?
      LIMIT 1
    `,
    [categoryId],
  );

  return rows[0] || null;
};

const createProduct = async ({
  categoryId,
  productName,
  sku,
  qrCode,
  unitPrice,
  stockQuantity,
  lowStockThreshold,
  isActive,
}) => {
  const [result] = await pool.query(
    `
      INSERT INTO products (
        category_id,
        product_name,
        sku,
        qr_code,
        unit_price,
        stock_quantity,
        low_stock_threshold,
        is_active
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      categoryId,
      productName,
      sku,
      qrCode,
      unitPrice,
      stockQuantity,
      lowStockThreshold,
      isActive,
    ],
  );

  return findProductById(result.insertId);
};

const updateProduct = async (
  productId,
  {
    categoryId,
    productName,
    sku,
    qrCode,
    unitPrice,
    stockQuantity,
    lowStockThreshold,
    isActive,
  },
) => {
  await pool.query(
    `
      UPDATE products
      SET
        category_id = ?,
        product_name = ?,
        sku = ?,
        qr_code = ?,
        unit_price = ?,
        stock_quantity = ?,
        low_stock_threshold = ?,
        is_active = ?
      WHERE product_id = ?
    `,
    [
      categoryId,
      productName,
      sku,
      qrCode,
      unitPrice,
      stockQuantity,
      lowStockThreshold,
      isActive,
      productId,
    ],
  );

  return findProductById(productId);
};

const updateProductStatus = async (productId, isActive) => {
  await pool.query(
    `
      UPDATE products
      SET is_active = ?
      WHERE product_id = ?
    `,
    [isActive, productId],
  );

  return findProductById(productId);
};

const deleteProduct = async (productId) => {
  const [result] = await pool.query(
    `
      DELETE FROM products
      WHERE product_id = ?
    `,
    [productId],
  );

  return result.affectedRows > 0;
};

export {
  createProduct,
  deleteProduct,
  findAllProducts,
  findCategoryById,
  findProductById,
  findProductByQrCode,
  findProductBySku,
  findProductsByCategoryId,
  updateProduct,
  updateProductStatus,
};
