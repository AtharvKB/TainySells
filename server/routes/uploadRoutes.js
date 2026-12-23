const express = require('express');
const { upload } = require('../config/cloudinary');
const { protect, requireAdmin } = require('../middleware/auth');

const router = express.Router();

const ensureCloudinaryConfigured = (req, res, next) => {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  if (!cloudName || !apiKey || !apiSecret) {
    return res.status(500).json({
      message:
        'Cloudinary credentials are not configured on the server. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.',
    });
  }
  next();
};

// POST /api/upload
// Accepts multipart/form-data with field "image" or "images", streams to Cloudinary,
// and returns the secure image URL(s) to persist in MongoDB.
router.post('/', protect, requireAdmin, ensureCloudinaryConfigured, (req, res) => {
  const uploader = upload.any();
  uploader(req, res, (err) => {
    if (err) {
      return res.status(400).json({ message: err.message || 'Image upload failed' });
    }

    const files = req.files || (req.file ? [req.file] : []);
    if (!files.length) {
      return res.status(400).json({ message: 'Please attach an image file to upload' });
    }

    const uploaded = files.map((file) => ({
      url: file.path,
      publicId: file.filename,
      originalName: file.originalname,
    }));

    return res.status(201).json({
      url: uploaded[0].url,
      urls: uploaded.map((item) => item.url),
      files: uploaded,
    });
  });
});

module.exports = router;
