import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { MesaCloser, CloserMesaState } from '@/types/closerMesa';
import { createEmptyMesa } from '@/types/closerMesa';
import { clearMesaStorage } from '@/utils/mesaStorage';

interface CloserMesaContextType extends CloserMesaState {
  setMesaActiva: (id: number | null) => void;
  updateMesa: (id: number, updates: Partial<MesaCloser>) => void;
  getMesaActiva: () => MesaCloser | null;
  clearMesa: (id: number) => void;
  clearAllMesas: () => void;
}

const CloserMesaContext = createContext<CloserMesaContextType | undefined>(undefined);

const STORAGE_KEY = 'closer_mesas_data';

const getInitialMesas = (): MesaCloser[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error('Error loading mesas from storage:', e);
  }
  return [1, 2, 3, 4].map(id => createEmptyMesa(id));
};

export const CloserMesaProvider = ({ children }: { children: ReactNode }) => {
  const [mesas, setMesas] = useState<MesaCloser[]>(getInitialMesas);
  const [mesaActiva, setMesaActiva] = useState<number | null>(null);

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mesas));
  }, [mesas]);

  const updateMesa = (id: number, updates: Partial<MesaCloser>) => {
    setMesas(prev => prev.map(mesa => 
      mesa.id === id 
        ? { ...mesa, ...updates, updatedAt: new Date().toISOString() }
        : mesa
    ));
  };

  const getMesaActiva = (): MesaCloser | null => {
    if (mesaActiva === null) return null;
    return mesas.find(m => m.id === mesaActiva) || null;
  };

  const clearMesa = (id: number) => {
    // Primero limpiar los datos de localStorage asociados a esta mesa
    clearMesaStorage(id);
    
    // Luego resetear la mesa en el estado
    setMesas(prev => prev.map(mesa => 
      mesa.id === id ? createEmptyMesa(id) : mesa
    ));
  };

  const clearAllMesas = () => {
    // Limpiar storage de todas las mesas
    [1, 2, 3, 4].forEach(id => clearMesaStorage(id));
    
    // Resetear todas las mesas en el estado
    setMesas([1, 2, 3, 4].map(id => createEmptyMesa(id)));
    setMesaActiva(null);
  };

  return (
    <CloserMesaContext.Provider value={{
      mesas,
      mesaActiva,
      setMesaActiva,
      updateMesa,
      getMesaActiva,
      clearMesa,
      clearAllMesas,
    }}>
      {children}
    </CloserMesaContext.Provider>
  );
};

export const useCloserMesa = () => {
  const context = useContext(CloserMesaContext);
  if (context === undefined) {
    throw new Error('useCloserMesa must be used within a CloserMesaProvider');
  }
  return context;
};
