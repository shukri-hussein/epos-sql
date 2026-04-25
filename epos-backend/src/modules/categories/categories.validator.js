const validateCategoryId = (request) => {
  const categoryId = Number(request.params.categoryId);

  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    return [
      {
        field: 'categoryId',
        message: 'categoryId must be a positive integer.',
      },
    ];
  }

  return [];
};

const validateCategoryPayload = (request) => {
  const { category_name: categoryName, description } = request.body;
  const errors = [];

  if (typeof categoryName !== 'string' || categoryName.trim().length === 0) {
    errors.push({
      field: 'category_name',
      message: 'category_name is required.',
    });
  } else if (categoryName.trim().replace(/\s+/g, ' ').length > 100) {
    errors.push({
      field: 'category_name',
      message: 'category_name must not exceed 100 characters.',
    });
  }

  if (description !== undefined && description !== null && typeof description !== 'string') {
    errors.push({
      field: 'description',
      message: 'description must be a string when provided.',
    });
  }

  return errors;
};

export { validateCategoryId, validateCategoryPayload };
