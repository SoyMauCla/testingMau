import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface CalculatorState {
  personas: number;
  noches: number;
  precioHuesped: number;
  precioSocio: number;
  moneda: 'USD' | 'MXN';
  fx: number;
  selectedParks: Set<string>;
  selectedGourmet: Set<string>;
  selectedTransport: Set<string>;
  confettiFired: boolean;
  sessionId: string;
}

export interface CalculatorItem {
  id: string;
  name: string;
  price: number;
  icon: string;
  type: 'parks' | 'gourmet' | 'transport';
  priceless?: boolean;
}

const BASE_PARKS_USD: CalculatorItem[] = [
  { id: 'xcaret', name: 'Xcaret Park', price: 209.99, icon: 'fa-solid fa-tree', type: 'parks' },
  { id: 'xelha', name: 'Xel-Há Park', price: 164.99, icon: 'fa-solid fa-fish-fins', type: 'parks' },
  { id: 'xplor', name: 'Xplor Park', price: 194.99, icon: 'fa-solid fa-helmet-safety', type: 'parks' },
  { id: 'xplor_f', name: 'Xplor Fuego', price: 164.99, icon: 'fa-solid fa-fire', type: 'parks' },
  { id: 'xenses', name: 'Xenses', price: 114.99, icon: 'fa-solid fa-lightbulb', type: 'parks' },
  { id: 'xoximilco', name: 'Xoximilco', price: 144.99, icon: 'fa-solid fa-music', type: 'parks' },
  { id: 'xenotes', name: 'Tour Xenotes', price: 149.99, icon: 'fa-solid fa-water', type: 'parks' },
  { id: 'xichen', name: 'Tour Xichén', price: 194.99, icon: 'fa-solid fa-monument', type: 'parks' },
];

const BASE_GOURMET_USD: CalculatorItem[] = [
  { id: 'desayuno', name: 'Desayuno Gourmet Diario', price: 20, icon: 'fa-solid fa-mug-saucer', type: 'gourmet' },
  { id: 'comida', name: 'Comida Gourmet Diaria', price: 30, icon: 'fa-solid fa-utensils', type: 'gourmet' },
  { id: 'cena', name: 'Cena Gourmet Diaria', price: 50, icon: 'fa-solid fa-bell-concierge', type: 'gourmet' },
  { id: 'cena_esp', name: 'Cena Especial de Autor', price: 100, icon: 'fa-solid fa-star', type: 'gourmet' },
  { id: 'bebidas', name: 'Bebidas & Snacks en Piscina', price: 30, icon: 'fa-solid fa-martini-glass-citrus', type: 'gourmet' },
];

const BASE_TRANSPORT_USD: CalculatorItem[] = [
  { id: 'llegada', name: 'Transporte Aeropuerto → Hotel', price: 75, icon: 'fa-solid fa-plane-arrival', type: 'transport' },
  { id: 'salida', name: 'Transporte Hotel → Aeropuerto', price: 75, icon: 'fa-solid fa-plane-departure', type: 'transport' },
  { id: 'vip', name: 'Acceso Salón VIP Aeropuerto', price: 50, icon: 'fa-solid fa-crown', type: 'transport', priceless: true },
];

