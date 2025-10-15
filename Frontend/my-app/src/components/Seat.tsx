"use client";

import React from 'react';
import Image from 'next/image';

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
  const getColorStyle = () => {
    switch (status) {
      case 'available':
        // Verde #78ac66
        return {
          filter: 'brightness(0) saturate(100%) invert(62%) sepia(17%) saturate(1015%) hue-rotate(57deg) brightness(95%) contrast(88%)'
        };
      case 'reserved':
        // Amarillo #decd34
        return {
          filter: 'brightness(0) saturate(100%) invert(84%) sepia(45%) saturate(968%) hue-rotate(7deg) brightness(98%) contrast(89%)'
        };
      case 'occupied':
        // Rojo #bb576f
        return {
          filter: 'brightness(0) saturate(100%) invert(45%) sepia(16%) saturate(1547%) hue-rotate(299deg) brightness(91%) contrast(83%)'
        };
      case 'selected':
        // Azul para seleccionado
        return {
          filter: 'brightness(0) saturate(100%) invert(28%) sepia(96%) saturate(2466%) hue-rotate(213deg) brightness(99%) contrast(101%)'
        };
      default:
        return {
          filter: 'grayscale(1)'
        };
    }
  };

  const isClickable = status === 'available' || status === 'selected';
  const seatImage = type === 'premium' ? '/AsientoPremium.png' : '/AsientoNormal.png';

  return (
    <button
      onClick={isClickable ? onSelect : undefined}
      disabled={!isClickable}
      className={`
        w-10 h-10 transition-all duration-200 flex items-center justify-center
        ${isClickable ? 'transform hover:scale-110 cursor-pointer' : 'cursor-not-allowed'}
      `}
      title={`${column}${row} - ${status}`}
    >
      <Image
        src={seatImage}
        alt={`Asiento ${column}${row}`}
        width={40}
        height={40}
        className="transition-all duration-200"
        style={getColorStyle()}
      />
    </button>
  );
}