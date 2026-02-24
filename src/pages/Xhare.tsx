import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight, ChevronLeft } from 'lucide-react';
import { saveToolData, loadToolData, getMesaIdFromContext, getMesaStorageKey } from '@/utils/mesaStorage';

type XharePage = 'inicio' | 'calculadora' | 'reglas';

interface MesaContext {
  mesaId: string;
  internalId: number;
  returnTo?: string;
  nombreFamilia?: string;
}

export const Xhare = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentPage, setCurrentPage] = useState<XharePage>('inicio');
  const [hospedados, setHospedados] = useState(5);
  const [totalNoches, setTotalNoches] = useState(0);
  const [valorTotal, setValorTotal] = useState(0);
  const [nombres, setNombres] = useState<string>('');
  const [mesaContext, setMesaContext] = useState<MesaContext | null>(null);

  // Determinar si estamos en modo embed (desde presentación)
  const isEmbedMode = location.pathname === '/xhare' && !location.search.includes('dashboard=true');

  // Cargar contexto de mesa desde localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('closer_mesa_context');
      if (stored) {
        setMesaContext(JSON.parse(stored));
      }
    } catch (e) {
      console.log('No se pudo cargar contexto de mesa');
    }
  }, []);

  useEffect(() => {
    // Cargar datos del survey si están disponibles
    try {
      const savedState = localStorage.getItem('surveyData');
      if (savedState) {
        const clientData = JSON.parse(savedState);
        
        // Obtener nombres para personalización
        const partyNames = (clientData.party || []).map((p: any) => p.nombre.split(' ')[0]).filter((name: string) => name).slice(0, 2);
        if (partyNames.length > 0) {
          setNombres(partyNames.join(' y '));
        }
      }
    } catch (e) {
      console.log('No se pudo cargar datos del survey');
    }

    calcularImpacto();
  }, [hospedados]);

  const calcularImpacto = () => {
    const conversionRate = 0.60;
    const socios = hospedados === 0 ? 0 : Math.ceil(hospedados * conversionRate);
    const noches = hospedados + (socios * 3);
    const valor = noches * 1000;
    
    setTotalNoches(noches);
    setValorTotal(valor);
  };

  const handleAddToProposal = async () => {
    try {
      const xhareData = {
        producto: 'XHARE',
        detalle: `${totalNoches} noches de recompensa`,
        ahorro: valorTotal,
        hospedados: hospedados,
        totalNoches: totalNoches,
        valorTotal: valorTotal,
        socios_estimados: Math.ceil(hospedados * 0.60)
      };

      // Guardar en localStorage con prefijo de mesa si aplica
      const mesaId = getMesaIdFromContext();
      const proposalKey = getMesaStorageKey('proposal', mesaId);
      let proposal = JSON.parse(localStorage.getItem(proposalKey) || '[]');
      const existingIndex = proposal.findIndex((item: any) => item.producto === 'XHARE');
      if (existingIndex > -1) {
        proposal[existingIndex] = xhareData;
      } else {
        proposal.push(xhareData);
      }
      localStorage.setItem(proposalKey, JSON.stringify(proposal));

      // Guardar en Supabase
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { error } = await supabase
          .from('tool_visits')
          .upsert({
            tool_id: 'xhare',
            user_id: user.id
          });

        if (error) {
          console.error('Error saving to Supabase:', error);
        }
      }

      // Feedback visual
      const button = document.getElementById('add-to-proposal-btn');
      if (button) {
        button.textContent = '¡Añadido!';
        button.className = button.className.replace('bg-pink-600', 'bg-green-500');
        setTimeout(() => {
          button.textContent = 'Añadir a la Propuesta';
          button.className = button.className.replace('bg-green-500', 'bg-pink-600');
        }, 2000);
      }
    } catch (error) {
      console.error('Error al guardar en propuesta:', error);
    }
  };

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

  const pages: XharePage[] = ['inicio', 'calculadora', 'reglas'];
  const currentIndex = pages.indexOf(currentPage);

  const formatCurrency = (num: number) => {
    return num.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  };

  const renderInicio = () => (
    <section className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <div className="flex flex-col gap-6 text-center md:text-left">
            <h1 className="text-4xl font-bold tracking-tight text-neutral-900 sm:text-5xl lg:text-6xl">
              {nombres ? `Hola, ${nombres}. ` : ''}Invita. Ellos disfrutan. <span className="text-pink-600">Tú ganas noches.</span>
            </h1>
            <p className="max-w-2xl text-lg text-neutral-600 mx-auto md:mx-0">
              Comparte tu pase XHARE con familia y amigos. Cuando se hospedan o se vuelven socios, tú recibes noches de recompensa en Hoteles Xcaret.
            </p>
            <div className="flex items-center gap-4 justify-center md:justify-start">
              <a
                href="https://www.mexicodestinationclub.com/es/programa-xhare/"
                target="_blank"
                rel="noopener"
                className="rounded-full bg-pink-600 px-6 py-3 font-semibold text-white shadow-lg hover:bg-pink-700 hover:scale-105 transform"
              >
                Generar tu pase
              </a>
              <button
                onClick={() => setCurrentPage('calculadora')}
                className="rounded-full border border-neutral-300 px-6 py-3 font-semibold text-neutral-800 hover:bg-neutral-100 hover:border-neutral-400"
              >
                Ver calculadora
              </button>
            </div>
          </div>
          <figure>
            <img
              src="/img/xhare-hero.jpg"
              alt="Experiencia Xcaret — foto destacada"
              className="aspect-[4/3] w-full rounded-3xl object-cover shadow-2xl ring-1 ring-black/10"
            />
          </figure>
        </div>
      </div>

      {/* Dos formas de ganar */}
      <section className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h2 className="text-3xl font-bold sm:text-4xl">Dos formas de ganar</h2>
        <p className="mt-4 text-lg text-neutral-600">Tus recompensas se basan en las acciones de tus referidos.</p>
        <div className="mt-12 grid gap-8 sm:grid-cols-2">
          <div className="rounded-2xl border p-8 shadow-sm">
            <div className="mb-2 text-sm font-semibold text-neutral-500">Cuando tu referido</div>
            <div className="text-2xl font-bold">Se hospeda</div>
            <div className="mt-3 text-6xl font-extrabold text-pink-600">1 noche</div>
            <div className="text-neutral-500">de recompensa gratis</div>
          </div>
          <div className="rounded-2xl border p-8 shadow-sm">
            <div className="mb-2 text-sm font-semibold text-neutral-500">Cuando tu referido</div>
            <div className="text-2xl font-bold">Se vuelve socio</div>
            <div className="mt-3 text-6xl font-extrabold text-pink-600">3 noches</div>
            <div className="text-neutral-500">de recompensa gratis</div>
          </div>
        </div>
      </section>
    </section>
  );

  const renderCalculadora = () => {
    const socios = hospedados === 0 ? 0 : Math.ceil(hospedados * 0.60);
    
    return (
      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="mb-8">
          <h2 className="text-3xl font-bold">Calcula tu Impacto XHARE</h2>
          <p className="mt-2 max-w-2xl text-neutral-700">
            Ajusta el número de referidos que se hospedan y descubre cuántas noches podrías ganar. 
            Estimamos que un <strong>60% de ellos se convertirán en socios</strong>, ¡maximizando tus recompensas!
          </p>
        </div>
        
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="rounded-2xl border p-6 shadow-sm">
            <label className="mb-2 text-sm font-semibold text-neutral-500">
              ¿Cuántos referidos se hospedarán?
            </label>
            <div className="mb-3 flex items-center gap-3">
              <input
                type="range"
                min="0"
                max="50"
                value={hospedados}
                onChange={(e) => setHospedados(parseInt(e.target.value))}
                className="w-full"
              />
              <input
                type="number"
                min="0"
                max="50"
                value={hospedados}
                onChange={(e) => setHospedados(parseInt(e.target.value) || 0)}
                className="w-24 rounded-xl border px-3 py-2 text-center"
              />
            </div>
            <p className="text-sm text-neutral-600">Ganas <strong>1 noche</strong> por cada uno.</p>
          </div>
          
          <div className="rounded-2xl border bg-neutral-50 p-6">
            <div className="mb-2 text-sm font-semibold text-neutral-500">Nuevos socios (60% estimado)</div>
            <div className="mb-3 flex items-center gap-3">
              <div className="text-2xl font-bold text-neutral-800">{socios}</div>
              <div className="text-sm text-neutral-600">socios</div>
            </div>
            <p className="text-sm text-neutral-600">Ganas <strong>3 noches</strong> por cada nuevo socio.</p>
          </div>
        </div>
        
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          <div className="rounded-2xl border-2 border-pink-600 bg-pink-50 p-8 shadow-lg">
            <div className="text-sm font-semibold text-pink-800">Total de noches de regalo</div>
            <div className="mt-2 text-6xl font-extrabold text-pink-600">{totalNoches}</div>
            <div className="mt-2 text-sm text-pink-700">
              = {hospedados} (hospedados) + {socios}×3 (socios)
            </div>
          </div>
          
          <div className="rounded-2xl border p-8 shadow-sm">
            <div className="text-sm font-semibold text-neutral-500">Valor aproximado de tus noches</div>
            <div className="mt-2 text-5xl font-extrabold text-neutral-800">
              {formatCurrency(valorTotal)} <span className="text-lg font-semibold text-neutral-500">USD</span>
            </div>
            <div className="mt-2 text-sm text-neutral-600">
              Cálculo: {totalNoches} noches × {formatCurrency(1000)} (tarifa pública)
            </div>
          </div>
        </div>
        
        <div className="mt-10 text-center">
          <button
            id="add-to-proposal-btn"
            onClick={handleAddToProposal}
            className="rounded-full bg-pink-600 px-8 py-3 font-semibold text-white shadow-lg hover:bg-pink-700 transform hover:scale-105"
          >
            Añadir a la Propuesta
          </button>
        </div>
      </section>
    );
  };

  const renderReglas = () => (
    <section className="mx-auto max-w-2xl px-4 py-20">
      <h2 className="mb-8 text-center text-3xl font-bold">Reglas Claras</h2>
      <ul className="space-y-4 text-neutral-700">
        <li className="flex items-start gap-4">
          <span className="mt-1 flex h-6 w-6 flex-none items-center justify-center rounded-full bg-pink-600 text-sm font-bold text-white">1</span>
          <span>
            <strong>Solo para referidos nuevos:</strong> El programa aplica únicamente a personas que no hayan sido socios o referidos anteriormente.
          </span>
        </li>
        <li className="flex items-start gap-4">
          <span className="mt-1 flex h-6 w-6 flex-none items-center justify-center rounded-full bg-pink-600 text-sm font-bold text-white">2</span>
          <span>
            <strong>Estancia completada:</strong> La recompensa se genera únicamente después de que el referido haya completado su estancia en el hotel.
          </span>
        </li>
        <li className="flex items-start gap-4">
          <span className="mt-1 flex h-6 w-6 flex-none items-center justify-center rounded-full bg-pink-600 text-sm font-bold text-white">3</span>
          <span>
            <strong>Asistencia a la presentación:</strong> Es un requisito indispensable que el referido asista a la presentación de ventas del club durante su estancia.
          </span>
        </li>
        <li className="flex items-start gap-4">
          <span className="mt-1 flex h-6 w-6 flex-none items-center justify-center rounded-full bg-pink-600 text-sm font-bold text-white">4</span>
          <span>
            <strong>Este beneficio aplica solo para los titulares.</strong>
          </span>
        </li>
      </ul>
      
      {!isEmbedMode && (
        <div className="mt-12 text-center">
          <Button
            onClick={handleBackToMesa}
            variant="outline"
            className="inline-flex items-center gap-2"
          >
            <ChevronLeft className="h-4 w-4" />
            {mesaContext?.returnTo === 'dashboard-unificado'
              ? `Dashboard Mesa ${mesaContext.mesaId}`
              : mesaContext?.mesaId 
                ? `Volver a Mesa ${mesaContext.mesaId}` 
                : 'Volver al Dashboard'}
          </Button>
        </div>
      )}
    </section>
  );

  return (
    <div className="min-h-screen bg-white text-neutral-900">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b bg-white/90 backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <img src="/assets/logos/logo-xhare.png" alt="XHARE Logo" className="h-9 w-auto" />
            <span className="hidden sm:inline text-sm font-semibold tracking-wide text-pink-600">
              XHARE — Programa de Referidos
            </span>
          </div>
          <nav className="flex items-center gap-4 text-sm">
            <button
              onClick={() => setCurrentPage('inicio')}
              className={`${currentPage === 'inicio' ? 'font-semibold text-pink-600' : 'text-neutral-500 hover:text-neutral-900'}`}
            >
              Inicio
            </button>
            <button
              onClick={() => setCurrentPage('calculadora')}
              className={`${currentPage === 'calculadora' ? 'font-semibold text-pink-600' : 'text-neutral-500 hover:text-neutral-900'}`}
            >
              Calculadora
            </button>
            <button
              onClick={() => setCurrentPage('reglas')}
              className={`${currentPage === 'reglas' ? 'font-semibold text-pink-600' : 'text-neutral-500 hover:text-neutral-900'}`}
            >
              Reglas
            </button>
            <a
              href="https://www.mexicodestinationclub.com/es/programa-xhare/"
              target="_blank"
              rel="noopener"
              className="rounded-full bg-pink-600 px-4 py-2 font-semibold text-white hover:bg-pink-700 shadow-sm"
            >
              Generar pase
            </a>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="pb-24">
        {currentPage === 'inicio' && renderInicio()}
        {currentPage === 'calculadora' && renderCalculadora()}
        {currentPage === 'reglas' && renderReglas()}
      </main>

      {/* Navigation - Solo mostrar en embed mode */}
      {isEmbedMode && (
        <div className="fixed bottom-0 left-0 right-0 z-30">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between py-4">
              <Button
                onClick={() => {
                  const newIndex = Math.max(0, currentIndex - 1);
                  setCurrentPage(pages[newIndex]);
                }}
                disabled={currentIndex <= 0}
                variant="outline"
                className="flex items-center gap-2 rounded-full bg-white/80 backdrop-blur-lg shadow-lg ring-1 ring-black/10 hover:bg-white"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Anterior</span>
              </Button>
              
              <Button
                onClick={() => {
                  const newIndex = Math.min(pages.length - 1, currentIndex + 1);
                  setCurrentPage(pages[newIndex]);
                }}
                disabled={currentIndex >= pages.length - 1}
                variant="outline"
                className="flex items-center gap-2 rounded-full bg-white/80 backdrop-blur-lg shadow-lg ring-1 ring-black/10 hover:bg-white"
              >
                <span className="hidden sm:inline">Siguiente</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t bg-neutral-50">
        <div className="mx-auto max-w-7xl px-4 py-6 text-center text-xs text-neutral-500 sm:px-6 lg:px-8">
          © {new Date().getFullYear()} Mexico Destination Club — XHARE
        </div>
      </footer>
    </div>
  );
};