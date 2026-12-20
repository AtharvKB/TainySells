const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Product title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Price in INR is required'],
      min: [0, 'Price cannot be negative'],
    },
    stockCount: {
      type: Number,
      required: [true, 'Stock count is required'],
      min: [0, 'Stock count cannot be negative'],
      default: 1,
    },
    images: {
      type: [String],
      required: [true, 'At least one Cloudinary image URL is required'],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one image URL is required',
      },
    },
    weightInGrams: {
      type: Number,
      required: [true, 'Weight in grams is required'],
      min: [0.1, 'Weight must be positive'],
    },
    ringSizes: {
      type: [String],
      default: [],
    },
    category: {
      type: String,
      enum: ['Pendants', 'Bracelets', 'Rings', 'Earrings', 'Keychains', 'Phone charms', 'Pouch'],
      default: 'Pendants',
    },
    badge: {
      type: String,
      trim: true,
      default: '',
    },
    featured: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
