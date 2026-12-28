import mongoose from 'mongoose';

import User from '../modules/users/user.model.js';
import { verify_access_token } from '../utils/jwt.utils.js';

const authentication_middleware = async (
  request,
  response,
  next,
) => {
  const authorization_header = request.headers.authorization;

  if (!authorization_header?.startsWith('Bearer ')) {
    return response.status(401).json({
      success: false,
      message: 'Authentication required.',
    });
  }

  const access_token = authorization_header.slice(7).trim();

  let token_payload;

  try {
    token_payload = await verify_access_token(access_token);
  } catch {
    return response.status(401).json({
      success: false,
      message: 'Invalid or expired access token.',
    });
  }

  if (
    !mongoose.isValidObjectId(token_payload.sub) ||
    !Number.isSafeInteger(token_payload.token_version) ||
    token_payload.token_version < 0
  ) {
    return response.status(401).json({
      success: false,
      message: 'Invalid or expired access token.',
    });
  }

  const user = await User.findById(token_payload.sub)
    .select('+token_version');

  if (
    !user ||
    !user.is_active ||
    user.token_version !== token_payload.token_version
  ) {
    return response.status(401).json({
      success: false,
      message: 'Invalid or expired access token.',
    });
  }

  request.user = user;

  return next();
};

export default authentication_middleware;
