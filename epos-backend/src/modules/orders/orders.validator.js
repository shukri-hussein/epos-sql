const validatePositiveInteger = (value) =>
  Number.isInteger(Number(value)) && Number(value) > 0;

const validateNonNegativeNumber = (value) =>
  Number.isFinite(Number(value)) && Number(value) >= 0;

const isValidDate = (value) => !Number.isNaN(Date.parse(value));

const validateOrderId = (request) => {
  if (!validatePositiveInteger(request.params.orderId)) {
    return [
      {
        field: 'orderId',
        message: 'orderId must be a positive integer.',
      },
    ];
  }

  return [];
};

const validateOrderPayload = (request) => {
  const {
    order_number: orderNumber,
    customer_id: customerId,
    cashier_id: cashierId,
    payment_method: paymentMethod,
    total_amount: totalAmount,
  } = request.body;

  const errors = [];

  if (
    orderNumber !== undefined &&
    orderNumber !== null &&
    String(orderNumber).trim().length > 0
  ) {
    if (typeof orderNumber !== 'string') {
      errors.push({
        field: 'order_number',
        message: 'order_number must be a string when provided.',
      });
    } else if (orderNumber.trim().length > 50) {
      errors.push({
        field: 'order_number',
        message: 'order_number must not exceed 50 characters.',
      });
    }
  }

  if (customerId !== undefined && customerId !== null && customerId !== '') {
    if (!validatePositiveInteger(customerId)) {
      errors.push({
        field: 'customer_id',
        message: 'customer_id must be a positive integer when provided.',
      });
    }
  }

  if (!validatePositiveInteger(cashierId)) {
    errors.push({
      field: 'cashier_id',
      message: 'cashier_id must be a positive integer.',
    });
  }

  if (typeof paymentMethod !== 'string' || paymentMethod.trim().length === 0) {
    errors.push({
      field: 'payment_method',
      message: 'payment_method is required.',
    });
  } else if (!['CASH', 'MOBILE'].includes(paymentMethod.trim().toUpperCase())) {
    errors.push({
      field: 'payment_method',
      message: 'payment_method must be either CASH or MOBILE.',
    });
  }

  if (!validateNonNegativeNumber(totalAmount)) {
    errors.push({
      field: 'total_amount',
      message: 'total_amount must be a number greater than or equal to 0.',
    });
  }

  return errors;
};

const validateOrderQuery = (request) => {
  const {
    cashier_id: cashierId,
    customer_id: customerId,
    payment_method: paymentMethod,
    date_from: dateFrom,
    date_to: dateTo,
  } = request.query;

  const errors = [];

  if (cashierId !== undefined && !validatePositiveInteger(cashierId)) {
    errors.push({
      field: 'cashier_id',
      message: 'cashier_id must be a positive integer when provided.',
    });
  }

  if (customerId !== undefined && !validatePositiveInteger(customerId)) {
    errors.push({
      field: 'customer_id',
      message: 'customer_id must be a positive integer when provided.',
    });
  }

  if (
    paymentMethod !== undefined &&
    !['CASH', 'MOBILE'].includes(String(paymentMethod).trim().toUpperCase())
  ) {
    errors.push({
      field: 'payment_method',
      message: 'payment_method must be either CASH or MOBILE when provided.',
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

const validateCheckoutPayload = (request) => {
  const {
    customer_id: customerId,
    cashier_id: cashierId,
    payment_method: paymentMethod,
    items,
  } = request.body;

  const errors = [];

  if (customerId !== undefined && customerId !== null && customerId !== '') {
    if (!validatePositiveInteger(customerId)) {
      errors.push({
        field: 'customer_id',
        message: 'customer_id must be a positive integer when provided.',
      });
    }
  }

  if (!validatePositiveInteger(cashierId)) {
    errors.push({
      field: 'cashier_id',
      message: 'cashier_id must be a positive integer.',
    });
  }

  if (typeof paymentMethod !== 'string' || paymentMethod.trim().length === 0) {
    errors.push({
      field: 'payment_method',
      message: 'payment_method is required.',
    });
  } else if (!['CASH', 'MOBILE'].includes(paymentMethod.trim().toUpperCase())) {
    errors.push({
      field: 'payment_method',
      message: 'payment_method must be either CASH or MOBILE.',
    });
  }

  if (!Array.isArray(items) || items.length === 0) {
    errors.push({
      field: 'items',
      message: 'items must be a non-empty array.',
    });
  } else {
    items.forEach((item, index) => {
      if (!validatePositiveInteger(item?.product_id)) {
        errors.push({
          field: `items[${index}].product_id`,
          message: 'product_id must be a positive integer.',
        });
      }

      if (!validatePositiveInteger(item?.quantity)) {
        errors.push({
          field: `items[${index}].quantity`,
          message: 'quantity must be a positive integer.',
        });
      }
    });
  }

  return errors;
};

export {
  validateCheckoutPayload,
  validateOrderId,
  validateOrderPayload,
  validateOrderQuery,
};
