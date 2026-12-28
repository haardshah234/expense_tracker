import User from '../users/user.model.js';

import {
  hash_password,
  verify_password,
} from '../../utils/password.utils.js';

import { generate_access_token } from '../../utils/jwt.utils.js';

const create_service_error = (message, status_code) => {
  const error = new Error(message);
  error.statusCode = status_code;
  return error;
};

const sanitize_user = (user) => {
  const user_object = user.toObject();

  delete user_object.password_hash;
  delete user_object.token_version;
  delete user_object.__v;

  return user_object;
};

export const register_user = async ({
  first_name,
  last_name,
  email,
  password,
}) => {
  const normalized_email = email.trim().toLowerCase();
  const password_hash = await hash_password(password);

  try {
    const user = await User.create({
      first_name,
      last_name,
      email: normalized_email,
      password_hash,
    });

    const access_token = await generate_access_token(
      user._id,
      user.token_version,
    );

    return {
      user: sanitize_user(user),
      access_token,
    };
  } catch (error) {
    if (error.code === 11000) {
      throw create_service_error(
        'An account with this email address already exists.',
        409,
      );
    }

    throw error;
  }
};

export const login_user = async ({ email, password }) => {
  const normalized_email = email.trim().toLowerCase();

  const user = await User.findOne({
    email: normalized_email,
  }).select('+password_hash +token_version');

  if (!user || !user.is_active) {
    throw create_service_error(
      'Invalid email or password.',
      401,
    );
  }

  const password_is_valid = await verify_password(
    password,
    user.password_hash,
  );

  if (!password_is_valid) {
    throw create_service_error(
      'Invalid email or password.',
      401,
    );
  }

  const access_token = await generate_access_token(
    user._id,
    user.token_version,
  );

  return {
    user: sanitize_user(user),
    access_token,
  };
};

export const logout_user = async (user_id) => {
  const result = await User.updateOne(
    {
      _id: user_id,
      is_active: true,
    },
    {
      $inc: {
        token_version: 1,
      },
    },
  );

  if (result.matchedCount === 0) {
    throw create_service_error(
      'Unable to complete logout.',
      401,
    );
  }
};
