import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Booking from '../models/Booking.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

// GET /api/users/profile – get current user profile
router.get('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password -refreshToken');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/users/profile – update profile
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, avatar } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (name) user.name = name;
    if (avatar !== undefined) user.avatar = avatar;
    await user.save();

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/users/password – change password
router.put('/password', protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    const salt = await bcrypt.genSalt(12);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/users/stats – user dashboard stats
router.get('/stats', protect, async (req, res) => {
  try {
    const totalBookings = await Booking.countDocuments({ user: req.user._id });
    const activeBookings = await Booking.countDocuments({
      user: req.user._id,
      status: 'confirmed',
    });
    const cancelledBookings = await Booking.countDocuments({
      user: req.user._id,
      status: 'cancelled',
    });

    const bookings = await Booking.find({ user: req.user._id, status: 'confirmed' });
    const totalSpent = bookings.reduce((sum, b) => sum + b.totalAmount, 0);

    res.json({ totalBookings, activeBookings, cancelledBookings, totalSpent });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/users (admin) – list all users
router.get('/', protect, admin, async (req, res) => {
  try {
    const users = await User.find().select('-password -refreshToken').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/users/admin/stats (admin) – admin dashboard stats
router.get('/admin/stats', protect, admin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalBookings = await Booking.countDocuments();
    const totalRevenue = (await Booking.find({ status: 'confirmed' }))
      .reduce((sum, b) => sum + b.totalAmount, 0);
    const recentBookings = await Booking.find()
      .populate('movie', 'title')
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({ totalUsers, totalBookings, totalRevenue, recentBookings });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
