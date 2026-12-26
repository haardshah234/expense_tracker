import mongoose from 'mongoose';
import { environment_config } from './environment_config.js';

const database_connection_options = {
  serverSelectionTimeoutMS: 10000,
  socketTimeoutMS: 45000,
  maxPoolSize: 10,
  minPoolSize: 0,
};

export const connect_to_database = async () => {
  try {
    await mongoose.connect(
      environment_config.MONGODB_URI,
      database_connection_options,
    );

    console.info('MongoDB connection established successfully.');

    return mongoose.connection;
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    throw error;
  }
};

export const disconnect_from_database = async () => {
  await mongoose.disconnect();

  console.info('MongoDB connection closed.');
};
