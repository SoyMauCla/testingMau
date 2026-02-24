import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { MOVE_IN_HOTEL_RATES, type HotelRateConfig } from '@/data/incentivesPolicy';
import type { MoveInHotel } from '@/types/incentives';

interface HotelRateRow {
  hotel_id: string;
  label: string;
  base_double: number;
  base_single: number;
  extra_adult: number;
  extra_child: number;
  infant_cost: number;
  teen_cost: number;
  allows_children: boolean;
  allows_infants: boolean;
  allows_teens: boolean;
  min_age: number;
  updated_at?: string;
  updated_by?: string;
}

type HotelRatesMap = Record<MoveInHotel, HotelRateConfig>;

/**
 * Hook para leer y escribir tarifas de hoteles desde Supabase
 * Con fallback a valores hardcodeados si falla la conexión
 */
export const useHotelRatesConfig = () => {
  const [rates, setRates] = useState<HotelRatesMap>(MOVE_IN_HOTEL_RATES);
  const [rows, setRows] = useState<HotelRateRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchConfig = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('hotel_rates_config')
        .select('*')
        .order('hotel_id');

      if (fetchError) {
        console.error('Error fetching hotel rates:', fetchError);
        setError('Error cargando tarifas de hoteles');
        setRates(MOVE_IN_HOTEL_RATES);
        return;
      }

      if (data && data.length > 0) {
        const typedRows = data as unknown as HotelRateRow[];
        setRows(typedRows);
        
        // Convertir a formato HotelRateConfig
        const ratesMap = {} as HotelRatesMap;
        typedRows.forEach((row) => {
          ratesMap[row.hotel_id as MoveInHotel] = {
            label: row.label,
            baseDoubleOccupancy: Number(row.base_double),
            baseSingleOccupancy: Number(row.base_single),
            extraAdultCost: Number(row.extra_adult),
            extraChildCost: Number(row.extra_child),
            infantCost: Number(row.infant_cost),
            teenCost: Number(row.teen_cost),
            allowsChildren: row.allows_children,
            allowsInfants: row.allows_infants,
            allowsTeens: row.allows_teens,
            minAge: row.min_age,
          };
        });
        setRates(ratesMap);
      } else {
        setRates(MOVE_IN_HOTEL_RATES);
      }
    } catch (err) {
      console.error('Error in useHotelRatesConfig:', err);
      setError('Error de conexión');
      setRates(MOVE_IN_HOTEL_RATES);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateRate = useCallback(async (hotelId: MoveInHotel, updates: Partial<HotelRateRow>) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { error: updateError } = await supabase
        .from('hotel_rates_config')
        .update({
          ...updates,
          updated_by: user?.id,
        })
        .eq('hotel_id', hotelId);

      if (updateError) {
        console.error('Error updating hotel rate:', updateError);
        throw updateError;
      }

      await fetchConfig();
      return true;
    } catch (err) {
      console.error('Error in updateRate:', err);
      throw err;
    }
  }, [fetchConfig]);

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  return {
    rates,
    rows,
    isLoading,
    error,
    refetch: fetchConfig,
    updateRate,
  };
};
