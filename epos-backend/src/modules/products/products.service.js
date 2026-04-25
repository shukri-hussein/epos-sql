import { API_MESSAGES, HTTP_STATUS } from '../../config/constants.js';
import ApiError from '../../utils/apiError.js';
import {
  createProduct,
  deleteProduct,
  findAllProducts,
  findCategoryById,
  findProductById,
  findProductByQrCode,
  findProductBySku,
  updateProduct,
  updateProductStatus,
} from './products.repository.js';

const normalizeProductName = (productName) =>
  productName.trim().replace(/\s+/g, ' ');

const normalizeSku = (sku) => sku.trim().replace(/\s+/g, '').toUpperCase();

const normalizeQrCode = (qrCode) => {
  if (typeof qrCode !== 'string') {
    return null;
  }

  const normalizedQrCode = qrCode.trim();
  return normalizedQrCode.length > 0 ? normalizedQrCode : null;
};

const ensureCategoryExists = async (categoryId) => {
  const category = await findCategoryById(categoryId);

  if (!category) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, API_MESSAGES.CATEGORY_NOT_FOUND);
  }

  return category;
};

const ensureProductExists = async (productId) => {
  const product = await findProductById(productId);

  if (!product) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, API_MESSAGES.PRODUCT_NOT_FOUND);
  }

  return product;
};

const ensureProductSkuAvailable = async (sku, excludedProductId = null) => {
  const existingProduct = await findProductBySku(sku);

  if (existingProduct && existingProduct.product_id !== excludedProductId) {
    throw new ApiError(HTTP_STATUS.CONFLICT, API_MESSAGES.PRODUCT_SKU_EXISTS);
  }
};

const ensureProductQrCodeAvailable = async (qrCode, excludedProductId = null) => {
  if (!qrCode) {
    return;
  }

  const existingProduct = await findProductByQrCode(qrCode);

  if (existingProduct && existingProduct.product_id !== excludedProductId) {
    throw new ApiError(
      HTTP_STATUS.CONFLICT,
      API_MESSAGES.PRODUCT_QR_CODE_EXISTS,
    );
  }
};

const listProducts = async (filters) =>
  findAllProducts({
    search: filters.search,
    categoryId: filters.categoryId,
    isActive: filters.isActive,
  });

const getProductById = async (productId) => ensureProductExists(productId);

const createNewProduct = async ({
  categoryId,
  productName,
  sku,
  qrCode,
  unitPrice,
  stockQuantity,
  lowStockThreshold,
  isActive = true,
}) => {
  await ensureCategoryExists(categoryId);

  const normalizedProductName = normalizeProductName(productName);
  const normalizedSku = normalizeSku(sku);
  const normalizedQrCode = normalizeQrCode(qrCode);

  await ensureProductSkuAvailable(normalizedSku);
  await ensureProductQrCodeAvailable(normalizedQrCode);

  try {
    return await createProduct({
      categoryId,
      productName: normalizedProductName,
      sku: normalizedSku,
      qrCode: normalizedQrCode,
      unitPrice,
      stockQuantity,
      lowStockThreshold,
      isActive,
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      if (error.message.includes('uq_products_qr_code')) {
        throw new ApiError(
          HTTP_STATUS.CONFLICT,
          API_MESSAGES.PRODUCT_QR_CODE_EXISTS,
        );
      }

      throw new ApiError(HTTP_STATUS.CONFLICT, API_MESSAGES.PRODUCT_SKU_EXISTS);
    }

    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, API_MESSAGES.CATEGORY_NOT_FOUND);
    }

    throw error;
  }
};

const updateExistingProduct = async (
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
  await ensureProductExists(productId);
  await ensureCategoryExists(categoryId);

  const normalizedProductName = normalizeProductName(productName);
  const normalizedSku = normalizeSku(sku);
  const normalizedQrCode = normalizeQrCode(qrCode);

  await ensureProductSkuAvailable(normalizedSku, productId);
  await ensureProductQrCodeAvailable(normalizedQrCode, productId);

  try {
    return await updateProduct(productId, {
      categoryId,
      productName: normalizedProductName,
      sku: normalizedSku,
      qrCode: normalizedQrCode,
      unitPrice,
      stockQuantity,
      lowStockThreshold,
      isActive,
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      if (error.message.includes('uq_products_qr_code')) {
        throw new ApiError(
          HTTP_STATUS.CONFLICT,
          API_MESSAGES.PRODUCT_QR_CODE_EXISTS,
        );
      }

      throw new ApiError(HTTP_STATUS.CONFLICT, API_MESSAGES.PRODUCT_SKU_EXISTS);
    }

    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, API_MESSAGES.CATEGORY_NOT_FOUND);
    }

    throw error;
  }
};

const updateExistingProductStatus = async (productId, isActive) => {
  await ensureProductExists(productId);
  return updateProductStatus(productId, isActive);
};

const removeProduct = async (productId) => {
  await ensureProductExists(productId);

  try {
    await deleteProduct(productId);
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      throw new ApiError(
        HTTP_STATUS.CONFLICT,
        'Product cannot be deleted because it is in use.',
      );
    }

    throw error;
  }
};

export {
  createNewProduct,
  getProductById,
  listProducts,
  removeProduct,
  updateExistingProduct,
  updateExistingProductStatus,
};
