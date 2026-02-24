import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ExternalLink, Hotel, Ship, Car, Plane, ShieldCheck, Globe, Users, Moon, FileText, X, ChevronUp, Menu, Maximize, Minimize, Eye, EyeOff } from 'lucide-react';
import { Card } from '@/components/ui/card';
import type { MesaCloser } from '@/types/closerMesa';
import { ViewModeDialog } from '@/components/dashboard/ViewModeDialog';
import { ProposalSummary } from '@/components/dashboard/ProposalSummary';
import { motion, AnimatePresence } from 'framer-motion';
import { useFullscreen } from '@/hooks/useFullscreen';
import { loadMesaData } from '@/utils/mesaStorage';

interface DashboardUnificadoCloserProps {
  mesa: MesaCloser;
  onBack: () => void;
}

// Removed LongPressState interface - no longer needed

interface SocioData {
  precioNoSocio: number;
  precioSocio: number;
  noches: number;
  personas: number;
  ahorro: number;
  moneda: string;
}

interface FlybackData {
  ahorro: number;
}

interface XhareData {
  hospedados: number;
  socios_estimados?: number;
  totalNoches: number;
  valorTotal: number;
}

interface X365Data {
  gastoAnual: number;
  porcentajeAhorro: number;
  ahorro: number;
  moneda: string;
}

interface RciData {
  semanas: number;
  precioPublico: number;
  precioSocio: number;
  ahorro: number;
}

// Fullscreen slide modal types
interface FullscreenSlide {
  isOpen: boolean;
  type: 'xcaret-brazalete' | 'x365' | 'rci' | null;
  showActionButton: boolean;
}

