// Tipos para el sistema de compra y reserva de vuelos

// Información de un viajero
export interface TravelerInfo {
  documento: string;
  nombres: string;
  apellidos: string;
  fechaNacimiento: string;
  genero: 'M' | 'F' | 'Otro';
  telefono: string;
  correo: string;
  nombreContacto: string;
  telefonoContacto: string;
}

// Clase de vuelo
export type FlightClass = 'economica' | 'primera';

// Tipo de transacción
export type TransactionType = 'compra' | 'reserva';

// Datos para crear una compra
export interface CreateCompraData {
  idcliente: number;
  idvuelo: number;
  fechacompra: string; // timestamp
  totalpagado: number;
  estado: 'confirmada' | 'cancelada';
  metodopago: string;
  referenciapago: string;
  codigocompra: string;
}

// Datos para crear una reserva
export interface CreateReservaData {
  idcliente: number;
  idvuelo: number;
  fechareserva: string; // timestamp
  vigencia: number; // horas (24 por defecto)
  totalreserva: number;
  estado: 'activa' | 'cancelada' | 'expirada' | 'confirmada';
  codigoreserva: string;
}

// Respuesta de compra
export interface CompraResponse {
  success: boolean;
  message: string;
  compra?: {
    idcompra: number;
    codigocompra: string;
    totalpagado: number;
    fechacompra: string;
  };
  error?: string;
}

// Respuesta de reserva
export interface ReservaResponse {
  success: boolean;
  message: string;
  reserva?: {
    idreserva: number;
    codigoreserva: string;
    totalreserva: number;
    fechareserva: string;
    vigencia: number;
  };
  error?: string;
}

// Datos del formulario de checkout
export interface CheckoutFormData {
  transactionType: TransactionType;
  flightClass: FlightClass;
  travelers: TravelerInfo[];
  paymentMethod?: {
    idmetodo: number;
    tipo: 'existente' | 'nueva';
  };
}

// Datos para validar disponibilidad
export interface AvailabilityCheck {
  idvuelo: number;
  cantidad: number;
  clase: FlightClass;
}

// Respuesta de validación de disponibilidad
export interface AvailabilityResponse {
  available: boolean;
  message: string;
  asientosDisponibles?: number;
}

// Datos de tarjeta para pago
export interface PaymentCardData {
  idmetodo?: number; // Si es tarjeta existente
  nombre_tarjeta?: string;
  numerotarjeta?: string;
  fechavencimiento?: string;
  titular?: string;
  banco?: string;
  cvv?: string;
  estilo_tarjeta?: string;
}

// Resumen de compra/reserva
export interface TransactionSummary {
  vuelo: {
    id: number;
    origen: string;
    destino: string;
    fecha: string;
    hora: string;
  };
  clase: FlightClass;
  viajeros: number;
  precioUnitario: number;
  total: number;
  tipo: TransactionType;
}
