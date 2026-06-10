import mongoose from 'mongoose';

const showtimeSchema = new mongoose.Schema(
  {
    movie: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Movie',
      required: true,
    },
    date: { type: String, required: true },
    time: { type: String, required: true },
    hall: { type: String, required: true },
    totalSeats: { type: Number, default: 60 },
    bookedSeats: [{ type: String }],
    price: { type: Number, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

showtimeSchema.index({ movie: 1, date: 1 });

export default mongoose.model('Showtime', showtimeSchema);
