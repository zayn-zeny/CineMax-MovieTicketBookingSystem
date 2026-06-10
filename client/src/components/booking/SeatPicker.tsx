import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Monitor } from 'lucide-react';

interface SeatPickerProps {
  totalSeats: number;
  bookedSeats: string[];
  selectedSeats: string[];
  onSeatSelect: (seats: string[]) => void;
  maxSeats?: number;
}

const COLS = 10;
const ROW_LABELS = 'ABCDEFGHIJ'.split('');

export default function SeatPicker({
  totalSeats,
  bookedSeats,
  selectedSeats,
  onSeatSelect,
  maxSeats = 8,
}: SeatPickerProps) {
  const rows = Math.ceil(totalSeats / COLS);

  const seats = useMemo(() => {
    const seatMap: { id: string; row: string; col: number }[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 1; c <= COLS; c++) {
        const id = `${ROW_LABELS[r]}${c}`;
        seatMap.push({ id, row: ROW_LABELS[r], col: c });
      }
    }
    return seatMap;
  }, [rows]);

  const handleClick = (seatId: string) => {
    if (bookedSeats.includes(seatId)) return;
    if (selectedSeats.includes(seatId)) {
      onSeatSelect(selectedSeats.filter((s) => s !== seatId));
    } else {
      if (selectedSeats.length >= maxSeats) return;
      onSeatSelect([...selectedSeats, seatId]);
    }
  };

  const getSeatClass = (seatId: string) => {
    if (bookedSeats.includes(seatId)) {
      return 'bg-red-500/30 border-red-500/40 cursor-not-allowed text-red-300/50';
    }
    if (selectedSeats.includes(seatId)) {
      return 'bg-indigo-500 border-indigo-400 text-white shadow-lg shadow-indigo-500/30 scale-105';
    }
    return 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/15 hover:border-indigo-500/50 hover:text-white cursor-pointer';
  };

  return (
    <div className="space-y-8">
      {/* Screen */}
      <div className="flex flex-col items-center gap-2">
        <div className="w-3/4 max-w-md h-2 rounded-full gradient-bg opacity-60" />
        <div className="flex items-center gap-2 text-gray-500 text-xs">
          <Monitor className="w-3.5 h-3.5" />
          <span>SCREEN</span>
        </div>
      </div>

      {/* Seat Grid */}
      <div className="flex flex-col items-center gap-2">
        {Array.from({ length: rows }, (_, r) => (
          <div key={r} className="flex items-center gap-1.5">
            <span className="w-6 text-xs text-gray-500 text-right font-mono">
              {ROW_LABELS[r]}
            </span>
            <div className="flex gap-1.5">
              {Array.from({ length: COLS }, (_, c) => {
                const seatId = `${ROW_LABELS[r]}${c + 1}`;
                // Add aisle gap
                const aisleGap = c === 2 || c === 7 ? 'ml-3' : '';
                return (
                  <motion.button
                    key={seatId}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleClick(seatId)}
                    disabled={bookedSeats.includes(seatId)}
                    className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg border text-[10px] font-mono font-semibold
                      transition-all duration-200 ${getSeatClass(seatId)} ${aisleGap}`}
                    title={seatId}
                  >
                    {c + 1}
                  </motion.button>
                );
              })}
            </div>
            <span className="w-6 text-xs text-gray-500 font-mono">{ROW_LABELS[r]}</span>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-6 text-xs text-gray-400">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded bg-white/5 border border-white/10" />
          <span>Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded bg-indigo-500 border border-indigo-400" />
          <span>Selected</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded bg-red-500/30 border border-red-500/40" />
          <span>Booked</span>
        </div>
      </div>

      {selectedSeats.length > 0 && (
        <p className="text-center text-sm text-gray-400">
          Selected: <span className="text-indigo-300 font-medium">{selectedSeats.sort().join(', ')}</span>
          <span className="text-gray-600 ml-2">({selectedSeats.length}/{maxSeats} max)</span>
        </p>
      )}
    </div>
  );
}
