import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const useTipoCambioGlobal = () => {
  const [tipoCambio, setTipoCambio] = useState<number>(20.0000);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTipoCambio = async () => {
      // First try localStorage for fast loading
      const cached = localStorage.getItem('mdc_tipo_cambio_global');
      if (cached) {
        const parsed = parseFloat(cached);
        if (!isNaN(parsed)) setTipoCambio(parsed);
      }
      
      // Then sync with Supabase
      const { data, error } = await supabase
        .from('global_settings')
        .select('value')
        .eq('key', 'tipo_cambio')
        .maybeSingle();
      
      if (data && !error) {
        const value = parseFloat(data.value);
        if (!isNaN(value)) {
          setTipoCambio(value);
          localStorage.setItem('mdc_tipo_cambio_global', data.value);
        }
      }
      setIsLoading(false);
    };
    
    fetchTipoCambio();
    
    // Subscribe to realtime changes
    const channel = supabase
      .channel('global_settings_changes')
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'global_settings',
        filter: 'key=eq.tipo_cambio'
      }, (payload) => {
        const newValue = parseFloat(payload.new.value as string);
        if (!isNaN(newValue)) {
          setTipoCambio(newValue);
          localStorage.setItem('mdc_tipo_cambio_global', payload.new.value as string);
        }
      })
      .subscribe();
    
    return () => { 
      supabase.removeChannel(channel);
    };
  }, []);

  const updateTipoCambio = async (newValue: number): Promise<boolean> => {
    // Guardar con 4 decimales para precisión
    const valueWith4Decimals = newValue.toFixed(4);
    
    const { error } = await supabase
      .from('global_settings')
      .update({ 
        value: valueWith4Decimals, 
        updated_at: new Date().toISOString() 
      })
      .eq('key', 'tipo_cambio');
    
    if (!error) {
      setTipoCambio(newValue);
      localStorage.setItem('mdc_tipo_cambio_global', valueWith4Decimals);
      return true;
    }
    return false;
  };

  return { tipoCambio, isLoading, updateTipoCambio };
};
