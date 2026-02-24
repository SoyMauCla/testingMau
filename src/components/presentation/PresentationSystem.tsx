import { useEffect, useState, useRef, useCallback } from 'react';
import { PresentationConfig, SlideData } from '@/types/presentation';
import { usePresentation } from '@/hooks/usePresentation';
import { useGestures } from '@/hooks/useGestures';
import { useFullscreen } from '@/hooks/useFullscreen';
import { usePresentationSlides } from '@/hooks/usePresentationSlides';
import { WelcomeSlide } from './WelcomeSlide';
import { Slide } from './Slide';
import { InteractiveOverlay } from './InteractiveOverlay';
import { ActionButtons } from './ActionButtons';
import { SlideIndicator } from './SlideIndicator';
import { Modal } from './Modal';
import { VideoModal } from './VideoModal';
import { DashboardConfirmation } from './DashboardConfirmation';
import { BraceletsSlide } from './BraceletsSlide';
import { useNavigate } from 'react-router-dom';

interface PresentationSystemProps {
  config: PresentationConfig;
  welcomeTitle?: string;
  welcomeSubtitle?: string;
  welcomeMessage?: string;
  slidesFolder?: string;
  language?: 'es' | 'en';
}

export const PresentationSystem = ({ 
  config, 
  welcomeTitle: customWelcomeTitle,
  welcomeSubtitle,
  welcomeMessage,
  slidesFolder = 'diapositivas',
  language = 'es'
}: PresentationSystemProps) => {
  const {
    currentStep,
    isActionMenuVisible,
    nextStep,
    prevStep,
    showActionMenu,
    hideActionMenu,
    answerQuestion,
    greetUser
  } = usePresentation(config);

  const [modalSrc, setModalSrc] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [videoUrl, setVideoUrl] = useState('');
  const [videoTitle, setVideoTitle] = useState('');
  const [isVideoVertical, setIsVideoVertical] = useState(false);
  const [isVideoModalVisible, setIsVideoModalVisible] = useState(false);
  const [slides, setSlides] = useState<SlideData[]>([]);
  const [supabaseUrlMap, setSupabaseUrlMap] = useState<Map<number, string>>(new Map());
  const [isDashboardConfirmVisible, setIsDashboardConfirmVisible] = useState(false);
  const [braceletsDialogOpen, setBraceletsDialogOpen] = useState(false);
  
  const { isFullscreen, toggleFullscreen } = useFullscreen();
  const { getActiveSlideUrlMap } = usePresentationSlides(language);
  const navigate = useNavigate();

  const { handleTouchStart, handleTouchEnd, handleKeyDown } = useGestures(
    nextStep,
    prevStep,
    showActionMenu,
    hideActionMenu
  );

  // Fetch Supabase URL map on mount
  useEffect(() => {
    const loadSupabaseUrls = async () => {
      try {
        const urlMap = await getActiveSlideUrlMap(language);
        setSupabaseUrlMap(urlMap);
      } catch (err) {
        console.error('Error loading Supabase slide URLs:', err);
      }
    };
    loadSupabaseUrls();
  }, [language, getActiveSlideUrlMap]);

  // Generate slides data - use Supabase URLs if available, fallback to static
  useEffect(() => {
    const generatedSlides: SlideData[] = [];
    
    // Welcome slide
    generatedSlides.push({
      id: 'welcome-slide',
      index: 0,
      isWelcome: true
    });

    // Image slides
    // Diapositivas que usan formato webp (actualizado para 27 diapositivas)
    // NOTA: Si existe diapositiva{n}.webp en /public, debe estar aquí para evitar pantallas negras por 404.
    const webpSlides = [1, 2, 4, 5, 6, 7, 8, 11, 14, 15, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27];
    
    for (let i = 1; i <= config.totalImageSlides; i++) {
      // Check if Supabase has a URL for this slide
      const supabaseUrl = supabaseUrlMap.get(i);
      let backgroundImage: string;

      if (supabaseUrl) {
        // Use Supabase URL (already validated to start with https://)
        backgroundImage = supabaseUrl;
      } else {
        // Fallback to static local path
        const extension = webpSlides.includes(i) ? 'webp' : 'jpg';
        backgroundImage = `${slidesFolder}/diapositiva${i}.${extension}`;
      }

      generatedSlides.push({
        id: `slide-${i}`,
        index: i,
        backgroundImage,
        isWelcome: false,
        interactiveConfig: config.actionsConfig[i]
      });
    }

    setSlides(generatedSlides);
  }, [config, slidesFolder, supabaseUrlMap]);

  // Event listeners
  useEffect(() => {
    const handleTouchStartEvent = (e: TouchEvent) => handleTouchStart(e);
    const handleTouchEndEvent = (e: TouchEvent) => handleTouchEnd(e);
    const handleKeyDownEvent = (e: KeyboardEvent) => handleKeyDown(e);

    document.addEventListener('touchstart', handleTouchStartEvent, { passive: true });
    document.addEventListener('touchend', handleTouchEndEvent);
    document.addEventListener('keydown', handleKeyDownEvent);

    return () => {
      document.removeEventListener('touchstart', handleTouchStartEvent);
      document.removeEventListener('touchend', handleTouchEndEvent);
      document.removeEventListener('keydown', handleKeyDownEvent);
    };
  }, [handleTouchStart, handleTouchEnd, handleKeyDown]);

  const openModal = (src: string) => {
    if (!src) return;
    
    // Si es una URL externa (https://), abrir en nueva ventana
    if (src.startsWith('https://') || src.startsWith('http://')) {
      window.open(src, '_blank');
      return;
    }
    
    // Si termina en .html, abrir en nueva ventana para evitar bloqueos de CORS/popup
    // (Safari y otros navegadores bloquean popups desde iframes)
    if (src.endsWith('.html')) {
      window.open(src, '_blank');
      return;
    }
    
    // Si es una ruta React (empieza con / pero no tiene extensión), abrir en el modal (iframe) en modo embed
    if (src.startsWith('/') && !src.includes('.')) {
      const url = src.includes('?') ? `${src}&embed=1` : `${src}?embed=1`;
      setModalSrc(url);
      setIsModalVisible(true);
      return;
    }
    
    // Para otros casos, usar el modal
    setModalSrc(src);
    setIsModalVisible(true);
  };

  const closeModal = () => {
    setIsModalVisible(false);
    setModalSrc('');
  };

  const openVideoModal = (url: string, title: string = 'Video', isVertical: boolean = false) => {
    setVideoUrl(url);
    setVideoTitle(title);
    setIsVideoVertical(isVertical);
    setIsVideoModalVisible(true);
  };

  const closeVideoModal = () => {
    setIsVideoModalVisible(false);
    setVideoUrl('');
    setVideoTitle('');
    setIsVideoVertical(false);
  };

  const handleDashboardClick = () => {
    setIsDashboardConfirmVisible(true);
  };

  const handleDashboardConfirm = () => {
    setIsDashboardConfirmVisible(false);
    // Marcar que viene de la presentación
    sessionStorage.setItem('fromPresentation', 'true');
    navigate('/dashboard');
  };

  const handleDashboardCancel = () => {
    setIsDashboardConfirmVisible(false);
  };

  const handleBraceletsClick = () => {
    setBraceletsDialogOpen(true);
  };

  const handleViewBenefits = () => {
    setBraceletsDialogOpen(false);
    setModalSrc('https://beneficiosmdc.netlify.app/');
    setIsModalVisible(true);
  };

  const handleViewCharts = () => {
    setBraceletsDialogOpen(false);
    setModalSrc('https://grficabeneficiosmdc.netlify.app/');
    setIsModalVisible(true);
  };

  const welcomeTitle = customWelcomeTitle || greetUser();
  const currentConfig = config.actionsConfig[currentStep];

  return (
    <div className="relative w-full h-full overflow-hidden bg-slide-background">
      {/* Slides Container */}
      <div className="relative w-full h-full">
        {slides.map((slide) => {
          // Special handling for slide 20 (Bracelets Slide - was 18, now +2 due to new slides)
          if (slide.index === 20 && slide.interactiveConfig?.isSpecialSlide) {
            return (
              <BraceletsSlide
                key={slide.id}
                isActive={currentStep === slide.index}
                onBraceletsClick={handleBraceletsClick}
              />
            );
          }

          // Regular slides
          return slide.isWelcome ? (
            <WelcomeSlide
              key={slide.id}
              isActive={currentStep === slide.index}
              title={welcomeTitle}
              subtitle={welcomeSubtitle}
              message={welcomeMessage}
              showFullscreenButton={true}
              isFullscreen={isFullscreen}
              onFullscreenToggle={toggleFullscreen}
            />
          ) : (
            <Slide
              key={slide.id}
              slide={slide}
              isActive={currentStep === slide.index}
            >
              {slide.interactiveConfig?.type === 'question' && (
                <InteractiveOverlay
                  config={slide.interactiveConfig}
                  onAnswer={answerQuestion}
                />
              )}
            </Slide>
          );
        })}
      </div>

      {/* Action Buttons */}
      <ActionButtons
        config={currentConfig}
        isVisible={isActionMenuVisible}
        onToolClick={openModal}
        onDashboardClick={handleDashboardClick}
        onVideoClick={openVideoModal}
        showFullscreenButton={true}
        isFullscreen={isFullscreen}
        onFullscreenToggle={toggleFullscreen}
      />

      {/* Slide Indicator */}
      <SlideIndicator
        currentStep={currentStep}
        totalSlides={config.totalImageSlides}
        isVisible={currentStep > 0}
      />

      {/* Modal */}
      <Modal
        isVisible={isModalVisible}
        src={modalSrc}
        onClose={closeModal}
      />

      {/* Video Modal */}
      <VideoModal
        isVisible={isVideoModalVisible}
        videoUrl={videoUrl}
        title={videoTitle}
        onClose={closeVideoModal}
        isVertical={isVideoVertical}
      />

      {/* Dashboard Confirmation */}
      <DashboardConfirmation
        isVisible={isDashboardConfirmVisible}
        onConfirm={handleDashboardConfirm}
        onCancel={handleDashboardCancel}
      />

      {/* Bracelets Dialog */}
      {braceletsDialogOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[2000] flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-gradient-to-br from-background via-background to-primary/5 rounded-2xl shadow-2xl max-w-2xl w-full p-8 animate-scale-in border border-primary/20">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-black to-gray-800 rounded-full mb-4 shadow-lg">
                <img 
                  src="/assets/logos/logo-mdc-principal.png" 
                  alt="MDC Logo" 
                  className="w-10 h-10 object-contain"
                />
              </div>
              <h2 className="text-3xl font-bold text-foreground mb-2">
                El Poder de tu Brazalete
              </h2>
              <p className="text-muted-foreground text-lg">
                ¿Qué deseas explorar?
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                onClick={handleViewBenefits}
                className="group relative overflow-hidden bg-gradient-to-br from-green-500/10 to-green-500/5 hover:from-green-500/20 hover:to-green-500/10 border-2 border-green-500/30 hover:border-green-500 rounded-xl p-6 transition-all duration-300 hover:scale-105 hover:shadow-xl"
              >
                <div className="flex flex-col items-center text-center space-y-3">
                  <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center group-hover:bg-green-500/30 transition-colors">
                    <svg className="w-6 h-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-foreground mb-1">
                      Todos los Beneficios
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Explora la lista completa de ventajas exclusivas
                    </p>
                  </div>
                </div>
              </button>

              <button
                onClick={handleViewCharts}
                className="group relative overflow-hidden bg-gradient-to-br from-blue-500/10 to-blue-500/5 hover:from-blue-500/20 hover:to-blue-500/10 border-2 border-blue-500/30 hover:border-blue-500 rounded-xl p-6 transition-all duration-300 hover:scale-105 hover:shadow-xl"
              >
                <div className="flex flex-col items-center text-center space-y-3">
                  <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center group-hover:bg-blue-500/30 transition-colors">
                    <svg className="w-6 h-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-foreground mb-1">
                      Gráficas de Percepción
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Consulta rápida de estadísticas de clientes
                    </p>
                  </div>
                </div>
              </button>
            </div>

            <button
              onClick={() => setBraceletsDialogOpen(false)}
              className="mt-6 w-full py-3 text-muted-foreground hover:text-foreground transition-colors text-sm font-medium"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};