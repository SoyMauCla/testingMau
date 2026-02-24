import { ActionConfig } from '@/types/presentation';

interface DashboardConfirmationProps {
  isVisible: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const DashboardConfirmation = ({ isVisible, onConfirm, onCancel }: DashboardConfirmationProps) => {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[60]">
      <div className="bg-white rounded-2xl p-8 mx-4 max-w-md text-center shadow-2xl">
        <div className="text-6xl mb-4">🚀</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          ¿Ir al Hub?
        </h2>
        <p className="text-gray-600 mb-6">
          La presentación terminará y serás dirigido al Hub de MDC donde podrás acceder a todas las herramientas y beneficios.
        </p>
        <div className="flex gap-4 justify-center">
          <button
            onClick={onCancel}
            className="px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
          >
            Continuar Presentación
          </button>
          <button
            onClick={onConfirm}
            className="px-6 py-3 bg-gradient-to-r from-pink-500 to-blue-600 text-white rounded-lg hover:from-pink-600 hover:to-blue-700 transition-all"
          >
            Ir al Hub
          </button>
        </div>
      </div>
    </div>
  );
};