import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Keyboard } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface SurveyNavigationProps {
  currentSlide: number;
  totalSlides: number;
  onNext: () => void;
  onPrev: () => void;
  canGoNext: boolean;
}

export const SurveyNavigation = ({ 
  currentSlide, 
  totalSlides, 
  onNext, 
  onPrev, 
  canGoNext 
}: SurveyNavigationProps) => {
  const navigate = useNavigate();
  const canGoPrev = currentSlide > 1;
  const isLastSlide = currentSlide === totalSlides;

  const handleNext = () => {
    if (isLastSlide) {
      // Si es el último slide, ir directamente a la presentación
      navigate('/presentation');
    } else {
      onNext();
    }
  };

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-sm text-[hsl(var(--survey-text-secondary))]">
        <span className="text-[hsl(var(--survey-text-primary))] font-medium">
          {currentSlide} de {totalSlides}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          onClick={onPrev}
          disabled={!canGoPrev}
          className="flex items-center gap-2 border-[hsl(var(--survey-border))] hover:bg-[hsl(var(--survey-chip))] disabled:opacity-50"
          size="lg"
        >
          <ChevronLeft className="w-5 h-5" />
          Anterior
        </Button>

        <Button
          onClick={handleNext}
          disabled={!canGoNext}
          className="bg-[hsl(var(--mdc-primary))] hover:bg-[hsl(var(--mdc-primary))]/90 text-white flex items-center gap-2 shadow-lg"
          size="lg"
        >
          {isLastSlide ? 'Finalizar' : 'Siguiente'}
          {!isLastSlide && <ChevronRight className="w-5 h-5" />}
        </Button>
      </div>
    </div>
  );
};