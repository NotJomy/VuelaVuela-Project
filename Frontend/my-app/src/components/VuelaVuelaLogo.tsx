import React from 'react';
import Image from 'next/image';

interface VuelaVuelaLogoProps {
  /** Ancho del logo en píxeles */
  width?: number;
  /** Alto del logo en píxeles */
  height?: number;
  /** Estilos CSS adicionales */
  style?: React.CSSProperties;
  /** Clase CSS adicional */
  className?: string;
  /** Función onClick para hacer el logo clickeable */
  onClick?: () => void;
  /** Si el logo debe comportarse como un link */
  clickable?: boolean;
}

/**
 * Componente reutilizable para mostrar el logo de VuelaVuela
 * con tamaños y estilos personalizables
 */
export const VuelaVuelaLogo: React.FC<VuelaVuelaLogoProps> = ({
  width = 300,
  height = 45,
  style = {},
  className = '',
  onClick,
  clickable = false,
}) => {
  const defaultStyle: React.CSSProperties = {
    objectFit: 'contain',
    ...style,
  };

  const logoStyle: React.CSSProperties = clickable || onClick ? {
    ...defaultStyle,
    cursor: 'pointer',
  } : defaultStyle;

  return (
    <Image
      src="/vuelavuelaicon.png"
      alt="VuelaVuela Logo"
      width={width}
      height={height}
      style={logoStyle}
      className={className}
      onClick={onClick}
      priority
    />
  );
};

// Variantes predefinidas para casos comunes
export const VuelaVuelaLogoHeader: React.FC<Omit<VuelaVuelaLogoProps, 'width' | 'height'>> = (props) => (
  <VuelaVuelaLogo width={1000} height={45} {...props} />
);

export const VuelaVuelaLogoFooter: React.FC<Omit<VuelaVuelaLogoProps, 'width' | 'height'>> = (props) => (
  <VuelaVuelaLogo width={200} height={30} {...props} />
);

export const VuelaVuelaLogoAuth: React.FC<Omit<VuelaVuelaLogoProps, 'width' | 'height'>> = (props) => (
  <VuelaVuelaLogo width={200} height={60} {...props} />
);

export const VuelaVuelaLogoSmall: React.FC<Omit<VuelaVuelaLogoProps, 'width' | 'height'>> = (props) => (
  <VuelaVuelaLogo width={150} height={22} {...props} />
);