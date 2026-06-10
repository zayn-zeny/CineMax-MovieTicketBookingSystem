import mongoose from 'mongoose';
import crypto from 'crypto';

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    showtime: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Showtime',
      required: true,
    },
    movie: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Movie',
      required: true,
    },
    seats: [{ type: String, required: true }],
    totalAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: ['confirmed', 'cancelled'],
      default: 'confirmed',
    },
    bookingRef: {
      type: String,
      unique: true,
    },
  },
  { timestamps: true }
);

bookingSchema.pre('save', function (next) {
  if (!this.bookingRef) {
    this.bookingRef = 'MTBS-' + crypto.randomBytes(4).toString('hex').toUpperCase();
  }
  next();
});

bookingSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model('Booking', bookingSchema);
