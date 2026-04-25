const sendErrorResponse = (
  response,
  { statusCode = 500, message, errors = null } = {},
) => {
  const payload = {
    success: false,
    message,
  };

  if (errors !== null) {
    payload.errors = errors;
  }

  return response.status(statusCode).json(payload);
};

export default sendErrorResponse;
