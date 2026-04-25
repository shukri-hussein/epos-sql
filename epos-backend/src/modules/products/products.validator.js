const validatePositiveInteger = (value) =>
  Number.isInteger(Number(value)) && Number(value) > 0;

const validateNonNegativeInteger = (value) =>
  Number.isInteger(Number(value)) && Number(value) >= 0;

const validatePositiveNumber = (value) =>
  Number.isFinite(Number(value)) && Number(value) > 0;

const validateProductId = (request) => {
  if (!validatePositiveInteger(request.params.productId)) {
    return [
      {
        field: 'productId',
        message: 'productId must be a positive integer.',
      },
    ];
  }

  return [];
};

const validateProductPayload = (request) => {
  const {
    category_id: categoryId,
    product_name: productName,
    sku,
    qr_code: qrCode,
    unit_price: unitPrice,
    stock_quantity: stockQuantity,
    low_stock_threshold: lowStockThreshold,
    is_active: isActive,
  } = request.body;

  const errors = [];

  if (!validatePositiveInteger(categoryId)) {
    errors.push({
      field: 'category_id',
      message: 'category_id must be a positive integer.',
    });
  }

  if (typeof productName !== 'string' || productName.trim().length === 0) {
    errors.push({
      field: 'product_name',
      message: 'product_name is required.',
    });
  } else if (productName.trim().replace(/\s+/g, ' ').length > 150) {
    errors.push({
      field: 'product_name',
      message: 'product_name must not exceed 150 characters.',
    });
  }

  if (typeof sku !== 'string' || sku.trim().length === 0) {
    errors.push({
      field: 'sku',
      message: 'sku is required.',
    });
  } else if (sku.trim().length > 100) {
    errors.push({
      field: 'sku',
      message: 'sku must not exceed 100 characters.',
    });
  }

  if (qrCode !== undefined && qrCode !== null) {
    if (typeof qrCode !== 'string') {
      errors.push({
        field: 'qr_code',
        message: 'qr_code must be a string when provided.',
      });
    } else if (qrCode.trim().length > 150) {
      errors.push({
        field: 'qr_code',
        message: 'qr_code must not exceed 150 characters.',
      });
    }
  }

  if (!validatePositiveNumber(unitPrice)) {
    errors.push({
      field: 'unit_price',
      message: 'unit_price must be a number greater than 0.',
    });
  }

  if (!validateNonNegativeInteger(stockQuantity)) {
    errors.push({
      field: 'stock_quantity',
      message: 'stock_quantity must be an integer greater than or equal to 0.',
    });
  }

  if (!validateNonNegativeInteger(lowStockThreshold)) {
    errors.push({
      field: 'low_stock_threshold',
      message:
        'low_stock_threshold must be an integer greater than or equal to 0.',
    });
  }

  if (isActive !== undefined && typeof isActive !== 'boolean') {
    errors.push({
      field: 'is_active',
      message: 'is_active must be a boolean value.',
    });
  }

  return errors;
};

const validateProductStatusPayload = (request) => {
  if (typeof request.body.is_active !== 'boolean') {
    return [
      {
        field: 'is_active',
        message: 'is_active must be a boolean value.',
      },
    ];
  }

  return [];
};

const validateProductQuery = (request) => {
  const { category_id: categoryId, is_active: isActive } = request.query;
  const errors = [];

  if (categoryId !== undefined && !validatePositiveInteger(categoryId)) {
    errors.push({
      field: 'category_id',
      message: 'category_id must be a positive integer when provided.',
    });
  }

  if (isActive !== undefined && !['true', 'false'].includes(String(isActive))) {
    errors.push({
      field: 'is_active',
      message: 'is_active must be either true or false when provided.',
    });
  }

  return errors;
};

export {
  validateProductId,
  validateProductPayload,
  validateProductQuery,
  validateProductStatusPayload,
};
