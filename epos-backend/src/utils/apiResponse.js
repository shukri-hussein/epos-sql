const sendResponse = (
  response,
  { statusCode = 200, message, data = null, meta = null } = {},
) => {
  const payload = {
    success: statusCode < 400,
    message,
  };

  if (data !== null) {
    payload.data = data;
  }

  if (meta !== null) {
    payload.meta = meta;
  }

  return response.status(statusCode).json(payload);
};

export default sendResponse;
