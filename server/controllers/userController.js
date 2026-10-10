const bcrypt = require('bcryptjs');
const User = require('../models/User');

// @desc    Update current user profile (name, phone)
// @route   PUT /api/users/me
// @access  Private
const updateMe = async (req, res) => {
  try {
    const { name, phone } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ message: 'Name and phone are required.' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    user.name = name.trim();
    user.phone = phone.trim();
    await user.save();

    return res.json({
      message: 'Profile updated successfully.',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('updateMe error:', error);
    return res.status(500).json({ message: 'Server error updating profile.' });
  }
};

// @desc    Get all mechanics
// @route   GET /api/users/mechanics
// @access  Private (Admin)
const getMechanics = async (req, res) => {
  try {
    const mechanics = await User.find({ role: 'mechanic' })
      .select('-password')
      .sort({ createdAt: -1 });

    return res.json(mechanics);
  } catch (error) {
    console.error('getMechanics error:', error);
    return res.status(500).json({ message: 'Server error fetching mechanics.' });
  }
};

// @desc    Create a mechanic account
// @route   POST /api/users/mechanics
// @access  Private (Admin)
const createMechanic = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({ message: 'Name, email, phone, and temporary password are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const mechanic = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      password: hashedPassword,
      role: 'mechanic',
    });

    return res.status(201).json({
      message: 'Mechanic account created successfully.',
      mechanic: {
        _id: mechanic._id,
        name: mechanic.name,
        email: mechanic.email,
        phone: mechanic.phone,
        role: mechanic.role,
        createdAt: mechanic.createdAt,
      },
    });
  } catch (error) {
    console.error('createMechanic error:', error);
    return res.status(500).json({ message: 'Server error creating mechanic.' });
  }
};

module.exports = {
  updateMe,
  getMechanics,
  createMechanic,
};
