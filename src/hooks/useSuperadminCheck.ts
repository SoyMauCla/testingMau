import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

/**
 * Hook para verificar si el usuario actual tiene rol de superadmin
 * Usa la función has_role del servidor para validación segura
 */
export const useSuperadminCheck = () => {
  const [isSuperadmin, setIsSuperadmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkSuperadminRole = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        
        if (!user) {
          setIsSuperadmin(false);
          setIsLoading(false);
          return;
        }

        // Verificar rol usando la función has_role del servidor
        const { data, error } = await supabase.rpc('has_role', {
          _user_id: user.id,
          _role: 'superadmin'
        });

        if (error) {
          console.error('Error verificando rol superadmin:', error);
          setIsSuperadmin(false);
        } else {
          setIsSuperadmin(!!data);
        }
      } catch (error) {
        console.error('Error en verificación de superadmin:', error);
        setIsSuperadmin(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkSuperadminRole();

    // Escuchar cambios de sesión
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      checkSuperadminRole();
    });

    return () => subscription.unsubscribe();
  }, []);

  return { isSuperadmin, isLoading };
};
