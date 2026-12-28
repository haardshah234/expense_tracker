import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { z } from 'zod';

const current_file_path = fileURLToPath(import.meta.url);
const current_directory_path = path.dirname(current_file_path);

const environment_file_path = path.resolve(
  current_directory_path,
  '../../.env',
);

dotenv.config({ path: environment_file_path });

const environment_schema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),

  PORT: z.coerce
    .number()
    .int()
    .positive()
    .max(65535)
    .default(5000),

  MONGODB_URI: z
    .string()
    .min(1, 'MONGODB_URI is required')
    .refine(
      (value) =>
        value.startsWith('mongodb://') ||
        value.startsWith('mongodb+srv://'),
      'MONGODB_URI must be a valid MongoDB connection URI',
    ),

  CLIENT_ORIGIN: z.url(),

  JWT_SECRET: z
    .string()
    .min(32, 'JWT_SECRET must contain at least 32 characters.'),
});

const environment_validation_result =
  environment_schema.safeParse(process.env);

if (!environment_validation_result.success) {
  console.error('Invalid environment configuration:');

  console.error(
    z.prettifyError(environment_validation_result.error),
  );

  process.exit(1);
}

export const environment_config = Object.freeze(
  environment_validation_result.data,
);