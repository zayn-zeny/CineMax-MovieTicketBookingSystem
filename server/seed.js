import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from './models/User.js';
import Movie from './models/Movie.js';
import Showtime from './models/Showtime.js';

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data and drop collections to reset indexes
    await User.collection.drop().catch(() => {});
    await Movie.collection.drop().catch(() => {});
    await Showtime.collection.drop().catch(() => {});

    // Create admin user
    const salt = await bcrypt.genSalt(12);
    const adminPassword = await bcrypt.hash('admin123', salt);
    const userPassword = await bcrypt.hash('user123', salt);

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@mtbs.com',
      password: adminPassword,
      role: 'admin',
    });

    const user = await User.create({
      name: 'John Doe',
      email: 'john@example.com',
      password: userPassword,
      role: 'user',
    });

    console.log('Users seeded');

    // Seed movies
    const movies = await Movie.insertMany([
      {
        title: 'Inception',
        description: 'A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O., but his tragic past may doom the project and his team to disaster.',
        poster: 'https://image.tmdb.org/t/p/w500/edv5CZvWj09upOsy2Y6IwDhK8bt.jpg',
        backdrop: 'https://image.tmdb.org/t/p/original/8ZTVqvKDQ8emSGUEMjsS4yHAwrp.jpg',
        trailerUrl: 'YoHD9XEInc0',
        genre: ['Sci-Fi', 'Action', 'Thriller'],
        language: 'English',
        duration: 148,
        rating: 8.8,
        releaseDate: new Date('2010-07-16'),
        cast: [
          { name: 'Leonardo DiCaprio', role: 'Dom Cobb', photo: 'https://image.tmdb.org/t/p/w185/wo2hJpn04vbtmh0B9utCFsQhm8f.jpg' },
          { name: 'Joseph Gordon-Levitt', role: 'Arthur', photo: 'https://image.tmdb.org/t/p/w185/zSuXCR6xCKIgo9vx2Yj7GmDBbpY.jpg' },
          { name: 'Elliot Page', role: 'Ariadne', photo: 'https://image.tmdb.org/t/p/w185/rMxECmEw0mDQqnKPVLJVBXNmPgM.jpg' },
        ],
        director: 'Christopher Nolan',
        status: 'now_playing',
      },
      {
        title: 'The Dark Knight',
        description: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.',
        poster: 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911BTUNoM8JB1G.jpg',
        backdrop: 'https://image.tmdb.org/t/p/original/nMKdUUepR0i5zn0y1T4CsSB5ez.jpg',
        trailerUrl: 'EXeTwQWrcwY',
        genre: ['Action', 'Crime', 'Drama'],
        language: 'English',
        duration: 152,
        rating: 9.0,
        releaseDate: new Date('2008-07-18'),
        cast: [
          { name: 'Christian Bale', role: 'Bruce Wayne', photo: 'https://image.tmdb.org/t/p/w185/qCpZn2e3dimwbryLnqxZuI88PTi.jpg' },
          { name: 'Heath Ledger', role: 'Joker', photo: 'https://image.tmdb.org/t/p/w185/5Y9HnYYa2JMg6OYcUNJUBemMEfG.jpg' },
        ],
        director: 'Christopher Nolan',
        status: 'now_playing',
      },
      {
        title: 'Interstellar',
        description: "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
        poster: 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
        backdrop: 'https://image.tmdb.org/t/p/original/xJHokMbljvjADYdit5fK1DVfjko.jpg',
        trailerUrl: 'zSWdZVtXT7E',
        genre: ['Sci-Fi', 'Adventure', 'Drama'],
        language: 'English',
        duration: 169,
        rating: 8.7,
        releaseDate: new Date('2014-11-07'),
        cast: [
          { name: 'Matthew McConaughey', role: 'Cooper', photo: 'https://image.tmdb.org/t/p/w185/wJiGedOCZhwMx9DezY3dhVFkdFB.jpg' },
          { name: 'Anne Hathaway', role: 'Brand', photo: 'https://image.tmdb.org/t/p/w185/tLelKoPNiyJCSEtQTz1FGv4TLGc.jpg' },
        ],
        director: 'Christopher Nolan',
        status: 'now_playing',
      },
      {
        title: 'The Matrix',
        description: 'When a beautiful stranger leads computer hacker Neo to a forbidding underworld, he discovers the shocking truth—the life he knows is the elaborate deception of an evil cyber-intelligence.',
        poster: 'https://image.tmdb.org/t/p/w500/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg',
        backdrop: 'https://image.tmdb.org/t/p/original/fNG7i7RqMErkcqhohV2a6cV1Ehy.jpg',
        trailerUrl: 'vKQi3bBA1y8',
        genre: ['Sci-Fi', 'Action'],
        language: 'English',
        duration: 136,
        rating: 8.7,
        releaseDate: new Date('1999-03-31'),
        cast: [
          { name: 'Keanu Reeves', role: 'Neo', photo: 'https://image.tmdb.org/t/p/w185/4D0PpNI0kmP58hgrwGC3wCjxhnm.jpg' },
          { name: 'Laurence Fishburne', role: 'Morpheus', photo: 'https://image.tmdb.org/t/p/w185/8suOhUmPbfKqDQ17jQ1Gy0mI3P4.jpg' },
        ],
        director: 'Lana Wachowski',
        status: 'now_playing',
      },
      {
        title: 'Dune: Part Two',
        description: 'Paul Atreides unites with the Fremen while on a warpath of revenge against the conspirators who destroyed his family.',
        poster: 'https://image.tmdb.org/t/p/w500/8b8R8l88Qje9dn9OE8PY05Nxl1X.jpg',
        backdrop: 'https://image.tmdb.org/t/p/original/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg',
        trailerUrl: 'Way9Dexny3w',
        genre: ['Sci-Fi', 'Adventure', 'Drama'],
        language: 'English',
        duration: 166,
        rating: 8.5,
        releaseDate: new Date('2024-03-01'),
        cast: [
          { name: 'Timothée Chalamet', role: 'Paul Atreides', photo: 'https://image.tmdb.org/t/p/w185/BE2sdjpgsa2rNTFa66f7upkaOP.jpg' },
          { name: 'Zendaya', role: 'Chani', photo: 'https://image.tmdb.org/t/p/w185/r3A7ev7QkjOGocVn3kQrJ0eOoUk.jpg' },
        ],
        director: 'Denis Villeneuve',
        status: 'now_playing',
      },
      {
        title: 'Oppenheimer',
        description: 'The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb.',
        poster: 'https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg',
        backdrop: 'https://image.tmdb.org/t/p/original/nb3xI8XI3w4pMVZ38VijbsyBqP4.jpg',
        trailerUrl: 'uYPbbksJxIg',
        genre: ['Drama', 'History', 'Biography'],
        language: 'English',
        duration: 180,
        rating: 8.4,
        releaseDate: new Date('2023-07-21'),
        cast: [
          { name: 'Cillian Murphy', role: 'J. Robert Oppenheimer', photo: 'https://image.tmdb.org/t/p/w185/dm6V24NjjvjMiCtbMkc8Y2GO8aT.jpg' },
          { name: 'Robert Downey Jr.', role: 'Lewis Strauss', photo: 'https://image.tmdb.org/t/p/w185/im9SAqJPZKEbVZGmjXuLI4O7RvM.jpg' },
        ],
        director: 'Christopher Nolan',
        status: 'now_playing',
      },
      {
        title: 'Avatar: The Way of Water',
        description: 'Jake Sully lives with his newfound family formed on the extrasolar moon Pandora. Once a familiar threat returns to finish what was previously started, Jake must work with Neytiri and the army of the Na\'vi race to protect their home.',
        poster: 'https://image.tmdb.org/t/p/w500/t6HIqrRAclMCA60NsSmeqe9RmNV.jpg',
        backdrop: 'https://image.tmdb.org/t/p/original/s16H6tpK2utvwDtzZ8Qy4qm5Emw.jpg',
        trailerUrl: 'd9MyW72ELq0',
        genre: ['Sci-Fi', 'Adventure', 'Action'],
        language: 'English',
        duration: 192,
        rating: 7.6,
        releaseDate: new Date('2022-12-16'),
        cast: [
          { name: 'Sam Worthington', role: 'Jake Sully', photo: 'https://image.tmdb.org/t/p/w185/qdlMPjPOwSXN7O4bDmNaHtzjhcK.jpg' },
          { name: 'Zoe Saldana', role: 'Neytiri', photo: 'https://image.tmdb.org/t/p/w185/iOVbUH20il632nj2v01NhkOOzWn.jpg' },
        ],
        director: 'James Cameron',
        status: 'coming_soon',
      },
      {
        title: 'Spider-Man: Across the Spider-Verse',
        description: 'Miles Morales catapults across the Multiverse, where he encounters a team of Spider-People charged with protecting its very existence.',
        poster: 'https://image.tmdb.org/t/p/w500/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg',
        backdrop: 'https://image.tmdb.org/t/p/original/4HodYYKEIsGOdinkGi2Ucz6X9i0.jpg',
        trailerUrl: 'cqGjhVJWtEg',
        genre: ['Animation', 'Action', 'Adventure'],
        language: 'English',
        duration: 140,
        rating: 8.6,
        releaseDate: new Date('2023-06-02'),
        cast: [
          { name: 'Shameik Moore', role: 'Miles Morales (voice)', photo: 'https://image.tmdb.org/t/p/w185/uJNaSTsfBOvtFWsPP7gSAqKKMVL.jpg' },
          { name: 'Hailee Steinfeld', role: 'Gwen Stacy (voice)', photo: 'https://image.tmdb.org/t/p/w185/dcgVooMH79ASOtdPqnHkZRv6rz.jpg' },
        ],
        director: 'Joaquim Dos Santos',
        status: 'coming_soon',
      },
    ]);

    console.log(`${movies.length} movies seeded`);

    // Helper to generate dates for the next 7 days
    const getDates = () => {
      const dates = [];
      for (let i = 0; i < 7; i++) {
        const d = new Date();
        d.setDate(d.getDate() + i);
        dates.push(d.toISOString().split('T')[0]);
      }
      return dates;
    };

    const times = ['10:00', '13:00', '16:00', '19:00', '22:00'];
    const halls = ['Hall A', 'Hall B', 'Hall C'];
    const prices = [12, 15, 18];
    const dates = getDates();

    // Create showtimes for now_playing movies
    const nowPlayingMovies = movies.filter((m) => m.status === 'now_playing');
    const showtimeData = [];

    nowPlayingMovies.forEach((movie) => {
      dates.forEach((date) => {
        // 2-3 showtimes per movie per day
        const showtimeCount = 2 + Math.floor(Math.random() * 2);
        const selectedTimes = times.sort(() => Math.random() - 0.5).slice(0, showtimeCount);
        selectedTimes.forEach((time) => {
          const hallIndex = Math.floor(Math.random() * halls.length);
          showtimeData.push({
            movie: movie._id,
            date,
            time,
            hall: halls[hallIndex],
            totalSeats: 60,
            bookedSeats: [],
            price: prices[hallIndex],
          });
        });
      });
    });

    await Showtime.insertMany(showtimeData);
    console.log(`${showtimeData.length} showtimes seeded`);

    console.log('\n--- Seed Complete ---');
    console.log('Admin: admin@mtbs.com / admin123');
    console.log('User: john@example.com / user123');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedData();
