import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface PresentationSlide {
  id: string;
  language: 'es' | 'en';
  slide_number: number;
  image_url: string;
  is_active: boolean;
  updated_at?: string;
  updated_by?: string;
}

/**
 * Hook para gestionar las diapositivas de presentación desde Supabase
 */
export const usePresentationSlides = (language: 'es' | 'en' = 'es') => {
  const [slides, setSlides] = useState<PresentationSlide[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSlides = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('presentation_slides')
        .select('*')
        .eq('language', language)
        .eq('is_active', true)
        .order('slide_number');

      if (fetchError) {
        console.error('Error fetching slides:', fetchError);
        setError('Error cargando diapositivas');
        return;
      }

      setSlides((data || []) as unknown as PresentationSlide[]);
    } catch (err) {
      console.error('Error in usePresentationSlides:', err);
      setError('Error de conexión');
    } finally {
      setIsLoading(false);
    }
  }, [language]);

  const uploadSlide = useCallback(async (
    slideNumber: number,
    file: File,
    targetLanguage: 'es' | 'en'
  ) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No autenticado');

      // Subir archivo a Storage
      const fileExt = file.name.split('.').pop();
      const fileName = `${targetLanguage}/slide_${slideNumber}.${fileExt}`;
      
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('presentation-slides')
        .upload(fileName, file, { upsert: true });

      if (uploadError) {
        console.error('Error uploading file:', uploadError);
        throw uploadError;
      }

      // Obtener URL pública
      const { data: { publicUrl } } = supabase.storage
        .from('presentation-slides')
        .getPublicUrl(fileName);

      // Actualizar registro en la tabla
      const { error: updateError } = await supabase
        .from('presentation_slides')
        .update({
          image_url: publicUrl,
          updated_by: user.id,
        })
        .eq('language', targetLanguage)
        .eq('slide_number', slideNumber);

      if (updateError) {
        console.error('Error updating slide record:', updateError);
        throw updateError;
      }

      await fetchSlides();
      return publicUrl;
    } catch (err) {
      console.error('Error in uploadSlide:', err);
      throw err;
    }
  }, [fetchSlides]);

  const toggleSlideActive = useCallback(async (
    slideNumber: number,
    targetLanguage: 'es' | 'en',
    isActive: boolean
  ) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { error: updateError } = await supabase
        .from('presentation_slides')
        .update({
          is_active: isActive,
          updated_by: user?.id,
        })
        .eq('language', targetLanguage)
        .eq('slide_number', slideNumber);

      if (updateError) {
        console.error('Error toggling slide:', updateError);
        throw updateError;
      }

      await fetchSlides();
      return true;
    } catch (err) {
      console.error('Error in toggleSlideActive:', err);
      throw err;
    }
  }, [fetchSlides]);

  const getAllSlides = useCallback(async (targetLanguage: 'es' | 'en') => {
    const { data, error: fetchError } = await supabase
      .from('presentation_slides')
      .select('*')
      .eq('language', targetLanguage)
      .order('slide_number');

    if (fetchError) {
      console.error('Error fetching all slides:', fetchError);
      throw fetchError;
    }

    return (data || []) as unknown as PresentationSlide[];
  }, []);

  /**
   * Obtiene un mapa de slide_number -> image_url para slides activos
   * Útil para el PresentationSystem
   */
  const getActiveSlideUrlMap = useCallback(async (targetLanguage: 'es' | 'en'): Promise<Map<number, string>> => {
    const { data, error: fetchError } = await supabase
      .from('presentation_slides')
      .select('slide_number, image_url')
      .eq('language', targetLanguage)
      .eq('is_active', true)
      .order('slide_number');

    if (fetchError) {
      console.error('Error fetching slide URL map:', fetchError);
      return new Map();
    }

    const urlMap = new Map<number, string>();
    (data || []).forEach((slide: { slide_number: number; image_url: string }) => {
      if (slide.image_url && slide.image_url.startsWith('https://')) {
        urlMap.set(slide.slide_number, slide.image_url);
      }
    });

    return urlMap;
  }, []);

  useEffect(() => {
    fetchSlides();
  }, [fetchSlides]);

  return {
    slides,
    isLoading,
    error,
    refetch: fetchSlides,
    uploadSlide,
    toggleSlideActive,
    getAllSlides,
    getActiveSlideUrlMap,
  };
};
