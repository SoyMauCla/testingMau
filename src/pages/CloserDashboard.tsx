import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Trash2, X, Check } from 'lucide-react';
import { CloserMesaProvider, useCloserMesa } from '@/contexts/CloserMesaContext';
import { MesaCard } from '@/components/closer/MesaCard';
import { MesaOperativa } from '@/components/closer/MesaOperativa';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const CloserDashboardContent = () => {
  const navigate = useNavigate();
  const { mesas, mesaActiva, setMesaActiva, updateMesa, clearMesa, clearAllMesas } = useCloserMesa();
  const [showCleanDialog, setShowCleanDialog] = useState(false);
  const [selectedToClean, setSelectedToClean] = useState<number[]>([]);

  // Restaurar mesa activa si viene de una herramienta
  useEffect(() => {
    const restoreMesa = sessionStorage.getItem('restore_mesa_activa');
    const restoreToDashboardUnificado = sessionStorage.getItem('restore_to_dashboard_unificado');
    
    if (restoreMesa) {
      const mesaId = parseInt(restoreMesa);
      if (!isNaN(mesaId) && mesaId >= 1 && mesaId <= 4) {
        setMesaActiva(mesaId);
        
        // Si viene de dashboard unificado, guardamos el flag para MesaOperativa
        if (restoreToDashboardUnificado === 'true') {
          sessionStorage.setItem('open_dashboard_unificado', 'true');
        }
      }
      sessionStorage.removeItem('restore_mesa_activa');
      sessionStorage.removeItem('restore_to_dashboard_unificado');
    }
  }, [setMesaActiva]);

  // If a mesa is active, show the operative view
  if (mesaActiva !== null) {
    return <MesaOperativa />;
  }

  const configuredMesas = mesas.filter(m => m.isConfigured);

  const toggleMesaSelection = (mesaId: number) => {
    setSelectedToClean(prev => 
      prev.includes(mesaId) 
        ? prev.filter(id => id !== mesaId)
        : [...prev, mesaId]
    );
  };

  const handleCleanSelected = () => {
    selectedToClean.forEach(mesaId => clearMesa(mesaId));
    setSelectedToClean([]);
    setShowCleanDialog(false);
  };

  const handleOpenCleanDialog = () => {
    setSelectedToClean([]);
    setShowCleanDialog(true);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section with Background Image */}
      <div 
        className="relative h-[40vh] min-h-[300px] bg-cover bg-center"
        style={{ backgroundImage: `url('/assets/img/hero_mapa.jpg')` }}
      >
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-white pointer-events-none" />

        {/* Hero Content */}
        <div className="relative z-10 flex flex-col items-center justify-center h-full">
          {/* MDC Logo */}
          <div className="bg-pink-500 p-4 rounded-lg shadow-2xl mb-6">
            <img 
              src="/assets/logos/logo-mdc-principal.png" 
              alt="MDC" 
              className="h-16 w-auto"
            />
          </div>
          
          <h1 className="text-4xl md:text-5xl font-bold text-white text-center drop-shadow-lg mb-2">
            Herramienta del Closer
          </h1>
          <p className="text-white/90 text-lg text-center drop-shadow">
            Administra tus mesas de trabajo
          </p>
          
          {/* Mesa Counter */}
          <div className="mt-4 bg-white/20 backdrop-blur-sm rounded-full px-6 py-2">
            <span className="text-white font-medium">
              {configuredMesas.length === 0 
                ? 'Sin mesas configuradas' 
                : `${configuredMesas.length} de 4 mesas activas`}
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Bar - Below Hero */}
      <div className="bg-white border-b border-slate-200 px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Button
            onClick={() => navigate('/dashboard')}
            className="bg-gradient-to-r from-slate-800 to-slate-900 text-white hover:from-slate-700 hover:to-slate-800 font-semibold shadow-md rounded-xl px-5 py-2.5"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver al Hub
          </Button>

          {configuredMesas.length > 0 && (
            <Button
              onClick={handleOpenCleanDialog}
              className="bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-400 hover:to-red-500 font-semibold shadow-md rounded-xl px-5 py-2.5"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Limpiar Mesas
            </Button>
          )}
        </div>
      </div>

      {/* Content Section */}
      <div className="relative z-20 mx-4 md:mx-8 lg:mx-16 mt-6">
        <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8">
          {/* Section Header */}
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-slate-800">
              Mesas de Trabajo
            </h2>
            <div className="flex gap-2">
              {[1, 2, 3, 4].map((num) => {
                const mesa = mesas.find(m => m.id === num);
                return (
                  <div 
                    key={num}
                    className={`w-3 h-3 rounded-full ${
                      mesa?.isConfigured ? 'bg-green-500' : 'bg-slate-200'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Mesas Grid - Square Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {mesas.map((mesa) => (
              <MesaCard
                key={mesa.id}
                mesa={mesa}
                onSelect={() => setMesaActiva(mesa.id)}
                onUpdate={(updates) => updateMesa(mesa.id, updates)}
                onClear={() => clearMesa(mesa.id)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center py-8">
        <p className="text-slate-400 text-sm mb-2">
          Cada mesa almacena sus propios datos de forma independiente
        </p>
        <div className="text-xs text-slate-400">
          <span>powered by </span>
          <span className="text-red-500 font-semibold">PURURU</span>
        </div>
      </div>

      {/* Clean Mesas Dialog */}
      <Dialog open={showCleanDialog} onOpenChange={setShowCleanDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center text-xl">
              ¿Qué mesas deseas limpiar?
            </DialogTitle>
          </DialogHeader>
          
          <div className="grid grid-cols-2 gap-4 py-4">
            {configuredMesas.map((mesa) => {
              const isSelected = selectedToClean.includes(mesa.id);
              return (
                <button
                  key={mesa.id}
                  onClick={() => toggleMesaSelection(mesa.id)}
                  className={`
                    p-4 rounded-xl border-2 transition-all duration-200
                    ${isSelected 
                      ? 'border-red-500 bg-red-50 shadow-md' 
                      : 'border-slate-200 bg-white hover:border-slate-300'
                    }
                  `}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-slate-800">
                      Mesa {mesa.numeroMesa || mesa.id}
                    </span>
                    {isSelected && (
                      <Check className="h-5 w-5 text-red-500" />
                    )}
                  </div>
                  <p className="text-sm text-slate-500 text-left truncate">
                    {mesa.nombreFamilia || 'Sin nombre'}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              onClick={() => setShowCleanDialog(false)}
              className="flex-1 rounded-xl"
            >
              <X className="h-4 w-4 mr-2" />
              Cancelar
            </Button>
            <Button
              onClick={handleCleanSelected}
              disabled={selectedToClean.length === 0}
              className="flex-1 bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-400 hover:to-red-500 rounded-xl disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Limpiar ({selectedToClean.length})
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

const CloserDashboard = () => {
  return (
    <CloserMesaProvider>
      <CloserDashboardContent />
    </CloserMesaProvider>
  );
};

export default CloserDashboard;