import { API_MESSAGES, HTTP_STATUS } from '../../config/constants.js';
import ApiError from '../../utils/apiError.js';
import {
  createCategory,
  deleteCategory,
  findAllCategories,
  findCategoryById,
  findCategoryByName,
  updateCategory,
} from './categories.repository.js';

const normalizeCategoryName = (categoryName) =>
  categoryName.trim().replace(/\s+/g, ' ');

const normalizeDescription = (description) => {
  if (typeof description !== 'string') {
    return null;
  }

  const trimmedDescription = description.trim();
  return trimmedDescription.length > 0 ? trimmedDescription : null;
};

const ensureCategoryExists = async (categoryId) => {
  const category = await findCategoryById(categoryId);

  if (!category) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, API_MESSAGES.CATEGORY_NOT_FOUND);
  }

  return category;
};

const ensureCategoryNameAvailable = async (categoryName, excludedCategoryId = null) => {
  const existingCategory = await findCategoryByName(categoryName);

  if (existingCategory && existingCategory.category_id !== excludedCategoryId) {
    throw new ApiError(HTTP_STATUS.CONFLICT, API_MESSAGES.CATEGORY_NAME_EXISTS);
  }
};

const listCategories = async () => findAllCategories();

const getCategoryById = async (categoryId) => ensureCategoryExists(categoryId);

const createNewCategory = async ({ categoryName, description }) => {
  const normalizedCategoryName = normalizeCategoryName(categoryName);
  const normalizedDescription = normalizeDescription(description);

  await ensureCategoryNameAvailable(normalizedCategoryName);

  try {
    return await createCategory({
      categoryName: normalizedCategoryName,
      description: normalizedDescription,
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      throw new ApiError(HTTP_STATUS.CONFLICT, API_MESSAGES.CATEGORY_NAME_EXISTS);
    }

    throw error;
  }
};

const updateExistingCategory = async (categoryId, { categoryName, description }) => {
  await ensureCategoryExists(categoryId);

  const normalizedCategoryName = normalizeCategoryName(categoryName);
  const normalizedDescription = normalizeDescription(description);

  await ensureCategoryNameAvailable(normalizedCategoryName, categoryId);

  try {
    return await updateCategory(categoryId, {
      categoryName: normalizedCategoryName,
      description: normalizedDescription,
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      throw new ApiError(HTTP_STATUS.CONFLICT, API_MESSAGES.CATEGORY_NAME_EXISTS);
    }

    throw error;
  }
};

const removeCategory = async (categoryId) => {
  await ensureCategoryExists(categoryId);

  try {
    await deleteCategory(categoryId);
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      throw new ApiError(HTTP_STATUS.CONFLICT, API_MESSAGES.CATEGORY_IN_USE);
    }

    throw error;
  }
};

export {
  createNewCategory,
  getCategoryById,
  listCategories,
  removeCategory,
  updateExistingCategory,
};
