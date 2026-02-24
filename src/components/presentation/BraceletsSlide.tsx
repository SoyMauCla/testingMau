import { useEffect, useRef } from 'react';

interface BraceletsSlideProps {
  isActive: boolean;
  onBraceletsClick: () => void;
}

export const BraceletsSlide = ({ isActive, onBraceletsClick }: BraceletsSlideProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (isActive && videoRef.current) {
      videoRef.current.play().catch(err => console.log('Video autoplay prevented:', err));
    } else if (!isActive && videoRef.current) {
      videoRef.current.pause();
    }
  }, [isActive]);

  if (!isActive) return null;

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden">
      {/* Video de fondo */}
      <video
        ref={videoRef}
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
      >
        <source src="/img/videoxcaretdiapositiva.mp4" type="video/mp4" />
      </video>
      
      {/* Overlay oscuro con gradiente */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/70" />
      
      {/* Contenido principal */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full px-4">
        {/* Imagen de brazaletes como botón */}
        <button 
          onClick={onBraceletsClick}
          className="group relative cursor-pointer transition-all duration-500 ease-out hover:scale-105 focus:outline-none focus:ring-4 focus:ring-primary/50 rounded-2xl"
          aria-label="Descubrir beneficios exclusivos"
        >
          <img 
            src="/img/brazaletes.png"
            alt="Brazaletes MDC - Descubre tus beneficios exclusivos"
            className="max-w-[85vw] md:max-w-[70vw] lg:max-w-[60vw] w-auto h-auto transition-all duration-500 
                       drop-shadow-[0_0_40px_rgba(212,175,55,0.5)]
                       group-hover:drop-shadow-[0_0_60px_rgba(212,175,55,0.8)]
                       group-active:scale-95"
          />
          
          {/* Efecto de glow adicional al hover */}
          <div className="absolute inset-0 bg-gradient-radial from-primary/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl blur-3xl" />
        </button>
        
        {/* Texto indicativo con animación */}
        <div className="mt-8 text-center animate-fade-in">
          <p className="text-white/90 text-xl md:text-2xl lg:text-3xl font-light tracking-wide mb-2">
            Toca para descubrir tus beneficios
          </p>
          <p className="text-white/60 text-sm md:text-base font-light">
            Explora todo lo que MDC tiene para ti
          </p>
        </div>
      </div>
      
      {/* Footer discreto */}
      <div className="absolute bottom-4 left-0 right-0 flex justify-center z-10">
        <p className="text-white/30 text-xs font-light tracking-wide">
          Powered by <span className="text-red-500 font-normal">PURURU</span>
        </p>
      </div>
    </div>
  );
};
