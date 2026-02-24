import { cn } from '@/lib/utils';
import { useEffect } from 'react';

interface ModalProps {
  isVisible: boolean;
  src: string;
  onClose: () => void;
}

export const Modal = ({ isVisible, src, onClose }: ModalProps) => {
  // Escuchar mensajes del iframe para cerrar el modal
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data === 'closeModal') {
        onClose();
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onClose]);

  const overlayClasses = cn(
    "fixed inset-0 bg-modal-overlay backdrop-blur-[5px] z-[1000]",
    "flex items-center justify-center transition-opacity duration-300",
    isVisible ? "opacity-100 visible" : "opacity-0 invisible"
  );

  const containerClasses = cn(
    "w-[95%] h-[90%] bg-modal-container rounded-2xl shadow-[0_10px_50px_rgba(0,0,0,0.5)]",
    "overflow-hidden transition-transform duration-300",
    isVisible ? "scale-100" : "scale-95"
  );

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className={overlayClasses} onClick={handleOverlayClick}>
      <div className={containerClasses}>
        <iframe 
          src={src}
          className="w-full h-full border-none"
          title="Herramienta interactiva"
          sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
        />
      </div>
      <button
        onClick={onClose}
        className="absolute top-4 right-4 w-10 h-10 bg-modal-close text-white rounded-full border-none cursor-pointer text-2xl flex items-center justify-center hover:bg-modal-close/80 transition-colors z-10"
      >
        ×
      </button>
    </div>
  );
};