import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AcademyHeaderProps {
  onBack: () => void;
  isEmbedMode: boolean;
}

export const AcademyHeader = ({ onBack, isEmbedMode }: AcademyHeaderProps) => {
  return (
    <div className="bg-gradient-to-r from-gray-900 to-gray-800 text-white p-6 rounded-t-2xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {isEmbedMode && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onBack}
              className="text-white hover:bg-white/20"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver al Dashboard
            </Button>
          )}
        </div>
      </div>
      <div className="mt-4">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <span>🎓</span>
          <span>The Academy</span>
        </h1>
        <p className="text-gray-300 mt-2 text-sm">
          En este espacio iremos <strong>publicando</strong> cursos y recursos que te ayudarán en tu entrenamiento 
          y reforzarán tus conocimientos. Recuerda: <strong>la práctica es lo que logra el dominio de tu tour</strong>.
        </p>
      </div>
    </div>
  );
};