export const DashboardUnificadoCloser = ({ mesa, onBack }: DashboardUnificadoCloserProps) => {
  const navigate = useNavigate();
  const { isFullscreen, requestFullscreen, exitFullscreen } = useFullscreen();
  const [activeMenu, setActiveMenu] = useState<'xcaret' | 'x365' | 'rci' | null>(null);
  const [viewModeDialog, setViewModeDialog] = useState<{ isOpen: boolean; toolName: string; toolPath: string }>({
    isOpen: false,
    toolName: '',
    toolPath: '',
  });
  const [embeddedModal, setEmbeddedModal] = useState<{
    isOpen: boolean;
    toolName: string;
    toolPath: string;
  }>({ isOpen: false, toolName: '', toolPath: '' });

  // KPI States
  const [socioData, setSocioData] = useState<SocioData | null>(null);
  const [flybackData, setFlybackData] = useState<FlybackData | null>(null);
  const [xhareData, setXhareData] = useState<XhareData | null>(null);
  const [x365Data, setX365Data] = useState<X365Data | null>(null);
  const [rciData, setRciData] = useState<RciData | null>(null);
  const [showSummary, setShowSummary] = useState(false);
  
  // KPI visibility toggles for each column
  const [showKpis, setShowKpis] = useState({
    xcaret: false,
    x365: false,
    rci: false
  });

  // Fullscreen slide modal state
  const [fullscreenSlide, setFullscreenSlide] = useState<FullscreenSlide>({
    isOpen: false,
    type: null,
    showActionButton: false,
  });
  
  // Touch gesture tracking for swipe up
  const touchStartY = useRef<number>(0);
  const touchEndY = useRef<number>(0);

  // Handle swipe up gesture for fullscreen modal
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = () => {
    const swipeDistance = touchStartY.current - touchEndY.current;
    // If swiped up more than 50px, show action button
    if (swipeDistance > 50) {
      setFullscreenSlide(prev => ({ ...prev, showActionButton: true }));
    }
  };

  // Open fullscreen slide
  const openFullscreenSlide = (type: 'xcaret-brazalete' | 'x365' | 'rci') => {
    setFullscreenSlide({ isOpen: true, type, showActionButton: false });
  };

  // Close fullscreen slide and exit fullscreen mode
  const closeFullscreenSlide = () => {
    if (isFullscreen) {
      exitFullscreen();
    }
    setFullscreenSlide({ isOpen: false, type: null, showActionButton: false });
  };

  // Toggle browser fullscreen mode
  const handleFullscreenToggle = () => {
    if (isFullscreen) {
      exitFullscreen();
    } else {
      requestFullscreen();
    }
  };

  // Load tool data from localStorage
  useEffect(() => {
    loadToolData();
  }, []);

  const loadToolData = () => {
    // Usar el ID de la mesa para cargar datos específicos de esta mesa
    const mesaId = mesa.id;
    
    // Load Socio vs No Socio data (con prefijo de mesa)
    const socioDataLoaded = loadMesaData<SocioData>('mdc_summary_socio', mesaId);
    if (socioDataLoaded) {
      setSocioData(socioDataLoaded);
    }

    // Load X365 data (con prefijo de mesa)
    const x365DataLoaded = loadMesaData<X365Data>('mdc_summary_x365', mesaId);
    if (x365DataLoaded) {
      setX365Data(x365DataLoaded);
    }

    // Load RCI data (con prefijo de mesa)
    const rciRawLoaded = loadMesaData<{ semanas: number }>('mdc_summary_rci', mesaId);
    if (rciRawLoaded) {
      const semanas = rciRawLoaded.semanas || 0;
      const precioPublico = 5000; // Average of $4,000-$6,000
      const precioSocio = 818;
      setRciData({
        semanas,
        precioPublico,
        precioSocio,
        ahorro: semanas * (precioPublico - precioSocio)
      });
    }

    // Load proposal for FlyBack and XHARE (con prefijo de mesa)
    const proposalLoaded = loadMesaData<any[]>('proposal', mesaId);
    if (proposalLoaded && Array.isArray(proposalLoaded)) {
      const flyback = proposalLoaded.find((item: any) => item.producto === 'FlyBack');
      const xhare = proposalLoaded.find((item: any) => item.producto === 'XHARE');
      
      if (flyback) setFlybackData({ ahorro: flyback.ahorro || 5000 });
      if (xhare) setXhareData({
        hospedados: xhare.hospedados || 0,
        socios_estimados: xhare.socios_estimados,
        totalNoches: xhare.totalNoches || xhare.detalle?.match(/(\d+)/)?.[1] || 0,
        valorTotal: xhare.valorTotal || xhare.ahorro || 0,
      });
    }
  };

  // Open menu directly (replaced long-press)
  const openMenu = (column: 'xcaret' | 'x365' | 'rci') => {
    setActiveMenu(column);
  };

  const storeMesaContext = () => {
    localStorage.setItem('closer_mesa_context', JSON.stringify({
      mesaId: mesa.numeroMesa || mesa.id,
      internalId: mesa.id,
      presupuestoAnual: mesa.presupuestoAnual,
      moneda: mesa.moneda,
      destinos: mesa.destinos,
      nombreFamilia: mesa.nombreFamilia,
      nombreLiner: mesa.nombreLiner,
      returnTo: 'dashboard-unificado',
    }));
  };

  const handleToolClick = (toolName: string, path: string, external?: boolean) => {
    if (external) {
      window.open(path, '_blank');
      setActiveMenu(null);
      return;
    }
    storeMesaContext();
    setViewModeDialog({ isOpen: true, toolName, toolPath: path });
    setActiveMenu(null);
  };

  const handleSelectHub = () => {
    // Open in embedded modal instead of navigating away
    setEmbeddedModal({
      isOpen: true,
      toolName: viewModeDialog.toolName,
      toolPath: viewModeDialog.toolPath,
    });
    setViewModeDialog({ isOpen: false, toolName: '', toolPath: '' });
  };

  const handleSelectNewTab = () => {
    window.open(viewModeDialog.toolPath, '_blank');
    setViewModeDialog({ isOpen: false, toolName: '', toolPath: '' });
  };

  const closeEmbeddedModal = () => {
    setEmbeddedModal({ isOpen: false, toolName: '', toolPath: '' });
    // Reload KPI data after closing modal
    loadToolData();
  };

  // Listen for messages from iframe to close modal
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data === 'closeModal' || event.data === 'returnToDashboard') {
        closeEmbeddedModal();
      }
    };
    
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const xcaretTools = [
    { name: 'Socio vs No Socio', path: '/socio-vs-nosocio', logo: '/assets/logos/logo-xcaret.png' },
    { name: 'FlyBack', path: '/flyback', logo: '/assets/logos/logo-flyback.png' },
    { name: 'XHARE', path: '/xhare', logo: '/assets/logos/logo-xhare.png' },
    { name: 'Web Xcaret', path: 'https://www.hotelxcaretmexico.com/', logo: '/assets/logos/logo-xcaret.png', external: true },
  ];

  const x365Tools = [
    { name: 'Experience 365', path: '/x365', logo: '/assets/logos/logo-xperience365.png' },
    { name: 'Web Experience 365', path: 'https://xperience365.com/', logo: '/assets/logos/logo-xperience365.png', external: true },
  ];

  const rciTools = [
    { name: 'Herramienta', path: '/rci', logo: '/assets/logos/logo-noches-rci.png' },
    { name: 'RCI Mapa Interactivo', path: '/rci-mapa', logo: '/assets/logos/logo-mapa-interactivo.jpg' },
    { name: 'RCI Ejemplo de Destinos', path: '/rci-destinations', logo: '/assets/logos/logo-viajemos.jpg' },
    { name: 'Web RCI', path: 'https://www.rci.com/', logo: '/assets/logos/logo-rci.png', external: true },
  ];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: mesa.moneda || 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-slate-100 p-4 sm:p-6 lg:p-8">
      {/* Main Container - White card with shadow */}
      <main className="w-full max-w-screen-2xl mx-auto bg-white p-6 rounded-3xl shadow-2xl ring-1 ring-black/10 relative">
        
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={onBack}
          className="absolute top-4 left-4 text-sm font-semibold text-slate-500 hover:text-slate-800 z-10"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Volver a Mesa {mesa.numeroMesa || mesa.id}
        </Button>

        {/* Mesa Info Badge */}
        <div className="absolute top-4 right-4 bg-slate-100 rounded-lg px-4 py-2 z-10">
          <p className="text-slate-600 text-sm font-medium">{mesa.nombreFamilia}</p>
          <p className="text-green-600 font-bold text-sm">{formatCurrency(mesa.presupuestoAnual)}/año</p>
        </div>

        {/* Title */}
        <h1 className="text-center text-3xl font-bold text-slate-800 pt-10 mb-8">
          Dashboard de Beneficios Exclusivos
        </h1>

        {/* Three Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* COLUMN 1: XCARET */}
          <div className="rounded-2xl overflow-hidden relative min-h-[600px]"
            style={{ backgroundImage: `url('/img/xcaret-cenote-bg.jpg')`, backgroundSize: 'cover', backgroundPosition: 'center' }}
          >
            {/* Dark overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/50 to-black/70 pointer-events-none" />
            
            {/* Toggle KPI Button */}
            <button
              onClick={() => setShowKpis(prev => ({ ...prev, xcaret: !prev.xcaret }))}
              className="absolute top-4 right-4 z-30 bg-white/20 backdrop-blur-md 
                rounded-full p-2.5 border border-white/40 transition-all duration-300 
                hover:bg-white/30 hover:scale-110 shadow-lg"
              title={showKpis.xcaret ? 'Ocultar KPIs' : 'Mostrar KPIs'}
            >
              {showKpis.xcaret ? (
                <Eye className="h-5 w-5 text-white" />
              ) : (
                <EyeOff className="h-5 w-5 text-white/60" />
              )}
            </button>
            
            {/* Logo - Two versions with crossfade */}
            <AnimatePresence mode="wait">
              {showKpis.xcaret ? (
                <motion.div 
                  key="xcaret-logo-small"
                  className="relative z-20 flex justify-center py-6 cursor-pointer group"
                  onClick={() => openFullscreenSlide('xcaret-brazalete')}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.3, ease: 'easeInOut' }}
                >
                  <img 
                    src="/img/brazaletes-xcaret.png" 
                    alt="Brazaletes Xcaret"
                    className="h-32 w-auto drop-shadow-2xl transition-transform duration-300
                      group-hover:scale-110 group-hover:drop-shadow-[0_0_30px_rgba(34,197,94,0.5)]" 
                  />
                </motion.div>
              ) : (
              <motion.div 
                key="xcaret-logo-large"
                className="absolute inset-0 z-20 flex flex-col items-center justify-center cursor-pointer group"
                  onClick={() => openFullscreenSlide('xcaret-brazalete')}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                >
                  <img 
                    src="/img/brazaletes-xcaret.png" 
                    alt="Brazaletes Xcaret"
                    className="h-48 w-auto transition-transform duration-300
                      drop-shadow-[0_0_50px_rgba(34,197,94,0.6)] 
                      group-hover:scale-105 group-hover:drop-shadow-[0_0_70px_rgba(34,197,94,0.8)]" 
                  />
                  {/* Texto aspiracional */}
                  <div className="mt-6 text-center px-6">
                    <p className="text-white text-lg font-bold drop-shadow-lg">
                      El único All Fun Inclusive<sup>®</sup> en el mundo
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Content area with KPIs */}
            <AnimatePresence>
              {showKpis.xcaret && (
                <motion.div 
                  className="relative z-10 p-5 flex flex-col flex-grow"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  transition={{ duration: 0.3 }}
                >
                  <h3 className="font-bold text-xl text-center text-white mb-3 drop-shadow-lg">Hospedajes en Hoteles Xcaret</h3>
                
                  {/* Dynamic Socio vs No Socio KPI */}
                  {socioData ? (
                    <div className="bg-black/40 backdrop-blur-md border border-white/40 rounded-xl p-3 mb-3 shadow-xl">
                      <div className="flex items-center gap-2 mb-2">
                        <img src="/img/brazaletes-xcaret.png" className="h-6" alt="Xcaret" />
                        <span className="font-bold text-white text-sm drop-shadow-lg">Cotización Activa</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm mb-2">
                        <div className="text-center bg-black/40 backdrop-blur-sm rounded-lg p-2 border border-white/40 shadow-md">
                          <p className="text-[10px] text-white/80 font-semibold">Huésped</p>
                          <p className="text-lg font-black text-white drop-shadow">
                            ${(socioData.precioNoSocio * socioData.personas * socioData.noches)?.toLocaleString()}
                          </p>
                          <p className="text-[9px] text-white/70 font-medium">${socioData.precioNoSocio?.toLocaleString()}/persona/noche</p>
                        </div>
                        <div className="text-center bg-green-500/70 backdrop-blur-sm rounded-lg p-2 border border-green-300/60 shadow-md">
                          <p className="text-[10px] text-white font-semibold">Socio</p>
                          <p className="text-lg font-black text-white drop-shadow-lg">
                            ${(socioData.precioSocio * socioData.personas * socioData.noches)?.toLocaleString()}
                          </p>
                          <p className="text-[9px] text-green-100 font-medium">${socioData.precioSocio?.toLocaleString()}/persona/noche</p>
                        </div>
                      </div>
                      <div className="flex justify-between text-[10px] text-white font-medium mb-2 drop-shadow">
                        <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {socioData.personas} personas</span>
                        <span className="flex items-center gap-1"><Moon className="h-3 w-3" /> {socioData.noches} noches</span>
                      </div>
                      <div className="text-center bg-green-600/80 backdrop-blur-sm rounded-lg py-2 border border-green-400/50 shadow-lg">
                        <p className="text-[10px] text-green-100 font-semibold">Ahorro por estancia</p>
                        <p className="text-2xl font-black text-white drop-shadow-lg">${socioData.ahorro?.toLocaleString()} {socioData.moneda || 'USD'}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-black/30 backdrop-blur-md border border-white/30 rounded-xl p-4 text-center mb-3">
                      <p className="text-sm text-white font-medium">Sin cotización activa</p>
                      <p className="text-xs text-white/80">Usa Socio vs No Socio</p>
                    </div>
                  )}

                  {/* FlyBack KPI */}
                  {flybackData ? (
                    <div className="bg-cyan-500/30 backdrop-blur-md border border-cyan-300/40 rounded-xl p-3 mb-3 shadow-lg">
                      <div className="flex items-center gap-3">
                        <img src="/assets/logos/logo-flyback.png" className="h-12 w-12 object-contain drop-shadow-lg brightness-0 invert" alt="FlyBack" />
                        <div className="flex-1">
                          <p className="text-[10px] font-semibold text-cyan-100">FlyBack Activado</p>
                          <p className="text-xl font-black text-white drop-shadow-lg">$5,000 <span className="text-sm font-bold">USD</span></p>
                          <p className="text-[10px] text-cyan-200">En 10 años de reembolsos</p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white/10 backdrop-blur-sm border border-dashed border-white/30 rounded-xl p-3 mb-3">
                      <div className="flex items-center gap-3">
                        <img src="/assets/logos/logo-flyback.png" className="h-10 w-10 object-contain opacity-70 brightness-0 invert" alt="FlyBack" />
                        <div>
                          <p className="text-xs text-white/70">FlyBack disponible</p>
                          <p className="text-[10px] text-white/50">Hasta $5,000 USD en reembolsos</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* XHARE KPI */}
                  {xhareData ? (
                    <div className="bg-purple-500/30 backdrop-blur-md border border-purple-300/40 rounded-xl p-3 mb-3 shadow-lg">
                      <div className="flex items-center gap-3">
                        <img src="/assets/logos/logo-xhare.png" className="h-12 w-12 object-contain drop-shadow-lg brightness-0 invert" alt="XHARE" />
                        <div className="flex-1">
                          <p className="text-[10px] font-semibold text-purple-100">XHARE Calculado</p>
                          <p className="text-xl font-black text-white drop-shadow-lg">${xhareData.valorTotal?.toLocaleString()} <span className="text-sm font-bold">USD</span></p>
                          <p className="text-[10px] text-purple-200">
                            {xhareData.hospedados} hospedados → {xhareData.totalNoches} noches gratis
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white/10 backdrop-blur-sm border border-dashed border-white/30 rounded-xl p-3 mb-3">
                      <div className="flex items-center gap-3">
                        <img src="/assets/logos/logo-xhare.png" className="h-10 w-10 object-contain opacity-70 brightness-0 invert" alt="XHARE" />
                        <div>
                          <p className="text-xs text-white/70">XHARE disponible</p>
                          <p className="text-[10px] text-white/50">Gana noches gratis por referidos</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Elegant Menu Button */}
                  <Button 
                    onClick={() => openMenu('xcaret')}
                    className="mt-auto bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/40 
                      text-white font-semibold rounded-xl py-3 transition-all duration-300 hover:scale-[1.02]"
                  >
                    <Menu className="h-4 w-4 mr-2" />
                    Ver Herramientas
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* COLUMN 2: XPERIENCES 365 */}
          <div className="rounded-2xl overflow-hidden relative min-h-[600px]"
            style={{ backgroundImage: `url('/img/x365-background.jpg')`, backgroundSize: 'cover', backgroundPosition: 'center' }}
          >
            {/* Dark Overlay */}
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm pointer-events-none" />
            
            {/* Toggle KPI Button */}
            <button
              onClick={() => setShowKpis(prev => ({ ...prev, x365: !prev.x365 }))}
              className="absolute top-4 right-4 z-30 bg-white/20 backdrop-blur-md 
                rounded-full p-2.5 border border-white/40 transition-all duration-300 
                hover:bg-white/30 hover:scale-110 shadow-lg"
              title={showKpis.x365 ? 'Ocultar KPIs' : 'Mostrar KPIs'}
            >
              {showKpis.x365 ? (
                <Eye className="h-5 w-5 text-white" />
              ) : (
                <EyeOff className="h-5 w-5 text-white/60" />
              )}
            </button>
            
            {/* Logo - Two versions with crossfade */}
            <AnimatePresence mode="wait">
              {showKpis.x365 ? (
                <motion.div 
                  key="x365-logo-small"
                  className="relative z-20 flex justify-center py-6 cursor-pointer group"
                  onClick={() => openFullscreenSlide('x365')}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.3, ease: 'easeInOut' }}
                >
                  <img 
                    src="/img/x365-logo.png" 
                    alt="Logo Xperiences 365"
                    className="h-24 w-auto brightness-0 invert drop-shadow-2xl transition-transform duration-300
                      group-hover:scale-110 group-hover:drop-shadow-[0_0_30px_rgba(217,70,239,0.5)]" 
                  />
                </motion.div>
              ) : (
              <motion.div 
                key="x365-logo-large"
                className="absolute inset-0 z-20 flex flex-col items-center justify-center cursor-pointer group"
                  onClick={() => openFullscreenSlide('x365')}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                >
                  <img 
                    src="/img/x365-logo.png" 
                    alt="Logo Xperiences 365"
                    className="h-40 w-auto brightness-0 invert transition-transform duration-300
                      drop-shadow-[0_0_50px_rgba(217,70,239,0.6)] 
                      group-hover:scale-105 group-hover:drop-shadow-[0_0_70px_rgba(217,70,239,0.8)]" 
                  />
                  {/* Texto aspiracional */}
                  <div className="mt-6 text-center px-6">
                    <p className="text-white text-lg font-bold drop-shadow-lg">
                      Viaja por noches, directo de mayoristas
                    </p>
                    <p className="text-white/80 text-sm mt-1 drop-shadow">
                      Sin intermediarios, los mejores precios garantizados
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            
            {/* Content area with KPIs */}
            <AnimatePresence>
              {showKpis.x365 && (
                <motion.div 
                  className="relative z-10 p-5 flex flex-col flex-grow text-center"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  transition={{ duration: 0.3 }}
                >
                  <h3 className="font-bold text-xl text-white">Tu Mundo de Viajes en un Solo Lugar</h3>
                  
                  <p className="text-white/80 text-sm my-2">
                    Accede a una plataforma exclusiva con ahorros de hasta un{' '}
                    <strong className="text-fuchsia-400 font-bold">80% en más de 1 millón de opciones de viaje</strong>.
                  </p>

                  {/* X365 KPIs */}
                  {x365Data ? (
                    <div className="bg-black/40 backdrop-blur-md border border-white/40 rounded-xl p-3 mb-3 shadow-xl">
                      <div className="flex items-center gap-2 mb-2">
                        <img src="/img/x365-logo.png" className="h-5 brightness-0 invert" alt="X365" />
                        <span className="font-bold text-white text-sm drop-shadow-lg">Cotización Activa</span>
                      </div>
                      
                      <div className="flex justify-center mb-2">
                        <div className="bg-fuchsia-600/80 backdrop-blur-sm rounded-full px-4 py-1 border border-fuchsia-300/60 shadow-lg">
                          <span className="text-2xl font-black text-white drop-shadow-lg">{x365Data.porcentajeAhorro}%</span>
                          <span className="text-[10px] text-white ml-1 font-medium">de ahorro encontrado</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-sm mb-2">
                        <div className="text-center bg-black/40 backdrop-blur-sm rounded-lg p-2 border border-white/40 shadow-md">
                          <p className="text-[10px] text-white/80 font-semibold">Gasto Vacacional Actual</p>
                          <p className="text-lg font-black text-white drop-shadow">
                            ${x365Data.gastoAnual?.toLocaleString()}
                          </p>
                          <p className="text-[9px] text-white/70 font-medium">{x365Data.moneda}/año</p>
                        </div>
                        <div className="text-center bg-fuchsia-600/70 backdrop-blur-sm rounded-lg p-2 border border-fuchsia-300/60 shadow-md">
                          <p className="text-[10px] text-white font-semibold">Ahorro Encontrado</p>
                          <p className="text-lg font-black text-white drop-shadow-lg">
                            ${x365Data.ahorro?.toLocaleString()}
                          </p>
                          <p className="text-[9px] text-fuchsia-100 font-medium">{x365Data.moneda}/año</p>
                        </div>
                      </div>

                      <div className="text-center bg-green-600/80 backdrop-blur-sm rounded-lg py-2 px-3 border border-green-400/50 shadow-lg">
                        <p className="text-[10px] text-green-100 font-semibold">Ahora tu inversión vacacional sería de</p>
                        <p className="text-xl font-black text-white drop-shadow-lg">
                          ${(x365Data.gastoAnual - x365Data.ahorro)?.toLocaleString()} <span className="text-sm font-bold">{x365Data.moneda}</span>
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-black/30 backdrop-blur-md border border-white/30 rounded-xl p-4 text-center mb-3">
                      <p className="text-sm text-white font-medium">Sin cotización activa</p>
                      <p className="text-xs text-white/80">Usa Experience 365</p>
                    </div>
                  )}

                  {/* Destinations */}
                  {mesa.destinos.filter(d => d).length > 0 && (
                    <div className="my-2 space-y-1">
                      {mesa.destinos.filter(d => d).map((destino, idx) => (
                        <div key={idx} className="bg-white/20 backdrop-blur-sm rounded-lg py-1.5 px-3 text-white font-medium text-xs">
                          {destino}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Icons Grid */}
                  <div className="grid grid-cols-4 gap-2 text-xs font-semibold mb-4">
                    <span className="bg-white/20 text-white p-1.5 rounded-lg border border-white/30 flex flex-col items-center justify-center gap-1">
                      <Hotel className="h-4 w-4 text-fuchsia-300" />
                      <span className="text-[9px]">Hoteles</span>
                    </span>
                    <span className="bg-white/20 text-white p-1.5 rounded-lg border border-white/30 flex flex-col items-center justify-center gap-1">
                      <Ship className="h-4 w-4 text-fuchsia-300" />
                      <span className="text-[9px]">Cruceros</span>
                    </span>
                    <span className="bg-white/20 text-white p-1.5 rounded-lg border border-white/30 flex flex-col items-center justify-center gap-1">
                      <Car className="h-4 w-4 text-fuchsia-300" />
                      <span className="text-[9px]">Autos</span>
                    </span>
                    <span className="bg-white/20 text-white p-1.5 rounded-lg border border-white/30 flex flex-col items-center justify-center gap-1">
                      <Plane className="h-4 w-4 text-fuchsia-300" />
                      <span className="text-[9px]">Vuelos</span>
                    </span>
                  </div>

                  {/* Elegant Menu Button */}
                  <Button 
                    onClick={() => openMenu('x365')}
                    className="mt-auto bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/40 
                      text-white font-semibold rounded-xl py-3 transition-all duration-300 hover:scale-[1.02]"
                  >
                    <Menu className="h-4 w-4 mr-2" />
                    Ver Herramientas
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* COLUMN 3: RCI */}
          <div className="rounded-2xl overflow-hidden relative min-h-[600px]"
            style={{ backgroundImage: `url('/img/rci-resort-bg.jpg')`, backgroundSize: 'cover', backgroundPosition: 'center' }}
          >
            {/* Dark overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/50 to-black/70 pointer-events-none" />
            
            {/* Toggle KPI Button */}
            <button
              onClick={() => setShowKpis(prev => ({ ...prev, rci: !prev.rci }))}
              className="absolute top-4 right-4 z-30 bg-white/20 backdrop-blur-md 
                rounded-full p-2.5 border border-white/40 transition-all duration-300 
                hover:bg-white/30 hover:scale-110 shadow-lg"
              title={showKpis.rci ? 'Ocultar KPIs' : 'Mostrar KPIs'}
            >
              {showKpis.rci ? (
                <Eye className="h-5 w-5 text-white" />
              ) : (
                <EyeOff className="h-5 w-5 text-white/60" />
              )}
            </button>
            
            {/* Logo - Two versions with crossfade */}
            <AnimatePresence mode="wait">
              {showKpis.rci ? (
                <motion.div 
                  key="rci-logo-small"
                  className="relative z-20 flex justify-center py-6 cursor-pointer group"
                  onClick={() => openFullscreenSlide('rci')}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.3, ease: 'easeInOut' }}
                >
                  <img 
                    src="/img/rci-logo.png" 
                    alt="Logo RCI"
                    className="h-20 w-auto brightness-0 invert drop-shadow-2xl transition-transform duration-300
                      group-hover:scale-110 group-hover:drop-shadow-[0_0_30px_rgba(251,191,36,0.5)]" 
                  />
                </motion.div>
              ) : (
              <motion.div 
                key="rci-logo-large"
                className="absolute inset-0 z-20 flex flex-col items-center justify-center cursor-pointer group"
                  onClick={() => openFullscreenSlide('rci')}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                >
                  <img 
                    src="/img/rci-logo.png" 
                    alt="Logo RCI"
                    className="h-36 w-auto brightness-0 invert transition-transform duration-300
                      drop-shadow-[0_0_50px_rgba(251,191,36,0.6)] 
                      group-hover:scale-105 group-hover:drop-shadow-[0_0_70px_rgba(251,191,36,0.8)]" 
                  />
                  {/* Texto aspiracional */}
                  <div className="mt-6 text-center px-6">
                    <p className="text-white text-lg font-bold drop-shadow-lg">
                      +4,500 resorts 5 estrellas en el mundo
                    </p>
                    <p className="text-white/80 text-sm mt-1 drop-shadow">
                      Tu casa en los mejores destinos del planeta
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            
            {/* Content area with KPIs */}
            <AnimatePresence>
              {showKpis.rci && (
                <motion.div 
                  className="relative z-10 p-5 flex flex-col flex-grow text-center"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  transition={{ duration: 0.3 }}
                >
                  <h3 className="font-bold text-xl text-white drop-shadow-lg">Tu Semana Garantizada en el Mundo</h3>
                  
                  <p className="text-white/80 text-sm my-2">
                    Vacaciona en más de <strong className="text-amber-300">4,300 resorts afiliados</strong>.
                  </p>

                  {/* Apartment 3D Image */}
                  <div className="my-3 flex justify-center">
                    <div className="bg-white/20 backdrop-blur-md border border-white/30 rounded-xl p-2 shadow-xl">
                      <img 
                        src="/img/rci-apartamento-3d.jpg" 
                        alt="Apartamento RCI" 
                        className="h-28 w-auto rounded-lg shadow-lg"
                      />
                      <p className="text-[10px] text-white/80 mt-1 font-medium">Apartamento tipo resort</p>
                    </div>
                  </div>

                  {/* Weeks KPI */}
                  <div className="bg-amber-500/30 backdrop-blur-md border border-amber-300/40 rounded-xl p-3 mb-3 shadow-lg">
                    <p className="text-[10px] font-semibold text-amber-100 mb-1">TUS SEMANAS PROYECTADAS</p>
                    <div className="flex items-center justify-center gap-4">
                      <div className="text-center">
                        <p className="text-3xl font-black text-white drop-shadow-lg">{rciData?.semanas || 0}</p>
                        <p className="text-[10px] text-amber-200">semanas/año</p>
                      </div>
                      <div className="text-center border-l border-amber-300/40 pl-4">
                        <p className="text-xl font-bold text-green-400 drop-shadow-lg">
                          ${rciData ? ((rciData.semanas * 3182).toLocaleString()) : '0'} - ${rciData ? ((rciData.semanas * 5182).toLocaleString()) : '0'}
                        </p>
                        <p className="text-[10px] text-amber-200">ahorro anual estimado</p>
                      </div>
                    </div>
                  </div>

                  {/* Pricing */}
                  <div className="space-y-2 mb-3">
                    <div className="bg-white/15 backdrop-blur-sm rounded-lg p-2 border border-white/20">
                      <p className="text-[10px] font-semibold text-white/70">PRECIO PÚBLICO PROMEDIO</p>
                      <p className="text-lg font-bold text-white/60 line-through">$4,000 - $6,000 USD</p>
                    </div>
                    <div className="bg-green-500/50 backdrop-blur-md p-3 rounded-xl border border-green-300/50 shadow-lg">
                      <p className="text-[10px] font-semibold text-green-100">TU PRECIO FIJO DE SOCIO</p>
                      <p className="text-3xl font-extrabold text-white drop-shadow-lg">$818 <span className="text-base font-semibold">USD</span></p>
                      <p className="text-[10px] font-semibold text-green-200 mt-1">Por semana, para 2-8 personas</p>
                    </div>
                  </div>

                  <p className="text-sm text-white/90 font-semibold flex items-center justify-center gap-2 mb-4">
                    <ShieldCheck className="h-4 w-4 text-green-400" />
                    Protegiendo tu poder vacacional.
                  </p>

                  {/* Elegant Menu Button */}
                  <Button 
                    onClick={() => openMenu('rci')}
                    className="mt-auto bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/40 
                      text-white font-semibold rounded-xl py-3 transition-all duration-300 hover:scale-[1.02]"
                  >
                    <Menu className="h-4 w-4 mr-2" />
                    Ver Herramientas
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Executive Summary Button */}
        <div className="mt-8 flex justify-center">
          <Button
            onClick={() => setShowSummary(true)}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 
              text-white font-bold px-8 py-6 rounded-2xl shadow-xl text-lg
              flex items-center gap-3 transition-all duration-300 hover:scale-105"
          >
            <FileText className="h-6 w-6" />
            Radiografía Vacacional
          </Button>
        </div>
      </main>

      {/* Footer */}
      <div className="text-center py-6">
        <div className="text-xs text-slate-400">
          <span>powered by </span>
          <span className="text-red-500 font-semibold">PURURU</span>
        </div>
      </div>

      {/* Tool Menus */}
      {activeMenu && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setActiveMenu(null)}
        >
          <Card 
            className="bg-white border-slate-200 p-6 max-w-md w-full shadow-2xl rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-center gap-3 mb-6">
              <img 
                src={
                  activeMenu === 'xcaret' ? '/img/xcaret-logo.png' :
                  activeMenu === 'x365' ? '/img/x365-logo.png' :
                  '/img/rci-logo.png'
                }
                alt="Tool logo"
                className="h-10"
              />
              <h3 className="text-xl font-bold text-slate-800">
                {activeMenu === 'xcaret' && 'Herramientas Xcaret'}
                {activeMenu === 'x365' && 'Herramientas Experience 365'}
                {activeMenu === 'rci' && 'Herramientas RCI'}
              </h3>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              {activeMenu === 'xcaret' && xcaretTools.map((tool) => (
                <div
                  key={tool.path}
                  className="aspect-square bg-white rounded-2xl border-2 border-green-200 
                    flex flex-col items-center justify-center p-4 
                    hover:shadow-lg hover:scale-105 hover:border-green-400 
                    cursor-pointer transition-all duration-200"
                  onClick={() => handleToolClick(tool.name, tool.path, tool.external)}
                >
                  <div className="relative w-3/4 h-3/4 flex items-center justify-center">
                    <img src={tool.logo} alt={tool.name} className="w-full h-full object-contain" />
                    {tool.external && (
                      <ExternalLink className="absolute top-0 right-0 h-4 w-4 text-green-500" />
                    )}
                  </div>
                  <span className="mt-2 text-xs font-semibold text-slate-700 text-center">{tool.name}</span>
                </div>
              ))}
              
              {activeMenu === 'x365' && x365Tools.map((tool) => (
                <div
                  key={tool.path}
                  className="aspect-square bg-white rounded-2xl border-2 border-fuchsia-200 
                    flex flex-col items-center justify-center p-4 
                    hover:shadow-lg hover:scale-105 hover:border-fuchsia-400 
                    cursor-pointer transition-all duration-200"
                  onClick={() => handleToolClick(tool.name, tool.path, tool.external)}
                >
                  <div className="relative w-3/4 h-3/4 flex items-center justify-center">
                    <img src={tool.logo} alt={tool.name} className="w-full h-full object-contain" />
                    {tool.external && (
                      <ExternalLink className="absolute top-0 right-0 h-4 w-4 text-fuchsia-500" />
                    )}
                  </div>
                  <span className="mt-2 text-xs font-semibold text-slate-700 text-center">{tool.name}</span>
                </div>
              ))}
              
              {activeMenu === 'rci' && rciTools.map((tool) => (
                <div
                  key={tool.path}
                  className="aspect-square bg-white rounded-2xl border-2 border-red-200 
                    flex flex-col items-center justify-center p-4 
                    hover:shadow-lg hover:scale-105 hover:border-red-400 
                    cursor-pointer transition-all duration-200"
                  onClick={() => handleToolClick(tool.name, tool.path)}
                >
                  <div className="w-3/4 h-3/4 flex items-center justify-center">
                    <img src={tool.logo} alt={tool.name} className="w-full h-full object-contain" />
                  </div>
                  <span className="mt-2 text-xs font-semibold text-slate-700 text-center">{tool.name}</span>
                </div>
              ))}
            </div>

            <Button
              variant="ghost"
              className="w-full mt-4 text-slate-500 hover:text-slate-700 hover:bg-slate-100"
              onClick={() => setActiveMenu(null)}
            >
              Cerrar
            </Button>
          </Card>
        </div>
      )}

      {/* View Mode Dialog */}
      <ViewModeDialog
        isVisible={viewModeDialog.isOpen}
        toolName={viewModeDialog.toolName}
        onSelectHub={handleSelectHub}
        onSelectNewTab={handleSelectNewTab}
        onCancel={() => setViewModeDialog({ isOpen: false, toolName: '', toolPath: '' })}
      />

      {/* Embedded Modal for Tools */}
      {embeddedModal.isOpen && (
        <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative w-full max-w-6xl h-[90vh] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col">
            
            {/* Header with prominent back button */}
            <div className="bg-gradient-to-r from-slate-800 to-slate-900 px-6 py-3 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <button 
                  onClick={closeEmbeddedModal}
                  className="flex items-center gap-2 bg-green-600 hover:bg-green-700 
                    text-white px-4 py-2 rounded-xl font-semibold transition-colors shadow-lg"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Regresar a Dashboard Mesa {mesa.numeroMesa || mesa.id}
                </button>
                <span className="text-white font-medium">{embeddedModal.toolName}</span>
              </div>
              
              <button 
                onClick={closeEmbeddedModal}
                className="text-white/80 hover:text-white p-2 rounded-lg hover:bg-white/10 text-xl font-bold"
              >
                ✕
              </button>
            </div>
            
            {/* Iframe with the tool */}
            <iframe 
              src={embeddedModal.toolPath}
              className="w-full flex-1 border-none"
              title={embeddedModal.toolName}
            />
          </div>
        </div>
      )}

      {/* Proposal Summary Modal */}
      <ProposalSummary isOpen={showSummary} onClose={() => setShowSummary(false)} />

      {/* Fullscreen Slide Modal */}
      <AnimatePresence>
        {fullscreenSlide.isOpen && (
          <motion.div 
            className="fixed inset-0 z-[200] bg-black"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onClick={() => setFullscreenSlide(prev => ({ ...prev, showActionButton: true }))}
          >
            {/* Fullscreen content based on type */}
            {fullscreenSlide.type === 'xcaret-brazalete' && (
              <div className="w-full h-full">
                <iframe 
                  src="https://beneficiosmdc.netlify.app/"
                  className="w-full h-full border-none"
                  title="El Poder de tu Brazalete"
                />
              </div>
            )}

            {fullscreenSlide.type === 'x365' && (
              <div className="w-full h-full flex items-center justify-center">
                <img 
                  src="/diapositivas/diapositiva22-x365.webp"
                  alt="Xperiences 365"
                  className="w-full h-full object-contain"
                />
              </div>
            )}

            {fullscreenSlide.type === 'rci' && (
              <div className="w-full h-full flex items-center justify-center">
                <img 
                  src="/diapositivas/diapositiva23-rci.webp"
                  alt="RCI"
                  className="w-full h-full object-contain"
                />
              </div>
            )}

            {/* Swipe up instruction */}
            {!fullscreenSlide.showActionButton && (
              <motion.div 
                className="absolute bottom-8 left-0 right-0 flex flex-col items-center text-white/60"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1 }}
              >
                <ChevronUp className="h-8 w-8 animate-bounce" />
                <p className="text-sm font-medium">Desliza hacia arriba o toca para cerrar</p>
              </motion.div>
            )}

            {/* Action Buttons - appears on swipe up */}
            <AnimatePresence>
              {fullscreenSlide.showActionButton && (
                <motion.div 
                  className="absolute bottom-8 left-0 right-0 flex justify-center gap-4"
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 50 }}
                >
                  {/* Fullscreen Toggle Button */}
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleFullscreenToggle();
                    }}
                    className={`${isFullscreen 
                      ? 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700' 
                      : 'bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700'
                    } text-white font-bold px-6 py-4 rounded-full shadow-2xl text-lg
                      flex items-center gap-3 transition-all duration-300 hover:scale-105`}
                  >
                    {isFullscreen ? (
                      <>
                        <Minimize className="h-6 w-6" />
                        Reducir
                      </>
                    ) : (
                      <>
                        <Maximize className="h-6 w-6" />
                        Pantalla Completa
                      </>
                    )}
                  </Button>

                  {/* Close Button */}
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      closeFullscreenSlide();
                    }}
                    className="bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 
                      text-white font-bold px-6 py-4 rounded-full shadow-2xl text-lg
                      flex items-center gap-3 transition-all duration-300 hover:scale-105"
                  >
                    <X className="h-6 w-6" />
                    Cerrar
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Always visible close button in corner */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                closeFullscreenSlide();
              }}
              className="absolute top-4 right-4 bg-black/50 hover:bg-black/70 text-white 
                w-12 h-12 rounded-full flex items-center justify-center transition-colors z-10"
            >
              <X className="h-6 w-6" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
