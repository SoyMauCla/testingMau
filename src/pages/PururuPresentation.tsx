import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Maximize, Minimize } from 'lucide-react';
import { pururuPresentationConfig } from '@/config/pururuPresentationConfig';
import { useFullscreen } from '@/hooks/useFullscreen';
import PururuSlide2 from '@/components/pururu/PururuSlide2';
import PururuSlide3 from '@/components/pururu/PururuSlide3';
import PururuSlide4Survey from '@/components/pururu/PururuSlide4Survey';
import { PururuSlide5EyeOfGod } from '@/components/pururu/PururuSlide5EyeOfGod';
import PururuSlide6Exit from '@/components/pururu/PururuSlide6Exit';
import PururuSlide7MiniBack from '@/components/pururu/PururuSlide7MiniBack';
import PururuSlide8Closer from '@/components/pururu/PururuSlide8Closer';
import PururuSlide9Academy from '@/components/pururu/PururuSlide9Academy';
import PururuSlide10NeuroData from '@/components/pururu/PururuSlide10NeuroData';
import PururuSlide11Future from '@/components/pururu/PururuSlide11Future';
import PururuSlide12Closing from '@/components/pururu/PururuSlide12Closing';
import PururuSlide13IA from '@/components/pururu/PururuSlide13IA';
import PururuSlide14Final from '@/components/pururu/PururuSlide14Final';
export type PururuLanguage = 'es' | 'en';

