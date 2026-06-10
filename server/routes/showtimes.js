import express from 'express';
import {
  getShowtimes,
  getShowtimeById,
  createShowtime,
  updateShowtime,
  deleteShowtime,
} from '../controllers/showtimeController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getShowtimes);
router.get('/:id', getShowtimeById);
router.post('/', protect, admin, createShowtime);
router.put('/:id', protect, admin, updateShowtime);
router.delete('/:id', protect, admin, deleteShowtime);

export default router;
