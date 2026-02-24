import { useState } from 'react';
import { BenefitCard } from './BenefitCard';
import { Modal } from '@/components/presentation/Modal';
import { ViewModeDialog } from './ViewModeDialog';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Sparkles, TrendingUp } from 'lucide-react';

const xcaretBenefits = [
  // Fila superior (4 botones)
  {
    id: 'historia-xcaret',
    title: 'Historia Xcaret',
    logo: '/assets/logos/logo-historia-xcaret.png',
    href: '/presentation',
    color: 'bg-gray-700'
  },
  {
    id: 'poder-brazalete',
    title: 'El Poder de tu Brazalete',
    logo: '/assets/logos/logo-mdc-poweredbypururu.png',
    href: '/bracelets-power',
    color: 'bg-pink-600',
    useModal: true,
    hasCustomDialog: true
  },
  {
    id: 'socio-vs-nosocio',
    title: 'Socio vs. No Socio',
    logo: '/assets/logos/logo-brazaletes-tags.png',
    href: '/socio-vs-nosocio',
    color: 'bg-blue-600',
    useModal: true
  },
  {
    id: 'membresias',
    title: 'Membresías',
    logo: '/img/brazalete_black.png',
    href: '/membresias?embed=true',
    color: 'bg-slate-800',
    useModal: true
  },
  // Fila inferior (5 botones)
  {
    id: 'history-xcaret',
    title: 'History of Xcaret',
    logo: '/assets/logos/logo-historia-xcaret.png',
    href: '/history-xcaret',
    color: 'bg-gray-700',
    badge: 'EN'
  },
  {
    id: 'flyback',
    title: 'FlyBack',
    logo: '/assets/logos/logo-flyback.png',
    href: '/flyback',
    color: 'bg-cyan-600',
    useModal: true
  },
  {
    id: 'xhare',
    title: 'XHARE',
    logo: '/assets/logos/logo-xhare.png',
    href: '/xhare',
    color: 'bg-rose-500',
    useModal: true
  },
  {
    id: 'cotizador-membresias',
    title: 'Cotizador de Membresías',
    logo: '/assets/logos/logo-cotizador-membresias.png',
    href: '/cotizador-membresias',
    color: 'bg-emerald-700',
    useModal: true
  },
  {
    id: 'worksheet',
    title: 'Worksheet',
    logo: '/assets/logos/logo-worksheet.png',
    href: '/worksheet',
    color: 'bg-rose-600',
    useModal: true
  }
];

const worldBenefits = [
  {
    id: 'rci',
    title: 'RCI',
    logo: '/assets/logos/logo-rci.png',
    href: '/rci',
    color: 'bg-red-500',
    useModal: true
  },
  {
    id: 'signature',
    title: 'Signature Selections',
    logo: '/assets/logos/logo-signature.png',
    href: '/signature',
    color: 'bg-yellow-900',
    useModal: true
  },
  {
    id: 'prime',
    title: 'Prime Vacations',
    logo: '/assets/logos/logo-prime.png',
    href: 'https://primevacationsmdc.com.mx/',
    color: 'bg-purple-600',
    isExternal: true
  },
  {
    id: 'x365',
    title: 'Xperience 365',
    logo: '/assets/logos/logo-xperience365.png',
    href: '/x365',
    color: 'bg-pink-500',
    useModal: true
  }
];

