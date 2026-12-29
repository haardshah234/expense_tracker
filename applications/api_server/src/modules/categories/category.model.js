import mongoose from 'mongoose';

const category_schema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required.'],
      trim: true,
      minlength: 1,
      maxlength: 50,
    },

    type: {
      type: String,
      required: [true, 'Category type is required.'],
      enum: {
        values: ['income', 'expense'],
        message: 'Category type must be income or expense.',
      },
    },

    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: undefined,
    },

    is_active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'categories',
    toJSON: {
      transform: (_document, returned_object) => {
        delete returned_object.__v;
        return returned_object;
      },
    },
  },
);

category_schema.index(
  {
    type: 1,
    name: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      user_id: { $exists: false },
    },
    collation: {
      locale: 'en',
      strength: 2,
    },
    name: 'unique_system_category_name_per_type',
  },
);

category_schema.index(
  {
    user_id: 1,
    type: 1,
    name: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      user_id: { $exists: true },
    },
    collation: {
      locale: 'en',
      strength: 2,
    },
    name: 'unique_user_category_name_per_type',
  },
);

const Category =
  mongoose.models.Category ||
  mongoose.model('Category', category_schema);

export default Category;
