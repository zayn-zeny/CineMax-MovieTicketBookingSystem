import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Users, Film, Ticket, DollarSign,
  Plus, Trash2, Edit, X, Save, Calendar, Clock, MapPin
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../lib/api';

const movieSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  poster: z.string().url('Must be a valid URL'),
  backdrop: z.string().optional(),
  trailerUrl: z.string().optional(),
  genre: z.string().min(1, 'At least one genre'),
  language: z.string().min(1, 'Language is required'),
  duration: z.coerce.number().min(1),
  rating: z.coerce.number().min(0).max(10),
  releaseDate: z.string().min(1, 'Release date is required'),
  director: z.string().optional(),
  status: z.enum(['now_playing', 'coming_soon']),
});

type MovieForm = z.infer<typeof movieSchema>;

type Tab = 'overview' | 'movies' | 'showtimes' | 'bookings' | 'users';

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [showAddMovie, setShowAddMovie] = useState(false);
  const queryClient = useQueryClient();

  const tabs: { id: Tab; label: string; icon: any }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'movies', label: 'Movies', icon: Film },
    { id: 'showtimes', label: 'Showtimes', icon: Clock },
    { id: 'bookings', label: 'Bookings', icon: Ticket },
    { id: 'users', label: 'Users', icon: Users },
  ];

  return (
    <div className="page-container min-h-screen">
      <h1 className="section-title flex items-center gap-3 mb-2">
        <LayoutDashboard className="w-8 h-8 text-indigo-400" />
        Admin Dashboard
      </h1>
      <p className="section-subtitle">Manage your cinema platform</p>

      {/* Tabs */}
      <div className="flex gap-1 overflow-x-auto pb-2 mb-8 scrollbar-none">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? 'gradient-bg text-white shadow-lg shadow-indigo-500/20'
                : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && <OverviewTab />}
      {activeTab === 'movies' && <MoviesTab />}
      {activeTab === 'showtimes' && <ShowtimesTab />}
      {activeTab === 'bookings' && <BookingsTab />}
      {activeTab === 'users' && <UsersTab />}
    </div>
  );
}

