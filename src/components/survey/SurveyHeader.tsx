import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

interface SurveyHeaderProps {
  currentSlide: number;
  totalSlides: number;
}

export const SurveyHeader = ({ currentSlide, totalSlides }: SurveyHeaderProps) => {
  const progress = (currentSlide / totalSlides) * 100;

  const handleReset = () => {
    if (confirm('¿Está seguro de que desea reiniciar la encuesta? Se perderán todos los datos ingresados.')) {
      localStorage.removeItem('mdc_survey_state');
      window.location.reload();
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-[hsl(var(--mdc-primary))] to-[hsl(var(--mdc-secondary))] text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <img 
            src="/assets/logos/logo-mdc-principal.png" 
            alt="México Destination Club"
            className="h-8 w-auto"
          />
          <h1 className="text-lg font-bold">México Destination Club - Survey</h1>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <Progress 
              value={progress} 
              className="w-48 h-2 bg-white/20"
            />
            <span className="text-sm font-semibold min-w-[60px]">
              {currentSlide} / {totalSlides}
            </span>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleReset}
            className="bg-white/10 border-white/30 text-white hover:bg-white/20 hover:text-white"
          >
            Reiniciar
          </Button>
        </div>
      </div>
    </header>
  );
};