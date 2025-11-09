"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "../../src/components";
import { cn } from "../../src/styles/tailwind-components";
import TarjetasService from "../../src/services/TarjetasService";
import CreditCard, { CardType, CardStyle } from "../../src/components/CreditCard";
import "../../src/styles/tarjetas.css";

interface TarjetaData {
  idmetodo: number;
  nombre_tarjeta: string;
  numero_enmascarado: string;
  titular: string;
  banco: 'Visa' | 'Mastercard';
  estilo_tarjeta: string;
  fechavencimiento: string;
  saldo?: number;
}

interface TarjetasSectionProps {
  userId: number;
  onSuccess?: (message: string) => void;
  onError?: (message: string) => void;
}

export default function TarjetasSection({ userId, onSuccess, onError }: TarjetasSectionProps) {
  const router = useRouter();
  const [tarjetas, setTarjetas] = useState<TarjetaData[]>([]);
  const [loadingTarjetas, setLoadingTarjetas] = useState(false);
  const [selectedTarjeta, setSelectedTarjeta] = useState<TarjetaData | null>(null);

  // Función para formatear saldo como moneda
  const formatSaldo = (saldo: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(saldo);
  };

  // Función para cargar las tarjetas del usuario
  const loadTarjetas = async () => {
    if (!userId) return;
    
    setLoadingTarjetas(true);
    try {
      console.log('🔄 Cargando tarjetas para cliente:', userId);
      const response = await TarjetasService.obtenerTarjetas(userId);
      console.log('✅ Tarjetas cargadas:', response);
      
      if (response.success && response.data) {
        setTarjetas(response.data);
        
        if (response.data.length > 0 && !selectedTarjeta) {
          setSelectedTarjeta(response.data[0]);
        }
      }
    } catch (error) {
      console.error('❌ Error cargando tarjetas:', error);
      onError?.('Error al cargar las tarjetas');
    } finally {
      setLoadingTarjetas(false);
    }
  };

  // Cargar tarjetas al montar el componente
  useEffect(() => {
    loadTarjetas();
  }, [userId]);

  // Función para eliminar tarjeta
  const handleDeleteTarjeta = async (idmetodo: number) => {
    if (!confirm('¿Estás seguro de que quieres eliminar esta tarjeta?')) return;
    
    try {
      await TarjetasService.eliminarTarjeta(idmetodo);
      setTarjetas(prev => prev.filter(t => t.idmetodo !== idmetodo));
      if (selectedTarjeta?.idmetodo === idmetodo) {
        const remainingTarjetas = tarjetas.filter(t => t.idmetodo !== idmetodo);
        setSelectedTarjeta(remainingTarjetas.length > 0 ? remainingTarjetas[0] : null);
      }
      onSuccess?.('Tarjeta eliminada exitosamente');
    } catch (error) {
      console.error('Error eliminando tarjeta:', error);
      onError?.('Error al eliminar la tarjeta');
    }
  };

  // Componente para mostrar una tarjeta
  const TarjetaCard = ({ tarjeta, isSelected, onClick }: { 
    tarjeta: TarjetaData, 
    isSelected: boolean, 
    onClick: () => void 
  }) => {
    // Convertir la fecha de vencimiento de la BD al formato MM/YY
    const formatExpiryDate = (fechaVencimiento: string) => {
      try {
        const date = new Date(fechaVencimiento);
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const year = date.getFullYear().toString().slice(-2);
        return `${month}/${year}`;
      } catch (error) {
        return '12/99';
      }
    };

    return (
      <div 
        onClick={onClick}
        className={cn(
          "relative p-4 rounded-xl cursor-pointer transition-all duration-200 border-2 tarjeta-hover min-h-[280px] flex flex-col",
          isSelected 
            ? "border-blue-500 bg-blue-50 shadow-lg" 
            : "border-gray-200 hover:border-gray-300 hover:shadow-md"
        )}
      >
        {/* Tarjeta real usando el componente CreditCard */}
        <div className="mb-3 flex justify-center">
          <div className="transform scale-[0.85] origin-center">
            <div style={{ width: '280px', height: '175px' }}>
              <CreditCard
                cardNumber={tarjeta.numero_enmascarado}
                cardHolder={tarjeta.titular}
                expiryDate={formatExpiryDate(tarjeta.fechavencimiento)}
                cvv="•••"
                cardType={tarjeta.banco.toLowerCase() as CardType}
                cardStyle={tarjeta.estilo_tarjeta as CardStyle}
                flipped={false}
              />
            </div>
          </div>
        </div>

        {/* Información adicional */}
        <div className="space-y-2 mt-auto">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <h4 className="text-sm font-semibold text-gray-800 mb-1">{tarjeta.nombre_tarjeta}</h4>
              <p className="text-xs text-gray-600">{tarjeta.titular}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className={cn(
                  "text-xs px-2 py-1 rounded-full font-medium",
                  tarjeta.banco === 'Visa' 
                    ? "bg-blue-100 text-blue-800" 
                    : "bg-orange-100 text-orange-800"
                )}>
                  {tarjeta.banco}
                </span>
                <span className="text-xs text-gray-500 capitalize">
                  {tarjeta.estilo_tarjeta}
                </span>
              </div>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDeleteTarjeta(tarjeta.idmetodo);
              }}
              className="text-red-500 hover:text-red-700 p-1 hover:bg-red-50 rounded-full transition-colors"
              title="Eliminar tarjeta"
            >
              <Icon name="Delete" className="w-4 h-4" />
            </button>
          </div>
          <div className="text-xs text-gray-500 border-t pt-2">
            Vence: {formatExpiryDate(tarjeta.fechavencimiento)}
          </div>
          
          {/* Mostrar saldo de la tarjeta */}
          {tarjeta.saldo !== undefined && (
            <div className="bg-green-50 border border-green-200 rounded-lg px-2 py-2 mt-2">
              <div className="flex items-center justify-center gap-1">
                <Icon name="AttachMoney" className="w-3 h-3 text-green-600" />
                <span className="text-xs font-medium text-green-700">Saldo:</span>
                <span className="text-sm font-bold text-green-800">
                  {formatSaldo(tarjeta.saldo)}
                </span>
              </div>
            </div>
          )}
          
          {isSelected && (
            <div className="text-xs text-blue-600 font-medium bg-blue-50 px-2 py-1 rounded-md flex items-center gap-1">
              <Icon name="CheckCircle" className="w-3 h-3" />
              Tarjeta principal
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header con botones */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h3 className="text-xl font-bold text-blue-600 text-center md:text-left">
          <Icon name="ShoppingCart" className="mr-1 align-middle text-blue-600" />
          Métodos de Pago ({tarjetas.length})
        </h3>
        
        {/* Desktop buttons - inline */}
        <div className="hidden md:flex gap-3">
          <button
            onClick={() => router.push('/tarjetas')}
            className={cn(
              "px-4 py-2 bg-blue-600 hover:bg-blue-700",
              "text-white font-medium rounded-xl",
              "transition-all duration-200",
              "flex items-center gap-2"
            )}
          >
            <Icon name="Add" sx={{ fontSize: 20 }} />
            Agregar Tarjeta
          </button>
          <button
            onClick={() => router.push('/agregar-saldo')}
            className={cn(
              "px-4 py-2 bg-green-600 hover:bg-green-700",
              "text-white font-medium rounded-xl",
              "transition-all duration-200",
              "flex items-center gap-2"
            )}
          >
            <Icon name="AttachMoney" sx={{ fontSize: 20 }} />
            Agregar Saldo
          </button>
        </div>
      </div>

      {/* Loading state */}
      {loadingTarjetas && (
        <div className="bg-blue-50 rounded-xl p-6 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <p className="text-blue-600 font-medium">Cargando tarjetas...</p>
        </div>
      )}

      {/* Content based on tarjetas state */}
      {!loadingTarjetas && (
        <>
          {tarjetas.length === 0 ? (
            // Empty state
            <div className="bg-gray-50 rounded-xl p-6 text-center text-gray-500">
              <Icon name="ShoppingCart" className="text-4xl text-gray-300 mb-2" />
              <p className="font-medium mb-1">No tienes tarjetas guardadas</p>
              <p className="text-sm">Agrega una tarjeta para facilitar tus pagos</p>
            </div>
          ) : (
            // Tarjetas display
            <div className="space-y-4">
              {/* Tarjeta seleccionada (vista detallada) */}
              {selectedTarjeta && (
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-200">
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Vista de tarjeta grande */}
                    <div className="flex justify-center">
                      <div style={{ width: '350px', height: '220px' }}>
                        <CreditCard
                          cardNumber={selectedTarjeta.numero_enmascarado}
                          cardHolder={selectedTarjeta.titular}
                          expiryDate={(() => {
                            try {
                              const date = new Date(selectedTarjeta.fechavencimiento);
                              const month = (date.getMonth() + 1).toString().padStart(2, '0');
                              const year = date.getFullYear().toString().slice(-2);
                              return `${month}/${year}`;
                            } catch (error) {
                              return '12/99';
                            }
                          })()}
                          cvv="•••"
                          cardType={selectedTarjeta.banco.toLowerCase() as CardType}
                          cardStyle={selectedTarjeta.estilo_tarjeta as CardStyle}
                          flipped={false}
                        />
                      </div>
                    </div>
                    
                    {/* Información detallada */}
                    <div className="space-y-3">
                      <div>
                        <label className="text-sm font-medium text-gray-600">Nombre de la tarjeta</label>
                        <p className="text-gray-800 font-medium">{selectedTarjeta.nombre_tarjeta}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">Titular</label>
                        <p className="text-gray-800">{selectedTarjeta.titular}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">Banco</label>
                        <p className="text-gray-800 flex items-center">
                          {selectedTarjeta.banco}
                          {selectedTarjeta.banco === 'Visa' ? (
                            <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">VISA</span>
                          ) : (
                            <span className="ml-2 px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded">MC</span>
                          )}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">Estilo</label>
                        <p className="text-gray-800 capitalize">{selectedTarjeta.estilo_tarjeta}</p>
                      </div>
                      
                      {/* Mostrar saldo de la tarjeta seleccionada */}
                      {selectedTarjeta.saldo !== undefined && (
                        <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-3">
                          <label className="text-sm font-medium text-gray-600 block mb-1">Saldo Disponible</label>
                          <div className="flex items-center gap-1">
                            <span className="text-xl font-bold text-green-800">
                              {formatSaldo(selectedTarjeta.saldo)}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Lista de todas las tarjetas */}
              {tarjetas.length > 1 && (
                <div>
                  <h4 className="text-lg font-semibold text-gray-800 mb-3">
                    Todas las tarjetas ({tarjetas.length})
                  </h4>
                  <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {tarjetas.map((tarjeta) => (
                      <TarjetaCard
                        key={tarjeta.idmetodo}
                        tarjeta={tarjeta}
                        isSelected={selectedTarjeta?.idmetodo === tarjeta.idmetodo}
                        onClick={() => setSelectedTarjeta(tarjeta)}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}
      
      {/* Mobile buttons - stacked below content */}
      <div className="md:hidden mt-6 grid grid-cols-1 gap-3">
        <button
          onClick={() => router.push('/tarjetas')}
          className={cn(
            "w-full px-4 py-3 bg-blue-600",
            "hover:bg-blue-700",
            "text-white font-medium rounded-xl",
            "transition-colors duration-200",
            "flex items-center justify-center gap-2"
          )}
        >
          <Icon name="Add" sx={{ fontSize: 20 }} />
          Agregar Tarjeta
        </button>
        <button
          onClick={() => router.push('/agregar-saldo')}
          className={cn(
            "w-full px-4 py-3 bg-green-600",
            "hover:bg-green-700",
            "text-white font-medium rounded-xl",
            "transition-colors duration-200",
            "flex items-center justify-center gap-2"
          )}
        >
          <Icon name="AttachMoney" sx={{ fontSize: 20 }} />
          Agregar Saldo
        </button>
      </div>
    </div>
  );
}