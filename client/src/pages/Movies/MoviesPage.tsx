import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, Film, X } from 'lucide-react';
import api from '../../lib/api';
import MovieCard from '../../components/movies/MovieCard';

const GENRES = ['Action', 'Adventure', 'Animation', 'Biography', 'Comedy', 'Crime', 'Drama', 'History', 'Sci-Fi', 'Thriller'];
const LANGUAGES = ['English', 'Hindi', 'Bengali', 'Spanish', 'Korean'];
const SORT_OPTIONS = [
  { value: 'releaseDate', label: 'Release Date' },
  { value: 'rating', label: 'Rating' },
  { value: 'title', label: 'Title' },
];

export default function MoviesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') === 'true' ? '' : '');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedGenre, setSelectedGenre] = useState(searchParams.get('genre') || '');
  const [selectedStatus, setSelectedStatus] = useState(searchParams.get('status') || '');
  const [selectedLanguage, setSelectedLanguage] = useState('');
  const [sortBy, setSortBy] = useState('releaseDate');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['movies', searchQuery, selectedGenre, selectedStatus, selectedLanguage, sortBy, page],
    queryFn: async () => {
      const params: any = { page, limit: 12, sort: sortBy };
      if (searchQuery) params.search = searchQuery;
      if (selectedGenre) params.genre = selectedGenre;
      if (selectedStatus) params.status = selectedStatus;
      if (selectedLanguage) params.language = selectedLanguage;
      const { data } = await api.get('/movies', { params });
      return data;
    },
  });

  const movies = data?.movies || [];
  const totalPages = data?.totalPages || 1;

  const clearFilters = () => {
    setSelectedGenre('');
    setSelectedStatus('');
    setSelectedLanguage('');
    setSortBy('releaseDate');
    setSearchQuery('');
    setPage(1);
  };

  const hasFilters = selectedGenre || selectedStatus || selectedLanguage || searchQuery;

  return (
    <div className="page-container min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <h1 className="section-title">
          <Film className="w-9 h-9 text-indigo-400 inline mr-2" />
          All Movies
        </h1>
        <p className="section-subtitle">
          Browse our complete collection of movies
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div className="glass-card p-4 mb-8">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="text"
              placeholder="Search movies by title..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              className="input-field !pl-10"
            />
          </div>

          {/* Filter toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn-secondary flex items-center gap-2 !py-2.5 ${showFilters ? '!bg-indigo-500/20 !border-indigo-500/50' : ''}`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
            {hasFilters && (
              <span className="w-2 h-2 rounded-full bg-indigo-400" />
            )}
          </button>

          {hasFilters && (
            <button onClick={clearFilters} className="btn-secondary flex items-center gap-2 !py-2.5 text-red-400 !border-red-500/30">
              <X className="w-4 h-4" /> Clear
            </button>
          )}
        </div>

        {/* Filter panel */}
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mt-4 pt-4 border-t border-white/10 space-y-4"
          >
            {/* Genre */}
            <div>
              <label className="text-xs text-gray-500 uppercase tracking-wider mb-2 block">Genre</label>
              <div className="flex flex-wrap gap-2">
                {GENRES.map((g) => (
                  <button
                    key={g}
                    onClick={() => { setSelectedGenre(selectedGenre === g ? '' : g); setPage(1); }}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                      selectedGenre === g
                        ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300'
                        : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/30'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Status */}
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wider mb-2 block">Status</label>
                <select
                  value={selectedStatus}
                  onChange={(e) => { setSelectedStatus(e.target.value); setPage(1); }}
                  className="input-field text-sm"
                >
                  <option value="">All</option>
                  <option value="now_playing">Now Playing</option>
                  <option value="coming_soon">Coming Soon</option>
                </select>
              </div>

              {/* Language */}
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wider mb-2 block">Language</label>
                <select
                  value={selectedLanguage}
                  onChange={(e) => { setSelectedLanguage(e.target.value); setPage(1); }}
                  className="input-field text-sm"
                >
                  <option value="">All</option>
                  {LANGUAGES.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              </div>

              {/* Sort */}
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wider mb-2 block">Sort By</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="input-field text-sm"
                >
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="glass-card overflow-hidden">
              <div className="aspect-[2/3] skeleton" />
              <div className="p-4 space-y-2">
                <div className="h-4 skeleton w-3/4" />
                <div className="h-3 skeleton w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : movies.length === 0 ? (
        <div className="text-center py-20">
          <Film className="w-16 h-16 text-gray-700 mx-auto mb-4" />
          <h3 className="text-xl text-gray-400 mb-2">No movies found</h3>
          <p className="text-gray-600">Try adjusting your search or filters</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-6">
            {movies.map((movie: any, i: number) => (
              <MovieCard key={movie._id} movie={movie} index={i} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-10">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${
                    p === page
                      ? 'gradient-bg text-white shadow-lg shadow-indigo-500/20'
                      : 'bg-white/5 text-gray-400 hover:bg-white/10'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
