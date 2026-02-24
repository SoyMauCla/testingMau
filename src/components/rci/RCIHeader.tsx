import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface RCIHeaderProps {
  onBack?: () => void;
  isEmbedded?: boolean;
}

export const RCIHeader = ({ onBack, isEmbedded }: RCIHeaderProps) => {
  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (isEmbedded) {
      window.parent.postMessage({ type: 'closeModal' }, '*');
    } else {
      window.history.back();
    }
  };

  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-background/80 border-b border-border">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleBack}
              className="hover:bg-accent"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
                Viajemos juntos con RCI 🌍
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Explora destinos alrededor del mundo. Haz clic para copiar la ubicación y buscar en Google Earth.
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