export const BenefitsSection = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalSrc, setModalSrc] = useState('');
  const [viewModeDialogOpen, setViewModeDialogOpen] = useState(false);
  const [pendingBenefit, setPendingBenefit] = useState<{ name: string; href: string } | null>(null);
  const [braceletsDialogOpen, setBraceletsDialogOpen] = useState(false);

  const handleBenefitClick = (title: string, href: string, hasCustomDialog?: boolean) => {
    // Si es el botón del poder del brazalete, abrir directamente el modal con la diapositiva
    if (hasCustomDialog) {
      const embedSrc = href.includes('?') ? `${href}&embed=1` : `${href}?embed=1`;
      setModalSrc(embedSrc);
      setModalOpen(true);
      return;
    }
    
    // Mostrar diálogo de confirmación normal
    setPendingBenefit({ name: title, href });
    setViewModeDialogOpen(true);
  };

  const handleSelectHub = () => {
    if (!pendingBenefit) return;
    
    const embedSrc = pendingBenefit.href.includes('?') ? `${pendingBenefit.href}&embed=1` : `${pendingBenefit.href}?embed=1`;
    setModalSrc(embedSrc);
    setModalOpen(true);
    
    // Limpiar estado
    setViewModeDialogOpen(false);
    setPendingBenefit(null);
  };

  const handleSelectNewTab = () => {
    if (!pendingBenefit) return;
    
    // Remover parámetro embed si existe para versión completa
    const fullUrl = pendingBenefit.href.replace('?embed=true', '').replace('&embed=true', '').replace('?embed=1', '').replace('&embed=1', '');
    window.open(fullUrl, '_blank');
    
    // Limpiar estado
    setViewModeDialogOpen(false);
    setPendingBenefit(null);
  };

  const handleCancelDialog = () => {
    setViewModeDialogOpen(false);
    setPendingBenefit(null);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setModalSrc('');
  };

  const handleCloseBraceletsDialog = () => {
    setBraceletsDialogOpen(false);
  };

  const handleViewBenefits = () => {
    setBraceletsDialogOpen(false);
    setModalSrc('https://beneficiosmdc.netlify.app/');
    setModalOpen(true);
  };

  const handleViewCharts = () => {
    setBraceletsDialogOpen(false);
    setModalSrc('https://grficabeneficiosmdc.netlify.app/');
    setModalOpen(true);
  };

  return (
    <>
      {/* SECCIÓN: BENEFICIOS EN HOTELES XCARET */}
      <section className="bg-white/50 backdrop-blur-sm rounded-2xl p-6 shadow-lg">
        <div className="flex flex-col md:flex-row items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-slate-800 mb-4 md:mb-0">
            Beneficios en Hoteles Xcaret
          </h2>
          <div className="flex items-center gap-4 opacity-70">
            <img 
              src="/assets/logos/logo-hotel-mexico.png" 
              alt="Hotel Xcaret México" 
              className="h-10"
            />
            <img 
              src="/assets/logos/logo-hotel-arte.png" 
              alt="Hotel Xcaret Arte" 
              className="h-10"
            />
            <img 
              src="/assets/logos/logo-casa-de-la-playa.png" 
              alt="La Casa de la Playa" 
              className="h-10"
            />
          </div>
        </div>
        {/* Primera fila: 4 botones */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          {xcaretBenefits.slice(0, 4).map((benefit) => (
            <BenefitCard 
              key={benefit.id} 
              {...benefit} 
              onModalOpen={benefit.useModal ? () => handleBenefitClick(benefit.title, benefit.href, (benefit as any).hasCustomDialog) : undefined}
            />
          ))}
        </div>
        {/* Segunda fila: 5 botones */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {xcaretBenefits.slice(4).map((benefit) => (
            <BenefitCard 
              key={benefit.id} 
              {...benefit} 
              onModalOpen={benefit.useModal ? () => handleBenefitClick(benefit.title, benefit.href, (benefit as any).hasCustomDialog) : undefined}
            />
          ))}
        </div>
      </section>

      {/* SECCIÓN: BENEFICIOS POR EL MUNDO */}
      <section>
        <h2 className="text-2xl font-bold text-slate-800 mb-6 text-center">
          Beneficios por el Mundo
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {worldBenefits.map((benefit) => (
            <BenefitCard 
              key={benefit.id} 
              {...benefit} 
              onModalOpen={benefit.useModal ? () => handleBenefitClick(benefit.title, benefit.href) : undefined}
            />
          ))}
        </div>
      </section>

      {/* Diálogo de selección de modo */}
      <ViewModeDialog
        isVisible={viewModeDialogOpen}
        toolName={pendingBenefit?.name || ''}
        onSelectHub={handleSelectHub}
        onSelectNewTab={handleSelectNewTab}
        onCancel={handleCancelDialog}
      />

      {/* Modal para herramientas embebidas */}
      <Modal 
        isVisible={modalOpen} 
        src={modalSrc} 
        onClose={handleCloseModal} 
      />

      {/* Diálogo aspiracional para el poder del brazalete */}
      <Dialog open={braceletsDialogOpen} onOpenChange={setBraceletsDialogOpen}>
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
    </>
  );
};