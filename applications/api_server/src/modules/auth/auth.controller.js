import {
  register_user,
  login_user,
  logout_user,
} from './auth.service.js';

export const register_controller = async (
  request,
  response,
) => {
  const result = await register_user(request.validated_body);

  return response.status(201).json({
    success: true,
    message: 'Account created successfully.',
    data: result,
  });
};

export const login_controller = async (
  request,
  response,
) => {
  const result = await login_user(request.validated_body);

  return response.status(200).json({
    success: true,
    message: 'Login successful.',
    data: result,
  });
};

export const logout_controller = async (
  request,
  response,
) => {
  await logout_user(request.user._id);

  return response.status(200).json({
    success: true,
    message: 'Logout successful. All active sessions have been invalidated.',
  });
};

export const profile_controller = async (
  request,
  response,
) => {
  return response.status(200).json({
    success: true,
    message: 'Profile retrieved successfully.',
    data: {
      user: request.user.toJSON(),
    },
  });
};