export const useCalculator = () => {
  const { toast } = useToast();
  const [state, setState] = useState<CalculatorState>({
    personas: 2,
    noches: 1,
    precioHuesped: 0,
    precioSocio: 0,
    moneda: 'USD',
    fx: 1,
    selectedParks: new Set(),
    selectedGourmet: new Set(),
    selectedTransport: new Set(),
    confettiFired: false,
    sessionId: crypto.randomUUID(),
  });

  const [allItems, setAllItems] = useState<CalculatorItem[]>([]);

  const fmt = useCallback((amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: state.moneda,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  }, [state.moneda]);

  const decideCurrency = useCallback(() => {
    const avgPrice = (state.precioSocio + state.precioHuesped) / 2;
    const newMoneda = avgPrice > 1500 ? 'MXN' : 'USD';
    const newFx = avgPrice > 1500 ? 17.5 : 1;

    const applyFx = (items: CalculatorItem[]) => 
      items.map(item => ({ ...item, price: +(item.price * newFx) }));

    setAllItems([
      ...applyFx(BASE_PARKS_USD),
      ...applyFx(BASE_GOURMET_USD),
      ...applyFx(BASE_TRANSPORT_USD),
    ]);

    setState(prev => ({
      ...prev,
      moneda: newMoneda,
      fx: newFx
    }));
  }, [state.precioSocio, state.precioHuesped]);

  const updateState = useCallback((updates: Partial<CalculatorState>) => {
    setState(prev => ({ ...prev, ...updates }));
  }, []);

  const toggleItem = useCallback((itemId: string, type: 'parks' | 'gourmet' | 'transport') => {
    setState(prev => {
      const setKey = `selected${type.charAt(0).toUpperCase() + type.slice(1)}` as keyof CalculatorState;
      const currentSet = prev[setKey] as Set<string>;
      const newSet = new Set(currentSet);
      
      if (newSet.has(itemId)) {
        newSet.delete(itemId);
      } else {
        newSet.add(itemId);
      }

      return {
        ...prev,
        [setKey]: newSet,
        confettiFired: false
      };
    });
  }, []);

  const clearAllSelections = useCallback(() => {
    setState(prev => ({
      ...prev,
      selectedParks: new Set(),
      selectedGourmet: new Set(),
      selectedTransport: new Set(),
      confettiFired: false
    }));
  }, []);

  const computeSelectedTotal = useCallback(() => {
    let grandTotal = 0;

    // Parks total (per person)
    const parksValue = [...state.selectedParks].reduce((total, id) => {
      const item = allItems.find(x => x.id === id);
      return total + (item && !item.priceless ? item.price : 0);
    }, 0);
    grandTotal += parksValue * state.personas;

    // Gourmet total (daily value per person for all nights)
    const gourmetDailyValue = [...state.selectedGourmet].reduce((total, id) => {
      const item = allItems.find(x => x.id === id);
      return total + (item && !item.priceless ? item.price : 0);
    }, 0);
    grandTotal += gourmetDailyValue * state.personas * state.noches;

    // Transport total (flat rate)
    const transportTotal = [...state.selectedTransport].reduce((total, id) => {
      const item = allItems.find(x => x.id === id);
      return total + (item && !item.priceless ? item.price : 0);
    }, 0);
    grandTotal += transportTotal;

    return grandTotal;
  }, [state, allItems]);

  const saveCalculatorData = useCallback(async () => {
    try {
      const costoEstancia = state.precioSocio * state.noches * state.personas;
      const valorIncluido = computeSelectedTotal();
      const totalSavings = (state.precioHuesped - state.precioSocio) * state.noches * state.personas;

      // Get current user if authenticated, but don't require it
      const { data: { user } } = await supabase.auth.getUser();
      let userId = null;
      
      if (user) {
        // Try to get user profile
        const { data: profile } = await supabase
          .from('users')
          .select('id')
          .eq('auth_user_id', user.id)
          .single();
        userId = profile?.id;
      }

      const calculatorData = {
        session_id: state.sessionId,
        calculator_type: 'socio_vs_nosocio',
        user_id: userId, // Can be null for anonymous users
        config_data: {
          personas: state.personas,
          noches: state.noches,
          precioHuesped: state.precioHuesped,
          precioSocio: state.precioSocio,
          moneda: state.moneda
        },
        selected_items: {
          parks: Array.from(state.selectedParks),
          gourmet: Array.from(state.selectedGourmet),
          transport: Array.from(state.selectedTransport)
        },
        results: {
          costoEstancia,
          valorIncluido,
          resultadoNeto: costoEstancia - valorIncluido,
          porcentajeCubierto: costoEstancia > 0 ? (valorIncluido / costoEstancia) * 100 : 0
        },
        total_savings: totalSavings
      };

      const { error } = await supabase
        .from('calculator_results')
        .upsert(calculatorData, { 
          onConflict: 'session_id,calculator_type'
        });

      if (error) {
        console.error('Error saving calculator data:', error);
        toast({
          title: "Información guardada localmente",
          description: "Los datos se mantienen disponibles en esta sesión.",
          variant: "default"
        });
      } else {
        console.log('Calculator data saved successfully');
      }

      // Also save to proposals for compatibility
      const proposal = JSON.parse(localStorage.getItem('proposal') || '[]');
      const proposalData = {
        id: 'socio_vs_nosocio_calculator',
        producto: 'Calculadora All-Fun Inclusive',
        detalle: `${state.noches} noche${state.noches > 1 ? 's' : ''} para ${state.personas} persona${state.personas > 1 ? 's' : ''}`,
        ahorro: totalSavings
      };

      const existingIndex = proposal.findIndex((item: any) => item.id === 'socio_vs_nosocio_calculator');
      if (existingIndex > -1) {
        proposal[existingIndex] = proposalData;
      } else {
        proposal.push(proposalData);
      }
      localStorage.setItem('proposal', JSON.stringify(proposal));

    } catch (error) {
      console.error('Error in saveCalculatorData:', error);
      // Don't show error toast for this, just log it
    }
  }, [state, computeSelectedTotal, toast]);

  useEffect(() => {
    decideCurrency();
  }, [decideCurrency]);

  useEffect(() => {
    if (state.selectedParks.size > 0 || state.selectedGourmet.size > 0 || state.selectedTransport.size > 0) {
      const timer = setTimeout(() => {
        saveCalculatorData();
      }, 1000); // Debounce saves

      return () => clearTimeout(timer);
    }
  }, [state.selectedParks, state.selectedGourmet, state.selectedTransport, saveCalculatorData]);

  return {
    state,
    allItems,
    fmt,
    updateState,
    toggleItem,
    clearAllSelections,
    computeSelectedTotal,
    saveCalculatorData,
    decideCurrency
  };
};