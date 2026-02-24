import { useState } from 'react';
import { BraceletsSlide } from '@/components/presentation/BraceletsSlide';
import { Modal } from '@/components/presentation/Modal';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Sparkles, TrendingUp } from 'lucide-react';

const BraceletsPower = () => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [benefitsModalOpen, setBenefitsModalOpen] = useState(false);
  const [chartsModalOpen, setChartsModalOpen] = useState(false);

  const handleBraceletsClick = () => {
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
  };

  const handleViewBenefits = () => {
    setDialogOpen(false);
    setBenefitsModalOpen(true);
  };

  const handleViewCharts = () => {
    setDialogOpen(false);
    setChartsModalOpen(true);
  };

  const handleCloseBenefitsModal = () => {
    setBenefitsModalOpen(false);
  };

  const handleCloseChartsModal = () => {
    setChartsModalOpen(false);
  };

  return (
    <>
      <div className="w-full h-screen overflow-hidden bg-black">
        <BraceletsSlide 
          isActive={true} 
          onBraceletsClick={handleBraceletsClick}
        />
      </div>
      
      {/* Diálogo aspiracional de opciones */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-2xl bg-gradient-to-br from-white via-gray-50 to-gray-100 border-2 border-primary/20">
          <DialogHeader>
            <div className="flex flex-col items-center py-4">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-black to-gray-800 rounded-full mb-4 shadow-lg">
                <img 
                  src="/assets/logos/logo-mdc-principal.png" 
                  alt="MDC Logo" 
                  className="w-10 h-10 object-contain"
                />
              </div>
              <DialogTitle className="text-3xl font-bold text-center text-slate-800 pb-2">
                El Poder de tu Brazalete
              </DialogTitle>
              <p className="text-muted-foreground text-lg">
                ¿Qué deseas explorar?
              </p>
            </div>
          </DialogHeader>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
            {/* Opción 1: Todos los beneficios */}
            <button
              onClick={handleViewBenefits}
              className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-green-500 to-green-600 p-8 text-white shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="relative z-10 flex flex-col items-center text-center space-y-4">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                  <Sparkles className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold">Todos los Beneficios</h3>
                <p className="text-sm text-white/90">
                  Descubre el mundo completo de experiencias exclusivas que tu brazalete desbloquea
                </p>
              </div>
            </button>

            {/* Opción 2: Gráficas de percepción */}
            <button
              onClick={handleViewCharts}
              className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 p-8 text-white shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="relative z-10 flex flex-col items-center text-center space-y-4">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                  <TrendingUp className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold">Gráficas de Percepción</h3>
                <p className="text-sm text-white/90">
                  Consulta cómo nuestros clientes valoran sus experiencias con su brazalete
                </p>
              </div>
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal de beneficios completo */}
      <Modal 
        isVisible={benefitsModalOpen} 
        src="https://beneficiosmdc.netlify.app/" 
        onClose={handleCloseBenefitsModal} 
      />

      {/* Modal embebido de gráficas */}
      <Modal 
        isVisible={chartsModalOpen} 
        src="https://grficabeneficiosmdc.netlify.app/" 
        onClose={handleCloseChartsModal} 
      />
    </>
  );
};

export default BraceletsPower;
