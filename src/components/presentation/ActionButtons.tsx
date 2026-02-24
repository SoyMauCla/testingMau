import { ActionConfig } from '@/types/presentation';
import { cn } from '@/lib/utils';
import { Maximize2, Minimize2, Menu, X } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';

interface ActionButtonsProps {
  config?: ActionConfig;
  isVisible: boolean;
  onToolClick: (src: string) => void;
  onDashboardClick?: () => void;
  onVideoClick?: (videoUrl: string, title?: string, isVertical?: boolean) => void;
  showFullscreenButton?: boolean;
  isFullscreen?: boolean;
  onFullscreenToggle?: () => void;
}

export const ActionButtons = ({ 
  config, 
  isVisible, 
  onToolClick, 
  onDashboardClick, 
  onVideoClick,
  showFullscreenButton = false,
  isFullscreen = false,
  onFullscreenToggle
}: ActionButtonsProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Show FAB if there's content, fullscreen button, or dashboard callback
  const shouldShowAnyContent = config && config.type !== 'question';
  const shouldShowFullscreen = showFullscreenButton && onFullscreenToggle;
  const shouldShowDashboard = !!onDashboardClick;
  
  const shouldShowFAB = (shouldShowAnyContent || shouldShowFullscreen || shouldShowDashboard) && isVisible;

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isMenuOpen]);

  // Close menu when slide changes (isVisible changes)
  useEffect(() => {
    setIsMenuOpen(false);
  }, [isVisible, config]);

  if (!shouldShowFAB) {
    return null;
  }

  const actionButtonClasses = "text-white bg-action-button-bg rounded-full min-w-[60px] h-[60px] px-4 flex flex-col items-center justify-center no-underline transition-all duration-200 ease-out text-xs cursor-pointer hover:bg-action-button-hover hover:scale-105";

  return (
    <div ref={menuRef} className="fixed bottom-6 right-6 z-50">
      {/* Expanded Menu */}
      <div 
        className={cn(
          "absolute bottom-20 right-0 bg-action-bar-bg/95 backdrop-blur-xl rounded-2xl p-3",
          "border border-action-bar-border shadow-2xl min-w-[280px] max-h-[70vh] overflow-y-auto",
          "transform transition-all duration-300 ease-out origin-bottom-right",
          isMenuOpen 
            ? "scale-100 opacity-100 translate-y-0" 
            : "scale-95 opacity-0 translate-y-4 pointer-events-none"
        )}
      >
        <div className="flex flex-col gap-3">
          {/* Fullscreen Button */}
          {showFullscreenButton && onFullscreenToggle && (
            <button 
              className={actionButtonClasses}
              onClick={() => {
                onFullscreenToggle();
                setIsMenuOpen(false);
              }}
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="w-6 h-6 mb-0.5" />
                  Salir
                </>
              ) : (
                <>
                  <Maximize2 className="w-6 h-6 mb-0.5" />
                  Pantalla Completa
                </>
              )}
            </button>
          )}

          {/* Web Links */}
          {config?.web && (
            <a 
              href={config.web} 
              target="_blank" 
              rel="noopener noreferrer"
              className={actionButtonClasses}
              onClick={() => setIsMenuOpen(false)}
            >
              <span className="text-2xl mb-0.5">🌐</span>
              Web
            </a>
          )}
          
          {config?.web2 && (
            <a 
              href={config.web2} 
              target="_blank" 
              rel="noopener noreferrer"
              className={actionButtonClasses}
              onClick={() => setIsMenuOpen(false)}
            >
              <span className="text-2xl mb-0.5">🌍</span>
              Web 2
            </a>
          )}
          
          {config?.web3 && (
            <a 
              href={config.web3} 
              target="_blank" 
              rel="noopener noreferrer"
              className={actionButtonClasses}
              onClick={() => setIsMenuOpen(false)}
            >
              <span className="text-2xl mb-0.5">🗺️</span>
              Mapa
            </a>
          )}
          
          {config?.tool && (
            <button 
              className={actionButtonClasses}
              onClick={() => {
                onToolClick(config.tool!);
                setIsMenuOpen(false);
              }}
            >
              <span className="text-2xl mb-0.5">🔧</span>
              Herramienta
            </button>
          )}
          
          {config?.tool2 && (
            <button 
              className={actionButtonClasses}
              onClick={() => {
                onToolClick(config.tool2!);
                setIsMenuOpen(false);
              }}
            >
              <span className="text-2xl mb-0.5">✈️</span>
              Viajando
            </button>
          )}
          
          {config?.tool3 && (
            <button 
              className={actionButtonClasses}
              onClick={() => {
                onToolClick(config.tool3!);
                setIsMenuOpen(false);
              }}
            >
              <span className="text-2xl mb-0.5">🗺️</span>
              Mapa RCI
            </button>
          )}
          
          {config?.video && onVideoClick && (
            <button 
              className={actionButtonClasses}
              onClick={() => {
                onVideoClick(config.video!, config.videoLabel || 'Video', config.videoVertical);
                setIsMenuOpen(false);
              }}
            >
              <span className="text-2xl mb-0.5">🎥</span>
              {config.videoLabel || 'Video'}
            </button>
          )}
          
          {config?.video2 && onVideoClick && (
            <button 
              className={actionButtonClasses}
              onClick={() => {
                onVideoClick(config.video2!, config.videoLabel2 || 'Video 2', config.videoVertical2);
                setIsMenuOpen(false);
              }}
            >
              <span className="text-2xl mb-0.5">🎬</span>
              {config.videoLabel2 || 'Video 2'}
            </button>
          )}
          
          {config?.video3 && onVideoClick && (
            <button 
              className={actionButtonClasses}
              onClick={() => {
                onVideoClick(config.video3!, config.videoLabel3 || 'Video 3', config.videoVertical3);
                setIsMenuOpen(false);
              }}
            >
              <span className="text-2xl mb-0.5">📹</span>
              {config.videoLabel3 || 'Video 3'}
            </button>
          )}
          
          {config?.video4 && onVideoClick && (
            <button 
              className={actionButtonClasses}
              onClick={() => {
                onVideoClick(config.video4!, config.videoLabel4 || 'Video 4', config.videoVertical4);
                setIsMenuOpen(false);
              }}
            >
              <span className="text-2xl mb-0.5">🎞️</span>
              {config.videoLabel4 || 'Video 4'}
            </button>
          )}

          {/* Always show Hub button for easy navigation back to dashboard */}
          {onDashboardClick && (
            <button 
              className={`${actionButtonClasses} bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700`}
              onClick={() => {
                onDashboardClick();
                setIsMenuOpen(false);
              }}
            >
              <span className="text-2xl mb-0.5">🏠</span>
              Salir al Hub
            </button>
          )}
        </div>
      </div>

      {/* FAB Button */}
      <button
        onClick={() => setIsMenuOpen(!isMenuOpen)}
        className={cn(
          "w-16 h-16 rounded-full bg-action-button-bg shadow-2xl",
          "flex items-center justify-center cursor-pointer",
          "transition-all duration-300 ease-out",
          "hover:bg-action-button-hover hover:scale-110",
          "border-2 border-action-bar-border"
        )}
        aria-label="Abrir menú de acciones"
      >
        {isMenuOpen ? (
          <X className="w-7 h-7 text-white" />
        ) : (
          <Menu className="w-7 h-7 text-white" />
        )}
      </button>
    </div>
  );
};