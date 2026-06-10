import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ArrowLeft, Ticket, Clock, MapPin, Calendar, CreditCard, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../lib/api';
import SeatPicker from '../../components/booking/SeatPicker';

export default function BookingPage() {
  const { showtimeId } = useParams();
  const navigate = useNavigate();
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [bookingSuccess, setBookingSuccess] = useState<any>(null);

  const { data: showtime, isLoading } = useQuery({
    queryKey: ['showtime', showtimeId],
    queryFn: async () => {
      const { data } = await api.get(`/showtimes/${showtimeId}`);
      return data;
    },
    enabled: !!showtimeId,
  });

  const bookMutation = useMutation({
    mutationFn: async () => {
      const { data } = await api.post('/bookings', {
        showtimeId,
        seats: selectedSeats,
      });
      return data;
    },
    onSuccess: (data) => {
      setBookingSuccess(data);
      toast.success('Booking confirmed! 🎬');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Booking failed');
    },
  });

  const totalAmount = selectedSeats.length * (showtime?.price || 0);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!showtime) {
    return (
      <div className="page-container text-center py-20">
        <h2 className="text-2xl text-gray-400">Showtime not found</h2>
        <Link to="/movies" className="btn-primary mt-4 inline-block">Back to Movies</Link>
      </div>
    );
  }

  // Success screen
  if (bookingSuccess) {
    return (
      <div className="page-container min-h-screen flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card p-8 sm:p-12 max-w-md w-full text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.2 }}
            className="w-20 h-20 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-6"
          >
            <CheckCircle className="w-10 h-10 text-emerald-400" />
          </motion.div>

          <h2 className="text-2xl font-bold text-white mb-2">Booking Confirmed!</h2>
          <p className="text-gray-400 mb-6">Your tickets have been booked successfully</p>

          <div className="glass-card p-4 mb-6 text-left space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Booking Ref</span>
              <span className="text-indigo-300 font-mono font-bold">{bookingSuccess.bookingRef}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Movie</span>
              <span className="text-white">{bookingSuccess.movie?.title}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Date & Time</span>
              <span className="text-white">{bookingSuccess.showtime?.date} at {bookingSuccess.showtime?.time}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Hall</span>
              <span className="text-white">{bookingSuccess.showtime?.hall}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Seats</span>
              <span className="text-white">{bookingSuccess.seats?.join(', ')}</span>
            </div>
            <div className="border-t border-white/10 pt-3 flex justify-between">
              <span className="text-gray-400 font-medium">Total</span>
              <span className="text-xl font-bold gradient-text">${bookingSuccess.totalAmount}</span>
            </div>
          </div>

          <div className="flex gap-3">
            <Link to="/bookings" className="btn-primary flex-1">
              My Bookings
            </Link>
            <Link to="/movies" className="btn-secondary flex-1">
              Browse Movies
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="page-container min-h-screen">
      {/* Header */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1 text-gray-400 hover:text-white text-sm mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Seat Picker */}
        <div className="lg:col-span-2">
          <div className="glass-card p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              <Ticket className="w-6 h-6 text-indigo-400" />
              Select Your Seats
            </h2>
            <SeatPicker
              totalSeats={showtime.totalSeats}
              bookedSeats={showtime.bookedSeats}
              selectedSeats={selectedSeats}
              onSeatSelect={setSelectedSeats}
            />
          </div>
        </div>

        {/* Right: Summary */}
        <div>
          <div className="glass-card p-6 sticky top-24">
            <h3 className="text-lg font-bold text-white mb-4">Booking Summary</h3>

            {/* Movie info */}
            <div className="flex gap-4 mb-6">
              {showtime.movie?.poster && (
                <img
                  src={showtime.movie.poster}
                  alt={showtime.movie.title}
                  className="w-20 h-28 rounded-xl object-cover border border-white/10"
                />
              )}
              <div>
                <h4 className="font-semibold text-white">{showtime.movie?.title}</h4>
                <div className="space-y-1 mt-2 text-sm text-gray-400">
                  <p className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" /> {showtime.date}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> {showtime.time}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" /> {showtime.hall}
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-white/10 pt-4 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Seats</span>
                <span className="text-white">
                  {selectedSeats.length > 0 ? selectedSeats.sort().join(', ') : '—'}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Price per seat</span>
                <span className="text-white">${showtime.price}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Quantity</span>
                <span className="text-white">{selectedSeats.length}</span>
              </div>
              <div className="border-t border-white/10 pt-3 flex justify-between">
                <span className="text-gray-300 font-medium">Total</span>
                <span className="text-2xl font-bold gradient-text">${totalAmount}</span>
              </div>
            </div>

            <button
              onClick={() => bookMutation.mutate()}
              disabled={selectedSeats.length === 0 || bookMutation.isPending}
              className="btn-primary w-full mt-6 flex items-center justify-center gap-2"
            >
              {bookMutation.isPending ? (
                <>
                  <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CreditCard className="w-5 h-5" />
                  Confirm Booking — ${totalAmount}
                </>
              )}
            </button>

            <p className="text-[10px] text-gray-600 text-center mt-3">
              By clicking confirm, you agree to our terms of service
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
