import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Showtime from '../models/Showtime.js';

// POST /api/bookings – atomic booking with Mongoose transaction
export const createBooking = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { showtimeId, seats } = req.body;
    const userId = req.user._id;

    if (!seats || seats.length === 0) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: 'Please select at least one seat' });
    }

    // Fetch showtime within the transaction
    const showtime = await Showtime.findById(showtimeId).session(session);
    if (!showtime) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ message: 'Showtime not found' });
    }

    // Check if any requested seats are already booked
    const alreadyBooked = seats.filter((s) => showtime.bookedSeats.includes(s));
    if (alreadyBooked.length > 0) {
      await session.abortTransaction();
      session.endSession();
      return res.status(409).json({
        message: `Seats already booked: ${alreadyBooked.join(', ')}`,
        conflictingSeats: alreadyBooked,
      });
    }

    // Mark seats as booked
    showtime.bookedSeats.push(...seats);
    await showtime.save({ session });

    // Create booking
    const totalAmount = seats.length * showtime.price;
    const booking = new Booking({
      user: userId,
      showtime: showtimeId,
      movie: showtime.movie,
      seats,
      totalAmount,
    });
    await booking.save({ session });

    await session.commitTransaction();
    session.endSession();

    // Populate for response
    const populatedBooking = await Booking.findById(booking._id)
      .populate('movie', 'title poster')
      .populate('showtime', 'date time hall price');

    res.status(201).json(populatedBooking);
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error('Booking error:', error);
    res.status(500).json({ message: 'Server error during booking' });
  }
};

// GET /api/bookings/my – user's bookings
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('movie', 'title poster genre duration')
      .populate('showtime', 'date time hall price')
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// GET /api/bookings/:id
export const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('movie', 'title poster genre duration rating')
      .populate('showtime', 'date time hall price')
      .populate('user', 'name email');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Only allow owner or admin
    if (
      booking.user._id.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(booking);
  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// PATCH /api/bookings/:id/cancel
export const cancelBooking = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const booking = await Booking.findById(req.params.id).session(session);
    if (!booking) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (
      booking.user.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      await session.abortTransaction();
      session.endSession();
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (booking.status === 'cancelled') {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: 'Booking already cancelled' });
    }

    // Release seats
    const showtime = await Showtime.findById(booking.showtime).session(session);
    if (showtime) {
      showtime.bookedSeats = showtime.bookedSeats.filter(
        (s) => !booking.seats.includes(s)
      );
      await showtime.save({ session });
    }

    booking.status = 'cancelled';
    await booking.save({ session });

    await session.commitTransaction();
    session.endSession();

    res.json({ message: 'Booking cancelled successfully', booking });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error('Cancel booking error:', error);
    res.status(500).json({ message: 'Server error during cancellation' });
  }
};

// GET /api/bookings (admin) – all bookings
export const getAllBookings = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const total = await Booking.countDocuments();
    const bookings = await Booking.find()
      .populate('movie', 'title poster')
      .populate('showtime', 'date time hall')
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({ bookings, total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)) });
  } catch (error) {
    console.error('Get all bookings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