function OverviewTab() {
  const { data: stats } = useQuery({
    queryKey: ['adminStats'],
    queryFn: async () => {
      const { data } = await api.get('/users/admin/stats');
      return data;
    },
  });

  const statCards = [
    { label: 'Total Users', value: stats?.totalUsers || 0, icon: Users, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
    { label: 'Total Bookings', value: stats?.totalBookings || 0, icon: Ticket, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { label: 'Total Revenue', value: `$${stats?.totalRevenue || 0}`, icon: DollarSign, color: 'text-amber-400', bg: 'bg-amber-500/10' },
  ];

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {statCards.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card p-6"
          >
            <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center mb-3`}>
              <s.icon className={`w-5 h-5 ${s.color}`} />
            </div>
            <p className="text-3xl font-bold text-white">{s.value}</p>
            <p className="text-sm text-gray-500 mt-1">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Recent Bookings */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-bold text-white mb-4">Recent Bookings</h3>
        {stats?.recentBookings?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-500 border-b border-white/10">
                  <th className="text-left py-3 px-2">User</th>
                  <th className="text-left py-3 px-2">Movie</th>
                  <th className="text-left py-3 px-2">Status</th>
                  <th className="text-right py-3 px-2">Amount</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentBookings.map((b: any) => (
                  <tr key={b._id} className="border-b border-white/5 text-gray-300">
                    <td className="py-3 px-2">{b.user?.name || 'Unknown'}</td>
                    <td className="py-3 px-2">{b.movie?.title || 'Unknown'}</td>
                    <td className="py-3 px-2">
                      <span className={b.status === 'confirmed' ? 'badge-success' : 'badge-danger'}>
                        {b.status}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-right font-medium">${b.totalAmount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-center py-6">No bookings yet</p>
        )}
      </div>
    </div>
  );
}

function MoviesTab() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);

  const { data } = useQuery({
    queryKey: ['adminMovies'],
    queryFn: async () => {
      const { data } = await api.get('/movies', { params: { limit: 100 } });
      return data;
    },
  });

  const form = useForm<MovieForm>({
    resolver: zodResolver(movieSchema) as any,
    defaultValues: { status: 'now_playing', rating: 0 },
  });

  const createMutation = useMutation({
    mutationFn: async (formData: MovieForm) => {
      const body = { ...formData, genre: formData.genre.split(',').map((g) => g.trim()) };
      const { data } = await api.post('/movies', body);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminMovies'] });
      setShowForm(false);
      form.reset();
      toast.success('Movie added');
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to add movie'),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/movies/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminMovies'] });
      toast.success('Movie deleted');
    },
  });

  const movies = data?.movies || [];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-white">All Movies ({movies.length})</h3>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2 !py-2 !px-4 text-sm">
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? 'Cancel' : 'Add Movie'}
        </button>
      </div>

      {showForm && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="glass-card p-6 mb-6"
        >
          <h3 className="text-lg font-bold text-white mb-4">Add New Movie</h3>
          <form onSubmit={form.handleSubmit((d) => createMutation.mutate(d))} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Title *</label>
              <input {...form.register('title')} className="input-field" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Language *</label>
              <input {...form.register('language')} className="input-field" />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs text-gray-500 mb-1 block">Description *</label>
              <textarea {...form.register('description')} rows={3} className="input-field" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Poster URL *</label>
              <input {...form.register('poster')} className="input-field" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Backdrop URL</label>
              <input {...form.register('backdrop')} className="input-field" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Genres (comma separated) *</label>
              <input {...form.register('genre')} placeholder="Action, Sci-Fi" className="input-field" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Duration (min) *</label>
              <input {...form.register('duration')} type="number" className="input-field" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Rating</label>
              <input {...form.register('rating')} type="number" step="0.1" className="input-field" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Release Date *</label>
              <input {...form.register('releaseDate')} type="date" className="input-field" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Director</label>
              <input {...form.register('director')} className="input-field" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Status *</label>
              <select {...form.register('status')} className="input-field">
                <option value="now_playing">Now Playing</option>
                <option value="coming_soon">Coming Soon</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Trailer (YouTube ID)</label>
              <input {...form.register('trailerUrl')} className="input-field" />
            </div>
            <div className="sm:col-span-2">
              <button type="submit" disabled={createMutation.isPending} className="btn-primary flex items-center gap-2">
                <Save className="w-4 h-4" /> {createMutation.isPending ? 'Adding...' : 'Add Movie'}
              </button>
            </div>
          </form>
        </motion.div>
      )}

      <div className="space-y-3">
        {movies.map((movie: any) => (
          <div key={movie._id} className="glass-card p-4 flex items-center gap-4">
            <img src={movie.poster} alt={movie.title} className="w-12 h-16 rounded-lg object-cover border border-white/10" />
            <div className="flex-1 min-w-0">
              <h4 className="font-medium text-white text-sm truncate">{movie.title}</h4>
              <p className="text-xs text-gray-500">{movie.genre?.join(', ')} • {movie.duration}m</p>
            </div>
            <span className={movie.status === 'now_playing' ? 'badge-success' : 'badge-accent'}>
              {movie.status === 'now_playing' ? 'Playing' : 'Coming'}
            </span>
            <button
              onClick={() => {
                if (window.confirm('Delete this movie?')) deleteMutation.mutate(movie._id);
              }}
              className="p-2 rounded-lg text-red-400 hover:bg-red-500/10 transition-all"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ShowtimesTab() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);

  const { data: movies } = useQuery({
    queryKey: ['adminMovies'],
    queryFn: async () => {
      const { data } = await api.get('/movies', { params: { limit: 100 } });
      return data;
    },
  });

  const { data: showtimes } = useQuery({
    queryKey: ['adminShowtimes'],
    queryFn: async () => {
      const { data } = await api.get('/showtimes');
      return data;
    },
  });

  const [form, setForm] = useState({ movie: '', date: '', time: '', hall: 'Hall A', price: 15 });

  const createMutation = useMutation({
    mutationFn: async () => {
      const { data } = await api.post('/showtimes', form);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminShowtimes'] });
      setShowForm(false);
      toast.success('Showtime created');
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed'),
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-white">Showtimes ({(showtimes || []).length})</h3>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2 !py-2 !px-4 text-sm">
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? 'Cancel' : 'Add Showtime'}
        </button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6 mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Movie</label>
              <select value={form.movie} onChange={(e) => setForm({ ...form, movie: e.target.value })} className="input-field">
                <option value="">Select movie</option>
                {movies?.movies?.map((m: any) => (
                  <option key={m._id} value={m._id}>{m.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Date</label>
              <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Time</label>
              <input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Hall</label>
              <select value={form.hall} onChange={(e) => setForm({ ...form, hall: e.target.value })} className="input-field">
                <option>Hall A</option>
                <option>Hall B</option>
                <option>Hall C</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Price ($)</label>
              <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className="input-field" />
            </div>
            <div className="flex items-end">
              <button onClick={() => createMutation.mutate()} disabled={!form.movie || !form.date || !form.time || createMutation.isPending} className="btn-primary">
                {createMutation.isPending ? 'Creating...' : 'Create Showtime'}
              </button>
            </div>
          </div>
        </motion.div>
      )}

      <div className="space-y-2">
        {(showtimes || []).slice(0, 50).map((s: any) => (
          <div key={s._id} className="glass-card p-3 flex items-center gap-3 text-sm">
            <Calendar className="w-4 h-4 text-gray-600 flex-shrink-0" />
            <span className="text-gray-300">{s.date}</span>
            <Clock className="w-4 h-4 text-gray-600 flex-shrink-0" />
            <span className="text-gray-300">{s.time}</span>
            <MapPin className="w-4 h-4 text-gray-600 flex-shrink-0" />
            <span className="text-gray-300">{s.hall}</span>
            <span className="text-gray-500">•</span>
            <span className="text-white font-medium truncate">{s.movie?.title || 'Movie'}</span>
            <span className="ml-auto text-indigo-300 font-medium">${s.price}</span>
            <span className="text-gray-500 text-xs">{s.bookedSeats?.length || 0}/{s.totalSeats} booked</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function BookingsTab() {
  const { data } = useQuery({
    queryKey: ['adminBookings'],
    queryFn: async () => {
      const { data } = await api.get('/bookings', { params: { limit: 50 } });
      return data;
    },
  });

  const bookings = data?.bookings || [];

  return (
    <div>
      <h3 className="text-lg font-bold text-white mb-6">All Bookings ({data?.total || 0})</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-gray-500 border-b border-white/10">
              <th className="text-left py-3 px-2">Ref</th>
              <th className="text-left py-3 px-2">User</th>
              <th className="text-left py-3 px-2">Movie</th>
              <th className="text-left py-3 px-2">Date</th>
              <th className="text-left py-3 px-2">Seats</th>
              <th className="text-left py-3 px-2">Status</th>
              <th className="text-right py-3 px-2">Amount</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b: any) => (
              <tr key={b._id} className="border-b border-white/5 text-gray-300">
                <td className="py-3 px-2 font-mono text-xs text-indigo-300">{b.bookingRef}</td>
                <td className="py-3 px-2">{b.user?.name}</td>
                <td className="py-3 px-2">{b.movie?.title}</td>
                <td className="py-3 px-2">{b.showtime?.date} {b.showtime?.time}</td>
                <td className="py-3 px-2">{b.seats?.join(', ')}</td>
                <td className="py-3 px-2">
                  <span className={b.status === 'confirmed' ? 'badge-success' : 'badge-danger'}>{b.status}</span>
                </td>
                <td className="py-3 px-2 text-right font-medium">${b.totalAmount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function UsersTab() {
  const { data: users } = useQuery({
    queryKey: ['adminUsers'],
    queryFn: async () => {
      const { data } = await api.get('/users');
      return data;
    },
  });

  return (
    <div>
      <h3 className="text-lg font-bold text-white mb-6">All Users ({(users || []).length})</h3>
      <div className="space-y-2">
        {(users || []).map((u: any) => (
          <div key={u._id} className="glass-card p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full gradient-bg flex items-center justify-center text-sm font-bold text-white flex-shrink-0">
              {u.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-white">{u.name}</p>
              <p className="text-xs text-gray-500">{u.email}</p>
            </div>
            <span className={u.role === 'admin' ? 'badge-accent' : 'badge-primary'}>{u.role}</span>
            <span className="text-xs text-gray-600">{new Date(u.createdAt).toLocaleDateString()}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
