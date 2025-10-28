"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import CreditCard, { CardType, CardStyle } from '../../src/components/CreditCard';
import { useAuth } from '../../src/contexts/AuthContext';
import TarjetasService from '../../src/services/TarjetasService';

export default function TarjetasPage() {
  const router = useRouter();
  const { user, token, isAuthenticated, isCliente } = useAuth();
  
  // Debug: Mostrar información del usuario al cargar la página
  useEffect(() => {
    console.log('🚀 Tarjetas Page - Estado de autenticación:');
    console.log('   Usuario:', user);
    console.log('   Rol:', user?.rol);
    console.log('   ID Cliente:', user?.idcliente);
    console.log('   ID General:', user?.id);
  }, [user]);
  
  const [cardData, setCardData] = useState({
    cardName: '',
    cardNumber: '',
    cardHolder: '',
    expiryMonth: '',
    expiryYear: '',
    cvv: ''
  });
  
  const [cardType, setCardType] = useState<CardType>('mastercard');
  const [cardStyle, setCardStyle] = useState<CardStyle>('clasico');
  const [focusedField, setFocusedField] = useState<string>('');
  const [isFlipped, setIsFlipped] = useState(false);
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Auto-detectar tipo de tarjeta basado en el número
  useEffect(() => {
    const firstDigit = cardData.cardNumber.replace(/\s/g, '')[0];
    if (firstDigit === '4') {
      setCardType('visa');
    } else if (firstDigit === '5') {
      setCardType('mastercard');
    }
  }, [cardData.cardNumber]);

  // Formatear número de tarjeta
  const formatCardNumber = (value: string) => {
    const cleaned = value.replace(/\s/g, '').replace(/\D/g, '');
    const limited = cleaned.substring(0, 16);
    const formatted = limited.replace(/(.{4})/g, '$1 ').trim();
    return formatted;
  };

  // Formatear mes/año
  const formatMonthYear = (value: string, isMonth: boolean) => {
    const cleaned = value.replace(/\D/g, '');
    if (isMonth) {
      const limited = cleaned.substring(0, 2);
      if (parseInt(limited) > 12) return '12';
      return limited;
    } else {
      return cleaned.substring(0, 2);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setErrors(prev => ({ ...prev, [field]: '' }));
    
    switch (field) {
      case 'cardName':
        setCardData(prev => ({ ...prev, cardName: value }));
        break;
      case 'cardNumber':
        setCardData(prev => ({ ...prev, cardNumber: formatCardNumber(value) }));
        break;
      case 'cardHolder':
        const namePattern = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]*$/;
        if (namePattern.test(value)) {
          setCardData(prev => ({ ...prev, cardHolder: value.toUpperCase() }));
        }
        break;
      case 'expiryMonth':
        setCardData(prev => ({ ...prev, expiryMonth: formatMonthYear(value, true) }));
        break;
      case 'expiryYear':
        setCardData(prev => ({ ...prev, expiryYear: formatMonthYear(value, false) }));
        break;
      case 'cvv':
        const cvvValue = value.replace(/\D/g, '').substring(0, 3);
        setCardData(prev => ({ ...prev, cvv: cvvValue }));
        break;
    }
  };

  const handleFocus = (field: string) => {
    setFocusedField(field);
    if (field === 'cvv') {
      setIsFlipped(true);
    } else {
      setIsFlipped(false);
    }
  };

  const handleBlur = () => {
    setFocusedField('');
    setIsFlipped(false);
  };

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {};
    
    if (!cardData.cardName || cardData.cardName.trim().length < 2) {
      newErrors.cardName = 'Nombre de la tarjeta requerido';
    }
    
    if (!cardData.cardNumber || cardData.cardNumber.replace(/\s/g, '').length !== 16) {
      newErrors.cardNumber = 'Número de tarjeta debe tener 16 dígitos';
    }
    
    if (!cardData.cardHolder || cardData.cardHolder.trim().length < 2) {
      newErrors.cardHolder = 'Nombre del titular requerido';
    }
    
    if (!cardData.expiryMonth || parseInt(cardData.expiryMonth) < 1 || parseInt(cardData.expiryMonth) > 12) {
      newErrors.expiryMonth = 'Mes inválido';
    }
    
    if (!cardData.expiryYear || parseInt(cardData.expiryYear) < 24) {
      newErrors.expiryYear = 'Año inválido';
    }
    
    if (!cardData.cvv || cardData.cvv.length !== 3) {
      newErrors.cvv = 'CVV debe tener 3 dígitos';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    // Debug: Ver qué datos del usuario tenemos
    console.log('🔍 Datos del usuario:', user);
    console.log('🔍 Rol del usuario:', user?.rol);
    console.log('🔍 ID del cliente:', user?.idcliente);
    console.log('🔍 ID general:', user?.id);
    
    // Verificar que el usuario esté autenticado y sea cliente
    const clienteId = user?.idcliente || user?.id;
    if (!user || user.rol !== 'cliente' || !clienteId) {
      console.error('❌ Validación de autenticación falló:');
      console.error('   - Usuario existe:', !!user);
      console.error('   - Es cliente:', user?.rol === 'cliente');
      console.error('   - Tiene idcliente:', !!user?.idcliente);
      console.error('   - Tiene ID general:', !!user?.id);
      console.error('   - Cliente ID final:', clienteId);
      setErrorMessage('Debe estar autenticado como cliente para agregar tarjetas');
      return;
    }
    
    setIsLoading(true);
    setErrorMessage('');
    
    try {
      // Preparar datos para la API
      const tarjetaData = {
        idcliente: typeof clienteId === 'string' ? parseInt(clienteId) : clienteId,
        nombre_tarjeta: cardData.cardName.trim(),
        numerotarjeta: cardData.cardNumber.replace(/\s/g, ''), // Remover espacios
        fechavencimiento: `${cardData.expiryMonth}/${cardData.expiryYear}`,
        titular: cardData.cardHolder.trim(),
        banco: cardType === 'visa' ? 'Visa' : 'Mastercard',
        cvv: cardData.cvv,
        estilo_tarjeta: cardStyle as string
      };
      
      console.log('Enviando datos a la API:', tarjetaData);
      
      const response = await TarjetasService.crearTarjeta(tarjetaData);
      console.log('Respuesta de la API:', response);
      
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        router.back();
      }, 2000);
      
    } catch (error: any) {
      console.error('Error guardando tarjeta:', error);
      setErrorMessage(error.message || 'Error al guardar la tarjeta. Intente nuevamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-blue-300 to-blue-500 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">VuelaVuela</h1>
          <h2 className="text-2xl font-semibold text-white mb-4">Agregar Tarjeta</h2>
          
          {/* Debug info temporal */}
          <div className="bg-white/10 backdrop-blur-sm text-white p-4 rounded-xl mb-4 text-sm max-w-md mx-auto">
            <h3 className="font-bold mb-2">Estado de Autenticación:</h3>
            <p><strong>✅ Autenticado:</strong> {isAuthenticated ? 'Sí' : 'No'}</p>
            <p><strong>👤 Es Cliente:</strong> {isCliente ? 'Sí' : 'No'}</p>
            <p><strong>🔑 Tiene Token:</strong> {token ? 'Sí' : 'No'}</p>
            {user ? (
              <>
                <p><strong>👤 Usuario:</strong> {user.usuario || 'N/A'}</p>
                <p><strong>🏷️ Rol:</strong> {user.rol || 'N/A'}</p>
                <p><strong>🆔 ID Cliente:</strong> {user.idcliente || 'N/A'}</p>
                <p><strong>🆔 ID General:</strong> {user.id || 'N/A'}</p>
              </>
            ) : (
              <p><strong>⚠️ Usuario:</strong> No definido</p>
            )}
          </div>
          
          <button
            onClick={() => router.back()}
            className="bg-white/20 backdrop-blur-sm text-white px-6 py-2 rounded-xl hover:bg-white/30 transition-all"
          >
            ← Volver al Perfil
          </button>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 items-start">
          {/* Vista previa de la tarjeta */}
          <div className="order-2 lg:order-1">
            <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-8 shadow-2xl">
              <h3 className="text-xl font-semibold text-white mb-6 text-center">Vista Previa</h3>
              
              <CreditCard
                cardNumber={cardData.cardNumber}
                cardHolder={cardData.cardHolder}
                expiryDate={`${cardData.expiryMonth}/${cardData.expiryYear}`}
                cvv={cardData.cvv}
                cardType={cardType}
                cardStyle={cardStyle}
                flipped={isFlipped}
              />
              
              {/* Estilos de tarjeta */}
              <div className="mt-8">
                <h4 className="text-lg font-medium text-white mb-4">Estilo de tarjeta</h4>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setCardStyle('clasico')}
                    className={`p-3 rounded-xl text-sm font-medium transition-all ${
                      cardStyle === 'clasico' 
                        ? 'bg-white text-blue-600 shadow-lg' 
                        : 'bg-white/20 text-white hover:bg-white/30'
                    }`}
                  >
                    Clásico
                  </button>
                  <button
                    onClick={() => setCardStyle('neon')}
                    className={`p-3 rounded-xl text-sm font-medium transition-all ${
                      cardStyle === 'neon' 
                        ? 'bg-white text-blue-600 shadow-lg' 
                        : 'bg-white/20 text-white hover:bg-white/30'
                    }`}
                  >
                    Neón
                  </button>
                  <button
                    onClick={() => setCardStyle('minimalista')}
                    className={`p-3 rounded-xl text-sm font-medium transition-all ${
                      cardStyle === 'minimalista' 
                        ? 'bg-white text-blue-600 shadow-lg' 
                        : 'bg-white/20 text-white hover:bg-white/30'
                    }`}
                  >
                    Minimalista
                  </button>
                  <button
                    onClick={() => setCardStyle('degradado')}
                    className={`p-3 rounded-xl text-sm font-medium transition-all ${
                      cardStyle === 'degradado' 
                        ? 'bg-white text-blue-600 shadow-lg' 
                        : 'bg-white/20 text-white hover:bg-white/30'
                    }`}
                  >
                    Degradado
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Formulario */}
          <div className="order-1 lg:order-2">
            <div className="bg-white rounded-3xl p-8 shadow-2xl">
              <h3 className="text-2xl font-semibold text-gray-800 mb-6">Agregar tarjeta</h3>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Tipo de tarjeta */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Tipo de tarjeta
                  </label>
                  <div className="flex gap-4">
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="cardType"
                        value="visa"
                        checked={cardType === 'visa'}
                        onChange={(e) => setCardType(e.target.value as CardType)}
                        className="sr-only"
                      />
                      <div className={`flex items-center gap-3 p-4 border-2 rounded-xl transition-all ${
                        cardType === 'visa' 
                          ? 'border-blue-500 bg-blue-50' 
                          : 'border-gray-200 hover:border-gray-300'
                      }`}>
                        <div className="w-10 h-6 bg-blue-600 rounded flex items-center justify-center">
                          <span className="text-white text-xs font-bold">VISA</span>
                        </div>
                        <span className="text-sm font-medium">Visa</span>
                      </div>
                    </label>
                    
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="cardType"
                        value="mastercard"
                        checked={cardType === 'mastercard'}
                        onChange={(e) => setCardType(e.target.value as CardType)}
                        className="sr-only"
                      />
                      <div className={`flex items-center gap-3 p-4 border-2 rounded-xl transition-all ${
                        cardType === 'mastercard' 
                          ? 'border-orange-500 bg-orange-50' 
                          : 'border-gray-200 hover:border-gray-300'
                      }`}>
                        <div className="flex">
                          <div className="w-4 h-4 bg-red-500 rounded-full"></div>
                          <div className="w-4 h-4 bg-yellow-400 rounded-full -ml-2"></div>
                        </div>
                        <span className="text-sm font-medium">Mastercard</span>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Nombre de la tarjeta */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre de la tarjeta
                  </label>
                  <input
                    type="text"
                    value={cardData.cardName}
                    onChange={(e) => handleInputChange('cardName', e.target.value)}
                    onFocus={() => handleFocus('cardName')}
                    onBlur={handleBlur}
                    placeholder="Mi Tarjeta Personal"
                    className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
                      errors.cardName ? 'border-red-500' : 'border-gray-200'
                    } ${focusedField === 'cardName' ? 'ring-2 ring-blue-200' : ''}`}
                  />
                  {errors.cardName && (
                    <p className="text-red-500 text-sm mt-1">{errors.cardName}</p>
                  )}
                </div>

                {/* Nombre completo */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre completo
                  </label>
                  <input
                    type="text"
                    value={cardData.cardHolder}
                    onChange={(e) => handleInputChange('cardHolder', e.target.value)}
                    onFocus={() => handleFocus('cardHolder')}
                    onBlur={handleBlur}
                    placeholder="SAMUEL HERRERA"
                    className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
                      errors.cardHolder ? 'border-red-500' : 'border-gray-200'
                    } ${focusedField === 'cardHolder' ? 'ring-2 ring-blue-200' : ''}`}
                  />
                  {errors.cardHolder && (
                    <p className="text-red-500 text-sm mt-1">{errors.cardHolder}</p>
                  )}
                </div>

                {/* Número de tarjeta */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Número de tarjeta
                  </label>
                  <input
                    type="text"
                    value={cardData.cardNumber}
                    onChange={(e) => handleInputChange('cardNumber', e.target.value)}
                    onFocus={() => handleFocus('cardNumber')}
                    onBlur={handleBlur}
                    placeholder="1234 1234 1234 1234"
                    maxLength={19}
                    className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-mono ${
                      errors.cardNumber ? 'border-red-500' : 'border-gray-200'
                    } ${focusedField === 'cardNumber' ? 'ring-2 ring-blue-200' : ''}`}
                  />
                  {errors.cardNumber && (
                    <p className="text-red-500 text-sm mt-1">{errors.cardNumber}</p>
                  )}
                </div>

                {/* Fecha de expiración y CVV */}
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Fecha de expiración
                    </label>
                    <input
                      type="text"
                      value={cardData.expiryMonth}
                      onChange={(e) => handleInputChange('expiryMonth', e.target.value)}
                      onFocus={() => handleFocus('expiryMonth')}
                      onBlur={handleBlur}
                      placeholder="12"
                      maxLength={2}
                      className={`w-full px-3 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-mono ${
                        errors.expiryMonth ? 'border-red-500' : 'border-gray-200'
                      } ${focusedField === 'expiryMonth' ? 'ring-2 ring-blue-200' : ''}`}
                    />
                    {errors.expiryMonth && (
                      <p className="text-red-500 text-xs mt-1">{errors.expiryMonth}</p>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      &nbsp;
                    </label>
                    <input
                      type="text"
                      value={cardData.expiryYear}
                      onChange={(e) => handleInputChange('expiryYear', e.target.value)}
                      onFocus={() => handleFocus('expiryYear')}
                      onBlur={handleBlur}
                      placeholder="34"
                      maxLength={2}
                      className={`w-full px-3 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-mono ${
                        errors.expiryYear ? 'border-red-500' : 'border-gray-200'
                      } ${focusedField === 'expiryYear' ? 'ring-2 ring-blue-200' : ''}`}
                    />
                    {errors.expiryYear && (
                      <p className="text-red-500 text-xs mt-1">{errors.expiryYear}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      CVV <span className="text-gray-400">?</span>
                    </label>
                    <input
                      type="password"
                      value={cardData.cvv}
                      onChange={(e) => handleInputChange('cvv', e.target.value)}
                      onFocus={() => handleFocus('cvv')}
                      onBlur={handleBlur}
                      placeholder="•••"
                      maxLength={3}
                      className={`w-full px-3 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-mono ${
                        errors.cvv ? 'border-red-500' : 'border-gray-200'
                      } ${focusedField === 'cvv' ? 'ring-2 ring-blue-200' : ''}`}
                    />
                    {errors.cvv && (
                      <p className="text-red-500 text-xs mt-1">{errors.cvv}</p>
                    )}
                  </div>
                </div>

                {/* Mensaje de error */}
                {errorMessage && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">
                    <p className="text-sm">{errorMessage}</p>
                  </div>
                )}

                {/* Botón submit */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className={`w-full py-4 rounded-xl font-semibold text-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all transform ${
                    isLoading 
                      ? 'bg-gray-400 cursor-not-allowed' 
                      : 'bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 hover:scale-[1.02] active:scale-[0.98]'
                  }`}
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Guardando...
                    </div>
                  ) : (
                    'Añadir Tarjeta'
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Success notification */}
      {showSuccess && (
        <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-4 rounded-lg shadow-lg flex items-center animate-slide-in-right">
          <span>✓ {cardData.cardName || 'Tarjeta'} agregada exitosamente</span>
        </div>
      )}
    </div>
  );
}