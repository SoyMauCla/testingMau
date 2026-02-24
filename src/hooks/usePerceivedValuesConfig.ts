import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { PERCEIVED_VALUES } from '@/data/incentivesPolicy';

interface PerceivedValueRow {
  key: string;
  value: number;
  label: string;
  updated_at?: string;
  updated_by?: string;
}

type PerceivedValuesMap = Record<string, number>;

/**
 * Hook para leer y escribir valores percibidos desde Supabase
 * Con fallback a valores hardcodeados si falla la conexión
 */
export const usePerceivedValuesConfig = () => {
  const [values, setValues] = useState<PerceivedValuesMap>(PERCEIVED_VALUES);
  const [rows, setRows] = useState<PerceivedValueRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchConfig = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('perceived_values_config')
        .select('*')
        .order('key');

      if (fetchError) {
        console.error('Error fetching perceived values:', fetchError);
        setError('Error cargando valores percibidos');
        setValues(PERCEIVED_VALUES);
        return;
      }

      if (data && data.length > 0) {
        const typedRows = data as unknown as PerceivedValueRow[];
        setRows(typedRows);
        
        // Convertir array a objeto
        const valuesMap: PerceivedValuesMap = {};
        typedRows.forEach((row) => {
          valuesMap[row.key] = Number(row.value);
        });
        setValues(valuesMap);
      } else {
        setValues(PERCEIVED_VALUES);
      }
    } catch (err) {
      console.error('Error in usePerceivedValuesConfig:', err);
      setError('Error de conexión');
      setValues(PERCEIVED_VALUES);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateValue = useCallback(async (key: string, newValue: number) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { error: updateError } = await supabase
        .from('perceived_values_config')
        .update({
          value: newValue,
          updated_by: user?.id,
        })
        .eq('key', key);

      if (updateError) {
        console.error('Error updating perceived value:', updateError);
        throw updateError;
      }

      await fetchConfig();
      return true;
    } catch (err) {
      console.error('Error in updateValue:', err);
      throw err;
    }
  }, [fetchConfig]);

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  return {
    values,
    rows,
    isLoading,
    error,
    refetch: fetchConfig,
    updateValue,
  };
};
