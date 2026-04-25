const validatePositiveInteger = (value) =>
  Number.isInteger(Number(value)) && Number(value) > 0;

const validateInteger = (value) => Number.isInteger(Number(value));

const validateNonNegativeInteger = (value) =>
  Number.isInteger(Number(value)) && Number(value) >= 0;

const isValidDate = (value) => !Number.isNaN(Date.parse(value));

const validateInventoryTxnId = (request) => {
  if (!validatePositiveInteger(request.params.inventoryTxnId)) {
    return [
      {
        field: 'inventoryTxnId',
        message: 'inventoryTxnId must be a positive integer.',
      },
    ];
  }

  return [];
};

const validateInventoryTransactionPayload = (request) => {
  const {
    product_id: productId,
    order_id: orderId,
    transaction_type: transactionType,
    quantity_change: quantityChange,
    balance_after: balanceAfter,
  } = request.body;

  const errors = [];

  if (!validatePositiveInteger(productId)) {
    errors.push({
      field: 'product_id',
      message: 'product_id must be a positive integer.',
    });
  }

  if (orderId !== undefined && orderId !== null && orderId !== '') {
    if (!validatePositiveInteger(orderId)) {
      errors.push({
        field: 'order_id',
        message: 'order_id must be a positive integer when provided.',
      });
    }
  }

  if (
    typeof transactionType !== 'string' ||
    !['SALE', 'RESTOCK', 'ADJUSTMENT'].includes(transactionType.trim().toUpperCase())
  ) {
    errors.push({
      field: 'transaction_type',
      message: 'transaction_type must be SALE, RESTOCK, or ADJUSTMENT.',
    });
  }

  if (!validateInteger(quantityChange)) {
    errors.push({
      field: 'quantity_change',
      message: 'quantity_change must be a whole number.',
    });
  }

  if (
    balanceAfter !== undefined &&
    balanceAfter !== null &&
    balanceAfter !== '' &&
    !validateNonNegativeInteger(balanceAfter)
  ) {
    errors.push({
      field: 'balance_after',
      message: 'balance_after must be a whole number greater than or equal to 0.',
    });
  }

  return errors;
};

const validateInventoryTransactionQuery = (request) => {
  const {
    product_id: productId,
    order_id: orderId,
    transaction_type: transactionType,
    date_from: dateFrom,
    date_to: dateTo,
  } = request.query;

  const errors = [];

  if (productId !== undefined && !validatePositiveInteger(productId)) {
    errors.push({
      field: 'product_id',
      message: 'product_id must be a positive integer when provided.',
    });
  }

  if (orderId !== undefined && !validatePositiveInteger(orderId)) {
    errors.push({
      field: 'order_id',
      message: 'order_id must be a positive integer when provided.',
    });
  }

  if (
    transactionType !== undefined &&
    !['SALE', 'RESTOCK', 'ADJUSTMENT'].includes(String(transactionType).trim().toUpperCase())
  ) {
    errors.push({
      field: 'transaction_type',
      message:
        'transaction_type must be SALE, RESTOCK, or ADJUSTMENT when provided.',
    });
  }

  if (dateFrom !== undefined && !isValidDate(dateFrom)) {
    errors.push({
      field: 'date_from',
      message: 'date_from must be a valid date when provided.',
    });
  }

  if (dateTo !== undefined && !isValidDate(dateTo)) {
    errors.push({
      field: 'date_to',
      message: 'date_to must be a valid date when provided.',
    });
  }

  return errors;
};

export {
  validateInventoryTransactionPayload,
  validateInventoryTransactionQuery,
  validateInventoryTxnId,
};
