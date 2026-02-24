import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { MEMBERSHIP_LEVELS } from '@/data/incentivesPolicy';
import type { MembershipLevel } from '@/types/incentives';

type GemaType = 'Perla' | 'Plata' | 'Oro' | 'Platino' | 'Diamante' | 'Diamante Azul' | 'Black';

interface MembershipConfigRow {
  id: string;
  nombre: string;
  gema: string;
  precio: number;
  anos: number;
  topes: {
    moveInn: { n3: number | null; n4: number | null; n5: number | null; n6: number | null };
    plataformas: { registry: number | null; select: number | null; elite: number | null };
    rci: number;
    cruise: number;
  };
  cc: { min: number; max: number };
  sp: { sp1: number; sp2: number };
  updated_at?: string;
  updated_by?: string;
}

/**
 * Hook para leer y escribir configuración de membresías desde Supabase
 * Con fallback a valores hardcodeados si falla la conexión
 */
export const useMembershipConfig = () => {
  const [levels, setLevels] = useState<MembershipLevel[]>(MEMBERSHIP_LEVELS);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchConfig = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('membership_config')
        .select('*')
        .order('id');

      if (fetchError) {
        console.error('Error fetching membership config:', fetchError);
        setError('Error cargando configuración');
        // Usar fallback hardcodeado
        setLevels(MEMBERSHIP_LEVELS);
        return;
      }

      if (data && data.length > 0) {
        // Mapear datos de DB al formato MembershipLevel
        const mappedLevels: MembershipLevel[] = data.map((row) => {
          const typedRow = row as unknown as MembershipConfigRow;
          return {
            id: typedRow.id,
            nombre: typedRow.nombre,
            gema: typedRow.gema as GemaType,
            precio: Number(typedRow.precio),
            años: typedRow.anos,
            topes: typedRow.topes,
            cc: typedRow.cc,
            sp: typedRow.sp,
          };
        });
        setLevels(mappedLevels);
      } else {
        // Si no hay datos, usar fallback
        setLevels(MEMBERSHIP_LEVELS);
      }
    } catch (err) {
      console.error('Error in useMembershipConfig:', err);
      setError('Error de conexión');
      setLevels(MEMBERSHIP_LEVELS);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateLevel = useCallback(async (levelId: string, updates: Partial<MembershipConfigRow>) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { error: updateError } = await supabase
        .from('membership_config')
        .update({
          ...updates,
          updated_by: user?.id,
        })
        .eq('id', levelId);

      if (updateError) {
        console.error('Error updating membership:', updateError);
        throw updateError;
      }

      // Refetch para actualizar el estado
      await fetchConfig();
      return true;
    } catch (err) {
      console.error('Error in updateLevel:', err);
      throw err;
    }
  }, [fetchConfig]);

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  return {
    levels,
    isLoading,
    error,
    refetch: fetchConfig,
    updateLevel,
  };
};
