import { useCallback, useRef } from 'react';
import { TouchGesture, SwipeDirection } from '@/types/presentation';

export const useGestures = (
  onNext: () => void,
  onPrev: () => void,
  onShowMenu: () => void,
  onHideMenu: () => void
) => {
  const touchData = useRef<TouchGesture & { 
    isMultiTouch: boolean; 
    initialDistance: number;
    lastTouchCount: number;
  }>({
    startX: 0,
    startY: 0,
    threshold: 50,
    isMultiTouch: false,
    initialDistance: 0,
    lastTouchCount: 0
  });

  const handleTouchStart = useCallback((e: TouchEvent) => {
    const touchCount = e.touches.length;
    touchData.current.lastTouchCount = touchCount;
    
    // Si hay múltiples toques, es un gesto de zoom/pellizco
    if (touchCount > 1) {
      touchData.current.isMultiTouch = true;
      // Calcular distancia inicial para detectar zoom
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      touchData.current.initialDistance = Math.hypot(
        touch2.clientX - touch1.clientX,
        touch2.clientY - touch1.clientY
      );
      return;
    }
    
    // Solo procesar gestos de un solo toque
    touchData.current.isMultiTouch = false;
    touchData.current.startX = e.touches[0].clientX;
    touchData.current.startY = e.touches[0].clientY;
  }, []);

  const handleTouchEnd = useCallback((e: TouchEvent) => {
    // Si fue un gesto multitouch o si todavía hay múltiples toques, ignorar
    if (touchData.current.isMultiTouch || e.touches.length > 0) {
      // Reset del estado multitouch solo cuando todos los dedos se levantan
      if (e.touches.length === 0) {
        touchData.current.isMultiTouch = false;
        touchData.current.lastTouchCount = 0;
      }
      return;
    }
    
    // Verificar que fue un gesto de un solo toque desde el inicio
    if (touchData.current.lastTouchCount > 1) {
      touchData.current.lastTouchCount = 0;
      return;
    }

    const deltaX = e.changedTouches[0].clientX - touchData.current.startX;
    const deltaY = e.changedTouches[0].clientY - touchData.current.startY;
    const { threshold } = touchData.current;

    // Solo procesar si el movimiento es significativo
    if (Math.abs(deltaY) > Math.abs(deltaX) && Math.abs(deltaY) > threshold) {
      if (deltaY < 0) {
        onShowMenu();
      } else {
        onHideMenu();
      }
    } else if (Math.abs(deltaX) > threshold) {
      onHideMenu();
      if (deltaX < 0) {
        onNext();
      } else {
        onPrev();
      }
    }
  }, [onNext, onPrev, onShowMenu, onHideMenu]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowRight':
        onNext();
        break;
      case 'ArrowLeft':
        onPrev();
        break;
      case 'ArrowUp':
        onShowMenu();
        break;
      case 'ArrowDown':
        onHideMenu();
        break;
    }
  }, [onNext, onPrev, onShowMenu, onHideMenu]);

  return {
    handleTouchStart,
    handleTouchEnd,
    handleKeyDown
  };
};