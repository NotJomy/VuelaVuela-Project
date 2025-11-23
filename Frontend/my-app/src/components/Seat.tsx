"use client";

import React from 'react';
import Image from 'next/image';

export type SeatStatus = 'available' | 'reserved' | 'occupied' | 'selected' | 'blocked';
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
      case 'blocked':
        // Gris oscuro para bloqueados con baja opacidad
        return {
          filter: 'grayscale(1) brightness(0.4) contrast(0.5)',
          opacity: 0.5
        };
      default:
        return {
          filter: 'grayscale(1)'
        };
    }
  };

  const isClickable = status === 'available' || status === 'selected';
  
  const getTooltipText = () => {
    switch (status) {
      case 'blocked':
        return type === 'premium' 
          ? `${column}${row} - Premium: Requiere reserva de clase Premium`
          : `${column}${row} - No disponible`;
      case 'available':
        return `${column}${row} - Disponible`;
      case 'reserved':
        return `${column}${row} - Reservado`;
      case 'occupied':
        return `${column}${row} - Ocupado`;
      case 'selected':
        return `${column}${row} - Seleccionado`;
      default:
        return `${column}${row} - ${status}`;
    }
  };
  const seatImage = type === 'premium' ? '/AsientoPremium.png' : '/AsientoNormal.png';

  return (
    <button
      onClick={isClickable ? onSelect : undefined}
      disabled={!isClickable}
      className={`
        w-10 h-10 transition-all duration-200 flex items-center justify-center relative
        ${isClickable ? 'transform hover:scale-110 cursor-pointer' : 'cursor-not-allowed'}
        ${status === 'blocked' ? 'hover:bg-red-100 hover:rounded-lg' : ''}
      `}
      title={getTooltipText()}
    >
      <Image
        src={seatImage}
        alt={`Asiento ${column}${row}`}
        width={40}
        height={40}
        className="transition-all duration-200"
        style={getColorStyle()}
      />
      {status === 'blocked' && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M13.477 14.89A6 6 0 015.11 6.524l8.367 8.368zm1.414-1.414L6.524 5.11a6 6 0 018.367 8.367zM18 10a8 8 0 11-16 0 8 8 0 0116 0z" clipRule="evenodd" />
            </svg>
          </div>
        </div>
      )}
    </button>
  );
}