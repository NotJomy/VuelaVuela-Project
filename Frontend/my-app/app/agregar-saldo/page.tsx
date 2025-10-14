"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../src/contexts/AuthContext';

interface SavedCard {
  id: string;
  name: string;
  lastFourDigits: string;
  type: 'visa' | 'mastercard';
  balance: number;
  style: 'clasico' | 'neon' | 'minimalista' | 'degradado';
}

export default function AgregarSaldoPage() {
  const router = useRouter();
  const { user } = useAuth();
  
  // Estado para las tarjetas guardadas (simuladas por ahora)
  const [savedCards] = useState<SavedCard[]>([
    {
      id: '1',
      name: 'Mi tarjeta 1',
      lastFourDigits: '4521',
      type: 'visa',
      balance: 25430.39,
      style: 'neon'
    },
    {
      id: '2', 
      name: 'Tarjeta de Trabajo',
      lastFourDigits: '8842',
      type: 'mastercard',
      balance: 15200.50,
      style: 'clasico'
    },
    {
      id: '3',
      name: 'Tarjeta Personal',
      lastFourDigits: '1234',
      type: 'visa',
      balance: 8750.25,
      style: 'minimalista'
    }
  ]);

  const [selectedCard, setSelectedCard] = useState<SavedCard | null>(null);
  const [amountToAdd, setAmountToAdd] = useState<string>('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  // Seleccionar la primera tarjeta por defecto
  useEffect(() => {
    if (savedCards.length > 0 && !selectedCard) {
      setSelectedCard(savedCards[0]);
    }
  }, [savedCards, selectedCard]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP'
    }).format(amount);
  };

  const handleAmountChange = (value: string) => {
    // Solo permitir números y punto decimal
    const cleanedValue = value.replace(/[^0-9.]/g, '');
    
    // Evitar múltiples puntos decimales
    const parts = cleanedValue.split('.');
    if (parts.length > 2) {
      return;
    }
    
    // Limitar a 2 decimales
    if (parts[1] && parts[1].length > 2) {
      return;
    }
    
    setAmountToAdd(cleanedValue);
    
    // Limpiar errores
    if (errors.amount) {
      setErrors(prev => ({ ...prev, amount: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {};
    
    if (!selectedCard) {
      newErrors.card = 'Debe seleccionar una tarjeta';
    }
    
    if (!amountToAdd || amountToAdd.trim() === '') {
      newErrors.amount = 'Debe ingresar una cantidad';
    } else {
      const amount = parseFloat(amountToAdd);
      if (isNaN(amount) || amount <= 0) {
        newErrors.amount = 'La cantidad debe ser mayor a 0';
      } else if (amount > 1000000) {
        newErrors.amount = 'La cantidad no puede exceder $1,000,000';
      } else if (amount < 1000) {
        newErrors.amount = 'La cantidad mínima es $1,000';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);
    
    try {
      // Simular llamada a la API
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Aquí se enviaría la información a tu API
      console.log('Agregando saldo:', {
        cardId: selectedCard?.id,
        amount: parseFloat(amountToAdd),
        currentBalance: selectedCard?.balance
      });
      
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        router.back();
      }, 2500);
      
    } catch (error) {
      console.error('Error agregando saldo:', error);
      setErrors({ submit: 'Error al procesar la transacción' });
    } finally {
      setLoading(false);
    }
  };

  const getCardIcon = (type: 'visa' | 'mastercard') => {
    if (type === 'visa') {
      return (
        <div className="w-8 h-5 bg-blue-600 rounded flex items-center justify-center">
          <span className="text-white text-xs font-bold">VISA</span>
        </div>
      );
    } else {
      return (
        <div className="flex items-center">
          <div className="w-3 h-3 bg-red-500 rounded-full"></div>
          <div className="w-3 h-3 bg-yellow-400 rounded-full -ml-1"></div>
        </div>
      );
    }
  };

  const getCardStyleColor = (style: string) => {
    switch (style) {
      case 'clasico': return 'from-blue-600 to-blue-800';
      case 'neon': return 'from-cyan-500 to-purple-600';
      case 'minimalista': return 'from-gray-400 to-gray-600';
      case 'degradado': return 'from-teal-400 to-purple-600';
      default: return 'from-blue-600 to-blue-800';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-blue-300 to-blue-500 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mr-3">
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
              </svg>
            </div>
            <h1 className="text-4xl font-bold text-white">VuelaVuela</h1>
          </div>
          <h2 className="text-2xl font-semibold text-white mb-4">Agregar saldo</h2>
          <button
            onClick={() => router.back()}
            className="bg-white/20 backdrop-blur-sm text-white px-6 py-2 rounded-xl hover:bg-white/30 transition-all flex items-center mx-auto"
          >
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
              <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.42-1.41L7.83 13H20v-2z"/>
            </svg>
            Volver al Perfil
          </button>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 items-start">
          {/* Selección de tarjeta */}
          <div className="order-1">
            <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-8 shadow-2xl">
              <h3 className="text-xl font-semibold text-white mb-6">Seleccionar tarjeta</h3>
              
              {/* Dropdown de tarjetas */}
              <div className="relative mb-6">
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="w-full bg-white rounded-2xl p-4 flex items-center justify-between hover:shadow-lg transition-all"
                >
                  <div className="flex items-center">
                    {selectedCard && getCardIcon(selectedCard.type)}
                    <span className="ml-3 font-medium text-gray-800">
                      {selectedCard?.name || 'Seleccionar tarjeta'}
                    </span>
                  </div>
                  <svg 
                    className={`w-5 h-5 text-gray-500 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} 
                    fill="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z"/>
                  </svg>
                </button>
                
                {isDropdownOpen && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 z-10">
                    {savedCards.map((card) => (
                      <button
                        key={card.id}
                        onClick={() => {
                          setSelectedCard(card);
                          setIsDropdownOpen(false);
                        }}
                        className="w-full p-4 flex items-center hover:bg-gray-50 first:rounded-t-2xl last:rounded-b-2xl transition-colors"
                      >
                        {getCardIcon(card.type)}
                        <span className="ml-3 font-medium text-gray-800">{card.name}</span>
                        <span className="ml-auto text-sm text-gray-500">****{card.lastFourDigits}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Vista previa de la tarjeta seleccionada */}
              {selectedCard && (
                <div className="mb-6">
                  <div className={`w-full h-32 bg-gradient-to-br ${getCardStyleColor(selectedCard.style)} rounded-2xl p-4 text-white shadow-2xl`}>
                    <div className="flex justify-between items-start mb-4">
                      <div className="w-8 h-6 bg-gradient-to-br from-yellow-300 to-yellow-600 rounded"></div>
                      {getCardIcon(selectedCard.type)}
                    </div>
                    <div className="text-sm font-mono tracking-wider mb-2">
                      **** **** **** {selectedCard.lastFourDigits}
                    </div>
                    <div className="flex justify-between items-end">
                      <div>
                        <div className="text-xs opacity-70">Card Holder</div>
                        <div className="text-xs font-semibold uppercase">Jack Lewis</div>
                      </div>
                      <div>
                        <div className="text-xs opacity-70">Expires</div>
                        <div className="text-xs font-mono">06/21</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Formulario de saldo */}
          <div className="order-2">
            <div className="bg-white rounded-3xl p-8 shadow-2xl">
              <h3 className="text-2xl font-semibold text-gray-800 mb-6">Añadir saldo</h3>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Saldo actual */}
                {selectedCard && (
                  <div className="bg-gray-50 rounded-2xl p-6 text-center">
                    <h4 className="text-sm font-medium text-gray-500 mb-2">Dinero en la cuenta</h4>
                    <div className="text-3xl font-bold text-gray-800">
                      {formatCurrency(selectedCard.balance)}
                    </div>
                  </div>
                )}

                {/* Cantidad a agregar */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cantidad a agregar
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 font-medium">
                      $
                    </span>
                    <input
                      type="text"
                      value={amountToAdd}
                      onChange={(e) => handleAmountChange(e.target.value)}
                      placeholder="0.00"
                      className={`w-full pl-8 pr-4 py-4 border-2 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-lg font-medium ${
                        errors.amount ? 'border-red-500' : 'border-gray-200'
                      }`}
                    />
                  </div>
                  {errors.amount && (
                    <p className="text-red-500 text-sm mt-1">{errors.amount}</p>
                  )}
                </div>

                {/* Total después de agregar */}
                {selectedCard && amountToAdd && !isNaN(parseFloat(amountToAdd)) && parseFloat(amountToAdd) > 0 && (
                  <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-4">
                    <div className="flex justify-between items-center">
                      <span className="text-blue-800 font-medium">Nuevo saldo:</span>
                      <span className="text-blue-900 font-bold text-xl">
                        {formatCurrency(selectedCard.balance + parseFloat(amountToAdd))}
                      </span>
                    </div>
                  </div>
                )}

                {/* Botón submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-4 rounded-2xl font-semibold text-lg hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Procesando...
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                      </svg>
                      Añadir saldo
                    </>
                  )}
                </button>

                {errors.submit && (
                  <p className="text-red-500 text-sm text-center">{errors.submit}</p>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Success notification */}
      {showSuccess && (
        <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-4 rounded-lg shadow-lg flex items-center animate-bounce">
          <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
          </svg>
          <span>✓ Saldo agregado exitosamente</span>
        </div>
      )}
    </div>
  );
}