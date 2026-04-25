const validatePositiveInteger = (value) =>
  Number.isInteger(Number(value)) && Number(value) > 0;

const validatePositiveNumber = (value) =>
  Number.isFinite(Number(value)) && Number(value) > 0;

const validateNonNegativeNumber = (value) =>
  Number.isFinite(Number(value)) && Number(value) >= 0;

const validateOrderItemId = (request) => {
  if (!validatePositiveInteger(request.params.orderItemId)) {
    return [
      {
        field: 'orderItemId',
        message: 'orderItemId must be a positive integer.',
      },
    ];
  }

  return [];
};

const validateOrderItemPayload = (request) => {
  const {
    order_id: orderId,
    product_id: productId,
    quantity,
    unit_price: unitPrice,
    line_total: lineTotal,
  } = request.body;

  const errors = [];

  if (!validatePositiveInteger(orderId)) {
    errors.push({
      field: 'order_id',
      message: 'order_id must be a positive integer.',
    });
  }

  if (!validatePositiveInteger(productId)) {
    errors.push({
      field: 'product_id',
      message: 'product_id must be a positive integer.',
    });
  }

  if (!validatePositiveInteger(quantity)) {
    errors.push({
      field: 'quantity',
      message: 'quantity must be a positive integer.',
    });
  }

  if (!validatePositiveNumber(unitPrice)) {
    errors.push({
      field: 'unit_price',
      message: 'unit_price must be a number greater than 0.',
    });
  }

  if (
    lineTotal !== undefined &&
    lineTotal !== null &&
    lineTotal !== '' &&
    !validateNonNegativeNumber(lineTotal)
  ) {
    errors.push({
      field: 'line_total',
      message: 'line_total must be a number greater than or equal to 0.',
    });
  }

  return errors;
};

const validateOrderItemQuery = (request) => {
  const { order_id: orderId, product_id: productId } = request.query;
  const errors = [];

  if (orderId !== undefined && !validatePositiveInteger(orderId)) {
    errors.push({
      field: 'order_id',
      message: 'order_id must be a positive integer when provided.',
    });
  }

  if (productId !== undefined && !validatePositiveInteger(productId)) {
    errors.push({
      field: 'product_id',
      message: 'product_id must be a positive integer when provided.',
    });
  }

  return errors;
};

export {
  validateOrderItemId,
  validateOrderItemPayload,
  validateOrderItemQuery,
};
