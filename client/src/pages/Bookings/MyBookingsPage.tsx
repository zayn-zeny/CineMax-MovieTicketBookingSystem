import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Ticket, Calendar, Clock, MapPin, XCircle, CheckCircle, Film } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../lib/api';

export default function MyBookingsPage() {
  const queryClient = useQueryClient();

  const { data: bookings, isLoading } = useQuery({
    queryKey: ['myBookings'],
    queryFn: async () => {
      const { data } = await api.get('/bookings/my');
      return data;
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.patch(`/bookings/${id}/cancel`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myBookings'] });
      toast.success('Booking cancelled');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to cancel');
    },
  });

  if (isLoading) {
    return (
      <div className="page-container min-h-screen">
        <h1 className="section-title mb-8">My Bookings</h1>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card p-6 flex gap-4">
              <div className="w-20 h-28 skeleton rounded-xl" />
              <div className="flex-1 space-y-3">
                <div className="h-5 skeleton w-1/3" />
                <div className="h-4 skeleton w-1/2" />
                <div className="h-4 skeleton w-1/4" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="page-container min-h-screen">
      <h1 className="section-title flex items-center gap-3 mb-2">
        <Ticket className="w-8 h-8 text-indigo-400" />
        My Bookings
      </h1>
      <p className="section-subtitle">Manage your movie tickets</p>

      {!bookings || bookings.length === 0 ? (
        <div className="text-center py-20">
          <Film className="w-16 h-16 text-gray-700 mx-auto mb-4" />
          <h3 className="text-xl text-gray-400 mb-2">No bookings yet</h3>
          <p className="text-gray-600 mb-4">Start by browsing our movie collection</p>
          <a href="/movies" className="btn-primary inline-block">Browse Movies</a>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking: any, i: number) => (
            <motion.div
              key={booking._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card p-5 sm:p-6"
            >
              <div className="flex flex-col sm:flex-row gap-4">
                {/* Poster */}
                {booking.movie?.poster && (
                  <img
                    src={booking.movie.poster}
                    alt={booking.movie.title}
                    className="w-20 h-28 rounded-xl object-cover border border-white/10 flex-shrink-0"
                  />
                )}

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h3 className="font-semibold text-white text-lg">{booking.movie?.title}</h3>
                    <span
                      className={booking.status === 'confirmed' ? 'badge-success' : 'badge-danger'}
                    >
                      {booking.status === 'confirmed' ? (
                        <><CheckCircle className="w-3 h-3 mr-1" /> Confirmed</>
                      ) : (
                        <><XCircle className="w-3 h-3 mr-1" /> Cancelled</>
                      )}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm text-gray-400 mb-3">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-gray-600" />
                      {booking.showtime?.date}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-gray-600" />
                      {booking.showtime?.time}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-gray-600" />
                      {booking.showtime?.hall}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Ticket className="w-3.5 h-3.5 text-gray-600" />
                      {booking.seats?.join(', ')}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs text-gray-600">Ref: </span>
                      <span className="text-xs font-mono text-indigo-300">{booking.bookingRef}</span>
                      <span className="text-gray-600 mx-2">•</span>
                      <span className="font-semibold text-white">${booking.totalAmount}</span>
                    </div>

                    {booking.status === 'confirmed' && (
                      <button
                        onClick={() => {
                          if (window.confirm('Are you sure you want to cancel this booking?')) {
                            cancelMutation.mutate(booking._id);
                          }
                        }}
                        disabled={cancelMutation.isPending}
                        className="text-xs text-red-400 hover:text-red-300 border border-red-500/20 hover:border-red-500/40 px-3 py-1.5 rounded-lg transition-all"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
