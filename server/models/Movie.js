import mongoose from 'mongoose';

const movieSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    poster: { type: String, required: true },
    backdrop: { type: String, default: '' },
    trailerUrl: { type: String, default: '' },
    genre: [{ type: String }],
    language: { type: String, required: true },
    duration: { type: Number, required: true },
    rating: { type: Number, min: 0, max: 10, default: 0 },
    releaseDate: { type: Date, required: true },
    cast: [
      {
        name: String,
        role: String,
        photo: String,
      },
    ],
    director: { type: String },
    status: {
      type: String,
      enum: ['now_playing', 'coming_soon'],
      default: 'now_playing',
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

movieSchema.index({ title: 'text' });
movieSchema.index({ genre: 1 });

export default mongoose.model('Movie', movieSchema);
