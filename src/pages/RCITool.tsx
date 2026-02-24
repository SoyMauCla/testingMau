import React, { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { saveToolData, loadToolData, getMesaIdFromContext } from '@/utils/mesaStorage';

const RCITool = () => {
  const navigate = useNavigate();
  const [semanas, setSemanas] = useState(1);
  const [showCalculator, setShowCalculator] = useState(false);
  const [showTupModal, setShowTupModal] = useState(false);
  const [added, setAdded] = useState(false);
  
  const ahorroPorSemana = 3182; // 4000 - 818
  const ahorroTotal = semanas * ahorroPorSemana;
  
  // Detect mesa context for back navigation
  const [mesaContext, setMesaContext] = useState<{ internalId: number; nombreMesa: string } | null>(null);
  
  useEffect(() => {
    try {
      const context = localStorage.getItem('closer_mesa_context');
      if (context) {
        setMesaContext(JSON.parse(context));
      }
    } catch {
      // No context
    }
  }, []);

  const formatCurrency = (num: number) => '$' + num.toLocaleString('en-US');

  const getExplicacion = () => {
    if (semanas === 1) {
      return `Ahorro base: ${formatCurrency(4000)} - ${formatCurrency(818)} = ${formatCurrency(ahorroPorSemana)}`;
    }
    return `Ahorro por semana (${formatCurrency(ahorroPorSemana)}) x ${semanas} semanas = ${formatCurrency(ahorroTotal)}`;
  };

  const handleAddToProposal = () => {
    // Get current proposal using mesa-aware helper
    let proposal = loadToolData<any[]>('proposal') || [];

    // Find and replace or add RCI item
    const existingIndex = proposal.findIndex((item: any) => item.producto === 'RCI');
    const rciItem = {
      id: 'rci',
      producto: 'RCI',
      detalle: `${semanas} semana(s)`,
      ahorro: ahorroTotal
    };

    if (existingIndex >= 0) {
      proposal[existingIndex] = rciItem;
    } else {
      proposal.push(rciItem);
    }
    saveToolData('proposal', proposal);

    // Save summary data using mesa-aware helper
    const summaryData = {
      semanas: semanas,
      precioPublico: 4000,
      precioSocio: 818,
      totalNoSocio: semanas * 4000,
      totalSocio: semanas * 818,
      ahorro: ahorroTotal
    };
    saveToolData('mdc_summary_rci', summaryData);

    // Show feedback
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleBack = () => {
    if (mesaContext) {
      // Return to mesa dashboard
      sessionStorage.setItem('restore_mesa_activa', String(mesaContext.internalId));
      sessionStorage.setItem('restore_to_dashboard_unificado', 'true');
      navigate('/closer');
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <div 
      className="min-h-screen bg-cover bg-center"
      style={{ backgroundImage: "url('/img/rci-experiencia.jpg')" }}
    >
      <div className="min-h-screen w-full bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
        <main className="w-full max-w-7xl bg-white/80 backdrop-blur-xl p-6 sm:p-8 rounded-3xl shadow-2xl ring-1 ring-black/10 relative">
          
          {/* Back Button */}
          <Button
            variant="ghost"
            onClick={handleBack}
            className="absolute top-4 left-4 flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            {mesaContext ? `Dashboard Mesa ${mesaContext.internalId}` : 'Volver al Dashboard'}
          </Button>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-10">
            
            {/* Column 1: Social Proof */}
            <div className="flex flex-col space-y-4 text-center p-4 rounded-2xl bg-white/50">
              <img src="/img/rci-logo.png" alt="RCI Logo" className="mx-auto h-12 w-auto" />
              <div>
                <h2 className="text-xl font-bold text-neutral-800">4,300 Resorts Afiliados</h2>
                <p className="text-sm text-neutral-600">En más de 100 países</p>
              </div>
              <div className="flex-grow flex items-center justify-center">
                <img src="/img/rci-logos-marcas.png" alt="Galería de logos de marcas afiliadas" className="w-full max-w-[280px]" />
              </div>
              <button 
                onClick={() => setShowTupModal(true)}
                className="text-xs font-semibold text-red-500 hover:text-red-700"
              >
                ¿Qué es el Poder de Intercambio (TUP)?
              </button>
            </div>

            {/* Column 2: The Offer */}
            <div className="bg-red-500 text-white p-6 rounded-2xl flex flex-col items-center text-center shadow-lg">
              <h3 className="text-lg font-bold uppercase border-b-2 pb-2 mb-4">Hospedaje 5 Estrellas</h3>
              <div className="space-y-1">
                <p className="text-2xl font-bold">7 NOCHES / 8 DÍAS</p>
                <p className="text-base font-semibold">2 A 8 PERSONAS</p>
              </div>
              <div className="my-4 flex-grow flex items-center">
                <img src="/img/rci-apartamento.jpg" alt="Plano de un apartamento de lujo" className="w-full max-w-xs" />
              </div>
              <p className="text-xl font-bold tracking-wide">"Tu Casa en un Resort"</p>
            </div>

            {/* Column 3: Savings and Calculator */}
            <div className="flex flex-col space-y-4 text-center p-4 rounded-2xl bg-white/50">
              <div>
                <p className="text-xs font-semibold text-neutral-500">PRECIO PÚBLICO</p>
                <p className="text-xl font-bold text-neutral-800 line-through">$4,000 - $6,000 USD</p>
              </div>
              <div className="bg-red-100 p-3 rounded-lg">
                <p className="text-xs font-semibold text-red-800">TU PRECIO POR SEMANA</p>
                <p className="text-3xl font-extrabold text-red-600">$818 <span className="text-base font-semibold">USD</span></p>
              </div>

              <div className="bg-white/80 p-3 rounded-lg">
                {!showCalculator ? (
                  <button
                    onClick={() => setShowCalculator(true)}
                    className="w-full text-center rounded-lg bg-neutral-200 px-4 py-3 font-semibold text-neutral-700 hover:bg-neutral-300 transition-all"
                  >
                    Calcular mi Ahorro Acumulado
                  </button>
                ) : (
                  <div className="space-y-3">
                    <label className="block text-xs font-semibold text-neutral-800">
                      Elige las semanas a usar:
                    </label>
                    <div className="flex items-center gap-2 mt-1">
                      <input
                        type="range"
                        min="1"
                        max="10"
                        value={semanas}
                        onChange={(e) => setSemanas(parseInt(e.target.value))}
                        className="w-full accent-red-500"
                      />
                      <span className="text-base font-bold text-red-500 w-8 text-center">{semanas}</span>
                      <span className="text-xs">sem.</span>
                    </div>
                    <div className="mt-1">
                      <p className="text-xl font-bold text-red-600">{formatCurrency(ahorroTotal)} USD</p>
                      <p className="text-xs text-neutral-500">de ahorro acumulado</p>
                      <p className="text-xs text-neutral-600 mt-2 bg-neutral-100 p-2 rounded-md">
                        {getExplicacion()}
                      </p>
                    </div>
                    <button
                      onClick={handleAddToProposal}
                      className={`mt-3 w-full font-semibold py-2 rounded-lg transition-all ${
                        added 
                          ? 'bg-green-500 text-white' 
                          : 'bg-red-500 text-white hover:bg-red-600'
                      }`}
                    >
                      {added ? '¡Añadido!' : 'Añadir a la Propuesta'}
                    </button>
                  </div>
                )}
              </div>

              <div className="flex-grow rounded-lg overflow-hidden shadow-inner">
                <img src="/img/rci-experiencia.jpg" alt="Experiencia de lujo en un resort" className="w-full h-full object-cover" />
              </div>

              <a
                href="https://www.rci.com/pre-rci/mx/es"
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full text-center rounded-full bg-red-500 px-6 py-2.5 font-semibold text-white shadow-lg hover:bg-red-600"
              >
                Ver Destinos
              </a>
              <p className="text-xs text-neutral-500">*Anualidad de $209 USD opcional.</p>
            </div>
          </div>
        </main>
      </div>

      {/* TUP Modal */}
      {showTupModal && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setShowTupModal(false)}
        >
          <div className="relative max-w-4xl w-full" onClick={(e) => e.stopPropagation()}>
            <img 
              src="/img/rci-tup-explicacion.jpg" 
              alt="Explicación visual del Trading Power Unit (TUP)" 
              className="w-full h-auto rounded-lg"
            />
            <button
              onClick={() => setShowTupModal(false)}
              className="absolute -top-4 -right-4 h-10 w-10 flex items-center justify-center rounded-full bg-white text-red-500 shadow-lg text-2xl font-bold"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default RCITool;
