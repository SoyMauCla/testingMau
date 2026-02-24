import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Maximize2, Minimize2 } from 'lucide-react';
import { useFullscreen } from '@/hooks/useFullscreen';

interface VideoModalProps {
  isVisible: boolean;
  videoUrl: string;
  title?: string;
  onClose: () => void;
  isVertical?: boolean;
}

export const VideoModal = ({ isVisible, videoUrl, title = "Video", onClose, isVertical = false }: VideoModalProps) => {
  const [showFullscreenTip, setShowFullscreenTip] = useState(false);
  const { isFullscreenSupported, isFullscreen, toggleFullscreen } = useFullscreen();

  useEffect(() => {
    // Mostrar tip si no se ha mostrado antes y está soportado
    const tipShown = localStorage.getItem('fullscreen-tip-shown');
    if (!tipShown && isFullscreenSupported && isVisible) {
      setShowFullscreenTip(true);
      localStorage.setItem('fullscreen-tip-shown', 'true');
    }
  }, [isFullscreenSupported, isVisible]);

  const handleFullscreenClick = () => {
    toggleFullscreen();
    setShowFullscreenTip(false);
  };

  const dismissTip = () => {
    setShowFullscreenTip(false);
  };

  const overlayClasses = cn(
    "fixed inset-0 bg-modal-overlay backdrop-blur-[5px] z-[1000]",
    "flex items-center justify-center transition-opacity duration-300",
    isVisible ? "opacity-100 visible" : "opacity-0 invisible"
  );

  const containerClasses = cn(
    "bg-modal-container rounded-2xl shadow-[0_10px_50px_rgba(0,0,0,0.5)]",
    "overflow-hidden transition-transform duration-300 relative",
    isVertical ? "w-[45%] max-w-md h-[85%]" : "w-[95%] max-w-7xl h-[90%]",
    isVisible ? "scale-100" : "scale-95"
  );

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  // Extraer ID de Vimeo de la URL con parámetros optimizados
  const getVimeoEmbedUrl = (url: string) => {
    const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
    if (vimeoMatch) {
      const videoId = vimeoMatch[1];
      
      // Parámetros optimizados para mejor experiencia
      const params = [
        'autoplay=1',           // Iniciar automáticamente
        'muted=1',              // Silenciado para permitir autoplay
        'controls=1',           // Mostrar controles
        'responsive=1',         // Responsivo
        'dnt=1',               // No rastrear
        'title=0',             // Ocultar título
        'byline=0',            // Ocultar autor
        'portrait=0',          // Ocultar foto de perfil
        'color=ffffff',        // Color de controles en blanco
        'keyboard=1',          // Habilitar controles de teclado
        'pip=1',               // Picture in picture
        'quality=auto'         // Calidad automática
      ];
      
      return `https://player.vimeo.com/video/${videoId}?${params.join('&')}`;
    }
    return url;
  };

  return (
    <div className={overlayClasses} onClick={handleOverlayClick}>
      <div className={containerClasses}>
        {/* Header con título y controles */}
        <div className="absolute top-0 left-0 right-0 bg-[hsl(var(--video-modal-header-bg)/var(--video-modal-header-bg-opacity))] backdrop-blur-[10px] p-4 flex justify-between items-center z-10 border-b border-action-bar-border">
          <h3 className="text-white font-semibold text-lg">{title}</h3>
          <div className="flex gap-2">
            {isFullscreenSupported && (
              <button
                onClick={handleFullscreenClick}
                className="w-10 h-10 bg-action-button-bg text-white rounded-full border-none cursor-pointer flex items-center justify-center hover:bg-action-button-hover transition-all duration-200"
                title={isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
              >
                {isFullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
              </button>
            )}
            <button
              onClick={onClose}
              className="w-10 h-10 bg-modal-close text-white rounded-full border-none cursor-pointer text-2xl flex items-center justify-center hover:bg-action-button-hover transition-all duration-200"
            >
              ×
            </button>
          </div>
        </div>

        {/* Video iframe */}
        <iframe 
          src={getVimeoEmbedUrl(videoUrl)}
          className="w-full h-full border-none pt-16"
          title={title}
          frameBorder="0"
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
        />

        {/* Tip de pantalla completa */}
        {showFullscreenTip && (
          <div className="absolute bottom-4 left-4 right-4 bg-[hsl(var(--video-modal-tip-bg)/var(--video-modal-tip-bg-opacity))] backdrop-blur-[10px] p-4 rounded-2xl border border-action-bar-border">
            <div className="flex items-start gap-3">
              <div className="text-2xl">💡</div>
              <div className="flex-1">
                <p className="text-white font-medium mb-2">Tip: Para la mejor experiencia</p>
                <p className="text-white text-sm opacity-80 mb-3">
                  Permite pantalla completa y mantén conexión estable para los videos.
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={handleFullscreenClick}
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
                  >
                    Activar pantalla completa
                  </button>
                  <button
                    onClick={dismissTip}
                    className="px-4 py-2 bg-action-button-bg text-white rounded-lg text-sm hover:bg-action-button-hover transition-all duration-200"
                  >
                    Entendido
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};