const PururuPresentation = () => {
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isInteracting, setIsInteracting] = useState(false);
  const [language, setLanguage] = useState<PururuLanguage>('es');
  const totalSlides = pururuPresentationConfig.totalImageSlides;
  const { isFullscreen, isFullscreenSupported, toggleFullscreen } = useFullscreen();

  const handleLanguageChange = (newLang: PururuLanguage) => {
    setLanguage(newLang);
  };

  const nextSlide = useCallback(() => {
    if (isInteracting) return;
    if (currentSlide < totalSlides - 1) {
      setCurrentSlide(prev => prev + 1);
    } else {
      navigate('/dashboard');
    }
  }, [currentSlide, totalSlides, navigate, isInteracting]);

  const prevSlide = useCallback(() => {
    if (isInteracting) return;
    if (currentSlide > 0) {
      setCurrentSlide(prev => prev - 1);
    }
  }, [currentSlide, isInteracting]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        nextSlide();
      } else if (e.key === 'ArrowLeft') {
        prevSlide();
      } else if (e.key === 'Escape') {
        navigate('/dashboard');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nextSlide, prevSlide, navigate]);

  // Touch handling - requires intentional swipe gesture
  const [touchStart, setTouchStart] = useState<{x: number, time: number} | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart({
      x: e.touches[0].clientX,
      time: Date.now()
    });
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart || isInteracting) return;
    
    const touchEnd = e.changedTouches[0].clientX;
    const diff = touchStart.x - touchEnd;
    const duration = Date.now() - touchStart.time;
    
    // Ignore if:
    // 1. Movement too small (< 80px) - it's a tap, not swipe
    // 2. Gesture too slow (> 800ms) - probably scrolling
    // 3. Gesture too fast (< 50ms) - probably accidental tap
    if (Math.abs(diff) < 80 || duration > 800 || duration < 50) {
      setTouchStart(null);
      return;
    }
    
    if (diff > 0) {
      nextSlide();
    } else {
      prevSlide();
    }
    setTouchStart(null);
  };

  const handleNodeInteraction = () => {
    setIsInteracting(true);
    setTimeout(() => setIsInteracting(false), 100);
  };

  return (
    <div 
      className="fixed inset-0 w-full h-full overflow-hidden bg-black"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Background Video - más vivo */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover opacity-80"
      >
        <source src="/img/pururu-background.mp4" type="video/mp4" />
      </video>

      {/* Subtle radial gradient overlay - mucho más ligero */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(circle at top, rgba(15,23,42,0.1) 0%, rgba(15,23,42,0.25) 60%, rgba(15,23,42,0.5) 100%)'
        }}
      />

      {/* Content */}
      <AnimatePresence mode="wait">
        {currentSlide === 0 && (
          <motion.div
            key="slide-1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="relative z-10 flex flex-col items-center justify-center min-h-screen"
          >
            {/* Central PURURU Logo */}
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ 
                delay: 0.3, 
                duration: 0.8,
                type: "spring",
                stiffness: 100
              }}
              className="text-center relative"
            >
              {/* Subtle glow behind text - barely perceptible */}
              <div 
                className="absolute inset-0 blur-3xl opacity-20 pointer-events-none"
                style={{
                  background: 'radial-gradient(ellipse at center, rgba(239, 68, 68, 0.4) 0%, transparent 70%)'
                }}
              />
              
              <motion.h1 
                className="relative text-7xl md:text-9xl lg:text-[12rem] font-black text-red-500 tracking-wider drop-shadow-2xl"
                style={{
                  textShadow: '0 0 60px rgba(239, 68, 68, 0.5), 0 0 120px rgba(239, 68, 68, 0.3), 0 4px 20px rgba(0,0,0,0.8)'
                }}
                animate={{
                  textShadow: [
                    '0 0 60px rgba(239, 68, 68, 0.5), 0 0 120px rgba(239, 68, 68, 0.3), 0 4px 20px rgba(0,0,0,0.8)',
                    '0 0 80px rgba(239, 68, 68, 0.7), 0 0 150px rgba(239, 68, 68, 0.4), 0 4px 20px rgba(0,0,0,0.8)',
                    '0 0 60px rgba(239, 68, 68, 0.5), 0 0 120px rgba(239, 68, 68, 0.3), 0 4px 20px rgba(0,0,0,0.8)'
                  ]
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                PURURU
              </motion.h1>
              
              {/* Subtitle in bright white */}
              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 1.2, duration: 0.6 }}
                className="text-lg md:text-xl mt-6 font-light tracking-widest uppercase text-white"
                style={{ textShadow: '0 0 20px rgba(255,255,255,0.5)' }}
              >
                Neuro-Operational Brain
              </motion.p>
              
              {/* Microtexto in bright white */}
              <motion.p
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 1.6, duration: 0.5 }}
                className="text-xs md:text-sm mt-3 font-light tracking-wide text-white/90"
              >
                Data, timing and synchronized decisions.
              </motion.p>
            </motion.div>
          </motion.div>
        )}

        {/* Slide 2 - Ecosystem Diagram */}
        {currentSlide === 1 && (
          <PururuSlide2 
            key="slide-2"
            onNodeClick={handleNodeInteraction}
            language={language}
            onLanguageChange={handleLanguageChange}
          />
        )}

        {/* Slide 3 - La Presentación PURURU */}
        {currentSlide === 2 && (
          <motion.div
            key="slide-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="relative z-10 w-full h-full"
          >
            <PururuSlide3 
              language={language}
              onLanguageChange={handleLanguageChange}
            />
          </motion.div>
        )}

        {/* Slide 4 - Survey Inteligente */}
        {currentSlide === 3 && (
          <motion.div
            key="slide-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="relative z-10 w-full h-full"
          >
            <PururuSlide4Survey 
              language={language}
              onLanguageChange={handleLanguageChange}
            />
          </motion.div>
        )}

        {/* Slide 5 - Eye of God */}
        {currentSlide === 4 && (
          <motion.div
            key="slide-5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="relative z-10 w-full h-full flex items-center justify-center"
          >
            <PururuSlide5EyeOfGod 
              language={language}
              onLanguageChange={handleLanguageChange}
            />
          </motion.div>
        )}

        {/* Slide 6 - Exit */}
        {currentSlide === 5 && (
          <motion.div
            key="slide-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="relative z-10 w-full h-full"
          >
            <PururuSlide6Exit 
              language={language}
              onLanguageChange={handleLanguageChange}
            />
          </motion.div>
        )}

        {/* Slide 7 - MiniBack */}
        {currentSlide === 6 && (
          <motion.div
            key="slide-7"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="relative z-10 w-full h-full"
          >
            <PururuSlide7MiniBack 
              language={language}
              onLanguageChange={handleLanguageChange}
            />
          </motion.div>
        )}

        {/* Slide 8 - Closer & Manager */}
        {currentSlide === 7 && (
          <motion.div
            key="slide-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="relative z-10 w-full h-full"
          >
            <PururuSlide8Closer 
              language={language}
              onLanguageChange={handleLanguageChange}
            />
          </motion.div>
        )}

        {/* Slide 9 - The Academy */}
        {currentSlide === 8 && (
          <motion.div
            key="slide-9"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="relative z-10 w-full h-full"
          >
            <PururuSlide9Academy 
              language={language}
              onLanguageChange={handleLanguageChange}
            />
          </motion.div>
        )}

        {/* Slide 10 - NeuroData */}
        {currentSlide === 9 && (
          <motion.div
            key="slide-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="relative z-10 w-full h-full"
          >
            <PururuSlide10NeuroData 
              language={language}
              onLanguageChange={handleLanguageChange}
            />
          </motion.div>
        )}

        {/* Slide 11 - Future / 12 Month Projection */}
        {currentSlide === 10 && (
          <motion.div
            key="slide-11"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="relative z-10 w-full h-full"
          >
            <PururuSlide11Future 
              language={language}
              onLanguageChange={handleLanguageChange}
            />
          </motion.div>
        )}

        {/* Slide 12 - Executive Closing */}
        {currentSlide === 11 && (
          <motion.div
            key="slide-12"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="relative z-10 w-full h-full"
          >
            <PururuSlide12Closing 
              language={language}
              onLanguageChange={handleLanguageChange}
            />
          </motion.div>
        )}

        {/* Slide 13 - Pururu IA */}
        {currentSlide === 12 && (
          <motion.div
            key="slide-13"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="relative z-10 w-full h-full"
          >
            <PururuSlide13IA 
              language={language}
              onLanguageChange={handleLanguageChange}
            />
          </motion.div>
        )}

        {/* Slide 14 - Final PURURU with yellow glow */}
        {currentSlide === 13 && (
          <motion.div
            key="slide-14"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="relative z-10 w-full h-full"
          >
            <PururuSlide14Final />
          </motion.div>
        )}
      </AnimatePresence>


      {/* Control buttons */}
      <div className="fixed top-6 left-6 z-50 flex items-center gap-3">
        {/* Home button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            navigate('/dashboard');
          }}
          className="p-3 rounded-full bg-black/30 text-white/60 hover:text-white hover:bg-black/50 transition-all"
        >
          <Home className="w-5 h-5" />
        </button>
        
        {/* Fullscreen button - only show if supported (not on iPhone) */}
        {isFullscreenSupported && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleFullscreen();
            }}
            className="p-3 rounded-full bg-black/30 text-white/60 hover:text-white hover:bg-black/50 transition-all"
          >
            {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
          </button>
        )}
      </div>
    </div>
  );
};

export default PururuPresentation;