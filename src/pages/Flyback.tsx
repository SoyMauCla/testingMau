import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight, ChevronLeft } from 'lucide-react';
import { getMesaIdFromContext, getMesaStorageKey } from '@/utils/mesaStorage';

interface MesaContext {
  mesaId: string;
  internalId: number;
  returnTo?: string;
  nombreFamilia?: string;
}

type FlybackPage = 'home' | 'impacto' | 'reglas';

export default function Flyback() {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState<FlybackPage>('home');
  const [mesaContext, setMesaContext] = useState<MesaContext | null>(null);

  useEffect(() => {
    document.title = 'FlyBack — Tu viaje te devuelve dinero';
    
    // Cargar contexto de mesa desde localStorage
    try {
      const stored = localStorage.getItem('closer_mesa_context');
      if (stored) {
        setMesaContext(JSON.parse(stored));
      }
    } catch (e) {
      console.log('No se pudo cargar contexto de mesa');
    }
  }, []);

  const handleBackToMesa = () => {
    if (mesaContext?.returnTo === 'dashboard-unificado' && mesaContext?.internalId) {
      sessionStorage.setItem('restore_mesa_activa', mesaContext.internalId.toString());
      sessionStorage.setItem('restore_to_dashboard_unificado', 'true');
      navigate('/closer');
    } else if (mesaContext?.internalId) {
      sessionStorage.setItem('restore_mesa_activa', mesaContext.internalId.toString());
      navigate('/closer');
    } else {
      navigate('/dashboard');
    }
  };

  const handleAddToProposal = () => {
    // Usar prefijo de mesa si aplica
    const mesaId = getMesaIdFromContext();
    const proposalKey = getMesaStorageKey('proposal', mesaId);
    let proposal = JSON.parse(localStorage.getItem(proposalKey) || '[]');
    
    const flybackItem = {
      id: 'flyback_' + Date.now(),
      producto: 'FlyBack',
      detalle: '$5,000 USD en 10 años',
      ahorro: 5000
    };

    const existingIndex = proposal.findIndex((item: any) => item.producto === 'FlyBack');
    if (existingIndex === -1) {
      proposal.push(flybackItem);
      localStorage.setItem(proposalKey, JSON.stringify(proposal));
    }

    // Feedback visual
    const button = document.getElementById('add-to-proposal-btn');
    if (button) {
      button.textContent = '¡Añadido!';
      button.classList.remove('bg-cyan-600');
      button.classList.add('bg-green-500');
      setTimeout(() => {
        button.textContent = 'Añadir a la Propuesta';
        button.classList.remove('bg-green-500');
        button.classList.add('bg-cyan-600');
      }, 2000);
    }
  };

  const pages: FlybackPage[] = ['home', 'impacto', 'reglas'];
  const currentIndex = pages.indexOf(currentPage);

  const navigateTo = (direction: 'prev' | 'next') => {
    const newIndex = direction === 'prev' 
      ? Math.max(0, currentIndex - 1)
      : Math.min(pages.length - 1, currentIndex + 1);
    setCurrentPage(pages[newIndex]);
  };

  const renderHome = () => (
    <section className="bg-white">
      <div className="mx-auto max-w-4xl px-4 py-20 text-center sm:py-24 lg:px-8 relative">
        {/* Botón de Regreso */}
        <Button
          variant="ghost"
          onClick={handleBackToMesa}
          className="absolute top-6 left-6 text-slate-500 hover:text-slate-800"
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          {mesaContext?.returnTo === 'dashboard-unificado'
            ? `Dashboard Mesa ${mesaContext.mesaId}`
            : mesaContext?.mesaId 
              ? `Volver a Mesa ${mesaContext.mesaId}` 
              : 'Volver al Dashboard'}
        </Button>

        <img src="/img/flyback-logo.png" alt="FlyBack Logo" className="mx-auto h-24 w-auto sm:h-32" />
        <h1 className="mt-8 text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
          Recibe <span className="text-cyan-600">$500 USD</span> por volar a Cancún o Tulum.
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-base text-neutral-600 sm:text-lg">
          No son cupones, es una <strong>transferencia bancaria a tu cuenta registrada</strong>, una vez al año.
        </p>
        <div className="mt-10">
          <button 
            onClick={() => setCurrentPage('impacto')}
            className="rounded-full bg-cyan-600 px-8 py-3 font-semibold text-white shadow-lg hover:bg-cyan-700 transform hover:scale-105 transition-all"
          >
            Mira tu impacto
          </button>
        </div>
        <p className="mt-12 text-xs text-neutral-500">*Se requiere una cuota única de activación de $1,353.72 USD por certificado.</p>
      </div>
    </section>
  );

  const renderImpacto = () => (
    <section className="relative bg-neutral-100 overflow-hidden py-20">
      <div className="mx-auto max-w-7xl px-4">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">Tu beneficio se traduce en experiencias.</h2>
          <div className="mt-6 max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-3 bg-gradient-to-r from-green-50 via-emerald-50 to-green-50 px-8 py-4 rounded-2xl shadow-lg border-2 border-green-200">
              <span className="text-5xl">💰</span>
              <div className="text-left">
                <p className="text-4xl font-black text-green-600 leading-tight">$500 USD al año</p>
                <p className="text-sm font-semibold text-green-700">por los próximos 10 años</p>
              </div>
              <span className="text-5xl">✨</span>
            </div>
            <p className="mt-4 text-base text-neutral-600 italic">Tus experiencias se sienten aún mejor cuando el dinero regresa a tu bolsillo.</p>
          </div>
        </div>
        
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="grid grid-cols-2 gap-4">
            <img src="/img/flyback-impacto-1.jpg" alt="Vista cenital de un cenote" className="col-span-2 aspect-[16/9] w-full object-cover rounded-2xl shadow-lg transform hover:scale-105 transition-transform duration-300" />
            <img src="/img/flyback-impacto-2.jpg" alt="Pareja en una cueva" className="aspect-square w-full object-cover rounded-2xl shadow-lg transform hover:scale-105 transition-transform duration-300" />
            <img src="/img/flyback-impacto-3.jpg" alt="Familia en una piscina natural" className="aspect-square w-full object-cover rounded-2xl shadow-lg transform hover:scale-105 transition-transform duration-300" />
          </div>
          <div className="text-center lg:text-left">
            <div className="inline-block bg-white p-8 rounded-2xl shadow-xl">
              <p className="text-base font-semibold text-cyan-800">CADA AÑO RECIBES</p>
              <p className="my-2 text-7xl font-extrabold text-cyan-600">$500</p>
              <p className="text-base text-neutral-600">Para esa cena especial, un tour extra o simplemente para ahorrar.</p>
            </div>
            <div className="mt-8 inline-block">
              <p className="text-base font-semibold text-neutral-500">GRAN TOTAL EN 10 AÑOS</p>
              <p className="my-2 text-7xl font-extrabold text-neutral-800">$5,000</p>
              <p className="text-base text-neutral-600">Es el dinero que vuelve a tu bolsillo para que sigas viajando.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );

  const renderReglas = () => (
    <section className="flex flex-col lg:flex-row min-h-[85vh] relative">
      {/* Botón de Regreso */}
      <Button
        variant="ghost"
        onClick={handleBackToMesa}
        className="absolute top-6 left-6 z-10 bg-white/50 backdrop-blur-sm text-slate-700 hover:text-slate-900 hover:bg-white"
      >
        <ChevronLeft className="h-4 w-4 mr-1" />
        {mesaContext?.returnTo === 'dashboard-unificado'
          ? `Dashboard Mesa ${mesaContext.mesaId}`
          : mesaContext?.mesaId 
            ? `Volver a Mesa ${mesaContext.mesaId}` 
            : 'Volver al Dashboard'}
      </Button>

      <div className="w-full lg:w-1/2 bg-cover bg-center min-h-[40vh] lg:min-h-0" style={{ backgroundImage: "url('/img/flyback-reglas.jpg')" }} />
      <div className="w-full lg:w-1/2 bg-white flex items-center">
        <div className="p-8 lg:p-12">
          <h2 className="mb-8 text-3xl font-bold text-neutral-900">Cómo Funciona y Reglas Claras</h2>
          <div className="mb-10">
            <h3 className="font-semibold text-lg text-cyan-600 mb-4">Sigue estos 3 pasos:</h3>
            <ol className="space-y-4">
              <li className="flex items-start gap-3">
                <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-cyan-500 text-white font-bold text-sm">1</span>
                <p className="text-sm text-neutral-700"><strong>Activa y Viaja:</strong> Vuela a Cancún (CUN) o Tulum (TQO) y hospédate al menos 2 noches en Hoteles Xcaret.</p>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-cyan-500 text-white font-bold text-sm">2</span>
                <p className="text-sm text-neutral-700"><strong>Envía tus Pases de Abordar:</strong> Junto con la confirmación de tu estancia en el hotel.</p>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-cyan-500 text-white font-bold text-sm">3</span>
                <p className="text-sm text-neutral-700"><strong>Recibe tu Dinero:</strong> Obtén una transferencia de $500 USD a tu cuenta bancaria registrada.</p>
              </li>
            </ol>
          </div>
          <div>
            <h3 className="font-semibold text-lg text-neutral-800 mb-4">A tomar en cuenta:</h3>
            <ul className="space-y-2 text-xs text-neutral-600">
              <li className="flex items-start gap-2">
                <span className="text-cyan-500 mt-0.5">✓</span>
                <span>Beneficio de $500 USD por certificado, una vez al año, durante 10 años.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-cyan-500 mt-0.5">✓</span>
                <span>El reembolso es una transferencia bancaria, no es crédito de viaje ni cupón.</span>
              </li>
            </ul>
          </div>
          <div className="mt-10">
            <button 
              id="add-to-proposal-btn"
              onClick={handleAddToProposal}
              className="w-full block text-center rounded-full bg-cyan-600 px-8 py-3 font-semibold text-white shadow-lg hover:bg-cyan-700 transform hover:scale-105 transition-all"
            >
              Añadir a la Propuesta
            </button>
          </div>
        </div>
      </div>
    </section>
  );

  return (
    <div className="min-h-screen bg-white text-neutral-900">
      <main className="pb-24">
        {currentPage === 'home' && renderHome()}
        {currentPage === 'impacto' && renderImpacto()}
        {currentPage === 'reglas' && renderReglas()}
      </main>

      {/* Navegación Fija Inferior */}
      <div className="fixed bottom-0 left-0 right-0 z-30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between py-4">
            <Button
              onClick={() => navigateTo('prev')}
              disabled={currentIndex <= 0}
              variant="outline"
              className={`flex items-center gap-2 rounded-full bg-white/80 backdrop-blur-lg shadow-lg ring-1 ring-black/10 hover:bg-white ${currentIndex <= 0 ? 'opacity-0 pointer-events-none' : ''}`}
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Anterior</span>
            </Button>
            <Button
              onClick={() => navigateTo('next')}
              disabled={currentIndex >= pages.length - 1}
              variant="outline"
              className={`flex items-center gap-2 rounded-full bg-white/80 backdrop-blur-lg shadow-lg ring-1 ring-black/10 hover:bg-white ${currentIndex >= pages.length - 1 ? 'opacity-0 pointer-events-none' : ''}`}
            >
              <span className="hidden sm:inline">Siguiente</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t">
        <div className="mx-auto max-w-7xl px-4 py-4 text-center text-xs text-neutral-500">
          © {new Date().getFullYear()} Mexico Destination Club — FlyBack
        </div>
      </footer>
    </div>
  );
}
