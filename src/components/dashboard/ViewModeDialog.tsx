import { X, Monitor, ExternalLink } from 'lucide-react';

interface ViewModeDialogProps {
  isVisible: boolean;
  toolName: string;
  onSelectHub: () => void;
  onSelectNewTab: () => void;
  onCancel: () => void;
}

export const ViewModeDialog = ({
  isVisible,
  toolName,
  onSelectHub,
  onSelectNewTab,
  onCancel
}: ViewModeDialogProps) => {
  if (!isVisible) return null;

  return (
    <div 
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onCancel}
    >
      <div 
        className="relative bg-white rounded-2xl shadow-2xl max-w-lg w-full mx-4 p-8 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Botón cerrar */}
        <button
          onClick={onCancel}
          className="absolute top-4 right-4 p-2 rounded-lg hover:bg-slate-100 transition-colors"
          aria-label="Cerrar"
        >
          <X className="w-5 h-5 text-slate-500" />
        </button>

        {/* Contenido */}
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-2">
            ¿Cómo deseas trabajar?
          </h2>
          <p className="text-slate-600 text-sm">
            Elige dónde quieres abrir <span className="font-semibold">{toolName}</span>
          </p>
        </div>

        {/* Opciones */}
        <div className="space-y-4">
          {/* Opción 1: Hub */}
          <button
            onClick={onSelectHub}
            className="w-full group relative overflow-hidden bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-xl p-6 transition-all duration-200 hover:shadow-xl hover:scale-[1.02] active:scale-[0.98]"
          >
            <div className="flex items-center gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                <Monitor className="w-6 h-6" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="font-bold text-lg mb-1">Trabajar en el Hub</h3>
                <p className="text-white/90 text-sm">
                  Mantén todo en un solo lugar
                </p>
              </div>
            </div>
          </button>

          {/* Opción 2: Nueva ventana */}
          <button
            onClick={onSelectNewTab}
            className="w-full group relative overflow-hidden bg-gradient-to-br from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-xl p-6 transition-all duration-200 hover:shadow-xl hover:scale-[1.02] active:scale-[0.98]"
          >
            <div className="flex items-center gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                <ExternalLink className="w-6 h-6" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="font-bold text-lg mb-1">Ventana Independiente</h3>
                <p className="text-white/90 text-sm">
                  Más espacio y libertad
                </p>
              </div>
            </div>
          </button>
        </div>

        {/* Nota informativa */}
        <div className="mt-6 pt-6 border-t border-slate-200">
          <p className="text-xs text-slate-500 text-center">
            💡 Puedes cambiar de opción en cualquier momento
          </p>
        </div>
      </div>
    </div>
  );
};
