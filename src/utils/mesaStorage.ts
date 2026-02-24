/**
 * Mesa Storage Utilities
 * 
 * Helpers para manejar localStorage con prefijos por mesa.
 * Permite aislar los datos de cada mesa en el sistema Closer.
 */

// Lista de claves que deben ser prefijadas por mesa
export const MESA_PREFIXED_KEYS = [
  'mdc_summary_socio',
  'mdc_summary_x365',
  'mdc_summary_rci',
  'mdc_summary_signature',
  'mdc_vacation_projection',
  'proposal',
] as const;

/**
 * Genera una clave de localStorage con prefijo de mesa si corresponde
 */
export const getMesaStorageKey = (baseKey: string, mesaId?: number | null): string => {
  if (mesaId && mesaId > 0) {
    return `mesa_${mesaId}_${baseKey}`;
  }
  return baseKey; // Modo global (dashboard principal)
};

/**
 * Guarda datos en localStorage con prefijo de mesa si hay contexto activo
 */
export const saveMesaData = <T>(baseKey: string, data: T, mesaId?: number | null): void => {
  const key = getMesaStorageKey(baseKey, mesaId);
  localStorage.setItem(key, JSON.stringify(data));
  
  // Si NO hay mesaId, también guardamos en la clave global (ya es la misma)
  // Si HAY mesaId, guardamos SOLO en la clave prefijada para aislar datos
};

/**
 * Carga datos desde localStorage con prefijo de mesa si corresponde
 */
export const loadMesaData = <T>(baseKey: string, mesaId?: number | null): T | null => {
  const key = getMesaStorageKey(baseKey, mesaId);
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
};

/**
 * Obtiene el mesaId desde el contexto almacenado en localStorage
 */
export const getMesaIdFromContext = (): number | null => {
  try {
    const context = localStorage.getItem('closer_mesa_context');
    if (context) {
      const parsed = JSON.parse(context);
      return parsed.internalId || null;
    }
  } catch {
    // Silently fail
  }
  return null;
};

/**
 * Elimina todos los datos asociados a una mesa específica
 */
export const clearMesaStorage = (mesaId: number): void => {
  MESA_PREFIXED_KEYS.forEach(baseKey => {
    const key = getMesaStorageKey(baseKey, mesaId);
    localStorage.removeItem(key);
  });
};

/**
 * Guarda datos de herramienta con manejo inteligente de mesa
 * - Si hay contexto de mesa: guarda con prefijo
 * - Si no hay contexto: guarda globalmente
 */
export const saveToolData = <T>(baseKey: string, data: T): void => {
  const mesaId = getMesaIdFromContext();
  saveMesaData(baseKey, data, mesaId);
};

/**
 * Carga datos de herramienta con manejo inteligente de mesa
 * - Si hay contexto de mesa: carga con prefijo
 * - Si no hay contexto: carga globalmente
 */
export const loadToolData = <T>(baseKey: string): T | null => {
  const mesaId = getMesaIdFromContext();
  return loadMesaData<T>(baseKey, mesaId);
};

/**
 * Interfaz para el estado de cada herramienta
 */
export interface ToolStatus {
  key: string;
  name: string;
  logo: string;
  hasData: boolean;
  summary?: string;
}

/**
 * Obtiene el estado de todas las herramientas para una mesa específica
 */
export const getMesaToolsStatus = (mesaId: number): ToolStatus[] => {
  const tools = [
    { 
      key: 'mdc_summary_socio', 
      name: 'Hoteles Xcaret', 
      logo: '/assets/logos/logo-xcaret.png',
      getSummary: (data: any) => {
        if (!data) return null;
        const noches = data.noches || 0;
        const ahorro = data.ahorro || 0;
        return `${noches} noches, $${ahorro.toLocaleString()}`;
      }
    },
    { 
      key: 'mdc_summary_x365', 
      name: 'Xperience365', 
      logo: '/assets/logos/logo-xperience365.png',
      getSummary: (data: any) => {
        if (!data) return null;
        const pct = data.porcentajeAhorro || 0;
        return `${pct}% ahorro`;
      }
    },
    { 
      key: 'mdc_summary_rci', 
      name: 'RCI', 
      logo: '/assets/logos/logo-rci.png',
      getSummary: (data: any) => {
        if (!data) return null;
        const semanas = data.semanas || data.weeks || 0;
        return `${semanas} semana${semanas !== 1 ? 's' : ''}`;
      }
    },
    { 
      key: 'mdc_summary_signature', 
      name: 'Signature', 
      logo: '/assets/logos/logo-signature.png',
      getSummary: (data: any) => {
        if (!data) return null;
        const semanas = data.semanas || data.weeks || 0;
        return `${semanas} semana${semanas !== 1 ? 's' : ''}`;
      }
    },
    { 
      key: 'mdc_vacation_projection', 
      name: 'Proyección', 
      logo: '/assets/logos/calculadora-simplificada.png',
      getSummary: (data: any) => {
        if (!data) return null;
        const years = data.years || data.años || 10;
        return `${years} años`;
      }
    },
  ];

  return tools.map(tool => {
    const data = loadMesaData<any>(tool.key, mesaId);
    const hasValidData = data && Object.keys(data).length > 0;
    
    return {
      key: tool.key,
      name: tool.name,
      logo: tool.logo,
      hasData: hasValidData,
      summary: hasValidData ? tool.getSummary(data) : undefined
    };
  });
};
