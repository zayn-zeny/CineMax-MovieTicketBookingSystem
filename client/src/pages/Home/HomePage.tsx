import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { Play, Star, ArrowRight, Sparkles, TrendingUp, Clock } from 'lucide-react';
import api from '../../lib/api';
import MovieCard from '../../components/movies/MovieCard';

export default function HomePage() {
  const [heroIdx, setHeroIdx] = useState(0);

  const { data: moviesData } = useQuery({
    queryKey: ['movies', 'now_playing'],
    queryFn: async () => {
      const { data } = await api.get('/movies', { params: { status: 'now_playing', limit: 8 } });
      return data;
    },
  });

  const { data: comingSoonData } = useQuery({
    queryKey: ['movies', 'coming_soon'],
    queryFn: async () => {
      const { data } = await api.get('/movies', { params: { status: 'coming_soon', limit: 4 } });
      return data;
    },
  });

  const movies = moviesData?.movies || [];
  const comingSoon = comingSoonData?.movies || [];
  const heroMovie = movies[heroIdx];

  // Auto-cycle hero
  useEffect(() => {
    if (movies.length <= 1) return;
    const timer = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % Math.min(movies.length, 5));
    }, 6000);
    return () => clearInterval(timer);
  }, [movies.length]);

  return (
    <div>
      {/* ─── HERO ─── */}
      {heroMovie && (
        <section className="relative h-[85vh] min-h-[600px] overflow-hidden">
          {/* Background */}
          <motion.div
            key={heroMovie._id}
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2 }}
            className="absolute inset-0"
          >
            <img
              src={heroMovie.backdrop || heroMovie.poster}
              alt={heroMovie.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[rgb(15,15,25)] via-[rgb(15,15,25)]/80 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-[rgb(15,15,25)] via-transparent to-[rgb(15,15,25)]/30" />
          </motion.div>

          {/* Content */}
          <div className="relative z-10 h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center">
            <motion.div
              key={heroMovie._id + '-content'}
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="max-w-2xl"
            >
              <div className="flex items-center gap-2 mb-4">
                <span className="badge-primary">
                  <Sparkles className="w-3 h-3 mr-1" />
                  Now Playing
                </span>
                <span className="badge-accent">
                  <Star className="w-3 h-3 mr-1 fill-amber-400" />
                  {heroMovie.rating.toFixed(1)}
                </span>
              </div>

              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white mb-4 leading-tight">
                {heroMovie.title}
              </h1>

              <div className="flex items-center gap-4 text-gray-400 text-sm mb-6">
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" /> {heroMovie.duration} min
                </span>
                <span>•</span>
                <span>{heroMovie.genre?.join(', ')}</span>
                <span>•</span>
                <span>{heroMovie.language}</span>
              </div>

              <p className="text-gray-300 text-base leading-relaxed mb-8 line-clamp-3">
                {heroMovie.description}
              </p>

              <div className="flex items-center gap-4">
                <Link to={`/movies/${heroMovie._id}`} className="btn-primary flex items-center gap-2 text-base">
                  <Play className="w-5 h-5 fill-white" /> Book Now
                </Link>
                {heroMovie.trailerUrl && (
                  <a
                    href={`https://www.youtube.com/watch?v=${heroMovie.trailerUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary flex items-center gap-2"
                  >
                    Watch Trailer
                  </a>
                )}
              </div>

              {/* Hero pagination dots */}
              {movies.length > 1 && (
                <div className="flex items-center gap-2 mt-10">
                  {movies.slice(0, 5).map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setHeroIdx(i)}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        i === heroIdx ? 'w-8 bg-indigo-500' : 'w-4 bg-white/20 hover:bg-white/40'
                      }`}
                    />
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        </section>
      )}

      {/* ─── NOW PLAYING ─── */}
      <section className="page-container">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="section-title flex items-center gap-2">
              <TrendingUp className="w-8 h-8 text-indigo-400" />
              Now Playing
            </h2>
            <p className="section-subtitle !mb-0">Catch the latest blockbusters on the big screen</p>
          </div>
          <Link
            to="/movies?status=now_playing"
            className="btn-secondary flex items-center gap-2 !py-2 !px-4 text-sm"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-6">
          {movies.map((movie: any, i: number) => (
            <MovieCard key={movie._id} movie={movie} index={i} />
          ))}
        </div>
      </section>

      {/* ─── COMING SOON ─── */}
      {comingSoon.length > 0 && (
        <section className="page-container">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="section-title flex items-center gap-2">
                <Sparkles className="w-8 h-8 text-amber-400" />
                Coming Soon
              </h2>
              <p className="section-subtitle !mb-0">Upcoming movies you won't want to miss</p>
            </div>
            <Link
              to="/movies?status=coming_soon"
              className="btn-secondary flex items-center gap-2 !py-2 !px-4 text-sm"
            >
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-6">
            {comingSoon.map((movie: any, i: number) => (
              <MovieCard key={movie._id} movie={movie} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* ─── CTA Banner ─── */}
      <section className="page-container">
        <div className="relative overflow-hidden rounded-3xl gradient-bg p-8 sm:p-12">
          <div className="absolute top-0 right-0 w-1/2 h-full opacity-10">
            <div className="w-96 h-96 rounded-full bg-white blur-3xl absolute -top-20 -right-20" />
          </div>
          <div className="relative z-10 max-w-lg">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3">
              Your Cinema, Your Way
            </h2>
            <p className="text-indigo-100/80 mb-6 leading-relaxed">
              Sign up now to book tickets instantly, manage your bookings, and never miss a premiere.
            </p>
            <Link to="/register" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-white text-indigo-700 font-bold hover:bg-indigo-50 transition-colors">
              Get Started <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Spacer */}
      <div className="h-12" />
    </div>
  );
}
