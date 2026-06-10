import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, Clock, Play } from 'lucide-react';

interface MovieCardProps {
  movie: {
    _id: string;
    title: string;
    poster: string;
    genre: string[];
    rating: number;
    duration: number;
    status: string;
  };
  index?: number;
}

export default function MovieCard({ movie, index = 0 }: MovieCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
    >
      <Link
        to={`/movies/${movie._id}`}
        className="group block glass-card-hover overflow-hidden"
      >
        {/* Poster */}
        <div className="relative aspect-[2/3] overflow-hidden">
          <img
            src={movie.poster}
            alt={movie.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
          />
          {/* Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
            <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/30">
              <Play className="w-6 h-6 text-white fill-white ml-0.5" />
            </div>
          </div>

          {/* Status badge */}
          {movie.status === 'coming_soon' && (
            <div className="absolute top-3 left-3 badge-accent">
              Coming Soon
            </div>
          )}

          {/* Rating */}
          <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-1 rounded-lg bg-black/60 backdrop-blur-sm">
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            <span className="text-xs font-semibold text-white">{movie.rating.toFixed(1)}</span>
          </div>
        </div>

        {/* Info */}
        <div className="p-4">
          <h3 className="font-semibold text-white text-sm mb-2 line-clamp-1 group-hover:text-indigo-300 transition-colors">
            {movie.title}
          </h3>
          <div className="flex items-center justify-between">
            <div className="flex flex-wrap gap-1">
              {movie.genre.slice(0, 2).map((g) => (
                <span key={g} className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-gray-400">
                  {g}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-1 text-gray-500 text-xs">
              <Clock className="w-3 h-3" />
              {movie.duration}m
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
