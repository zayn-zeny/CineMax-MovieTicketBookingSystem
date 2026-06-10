import Showtime from '../models/Showtime.js';

// GET /api/showtimes?movie=ID&date=YYYY-MM-DD
export const getShowtimes = async (req, res) => {
  try {
    const { movie, date } = req.query;
    const filter = { isActive: true };

    if (movie) filter.movie = movie;
    if (date) filter.date = date;

    const showtimes = await Showtime.find(filter)
      .populate('movie', 'title poster duration')
      .sort({ time: 1 });

    res.json(showtimes);
  } catch (error) {
    console.error('Get showtimes error:', error);
    res.status(500).json({ message: 'Server error fetching showtimes' });
  }
};

// GET /api/showtimes/:id
export const getShowtimeById = async (req, res) => {
  try {
    const showtime = await Showtime.findById(req.params.id)
      .populate('movie', 'title poster duration genre rating');
    if (!showtime) {
      return res.status(404).json({ message: 'Showtime not found' });
    }
    res.json(showtime);
  } catch (error) {
    console.error('Get showtime error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// POST /api/showtimes (admin)
export const createShowtime = async (req, res) => {
  try {
    const showtime = await Showtime.create(req.body);
    res.status(201).json(showtime);
  } catch (error) {
    console.error('Create showtime error:', error);
    res.status(500).json({ message: 'Server error creating showtime' });
  }
};

// PUT /api/showtimes/:id (admin)
export const updateShowtime = async (req, res) => {
  try {
    const showtime = await Showtime.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!showtime) {
      return res.status(404).json({ message: 'Showtime not found' });
    }
    res.json(showtime);
  } catch (error) {
    console.error('Update showtime error:', error);
    res.status(500).json({ message: 'Server error updating showtime' });
  }
};

// DELETE /api/showtimes/:id (admin)
export const deleteShowtime = async (req, res) => {
  try {
    const showtime = await Showtime.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!showtime) {
      return res.status(404).json({ message: 'Showtime not found' });
    }
    res.json({ message: 'Showtime deleted successfully' });
  } catch (error) {
    console.error('Delete showtime error:', error);
    res.status(500).json({ message: 'Server error deleting showtime' });
  }
};
