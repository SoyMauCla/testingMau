import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Settings } from 'lucide-react';
import { useCloserMesa } from '@/contexts/CloserMesaContext';
import { DashboardUnificadoCloser } from './DashboardUnificadoCloser';
import { MesaConfigDialog } from './MesaConfigDialog';
import { ViewModeDialog } from '@/components/dashboard/ViewModeDialog';

export const MesaOperativa = () => {
  const navigate = useNavigate();
  const { getMesaActiva, setMesaActiva, updateMesa } = useCloserMesa();
  const [activeModule, setActiveModule] = useState<string | null>(null);
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [viewModeDialog, setViewModeDialog] = useState<{ isOpen: boolean; toolName: string; toolPath: string }>({
    isOpen: false,
    toolName: '',
    toolPath: '',
  });
  
  const mesa = getMesaActiva();

  // Detectar si debe abrir dashboard unificado al cargar
  useEffect(() => {
    const shouldOpenDashboard = sessionStorage.getItem('open_dashboard_unificado');
    if (shouldOpenDashboard === 'true') {
      setActiveModule('dashboard');
      sessionStorage.removeItem('open_dashboard_unificado');
    }
  }, []);

  if (!mesa) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-slate-600">No hay mesa seleccionada</p>
      </div>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: mesa.moneda || 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const handleBack = () => {
    if (activeModule) {
      setActiveModule(null);
    } else {
      // Limpiar contexto de mesa al volver a la lista de mesas
      localStorage.removeItem('closer_mesa_context');
      setMesaActiva(null);
    }
  };

  const storeMesaContext = () => {
    // Usar numeroMesa si está configurado, de lo contrario usar el id numérico
    const mesaIdentifier = mesa.numeroMesa || mesa.id.toString();
    localStorage.setItem('closer_mesa_context', JSON.stringify({
      mesaId: mesaIdentifier,
      internalId: mesa.id, // ID interno para restaurar la mesa correcta
      presupuestoAnual: mesa.presupuestoAnual,
      moneda: mesa.moneda,
      destinos: mesa.destinos,
      nombreFamilia: mesa.nombreFamilia,
      nombreLiner: mesa.nombreLiner,
    }));
  };

  const handleToolClick = (toolName: string, toolPath: string) => {
    storeMesaContext();
    setViewModeDialog({ isOpen: true, toolName, toolPath });
  };

  const handleSelectHub = () => {
    navigate(viewModeDialog.toolPath);
    setViewModeDialog({ isOpen: false, toolName: '', toolPath: '' });
  };

  const handleSelectNewTab = () => {
    window.open(viewModeDialog.toolPath, '_blank');
    setViewModeDialog({ isOpen: false, toolName: '', toolPath: '' });
  };

  // If a module is active, render it
  if (activeModule === 'dashboard') {
    return <DashboardUnificadoCloser mesa={mesa} onBack={handleBack} />;
  }

  const modules = [
    {
      id: 'dashboard',
      title: 'Dashboard Unificado',
      description: 'Xcaret, Experience 365 y RCI',
      logo: '/assets/logos/logo-mdc-principal.png',
      bgColor: 'bg-pink-500',
    },
    {
      id: 'calculadora',
      title: 'Calculadora',
      description: 'Proyección vacacional',
      logo: '/assets/logos/calculadora-simplificada.png',
      toolPath: '/calculadora-vacacional',
    },
    {
      id: 'membresias',
      title: 'Membresías',
      description: 'Explorar opciones',
      logo: '/img/brazaletes.png',
      toolPath: '/membresias',
    },
    {
      id: 'cotizador',
      title: 'Cotizador',
      description: 'Calcular inversión',
      logo: '/assets/logos/logo-cotizador-membresias.png',
      toolPath: '/cotizador-membresias',
    },
    {
      id: 'worksheet',
      title: 'Worksheet',
      description: 'Negociación y packeo',
      logo: '/assets/logos/logo-cotizador-membresias.png',
      toolPath: '/worksheet',
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section with Background Image */}
      <div 
        className="relative h-[35vh] min-h-[250px] bg-cover bg-center"
        style={{ backgroundImage: `url('/assets/img/hero_mapa.jpg')` }}
      >
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-white pointer-events-none" />

        {/* Hero Content */}
        <div className="relative z-10 flex flex-col items-center justify-center h-full -mt-12">
          {/* MDC Logo */}
          <div className="bg-pink-500 p-4 rounded-lg shadow-2xl mb-4">
            <img 
              src="/assets/logos/logo-mdc-principal.png" 
              alt="MDC" 
              className="h-12 w-auto"
            />
          </div>
          
          <h1 className="text-3xl md:text-4xl font-bold text-white text-center drop-shadow-lg mb-1">
            Mesa {mesa.numeroMesa || mesa.id}
          </h1>
          <p className="text-white/90 text-lg text-center drop-shadow">
            {mesa.nombreFamilia}
          </p>
          
          {/* Info Badges */}
          <div className="mt-4 flex flex-wrap gap-3 justify-center">
            <div className="bg-white/20 backdrop-blur-sm rounded-full px-4 py-1.5">
              <span className="text-white font-medium text-sm">
                {formatCurrency(mesa.presupuestoAnual)}/año
              </span>
            </div>
            {mesa.nombreLiner && (
              <div className="bg-white/20 backdrop-blur-sm rounded-full px-4 py-1.5">
                <span className="text-white font-medium text-sm">
                  Liner: {mesa.nombreLiner}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Bar - Below Hero */}
      <div className="bg-white border-b border-slate-200 px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Button
            onClick={handleBack}
            className="bg-gradient-to-r from-slate-800 to-slate-900 text-white hover:from-slate-700 hover:to-slate-800 font-semibold shadow-md rounded-xl px-5 py-2.5"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver a Mesas
          </Button>

          <Button
            onClick={() => setIsConfigOpen(true)}
            className="bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-400 hover:to-blue-500 font-semibold shadow-md rounded-xl px-5 py-2.5"
          >
            <Settings className="h-4 w-4 mr-2" />
            Editar Mesa
          </Button>
        </div>
      </div>

      {/* Content Section */}
      <div className="relative z-20 mx-4 md:mx-8 lg:mx-16 mt-6">
        <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8">
          {/* Section Header */}
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-slate-800">
              Herramientas de Trabajo
            </h2>
            {/* Destinations */}
            <div className="hidden md:flex gap-2">
              {mesa.destinos.filter(d => d).map((d, i) => (
                <span key={i} className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full">
                  {d}
                </span>
              ))}
            </div>
          </div>

          {/* Module Grid - Square Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {modules.map((module) => (
              <div 
                key={module.id}
                className="relative group cursor-pointer"
                onClick={() => {
                  if (module.toolPath) {
                    handleToolClick(module.title, module.toolPath);
                  } else {
                    setActiveModule(module.id);
                  }
                }}
              >
                {/* Square Card */}
                <div 
                  className={`
                    aspect-square rounded-2xl p-4 flex flex-col items-center justify-center
                    transition-all duration-300 relative overflow-hidden
                    bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200
                    hover:shadow-xl hover:scale-105 hover:border-blue-300
                  `}
                >
                {/* Logo Container - Full size */}
                  <div className={`w-full h-full absolute inset-0 rounded-2xl flex items-center justify-center ${module.bgColor || 'bg-white'} p-4`}>
                    <img 
                      src={module.logo} 
                      alt={module.title}
                      className="w-3/4 h-3/4 object-contain"
                    />
                  </div>
                </div>

                {/* Card Label */}
                <div className="text-center mt-3">
                  <p className="text-sm font-semibold text-slate-800">{module.title}</p>
                  <p className="text-xs text-slate-500">{module.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center py-8">
        <div className="text-xs text-slate-400">
          <span>powered by </span>
          <span className="text-red-500 font-semibold">PURURU</span>
        </div>
      </div>

      {/* Config Dialog */}
      <MesaConfigDialog
        isOpen={isConfigOpen}
        onClose={() => setIsConfigOpen(false)}
        mesa={mesa}
        onSave={(updates) => updateMesa(mesa.id, updates)}
      />

      {/* View Mode Dialog */}
      <ViewModeDialog
        isVisible={viewModeDialog.isOpen}
        toolName={viewModeDialog.toolName}
        onSelectHub={handleSelectHub}
        onSelectNewTab={handleSelectNewTab}
        onCancel={() => setViewModeDialog({ isOpen: false, toolName: '', toolPath: '' })}
      />
    </div>
  );
};