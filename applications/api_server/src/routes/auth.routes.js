import { Router } from 'express';

import {
  register_controller,
  login_controller,
  logout_controller,
  profile_controller,
} from '../modules/auth/auth.controller.js';

import {
  registration_schema,
  login_schema,
} from '../modules/auth/auth.validation.js';

import validation_middleware from '../middleware/validation.middleware.js';
import authentication_middleware from '../middleware/authentication.middleware.js';

import {
  login_rate_limiter,
  registration_rate_limiter,
} from '../middleware/auth_rate_limit.middleware.js';

const auth_router = Router();

// Public routes
auth_router.post(
  '/register',
  registration_rate_limiter,
  validation_middleware(registration_schema),
  register_controller,
);

auth_router.post(
  '/login',
  login_rate_limiter,
  validation_middleware(login_schema),
  login_controller,
);

// Protected routes
auth_router.post(
  '/logout',
  authentication_middleware,
  logout_controller,
);

auth_router.get(
  '/profile',
  authentication_middleware,
  profile_controller,
);

export default auth_router;
