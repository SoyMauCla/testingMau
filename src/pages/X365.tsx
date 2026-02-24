import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { saveToolData } from '@/utils/mesaStorage';

export default function X365() {
  const [gastoAnual, setGastoAnual] = useState(2500);
  const [porcentajeAhorro, setPorcentajeAhorro] = useState(40);
  const [greeting, setGreeting] = useState('Comencemos con tu gasto vacacional anual. Esto representa lo que pagas a través de agencias y sitios web con intermediarios.');
  const [clientDestinations, setClientDestinations] = useState<string[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isEmbedMode = searchParams.get('embed') === 'true';

  useEffect(() => {
    loadPersonalizationData();
  }, []);

  const loadPersonalizationData = () => {
    let greetingText = 'Comencemos con tu gasto vacacional anual. Esto representa lo que pagas a través de agencias y sitios web con intermediarios.';
    
    // PRIMERO: Verificar contexto de mesa para presupuesto
    const mesaContext = localStorage.getItem('closer_mesa_context');
    if (mesaContext) {
      try {
        const mesa = JSON.parse(mesaContext);
        if (mesa.presupuestoAnual && mesa.presupuestoAnual > 0) {
          setGastoAnual(mesa.presupuestoAnual);
          // Personalizar saludo con nombre de familia si existe
          if (mesa.nombre) {
            greetingText = `Hola, <span class="font-semibold text-fuchsia-600">${mesa.nombre}</span>. Comencemos con su gasto vacacional anual configurado en la mesa.`;
          }
        }
      } catch (e) { /* ignorar */ }
    }
    
    // SEGUNDO: Si no hay mesa context, intentar cargar del survey
    const savedState = localStorage.getItem("mdc_survey_state");
    if (savedState && !mesaContext) {
      try {
        const clientData = JSON.parse(savedState);
        
        // Usar el presupuesto anual del survey (página 11) como valor inicial
        if (clientData.presupuestoAnual && clientData.presupuestoAnual > 0) {
          setGastoAnual(clientData.presupuestoAnual);
        }
        
        const partyNames = (clientData.party || []).map((p: any) => p.nombre.split(' ')[0]).filter((name: string) => name).slice(0, 2);
        if (partyNames.length > 0) {
          const names = partyNames.join(' y ');
          greetingText = `Hola, <span class="font-semibold text-fuchsia-600">${names}</span>. Comencemos con su gasto vacacional anual. Esto representa lo que pagan con intermediarios.`;
        }

        // Usar los destinos de los planes futuros del survey (página 8)
        if (clientData.planesDestinos && clientData.planesDestinos.length > 0) {
          setClientDestinations(clientData.planesDestinos.map((p: any) => p.destino).filter((d: string) => d && d.trim() !== ''));
        }

      } catch (e) {
        console.error("Error al leer los datos de localStorage:", e);
      }
    }
    
    setGreeting(greetingText);
  };

  const calcularAhorro = () => {
    const ahorroTotal = gastoAnual * (porcentajeAhorro / 100);
    return Math.round(ahorroTotal);
  };

  const getContextoAhorro = () => {
    const ahorroTotal = calcularAhorro();
    const primerDestino = clientDestinations.length > 0 ? clientDestinations[0] : null;

    if (ahorroTotal < 250) {
      return `Perfecto para <strong class="font-bold text-white">cenas de lujo</strong> o <strong class="font-bold text-white">tours exclusivos</strong> en tu próximo viaje.`;
    } else if (ahorroTotal < 750) {
      if (primerDestino) {
        return `¡Suficiente para los <strong class="font-bold text-white">vuelos a ${primerDestino}</strong> o una escapada de fin de semana!`;
      } else {
        return `Suficiente para <strong class="font-bold text-white">una escapada de fin de semana</strong> o <strong class="font-bold text-white">vuelos para una persona</strong>.`;
      }
    } else if (ahorroTotal < 1500) {
      if (primerDestino) {
        return `Ideal para <strong class="font-bold text-white">extender tu estancia en ${primerDestino}</strong> o <strong class="font-bold text-white">mejorar la categoría de tu hotel</strong>.`;
      } else {
        return `Ideal para <strong class="font-bold text-white">un viaje corto adicional</strong> o <strong class="font-bold text-white">mejorar la categoría de tu hotel</strong>.`;
      }
    } else {
      return `¡Eso es <strong class="font-bold text-white">prácticamente otro viaje completo</strong> o una experiencia de <strong class="font-bold text-white">primera clase</strong>!`;
    }
  };

  const handleAddToProposal = async () => {
    setIsAdding(true);
    
    try {
      const ahorroTotal = calcularAhorro();
      
      // Guardar en localStorage para el resumen ejecutivo (con prefijo de mesa si aplica)
      const summaryData = {
        gastoAnual,
        porcentajeAhorro,
        ahorro: ahorroTotal,
        moneda: gastoAnual > 29000 ? 'MXN' as const : 'USD' as const
      };
      saveToolData('mdc_summary_x365', summaryData);
      
      // Save to Supabase
      await supabase.from('calculator_results').insert({
        calculator_type: 'x365',
        config_data: {
          gastoAnual,
          porcentajeAhorro,
          ahorroTotal,
          contexto: getContextoAhorro()
        },
        total_savings: ahorroTotal,
        results: {
          gastoAnual,
          porcentajeAhorro,
          ahorroTotal
        }
      });

      // Visual feedback
      setTimeout(() => {
        setIsAdding(false);
      }, 2000);

    } catch (error) {
      console.error('Error saving to database:', error);
      setIsAdding(false);
    }
  };

  const handleBackClick = () => {
    if (isEmbedMode) {
      // Close modal in embed mode
      window.parent.postMessage('closeModal', '*');
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <div className="bg-neutral-800 min-h-screen">
      {/* Background wrapper */}
      <div 
        className="fixed inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/img/x365-reglas.jpg')" }}
      >
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm"></div>
      </div>

      <main className="relative min-h-screen flex items-center justify-center p-4 lg:p-8">
        <div className="mx-auto w-full max-w-6xl bg-white rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-2">
          
          {/* Columna Izquierda: "LO ACTUAL" */}
          <div className="p-8 lg:p-10 flex flex-col relative">
            <div className="flex-grow">
              <h2 className="text-2xl font-bold text-neutral-800">1. Tu Inversión Actual en Viajes</h2>
              <p 
                className="mt-2 text-neutral-600"
                dangerouslySetInnerHTML={{ __html: greeting }}
              />

              <div className="mt-8">
                <label htmlFor="gasto-anual" className="block text-sm font-semibold text-neutral-700 mb-2">
                  Gasto Vacacional Anual (USD)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400 text-2xl">$</span>
                  <input 
                    type="number" 
                    id="gasto-anual" 
                    value={gastoAnual}
                    onChange={(e) => setGastoAnual(Number(e.target.value))}
                    className="w-full text-center text-3xl font-bold text-neutral-800 bg-neutral-100 border-2 border-neutral-200 rounded-lg p-4 focus:ring-2 focus:ring-fuchsia-500 focus:outline-none" 
                  />
                </div>
              </div>

              {/* Mostrar destinos del survey como botones */}
              {clientDestinations.length > 0 && (
                <div className="mt-6">
                  <p className="text-sm font-semibold text-neutral-700 mb-3">
                    Sus destinos soñados:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {clientDestinations.map((destination, index) => (
                      <span 
                        key={index}
                        className="px-3 py-1 bg-fuchsia-100 text-fuchsia-700 rounded-full text-sm font-medium"
                      >
                        {destination}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-8 h-64" style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gridTemplateRows: 'repeat(3, 1fr)',
                gap: '0.75rem'
              }}>
                <img 
                  src="/img/x365-impacto-1.jpg" 
                  alt="Hotel de lujo" 
                  className="w-full h-full object-cover rounded-xl shadow-md"
                  style={{ gridColumn: '1 / 3', gridRow: '1 / 4' }}
                />
                <img 
                  src="/img/x365-impacto-2.jpg" 
                  alt="Crucero en el mar" 
                  className="w-full h-full object-cover rounded-xl shadow-md"
                  style={{ gridColumn: '3 / 4', gridRow: '1 / 3' }}
                />
                <img 
                  src="/img/x365-impacto-3.jpg" 
                  alt="Góndola en Venecia" 
                  className="w-full h-full object-cover rounded-xl shadow-md"
                  style={{ gridColumn: '3 / 4', gridRow: '3 / 4' }}
                />
              </div>
            </div>
            
            <div className="mt-8 text-center text-xs text-neutral-400">
              © {new Date().getFullYear()} Mexico Destination Club — Xperiences 365
            </div>
            
            {/* Help button */}
            <button 
              onClick={() => setShowModal(true)}
              className="absolute top-6 right-6 bg-fuchsia-100 text-fuchsia-700 rounded-full h-10 w-10 flex items-center justify-center shadow-md hover:bg-fuchsia-200 transition"
            >
              <span className="material-symbols-outlined">help</span>
            </button>
          </div>

          {/* Columna Derecha: "LA SOLUCIÓN" */}
          <div className="bg-fuchsia-600 text-white p-8 lg:p-10 flex flex-col">
            
            <div className="text-center mb-8 pt-8">
              <img 
                src="/img/x365-logo.png" 
                alt="Xperiences 365 Lifestyle Logo" 
                className="h-12 mx-auto" 
                style={{ 
                  filter: 'brightness(0) invert(1)', 
                  transform: 'scale(4)', 
                  transformOrigin: 'center' 
                }} 
              />
            </div>
            
            <div className="flex-grow mt-8">
              <h2 className="text-2xl font-bold text-center">2. Tu Potencial con Xperiences 365</h2>
              <p className="mt-2 text-fuchsia-200 text-center">
                Al eliminar intermediarios, liberas un ahorro significativo. Mueve el slider para ver tu potencial, que va del 15% al 70%.
              </p>

              <div className="my-8">
                <input 
                  type="range" 
                  min="15" 
                  max="70"
                  value={porcentajeAhorro}
                  onChange={(e) => setPorcentajeAhorro(Number(e.target.value))}
                  className="w-full h-3 bg-fuchsia-800/50 rounded-lg appearance-none cursor-pointer"
                  style={{
                    background: '#a21caf80'
                  }}
                />
                <style>
                  {`
                    input[type="range"]::-webkit-slider-thumb {
                      -webkit-appearance: none;
                      appearance: none;
                      width: 24px;
                      height: 24px;
                      background: #db2777;
                      border-radius: 50%;
                      cursor: pointer;
                      margin-top: -8px;
                    }
                    input[type="range"]::-moz-range-thumb {
                      width: 24px;
                      height: 24px;
                      background: #db2777;
                      border-radius: 50%;
                      cursor: pointer;
                      border: none;
                    }
                  `}
                </style>
                <div className="text-center text-5xl font-extrabold text-white mt-3">
                  {porcentajeAhorro}%
                </div>
              </div>

              <div className="bg-fuchsia-700/80 rounded-xl p-6 text-center">
                <p className="font-bold text-fuchsia-200">ESTE ES TU AHORRO PARA VIAJAR MÁS O MEJOR:</p>
                <div className="my-2">
                  <span className="text-6xl lg:text-7xl font-extrabold">
                    ${calcularAhorro().toLocaleString('en-US')}
                  </span>
                  <span className="text-fuchsia-200">USD</span>
                </div>
                <p 
                  className="text-fuchsia-100 text-base"
                  dangerouslySetInnerHTML={{ __html: getContextoAhorro() }}
                />
              </div>
            </div>

            <div className="mt-8">
              <button 
                onClick={handleAddToProposal}
                disabled={isAdding}
                className={`w-full text-center rounded-full px-8 py-4 font-bold shadow-lg transform hover:scale-105 transition-transform ${
                  isAdding 
                    ? 'bg-green-500 text-white' 
                    : 'bg-white text-fuchsia-600 hover:bg-fuchsia-50'
                }`}
              >
                {isAdding ? '¡Añadido!' : 'Añadir a la Propuesta'}
              </button>
            </div>

            {!isEmbedMode && (
              <div className="mt-4">
                <button 
                  onClick={handleBackClick}
                  className="w-full text-center rounded-full border-2 border-white px-8 py-4 font-bold text-white hover:bg-white hover:text-fuchsia-600 transition-colors"
                >
                  Volver al Dashboard
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 transition-opacity duration-300">
          <div className="bg-white p-6 rounded-2xl shadow-2xl max-w-4xl w-full relative">
            <button 
              onClick={() => setShowModal(false)}
              className="absolute -top-4 -right-4 bg-white text-neutral-800 rounded-full h-10 w-10 flex items-center justify-center shadow-lg hover:bg-neutral-200"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
            <img 
              src="/img/infografia-intermediarios.png" 
              alt="Infografía del modelo de agencias de viaje" 
              className="w-full h-auto rounded-lg"
            />
          </div>
        </div>
      )}

      {/* Material Icons CSS */}
      <style>
        {`
          .material-symbols-outlined { 
            font-variation-settings: 'FILL' 1, 'wght' 300, 'GRAD' 0, 'opsz' 24; 
          }
        `}
      </style>
      
      {/* Material Icons Font */}
      <link 
        rel="stylesheet" 
        href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" 
      />
    </div>
  );
}