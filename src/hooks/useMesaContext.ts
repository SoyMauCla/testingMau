import { useState } from 'react';

interface MesaContext {
  mesaId: string; // Puede ser numeroMesa o el id numérico como string
  internalId: number; // ID interno para restaurar la mesa (1-4)
  nombre?: string;
  presupuestoAnual?: number;
  moneda?: 'USD' | 'MXN';
  returnTo?: 'dashboard-unificado' | 'mesa-operativa'; // Destino de retorno
}

// Helper para leer contexto de localStorage
const getMesaContextFromStorage = (): MesaContext | null => {
  try {
    const stored = localStorage.getItem('closer_mesa_context');
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
};

export const useMesaContext = () => {
  // Inicializar sincrónicamente desde localStorage
  const [mesaContext, setMesaContextState] = useState<MesaContext | null>(() => {
    return getMesaContextFromStorage();
  });

  const clearMesaContext = () => {
    localStorage.removeItem('closer_mesa_context');
    setMesaContextState(null);
  };

  return { mesaContext, clearMesaContext };
};

// Helper para navegar de vuelta a la mesa
export const navigateToMesa = (navigate: (path: string) => void, mesaContext: MesaContext | null) => {
  // Intentar con el contexto pasado, si no, leer directamente de localStorage
  let context = mesaContext;
  if (!context?.internalId) {
    context = getMesaContextFromStorage();
  }
  
  if (context?.internalId) {
    sessionStorage.setItem('restore_mesa_activa', context.internalId.toString());
    
    // Si debe regresar al dashboard unificado, guardamos el flag
    if (context.returnTo === 'dashboard-unificado') {
      sessionStorage.setItem('restore_to_dashboard_unificado', 'true');
    }
    
    navigate('/closer');
  } else {
    navigate('/dashboard');
  }
};
