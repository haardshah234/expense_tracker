import { z } from 'zod';

const email_schema = z
  .string()
  .trim()
  .email('Please provide a valid email address.')
  .max(254, 'Email address is too long.')
  .transform((email) => email.toLowerCase());

const password_schema = z
  .string()
  .min(12, 'Password must be at least 12 characters long.')
  .max(128, 'Password cannot exceed 128 characters.');

export const registration_schema = z
  .object({
    first_name: z
      .string()
      .trim()
      .min(1, 'First name is required.')
      .max(50, 'First name cannot exceed 50 characters.'),

    last_name: z
      .string()
      .trim()
      .min(1, 'Last name is required.')
      .max(50, 'Last name cannot exceed 50 characters.'),

    email: email_schema,

    password: password_schema,
  })
  .strict();

export const login_schema = z
  .object({
    email: email_schema,

    password: z
      .string()
      .min(1, 'Password is required.')
      .max(128, 'Password cannot exceed 128 characters.'),
  })
  .strict();
