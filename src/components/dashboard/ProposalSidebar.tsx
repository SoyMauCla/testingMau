import { useState } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ProposalSummary } from './ProposalSummary';
import type { ProposalBenefit } from '@/types/proposal';

interface ProposalSidebarProps {
  benefits: ProposalBenefit[];
  totalSavings: number;
  isVisible: boolean;
  showSidebar: () => void;
  hideSidebar: () => void;
  clearAllData: () => void;
}

export const ProposalSidebar = ({
  benefits,
  totalSavings,
  isVisible,
  showSidebar,
  hideSidebar,
  clearAllData
}: ProposalSidebarProps) => {
  const [showSummary, setShowSummary] = useState(false);
  const formatCurrency = (num: number) => `$${num.toLocaleString('en-US')} USD`;

  return (
    <>
      {/* Panel Lateral Fijo: Resumen de Propuesta */}
      <aside
        className={`w-full lg:w-96 bg-white border-t lg:border-t-0 lg:border-l p-6 flex-shrink-0 transition-transform duration-300 ease-in-out fixed lg:sticky bottom-0 lg:top-0 h-[80vh] lg:h-screen z-40 ${
          isVisible ? '' : 'hidden'
        }`}
      >
        <div className="relative h-full flex flex-col">
          <button
            onClick={hideSidebar}
            className="absolute -top-4 -left-12 bg-white p-2 rounded-full shadow-lg z-50 flex items-center justify-center hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5 text-slate-600" />
          </button>
          
          <h3 className="text-xl font-bold mb-6 text-center">Resumen de la Propuesta</h3>
          
          <div className="flex-1 flex items-center justify-center">
            <p className="text-slate-500 text-center px-4">
              Usa las herramientas del dashboard para construir tu propuesta.
            </p>
          </div>
          
          <div className="space-y-3 pt-4 border-t bg-white">
            <Button 
              onClick={() => setShowSummary(true)}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg"
            >
              📊 Ver Resumen Ejecutivo
            </Button>
            <Button 
              onClick={clearAllData}
              variant="secondary"
              className="w-full"
            >
              Limpiar Propuesta
            </Button>
          </div>
        </div>
      </aside>

      {/* Modal de Resumen Ejecutivo */}
      <ProposalSummary isOpen={showSummary} onClose={() => setShowSummary(false)} />
      
      {/* FAB para mostrar el sidebar */}
      <button
        onClick={showSidebar}
        className={`fixed bottom-6 right-6 bg-blue-600 text-white rounded-full p-4 shadow-lg z-30 flex items-center justify-center ${
          isVisible ? 'hidden' : ''
        }`}
      >
        <span className="material-symbols-outlined">receipt_long</span>
      </button>
    </>
  );
};