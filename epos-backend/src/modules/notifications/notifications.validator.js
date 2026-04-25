const validatePositiveInteger = (value) =>
  Number.isInteger(Number(value)) && Number(value) > 0;

const validateNotificationId = (request) => {
  if (!validatePositiveInteger(request.params.notificationId)) {
    return [
      {
        field: 'notificationId',
        message: 'notificationId must be a positive integer.',
      },
    ];
  }

  return [];
};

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

export { validateNotificationId, validateProductId };
