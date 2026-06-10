import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Star, Clock, Calendar, Play, ArrowLeft, ChevronRight, User } from 'lucide-react';
import api from '../../lib/api';
import { useAppSelector } from '../../hooks/useRedux';

export default function MovieDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAppSelector((s) => s.auth);
  const [selectedDate, setSelectedDate] = useState('');

  const { data: movie, isLoading } = useQuery({
    queryKey: ['movie', id],
    queryFn: async () => {
      const { data } = await api.get(`/movies/${id}`);
      return data;
    },
    enabled: !!id,
  });

  const { data: showtimes } = useQuery({
    queryKey: ['showtimes', id, selectedDate],
    queryFn: async () => {
      const params: any = { movie: id };
      if (selectedDate) params.date = selectedDate;
      const { data } = await api.get('/showtimes', { params });
      return data;
    },
    enabled: !!id,
  });

  // Generate next 7 days
  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return {
      value: d.toISOString().split('T')[0],
      day: d.toLocaleDateString('en-US', { weekday: 'short' }),
      date: d.getDate(),
      month: d.toLocaleDateString('en-US', { month: 'short' }),
    };
  });

  // Set default date
  if (!selectedDate && dates.length > 0) {
    setSelectedDate(dates[0].value);
  }

  const filteredShowtimes = (showtimes || []).filter((s: any) =>
    selectedDate ? s.date === selectedDate : true
  );

  // Group showtimes by hall
  const hallGroups: Record<string, any[]> = {};
  filteredShowtimes.forEach((s: any) => {
    if (!hallGroups[s.hall]) hallGroups[s.hall] = [];
    hallGroups[s.hall].push(s);
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="page-container text-center py-20">
        <h2 className="text-2xl text-gray-400">Movie not found</h2>
        <Link to="/movies" className="btn-primary mt-4 inline-block">Back to Movies</Link>
      </div>
    );
  }

  return (
    <div>
      {/* Hero Section */}
      <section className="relative h-[60vh] min-h-[500px] overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={movie.backdrop || movie.poster}
            alt={movie.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[rgb(15,15,25)] via-[rgb(15,15,25)]/70 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[rgb(15,15,25)] via-transparent to-[rgb(15,15,25)]/30" />
        </div>

        <div className="relative z-10 h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-end pb-12">
          <div className="flex gap-8 items-end">
            {/* Poster */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="hidden md:block w-60 rounded-2xl overflow-hidden shadow-2xl border border-white/10 flex-shrink-0"
            >
              <img src={movie.poster} alt={movie.title} className="w-full h-auto" />
            </motion.div>

            {/* Info */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="flex-1"
            >
              <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-1 text-gray-400 hover:text-white text-sm mb-4 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>

              <div className="flex flex-wrap items-center gap-2 mb-3">
                {movie.genre?.map((g: string) => (
                  <span key={g} className="badge-primary">{g}</span>
                ))}
              </div>

              <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">{movie.title}</h1>

              <div className="flex flex-wrap items-center gap-4 text-gray-400 text-sm mb-4">
                <span className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  <span className="text-white font-semibold">{movie.rating.toFixed(1)}</span>/10
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" /> {movie.duration} min
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" /> {new Date(movie.releaseDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                </span>
                <span>{movie.language}</span>
              </div>

              {movie.director && (
                <p className="text-sm text-gray-500 mb-4">
                  Directed by <span className="text-gray-300">{movie.director}</span>
                </p>
              )}

              <div className="flex gap-3">
                {movie.trailerUrl && (
                  <a
                    href={`https://www.youtube.com/watch?v=${movie.trailerUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary flex items-center gap-2"
                  >
                    <Play className="w-4 h-4 fill-white" /> Watch Trailer
                  </a>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="page-container">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Synopsis + Cast */}
          <div className="lg:col-span-2 space-y-8">
            {/* Synopsis */}
            <div className="glass-card p-6">
              <h2 className="text-xl font-bold text-white mb-4">Synopsis</h2>
              <p className="text-gray-400 leading-relaxed">{movie.description}</p>
            </div>

            {/* Cast */}
            {movie.cast?.length > 0 && (
              <div className="glass-card p-6">
                <h2 className="text-xl font-bold text-white mb-4">Cast</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {movie.cast.map((member: any, i: number) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white/5">
                      {member.photo ? (
                        <img
                          src={member.photo}
                          alt={member.name}
                          className="w-12 h-12 rounded-full object-cover border border-white/10"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center">
                          <User className="w-5 h-5 text-gray-500" />
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-medium text-white">{member.name}</p>
                        <p className="text-xs text-gray-500">{member.role}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Showtimes */}
          <div>
            <div className="glass-card p-6 sticky top-24">
              <h2 className="text-xl font-bold text-white mb-4">Book Tickets</h2>

              {movie.status === 'coming_soon' ? (
                <div className="text-center py-8">
                  <Calendar className="w-12 h-12 text-amber-400 mx-auto mb-3" />
                  <p className="text-gray-400">Coming Soon</p>
                  <p className="text-sm text-gray-600 mt-1">
                    Releases {new Date(movie.releaseDate).toLocaleDateString()}
                  </p>
                </div>
              ) : (
                <>
                  {/* Date picker */}
                  <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-none">
                    {dates.map((d) => (
                      <button
                        key={d.value}
                        onClick={() => setSelectedDate(d.value)}
                        className={`flex-shrink-0 w-16 py-3 rounded-xl text-center border transition-all ${
                          selectedDate === d.value
                            ? 'gradient-bg border-transparent text-white shadow-lg shadow-indigo-500/20'
                            : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/30'
                        }`}
                      >
                        <div className="text-[10px] uppercase">{d.day}</div>
                        <div className="text-lg font-bold">{d.date}</div>
                        <div className="text-[10px]">{d.month}</div>
                      </button>
                    ))}
                  </div>

                  {/* Showtimes by hall */}
                  {Object.keys(hallGroups).length === 0 ? (
                    <div className="text-center py-6">
                      <p className="text-gray-500 text-sm">No shows available for this date</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {Object.entries(hallGroups).map(([hall, shows]) => (
                        <div key={hall}>
                          <h3 className="text-sm font-medium text-gray-400 mb-2">{hall}</h3>
                          <div className="flex flex-wrap gap-2">
                            {shows.map((show: any) => {
                              const available = show.totalSeats - show.bookedSeats.length;
                              return (
                                <Link
                                  key={show._id}
                                  to={user ? `/booking/${show._id}` : '/login'}
                                  className={`group flex flex-col items-center px-4 py-2.5 rounded-xl border transition-all ${
                                    available === 0
                                      ? 'bg-red-500/10 border-red-500/20 cursor-not-allowed opacity-50'
                                      : 'bg-white/5 border-white/10 hover:border-indigo-500/50 hover:bg-indigo-500/10'
                                  }`}
                                  onClick={(e) => available === 0 && e.preventDefault()}
                                >
                                  <span className="text-sm font-semibold text-white">{show.time}</span>
                                  <span className="text-[10px] text-gray-500">
                                    {available > 0 ? `${available} seats` : 'Full'}
                                  </span>
                                  <span className="text-[10px] text-indigo-400 font-medium">${show.price}</span>
                                </Link>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="h-12" />
    </div>
  );
}
