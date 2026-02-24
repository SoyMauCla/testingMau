import { Slide } from './Slide';
import { Maximize2, Minimize2 } from 'lucide-react';
import logoMdc from '/assets/logos/logo-mdc-principal.png';

interface WelcomeSlideProps {
  isActive: boolean;
  title: string;
  subtitle?: string;
  message?: string;
  showFullscreenButton?: boolean;
  isFullscreen?: boolean;
  onFullscreenToggle?: () => void;
}

export const WelcomeSlide = ({ 
  isActive, 
  title,
  subtitle,
  message,
  showFullscreenButton = false,
  isFullscreen = false,
  onFullscreenToggle
}: WelcomeSlideProps) => {
  const slideData = {
    id: 'welcome-slide',
    index: 0,
    isWelcome: true
  };

  return (
    <Slide slide={slideData} isActive={isActive}>
      <div className="flex flex-col items-center justify-center text-center h-full text-white relative overflow-hidden">
        {/* Video de fondo */}
        <video 
          autoPlay 
          loop 
          muted 
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source src="/img/50000-miembros.mp4" type="video/mp4" />
        </video>
        
        {/* Overlay oscuro para mejor legibilidad */}
        <div className="absolute inset-0 bg-black/30" />
        
        {/* Contenido sobre el video */}
        <div className="relative z-10 flex flex-col items-center">
          <img 
            src={logoMdc}
            alt="México Destination Club"
            className="max-w-[250px] mb-8"
          />
          <h1 className="text-[2.5rem] font-light m-0">
            {title}
          </h1>
          <p className="text-xl font-light text-white/70 max-w-[600px] mt-4 mb-3">
            {message || 'Están a punto de descubrir una nueva forma de crear recuerdos inolvidables.'}
          </p>
          <div className="text-sm text-white/60 mb-2">
            <span className="text-white/50">powered by </span>
            <span className="text-red-500 font-semibold">PURURU</span>
          </div>
          
          {/* Mensaje de celebración 50,000+ socios */}
          <div className="mb-8 px-6">
            <div className="text-2xl font-bold text-white mb-1 tracking-wide">
              {subtitle || '50,000+ socios'}
            </div>
            <div className="text-base text-white/80 font-light italic">
              1 latido que crece desde México hacia el mundo
            </div>
          </div>
          
          {title !== '¡Bienvenidos!' && (
            <div className="mt-6 text-lg font-medium text-white/90">
              {title}
            </div>
          )}
        </div>
        
        <div className="absolute bottom-8 text-sm text-white/50 z-10">
          Desliza para comenzar
        </div>
        
        {/* Fullscreen Button - Fixed and Elegant */}
        {showFullscreenButton && onFullscreenToggle && (
          <button
            onClick={onFullscreenToggle}
            className="fixed top-6 right-6 z-50 bg-white/10 backdrop-blur-md hover:bg-white/20 text-white rounded-full p-3 transition-all duration-300 hover:scale-110 border border-white/20 shadow-lg"
            aria-label={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
          >
            {isFullscreen ? (
              <Minimize2 className="w-5 h-5" />
            ) : (
              <Maximize2 className="w-5 h-5" />
            )}
          </button>
        )}
      </div>
    </Slide>
  );
};