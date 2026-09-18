import React from 'react';

/**
 * Identidad Visual de FlowRubrics
 * Paleta de colores oficial:
 * - Azul Institucional / Primario: #007b99 (Teal Flow)
 * - Azul Profundo / Petróleo: #004e60 / #006077 (Dark Navy)
 * - Naranja Ámbar Dinámico: #f39200 (Accent Spark)
 * - Fondos claros: #e6f4f7 / #fef5e6
 * - Neutros: #848585 / #4a4a4a / #f4f5f5
 */

export const FLOW_COLORS = {
  blue: '#007b99',
  blueDark: '#006077',
  blueDeep: '#004e60',
  blueLight: '#e6f4f7',
  orange: '#f39200',
  orangeDark: '#d98200',
  orangeLight: '#fef5e6',
  gray: '#848585',
  grayLight: '#f4f5f5',
  grayDark: '#4a4a4a',
  white: '#ffffff'
};

// Compatibilidad hacia atrás
export const AMIGO_COLORS = FLOW_COLORS;

interface IconProps {
  className?: string;
  size?: number;
}

/**
 * Icono Unificado Oficial de FlowRubrics
 * Isotipo moderno que combina el concepto de flujo continuo (Flow),
 * estratos de rúbricas de evaluación estructurada y el acento dinámico de excelencia.
 */
export const FlowRubricsIcon: React.FC<IconProps> = ({ className = 'w-7 h-7', size }) => (
  <svg
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={size ? { width: size, height: size } : undefined}
  >
    <defs>
      {/* Degradado de fondo institucional de azul petróleo profundo a teal */}
      <linearGradient id="frBgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#003e4d" />
        <stop offset="50%" stopColor="#005a6f" />
        <stop offset="100%" stopColor="#007b99" />
      </linearGradient>

      {/* Degradado blanco nieve para la estructura 'F' de Flow */}
      <linearGradient id="frWhiteGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="100%" stopColor="#e8f8fa" />
      </linearGradient>

      {/* Resplandor cálido en ámbar dorado para el check de evaluación / rúbrica */}
      <linearGradient id="frAmberGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ffb039" />
        <stop offset="100%" stopColor="#f39200" />
      </linearGradient>

      {/* Sombra sutil interna para dar volumen */}
      <filter id="frSoftShadow" x="-10%" y="-10%" width="120%" height="120%">
        <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#00222b" floodOpacity="0.3" />
      </filter>
    </defs>

    {/* Contenedor tipo squircle con curvas armónicas */}
    <rect x="5" y="5" width="90" height="90" rx="24" fill="url(#frBgGrad)" />
    
    {/* Bisel / filete interior de luz */}
    <rect
      x="6.5"
      y="6.5"
      width="87"
      height="87"
      rx="22.5"
      stroke="#ffffff"
      strokeWidth="1.5"
      strokeOpacity="0.22"
      fill="none"
    />

    {/* Letra 'F' (Flow) estilizada con remates redondeados suaves */}
    <g filter="url(#frSoftShadow)">
      {/* Columna vertebral */}
      <rect x="23" y="24" width="11" height="52" rx="5.5" fill="url(#frWhiteGrad)" />

      {/* Estrato superior (Brazo superior de la F) */}
      <rect x="23" y="24" width="46" height="11" rx="5.5" fill="url(#frWhiteGrad)" />

      {/* Estrato medio (Brazo central de la F) */}
      <rect x="23" y="44" width="34" height="11" rx="5.5" fill="url(#frWhiteGrad)" />
    </g>

    {/* Dynamic Rubric Assessment Check (Rúbrica y verificación ascendente en Ámbar) */}
    <path
      d="M48 66 L62 79 L83 45"
      stroke="url(#frAmberGrad)"
      strokeWidth="9"
      strokeLinecap="round"
      strokeLinejoin="round"
      filter="url(#frSoftShadow)"
    />

    {/* Punto luminoso de excelencia */}
    <circle cx="77" cy="24" r="5" fill="#f39200" stroke="#ffffff" strokeWidth="2" />
  </svg>
);

// Alias de compatibilidad hacia atrás
export const AmigoShieldIcon = FlowRubricsIcon;

/**
 * Elemento Gráfico Secundario de FlowRubrics
 */
export const FlowRubricsGraphicElement: React.FC<IconProps> = ({ className = 'w-6 h-6', size }) => (
  <svg
    viewBox="0 0 60 60"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={size ? { width: size, height: size } : undefined}
  >
    <rect x="4" y="4" width="52" height="52" rx="14" fill="#007b99" fillOpacity="0.12" />
    <path d="M16 20 L44 20 M16 30 L36 30 M16 40 L28 40" stroke="#007b99" strokeWidth="4" strokeLinecap="round" />
    <circle cx="44" cy="36" r="6" fill="#f39200" />
  </svg>
);

export const AmigoGraphicElement = FlowRubricsGraphicElement;

/**
 * Logotipo Completo Unificado de FlowRubrics
 */
export const FlowRubricsLogo: React.FC<{
  variant?: 'horizontal' | 'compact' | 'light';
  className?: string;
  showSubtitle?: boolean;
}> = ({ variant = 'horizontal', className = '', showSubtitle = true }) => {
  if (variant === 'compact') {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <FlowRubricsIcon className="w-8 h-8 shrink-0 drop-shadow-xs" />
        <span className="text-base font-black tracking-tight text-slate-900">
          Flow<span className="text-[#007b99]">Rubrics</span>
        </span>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {/* Icono Isotipo */}
      <div className="relative shrink-0">
        <FlowRubricsIcon className="w-8 h-8 drop-shadow-xs transition-transform hover:scale-105" />
      </div>

      {/* Tipografía */}
      <div className="flex flex-col">
        <div className="flex items-center">
          <span className="text-base sm:text-lg font-black tracking-tight text-slate-900 leading-tight">
            Flow<span className="text-[#007b99]">Rubrics</span>
          </span>
        </div>
        {showSubtitle && (
          <span className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase leading-none mt-0.5">
            Evaluación por Rúbricas
          </span>
        )}
      </div>
    </div>
  );
};

export const AmigoLogo = FlowRubricsLogo;

/**
 * Botón / Badge de FlowRubrics
 */
export const FlowRubricsBadge: React.FC<{ size?: number; className?: string }> = ({
  size = 36,
  className = ''
}) => (
  <div
    className={`inline-flex items-center justify-center rounded-xl bg-gradient-to-b from-[#004e60] to-[#007b99] p-1.5 shadow-md border border-white/20 ${className}`}
    style={{ width: size, height: size }}
  >
    <FlowRubricsIcon className="w-full h-full text-white" />
  </div>
);

export const AmigoPinBadge = FlowRubricsBadge;
