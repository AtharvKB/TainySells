const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect, getJwtSecret } = require('../middleware/auth');

const router = express.Router();
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, getJwtSecret(), {
    expiresIn: '7d',
  });

// POST /api/auth/register (customer registration by default)
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, favoriteColor, favoriteAnimal, dpdpConsent } = req.body;
    if (!name || !email || !password || !favoriteColor || !favoriteAnimal) {
      return res.status(400).json({
        message: 'Name, email, password, favorite color, and favorite animal are required',
      });
    }
    if (!EMAIL_REGEX.test(String(email).trim())) {
      return res.status(400).json({ message: 'Please provide a valid email address' });
    }
    if (String(password).length < 6 || String(password).length > 128) {
      return res
        .status(400)
        .json({ message: 'Password must be between 6 and 128 characters' });
    }
    if (dpdpConsent !== true) {
      return res.status(400).json({
        message: 'Explicit DPDP Act consent is required before creating an account',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password,
      role: 'customer',
      consentGiven: true,
      consentTimestamp: new Date(),
      favoriteColor: String(favoriteColor).trim().toLowerCase(),
      favoriteAnimal: String(favoriteAnimal).trim().toLowerCase(),
    });

    const token = signToken(user);
    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to register user' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select(
      '+password'
    );
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = signToken(user);
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to sign in' });
  }
});

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  res.json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      consentGiven: req.user.consentGiven,
      consentTimestamp: req.user.consentTimestamp,
    },
  });
});

// POST /api/auth/reset-password (Self-service recovery via favorite color & favorite animal)
router.post('/reset-password', async (req, res) => {
  try {
    const { email, favoriteColor, favoriteAnimal, newPassword } = req.body;
    if (!email || !favoriteColor || !favoriteAnimal || !newPassword) {
      return res.status(400).json({
        message: 'Email, favorite color, favorite animal, and new password are required',
      });
    }
    if (String(newPassword).length < 6 || String(newPassword).length > 128) {
      return res
        .status(400)
        .json({ message: 'New password must be between 6 and 128 characters' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select(
      '+favoriteColor +favoriteAnimal'
    );

    if (!user || !user.favoriteColor || !user.favoriteAnimal) {
      return res.status(400).json({ message: 'Email or recovery answers did not match' });
    }

    const colorMatch = user.favoriteColor === String(favoriteColor).trim().toLowerCase();
    const animalMatch = user.favoriteAnimal === String(favoriteAnimal).trim().toLowerCase();

    if (!colorMatch || !animalMatch) {
      return res.status(400).json({ message: 'Email or recovery answers did not match' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password updated successfully. You can now sign in.' });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to reset password' });
  }
});

// DELETE /api/auth/me — DPDP Act Right to Erasure / Consent Withdrawal
router.delete('/me', protect, async (req, res) => {
  try {
    if (req.user.role === 'admin') {
      return res.status(400).json({
        message: 'Admin accounts cannot be self-deleted from the storefront portal.',
      });
    }
    await User.findByIdAndDelete(req.user._id);
    res.json({ message: 'Consent withdrawn and personal account data erased.' });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to erase account data' });
  }
});

module.exports = router;
