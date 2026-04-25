const serializeUser = (user) => {
  if (!user) {
    return null;
  }

  const {
    user_id,
    role_id,
    role_name,
    full_name,
    email,
    is_active,
    created_at,
  } = user;

  return {
    user_id,
    role_id,
    ...(role_name ? { role_name } : {}),
    full_name,
    email,
    is_active: Boolean(is_active),
    created_at,
  };
};

const serializeUsers = (users) => users.map(serializeUser);

export { serializeUser, serializeUsers };
