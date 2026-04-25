import { API_MESSAGES, HTTP_STATUS } from '../../config/constants.js';
import asyncHandler from '../../utils/asyncHandler.js';
import sendResponse from '../../utils/apiResponse.js';
import {
  createNewProduct,
  getProductById,
  listProducts,
  removeProduct,
  updateExistingProduct,
  updateExistingProductStatus,
} from './products.service.js';

const parseBooleanFilter = (value) => {
  if (value === undefined) {
    return null;
  }

  if (value === 'true') {
    return true;
  }

  if (value === 'false') {
    return false;
  }

  return null;
};

const getProducts = asyncHandler(async (request, response) => {
  const products = await listProducts({
    search: request.query.search?.trim() || null,
    categoryId: request.query.category_id
      ? Number(request.query.category_id)
      : null,
    isActive: parseBooleanFilter(request.query.is_active),
  });

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.PRODUCTS_FETCHED,
    data: products,
  });
});

const getProduct = asyncHandler(async (request, response) => {
  const product = await getProductById(Number(request.params.productId));

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.PRODUCT_FETCHED,
    data: product,
  });
});

const createProduct = asyncHandler(async (request, response) => {
  const product = await createNewProduct({
    categoryId: Number(request.body.category_id),
    productName: request.body.product_name,
    sku: request.body.sku,
    qrCode: request.body.qr_code,
    unitPrice: Number(request.body.unit_price),
    stockQuantity: Number(request.body.stock_quantity ?? 0),
    lowStockThreshold: Number(request.body.low_stock_threshold ?? 5),
    isActive: request.body.is_active ?? true,
  });

  return sendResponse(response, {
    statusCode: HTTP_STATUS.CREATED,
    message: API_MESSAGES.PRODUCT_CREATED,
    data: product,
  });
});

const updateProduct = asyncHandler(async (request, response) => {
  const product = await updateExistingProduct(Number(request.params.productId), {
    categoryId: Number(request.body.category_id),
    productName: request.body.product_name,
    sku: request.body.sku,
    qrCode: request.body.qr_code,
    unitPrice: Number(request.body.unit_price),
    stockQuantity: Number(request.body.stock_quantity),
    lowStockThreshold: Number(request.body.low_stock_threshold),
    isActive: request.body.is_active,
  });

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.PRODUCT_UPDATED,
    data: product,
  });
});

const updateProductStatus = asyncHandler(async (request, response) => {
  const product = await updateExistingProductStatus(
    Number(request.params.productId),
    request.body.is_active,
  );

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.PRODUCT_STATUS_UPDATED,
    data: product,
  });
});

const deleteProduct = asyncHandler(async (request, response) => {
  await removeProduct(Number(request.params.productId));

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.PRODUCT_DELETED,
  });
});

export {
  createProduct,
  deleteProduct,
  getProduct,
  getProducts,
  updateProduct,
  updateProductStatus,
};
