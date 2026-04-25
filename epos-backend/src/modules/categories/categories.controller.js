import { API_MESSAGES, HTTP_STATUS } from '../../config/constants.js';
import asyncHandler from '../../utils/asyncHandler.js';
import sendResponse from '../../utils/apiResponse.js';
import {
  createNewCategory,
  getCategoryById,
  listCategories,
  removeCategory,
  updateExistingCategory,
} from './categories.service.js';

const getCategories = asyncHandler(async (_request, response) => {
  const categories = await listCategories();

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.CATEGORIES_FETCHED,
    data: categories,
  });
});

const getCategory = asyncHandler(async (request, response) => {
  const category = await getCategoryById(Number(request.params.categoryId));

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.CATEGORY_FETCHED,
    data: category,
  });
});

const createCategory = asyncHandler(async (request, response) => {
  const category = await createNewCategory({
    categoryName: request.body.category_name,
    description: request.body.description,
  });

  return sendResponse(response, {
    statusCode: HTTP_STATUS.CREATED,
    message: API_MESSAGES.CATEGORY_CREATED,
    data: category,
  });
});

const updateCategory = asyncHandler(async (request, response) => {
  const category = await updateExistingCategory(Number(request.params.categoryId), {
    categoryName: request.body.category_name,
    description: request.body.description,
  });

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.CATEGORY_UPDATED,
    data: category,
  });
});

const deleteCategory = asyncHandler(async (request, response) => {
  await removeCategory(Number(request.params.categoryId));

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.CATEGORY_DELETED,
  });
});

export {
  createCategory,
  deleteCategory,
  getCategories,
  getCategory,
  updateCategory,
};
