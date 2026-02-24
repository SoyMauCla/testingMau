import { useState, useRef, useCallback, useEffect } from 'react';
import { X, Upload, Loader2, Image as ImageIcon, Check, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { usePresentationSlides } from '@/hooks/usePresentationSlides';
import { toast } from 'sonner';

interface SlidesUploaderProps {
  language: 'es' | 'en';
  onClose: () => void;
}

export const SlidesUploader = ({ language, onClose }: SlidesUploaderProps) => {
  const { getAllSlides, uploadSlide, toggleSlideActive } = usePresentationSlides(language);
  const [slides, setSlides] = useState<Array<{
    id: string;
    slide_number: number;
    image_url: string;
    is_active: boolean;
  }>>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [uploadingSlide, setUploadingSlide] = useState<number | null>(null);
  const [togglingSlide, setTogglingSlide] = useState<number | null>(null);
  const fileInputRefs = useRef<Record<number, HTMLInputElement | null>>({});

  const fetchSlides = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await getAllSlides(language);
      setSlides(data);
    } catch (err) {
      console.error('Error fetching slides:', err);
      toast.error('Error cargando diapositivas');
    } finally {
      setIsLoading(false);
    }
  }, [getAllSlides, language]);

  // Cargar slides al montar
  useEffect(() => {
    fetchSlides();
  }, [fetchSlides]);

  const handleFileSelect = async (slideNumber: number, file: File) => {
    if (!file) return;

    // Validar tipo de archivo
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Formato no permitido. Usa JPG, PNG o WEBP');
      return;
    }

    // Validar tamaño (2MB máximo)
    if (file.size > 2 * 1024 * 1024) {
      toast.error('El archivo es muy grande. Máximo 2MB');
      return;
    }

    setUploadingSlide(slideNumber);
    try {
      await uploadSlide(slideNumber, file, language);
      toast.success(`Diapositiva ${slideNumber} actualizada`);
      await fetchSlides();
    } catch (err) {
      console.error('Error uploading slide:', err);
      toast.error('Error al subir la imagen');
    } finally {
      setUploadingSlide(null);
    }
  };

  const handleToggleActive = async (slideNumber: number, isActive: boolean) => {
    setTogglingSlide(slideNumber);
    try {
      await toggleSlideActive(slideNumber, language, isActive);
      toast.success(`Diapositiva ${slideNumber} ${isActive ? 'activada' : 'desactivada'}`);
      await fetchSlides();
    } catch (err) {
      console.error('Error toggling slide:', err);
      toast.error('Error al cambiar estado');
    } finally {
      setTogglingSlide(null);
    }
  };

  if (isLoading) {
    return (
      <Card className="bg-white border-gray-200 shadow-lg">
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-gray-500" />
          <span className="ml-2 text-gray-500">Cargando diapositivas...</span>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white border-gray-200 shadow-lg">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg text-slate-800">
          Diapositivas {language === 'es' ? 'Español' : 'Inglés'}
        </CardTitle>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 max-h-96 overflow-y-auto">
          {slides.map((slide) => (
            <div
              key={slide.id}
            className={`relative bg-gray-50 border border-gray-100 rounded-lg overflow-hidden transition-all ${
              slide.is_active ? 'ring-2 ring-green-500' : 'opacity-60'
            }`}
            >
              {/* Número de slide */}
              <div className="absolute top-1 left-1 bg-black/70 text-white text-xs px-1.5 py-0.5 rounded z-10">
                {slide.slide_number}
              </div>

              {/* Estado activo/inactivo */}
              <div className="absolute top-1 right-1 z-10">
                {togglingSlide === slide.slide_number ? (
                  <Loader2 className="h-4 w-4 animate-spin text-white" />
                ) : (
                  <Switch
                    checked={slide.is_active}
                    onCheckedChange={(checked) =>
                      handleToggleActive(slide.slide_number, checked)
                    }
                    className="scale-75"
                  />
                )}
              </div>

              {/* Imagen preview */}
              <div className="aspect-video bg-black/20 flex items-center justify-center">
                {slide.image_url ? (
                  <img
                    src={slide.image_url}
                    alt={`Slide ${slide.slide_number}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/placeholder.svg';
                    }}
                  />
                ) : (
                  <ImageIcon className="h-8 w-8 text-muted-foreground" />
                )}
              </div>

              {/* Botón de upload */}
              <div className="p-2">
                <input
                  ref={(el) => (fileInputRefs.current[slide.slide_number] = el)}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileSelect(slide.slide_number, file);
                  }}
                />
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full h-7 text-xs"
                  disabled={uploadingSlide === slide.slide_number}
                  onClick={() => fileInputRefs.current[slide.slide_number]?.click()}
                >
                  {uploadingSlide === slide.slide_number ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <>
                      <Upload className="h-3 w-3 mr-1" />
                      Cambiar
                    </>
                  )}
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-4 mt-4 text-xs text-gray-500">
          <div className="flex items-center gap-1">
            <Check className="h-3 w-3 text-green-500" />
            <span>Activa</span>
          </div>
          <div className="flex items-center gap-1">
            <AlertCircle className="h-3 w-3 text-gray-400" />
            <span>Inactiva</span>
          </div>
          <span className="ml-auto text-blue-600">Formatos: JPG, PNG, WEBP • Máx: 2MB</span>
        </div>
      </CardContent>
    </Card>
  );
};
