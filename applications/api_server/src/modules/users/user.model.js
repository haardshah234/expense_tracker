import mongoose from 'mongoose';

const user_schema = new mongoose.Schema(
  {
    first_name: {
      type: String,
      required: [true, 'First name is required.'],
      trim: true,
      minlength: 1,
      maxlength: 50,
    },

    last_name: {
      type: String,
      required: [true, 'Last name is required.'],
      trim: true,
      minlength: 1,
      maxlength: 50,
    },

    email: {
      type: String,
      required: [true, 'Email address is required.'],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },

    password_hash: {
      type: String,
      required: [true, 'Password hash is required.'],
      select: false,
    },

    is_active: {
      type: Boolean,
      default: true,
    },

    token_version: {
      type: Number,
      default: 0,
      select: false,
    },
  },
  {
    timestamps: true,
    collection: 'users',
    toJSON: {
      transform: (_document, returned_object) => {
        delete returned_object.password_hash;
        delete returned_object.token_version;
        delete returned_object.__v;
        return returned_object;
      },
    },
  },
);

const User =
  mongoose.models.User || mongoose.model('User', user_schema);

export default User;
