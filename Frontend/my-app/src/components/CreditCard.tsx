"use client";

import React from 'react';

export type CardType = 'visa' | 'mastercard';
export type CardStyle = 'clasico' | 'neon' | 'minimalista' | 'degradado';

interface CreditCardProps {
  cardNumber: string;
  cardHolder: string;
  expiryDate: string;
  cvv: string;
  cardType: CardType;
  cardStyle: CardStyle;
  flipped: boolean;
}

const CreditCard: React.FC<CreditCardProps> = ({
  cardNumber = '1234123412341234',
  cardHolder = 'NOMBRE TITULAR',
  expiryDate = '12/34',
  cvv = '123',
  cardType = 'visa',
  cardStyle = 'clasico',
  flipped = false
}) => {
  // Formatear número de tarjeta
  const formatCardNumber = (number: string) => {
    if (!number || typeof number !== 'string') {
      return '1234 1234 1234 1234';
    }
    
    // Si el número ya tiene espacios (ya formateado), devolverlo tal como está
    if (number.includes(' ')) {
      return number;
    }
    
    const cleaned = number.replace(/\s/g, '');
    const formatted = cleaned.replace(/(.{4})/g, '$1 ').trim();
    return formatted || '1234 1234 1234 1234';
  };

  // Formatear fecha de expiración
  const formatExpiryDate = (date: string) => {
    if (!date || typeof date !== 'string') return '12/34';
    const cleaned = date.replace(/\D/g, '');
    const formatted = cleaned.replace(/(\d{2})(\d{2})/, '$1/$2');
    return formatted || '12/34';
  };

  // Obtener estilos según el tipo de tarjeta
  const getCardStyles = () => {
    const baseStyles = "w-full h-56 rounded-2xl p-6 text-white shadow-2xl transition-all duration-700 transform-gpu preserve-3d relative";
    
    switch (cardStyle) {
      case 'clasico':
        return cardType === 'visa' 
          ? `${baseStyles} bg-gradient-to-br from-blue-600 to-blue-800`
          : `${baseStyles} bg-gradient-to-br from-gray-700 to-gray-900`;
      
      case 'neon':
        return cardType === 'visa'
          ? `${baseStyles} bg-gradient-to-br from-cyan-500 to-blue-600 shadow-cyan-500/50`
          : `${baseStyles} bg-gradient-to-br from-purple-500 to-pink-600 shadow-purple-500/50`;
      
      case 'minimalista':
        return cardType === 'visa'
          ? `${baseStyles} bg-white text-gray-800 border border-gray-200`
          : `${baseStyles} bg-black text-white border border-gray-700`;
      
      case 'degradado':
        return cardType === 'visa'
          ? `${baseStyles} bg-gradient-to-br from-teal-400 via-blue-500 to-purple-600`
          : `${baseStyles} bg-gradient-to-br from-orange-400 via-red-500 to-pink-600`;
      
      default:
        return `${baseStyles} bg-gradient-to-br from-blue-600 to-blue-800`;
    }
  };

  // Obtener logo de la tarjeta
  const getCardLogo = () => {
    const logoClass = cardStyle === 'minimalista' && cardType === 'visa' ? 'text-blue-600' : 'text-white';
    
    if (cardType === 'visa') {
      return (
        <div className={`text-2xl font-bold ${logoClass} bg-white px-3 py-1 rounded`}>
          <span className="text-blue-600">VISA</span>
        </div>
      );
    } else {
      return (
        <div className="flex items-center">
          <div className="w-8 h-8 bg-red-500 rounded-full mr-2"></div>
          <div className="w-8 h-8 bg-yellow-400 rounded-full -ml-4"></div>
        </div>
      );
    }
  };

  // Obtener el chip dorado
  const getChip = () => {
    return (
      <div className="w-12 h-9 bg-gradient-to-br from-yellow-300 to-yellow-600 rounded-lg flex items-center justify-center">
        <div className="w-8 h-6 bg-gradient-to-br from-yellow-400 to-yellow-700 rounded-sm"></div>
      </div>
    );
  };

  const textColor = cardStyle === 'minimalista' && cardType === 'visa' ? 'text-gray-800' : 'text-white';

  return (
    <div className="credit-card-wrapper w-full max-w-md mx-auto">
      <div className={`credit-card-container w-full h-56 ${flipped ? 'flipped' : ''}`}>
        {/* Frente de la tarjeta */}
        <div className={`credit-card-face credit-card-front ${getCardStyles()}`}>
          {/* Header con logo */}
          <div className="flex justify-between items-start mb-8">
            {getChip()}
            {getCardLogo()}
          </div>
          
          {/* Número de tarjeta */}
          <div className={`text-xl font-mono tracking-wider mb-6 ${textColor}`}>
            {formatCardNumber(cardNumber)}
          </div>
          
          {/* Información del titular */}
          <div className="flex justify-between items-end">
            <div>
              <div className={`text-xs opacity-70 ${textColor}`}>Titular</div>
              <div className={`text-sm font-semibold uppercase ${textColor}`}>
                {cardHolder || 'SAMUEL HERRERA'}
              </div>
            </div>
            <div>
              <div className={`text-xs opacity-70 ${textColor}`}>Válida hasta</div>
              <div className={`text-sm font-mono ${textColor}`}>
                {formatExpiryDate(expiryDate)}
              </div>
            </div>
          </div>
        </div>

        {/* Reverso de la tarjeta */}
        <div className={`credit-card-face credit-card-back ${getCardStyles()}`}>
          {/* Banda magnética */}
          <div className="w-full h-12 bg-black mt-6 mb-6"></div>
          
          {/* CVV */}
          <div className="flex justify-end mb-2 px-4">
            <div className="bg-white px-4 py-2 rounded min-w-[80px]">
              <div className="text-xs text-gray-600 mb-1">CVV</div>
              <div className="text-black font-mono font-bold text-center">
                {cvv ? '***' : '***'}
              </div>
            </div>
          </div>

          {/* Información adicional */}
          <div className={`text-xs ${textColor} opacity-70 mt-2 px-4`}>
            <div className="text-center leading-tight">
              <p className="mb-1">Esta tarjeta es propiedad de VuelaVuela</p>
              <p>Para uso exclusivo del titular autorizado</p>
            </div>
          </div>
        </div>
      </div>
      
      <style jsx>{`
        .credit-card-wrapper {
          perspective: 1000px;
          height: 224px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .credit-card-container {
          position: relative;
          transform-style: preserve-3d;
          transition: transform 0.7s ease-in-out;
          transform-origin: center center;
        }
        
        .credit-card-container.flipped {
          transform: rotateY(180deg);
        }
        
        .credit-card-face {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          backface-visibility: hidden;
        }
        
        .credit-card-front {
          transform: rotateY(0deg);
        }
        
        .credit-card-back {
          transform: rotateY(180deg);
        }
      `}</style>
    </div>
  );
};

export default CreditCard;