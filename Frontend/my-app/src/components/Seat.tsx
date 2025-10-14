"use client";

import React from 'react';

export type SeatStatus = 'available' | 'reserved' | 'occupied' | 'selected';
export type SeatType = 'economy' | 'premium';

interface SeatProps {
  row: number;
  column: string;
  status: SeatStatus;
  type: SeatType;
  onSelect: () => void;
}

export function Seat({ row, column, status, type, onSelect }: SeatProps) {
  const getSeatColor = () => {
    switch (status) {
      case 'available':
        return 'bg-[#78ac66] hover:bg-[#6a9b5a] cursor-pointer';
      case 'reserved':
        return 'bg-[#decd34] cursor-not-allowed';
      case 'occupied':
        return 'bg-[#bb576f] cursor-not-allowed';
      case 'selected':
        return 'bg-blue-600 cursor-pointer';
      default:
        return 'bg-gray-300';
    }
  };

  const isClickable = status === 'available' || status === 'selected';

  return (
    <button
      onClick={isClickable ? onSelect : undefined}
      disabled={!isClickable}
      className={`
        w-10 h-10 rounded-lg transition-all duration-200 flex items-center justify-center
        ${getSeatColor()}
        ${isClickable ? 'transform hover:scale-110' : ''}
        shadow-sm border border-white/20
      `}
      title={`${column}${row} - ${status}`}
    >
      <svg 
        width="24" 
        height="24" 
        viewBox="0 0 24 24" 
        fill="none" 
        className="text-white"
      >
        <path 
          d="M7 13c1.66 0 3-1.34 3-3S8.66 7 7 7s-3 1.34-3 3 1.34 3 3 3zm12-6h-8v7H3V9c0-1.1.9-2 2-2h4V5c0-1.1.9-2 2-2h6c1.1 0 2 .9 2 2v2z" 
          fill="currentColor"
        />
      </svg>
    </button>
  );
}