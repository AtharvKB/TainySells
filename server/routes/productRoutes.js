const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const { protect, requireAdmin } = require('../middleware/auth');

const router = express.Router();

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const normalizeImages = (images) =>
  Array.isArray(images)
    ? images.filter((u) => typeof u === 'string' && u.trim()).map((u) => u.trim())
    : typeof images === 'string' && images.trim()
    ? [images.trim()]
    : [];

const normalizeSizes = (ringSizes) =>
  Array.isArray(ringSizes)
    ? ringSizes.map((s) => String(s).trim()).filter(Boolean)
    : typeof ringSizes === 'string'
    ? ringSizes
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

// GET /api/products
router.get('/', async (req, res) => {
  try {
    const { category, search, featured } = req.query;
    const filter = {};

    if (category && category !== 'All') {
      filter.category = String(category);
    }
    if (featured === 'true') {
      filter.featured = true;
    }
    if (search) {
      const safePattern = escapeRegex(String(search).slice(0, 80));
      filter.$or = [
        { title: { $regex: safePattern, $options: 'i' } },
        { description: { $regex: safePattern, $options: 'i' } },
        { category: { $regex: safePattern, $options: 'i' } },
      ];
    }

    const products = await Product.find(filter).sort({ createdAt: -1 }).limit(250);
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to fetch products' });
  }
});

// GET /api/products/:id
router.get('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid product ID' });
  }
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
  } catch {
    res.status(400).json({ message: 'Invalid product ID' });
  }
});

// POST /api/products (Admin only)
router.post('/', protect, requireAdmin, async (req, res) => {
  try {
    const {
      title,
      description,
      price,
      stockCount,
      images,
      weightInGrams,
      ringSizes,
      category,
      badge,
      featured,
    } = req.body;

    const product = await Product.create({
      title,
      description,
      price: Number(price),
      stockCount: Number(stockCount),
      images: normalizeImages(images),
      weightInGrams: Number(weightInGrams),
      ringSizes: normalizeSizes(ringSizes),
      category: category || 'Pendants',
      badge: badge || '',
      featured: Boolean(featured),
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ message: error.message || 'Failed to create product' });
  }
});

// PUT /api/products/:id (Admin only)
router.put('/:id', protect, requireAdmin, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid product ID' });
  }
  try {
    const allowedUpdates = {};
    const {
      title,
      description,
      price,
      stockCount,
      images,
      weightInGrams,
      ringSizes,
      category,
      badge,
      featured,
    } = req.body;

    if (title !== undefined) allowedUpdates.title = title;
    if (description !== undefined) allowedUpdates.description = description;
    if (price !== undefined) allowedUpdates.price = Number(price);
    if (stockCount !== undefined) allowedUpdates.stockCount = Number(stockCount);
    if (images !== undefined) allowedUpdates.images = normalizeImages(images);
    if (weightInGrams !== undefined) allowedUpdates.weightInGrams = Number(weightInGrams);
    if (ringSizes !== undefined) allowedUpdates.ringSizes = normalizeSizes(ringSizes);
    if (category !== undefined) allowedUpdates.category = category;
    if (badge !== undefined) allowedUpdates.badge = badge;
    if (featured !== undefined) allowedUpdates.featured = Boolean(featured);

    const updated = await Product.findByIdAndUpdate(req.params.id, allowedUpdates, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message || 'Failed to update product' });
  }
});

// DELETE /api/products/:id (Admin only)
router.delete('/:id', protect, requireAdmin, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid product ID' });
  }
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json({ message: 'Product deleted', id: deleted._id });
  } catch {
    res.status(400).json({ message: 'Failed to delete product' });
  }
});

module.exports = router;
