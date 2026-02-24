import { useEffect, useState, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Chart, registerables } from 'chart.js';
import { useProposal } from '@/hooks/useProposal';
import { useMesaContext, navigateToMesa } from '@/hooks/useMesaContext';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { saveToolData, loadToolData } from '@/utils/mesaStorage';

Chart.register(...registerables);

interface Tool {
  key: string;
  name: string;
  unit: 'nights' | 'weeks';
  logo: string;
  selected: boolean;
}

interface VacationData {
  category: number;
  name: string;
  nights: number;
  rooms: number;
  personsPerRoom: number[];
  pricePerNight: number;
  foodPerDay: number;
  entertainment: number;
  transport: number;
  tours: number;
  allInclusive: boolean;
  comfortableAnnualSpend: number;
  useVacationTotal: boolean;
}

const CalculadoraVacacional = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isEmbed = searchParams.get('embed') === 'true';
  const { updateProposal } = useProposal();
  const { mesaContext } = useMesaContext();
  const chartRef = useRef<HTMLCanvasElement | null>(null);
  const chartInstanceRef = useRef<Chart | null>(null);

  const [spendToday, setSpendToday] = useState(2500);
  const [years, setYears] = useState(30);
  const [inflation, setInflation] = useState(0);
  const [showAccumulated, setShowAccumulated] = useState(false);
  const [showToolsSelector, setShowToolsSelector] = useState(false);
  const [showVacationModal, setShowVacationModal] = useState(false);

  const [vacationData, setVacationData] = useState<VacationData>({
    category: 5,
    name: '',
    nights: 7,
    rooms: 1,
    personsPerRoom: [2],
    pricePerNight: 0,
    foodPerDay: 0,
    entertainment: 0,
    transport: 0,
    tours: 0,
    allInclusive: false,
    comfortableAnnualSpend: 0,
    useVacationTotal: true
  });

  const [tools, setTools] = useState<Tool[]>([
    { key: 'xcaret', name: 'Hoteles Xcaret', unit: 'nights', logo: '/assets/logos/logo-xcaret.png', selected: false },
    { key: 'xperience365', name: 'Xperience365', unit: 'nights', logo: '/assets/logos/logo-xperience365.png', selected: false },
    { key: 'rci', name: 'RCI', unit: 'weeks', logo: '/assets/logos/logo-rci.png', selected: false },
    { key: 'signature', name: 'Signature', unit: 'weeks', logo: '/assets/logos/logo-signature.png', selected: false },
    { key: 'premium', name: 'Prime Vacation', unit: 'nights', logo: '/assets/logos/logo-prime.png', selected: false }
  ]);

  // Load from mdc_vacation_projection on mount (with mesa prefix support)
  useEffect(() => {
    let usedMesaBudget = false;
    
    // PRIMERO: Verificar contexto de mesa para presupuesto
    const mesaContext = localStorage.getItem('closer_mesa_context');
    if (mesaContext) {
      try {
        const mesa = JSON.parse(mesaContext);
        if (mesa.presupuestoAnual && mesa.presupuestoAnual > 0) {
          setSpendToday(mesa.presupuestoAnual);
          usedMesaBudget = true;
        }
      } catch (e) { /* ignorar */ }
    }
    
    // SEGUNDO: Cargar otros datos de mdc_vacation_projection
    const parsed = loadToolData<any>('mdc_vacation_projection');
    if (parsed) {
      try {
        // Solo sobrescribir spendToday si NO usamos presupuesto de mesa
        if (!usedMesaBudget && parsed.spendToday) {
          setSpendToday(parsed.spendToday);
        }
        if (parsed.years) setYears(parsed.years);
        if (parsed.inflation !== undefined) setInflation(parsed.inflation);
        if (parsed.inflationRate !== undefined) setInflation(parsed.inflationRate);
        if (parsed.tools && Array.isArray(parsed.tools)) {
          // Merge saved tool selections with our tools list
          setTools(prev => prev.map(tool => {
            const savedTool = parsed.tools.find((t: Tool) => t.key === tool.key);
            return savedTool ? { ...tool, selected: savedTool.selected } : tool;
          }));
        }
      } catch (e) {
        console.error('Error loading vacation projection data:', e);
      }
    }
  }, []);

  // Save to mdc_vacation_projection when values change (with mesa prefix support)
  useEffect(() => {
    const projectionData = {
      spendToday,
      years,
      inflation,
      inflationRate: inflation, // Keep both for compatibility
      tools: tools.filter(t => t.selected)
    };
    saveToolData('mdc_vacation_projection', projectionData);
  }, [spendToday, years, inflation, tools]);

  const money = (n: number): string => {
    return '$' + new Intl.NumberFormat('es-MX', { minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n);
  };

  const getCategoryLabel = (val: number): string => {
    const labels = ['⭐', '⭐⭐', '🏠', '⭐⭐⭐', '⭐⭐⭐⭐', '⭐⭐⭐⭐⭐', '💎', '💎💎', '💎💎💎', '💎💎💎💎', '💎💎💎💎💎'];
    return labels[val] || '⭐⭐⭐';
  };

  const getOrCreateTooltip = (chart: Chart) => {
    let tooltipEl = chart.canvas.parentNode?.querySelector('#chartjs-tooltip') as HTMLElement;
    
    if (!tooltipEl) {
      tooltipEl = document.createElement('div');
      tooltipEl.id = 'chartjs-tooltip';
      tooltipEl.style.opacity = '0';
      tooltipEl.style.position = 'absolute';
      tooltipEl.style.background = 'rgba(0, 0, 0, 0.85)';
      tooltipEl.style.color = 'white';
      tooltipEl.style.borderRadius = '8px';
      tooltipEl.style.padding = '0.75rem';
      tooltipEl.style.pointerEvents = 'none';
      tooltipEl.style.boxShadow = '0 4px 12px rgba(0,0,0,0.25)';
      tooltipEl.style.backdropFilter = 'blur(4px)';
      tooltipEl.style.border = '1px solid rgba(255,255,255,0.1)';
      tooltipEl.style.zIndex = '100';
      tooltipEl.style.transition = 'opacity 0.15s ease';
      chart.canvas.parentNode?.appendChild(tooltipEl);
    }
    
    return tooltipEl;
  };

  const externalTooltipHandler = (context: any) => {
    const { chart, tooltip } = context;
    const tooltipEl = getOrCreateTooltip(chart);

    if (tooltip.opacity === 0) {
      tooltipEl.style.opacity = '0';
      return;
    }

    if (tooltip.body) {
      const dataPoint = tooltip.dataPoints[0];
      const year = parseInt(dataPoint.label.replace('Año ', ''));
      const projectedSpend = dataPoint.raw;
      const initialSpend = spendToday;
      const increaseAmount = projectedSpend - initialSpend;
      const increasePercent = initialSpend > 0 ? (increaseAmount / initialSpend) * 100 : 0;
      const monthlySavings = projectedSpend / 12;

      const innerHtml = `
        <div class="font-bold text-base mb-2 text-center">Año ${year}</div>
        <div class="text-sm mb-1">Gasto Proyectado: <b class="font-semibold">${money(projectedSpend)}</b></div>
        <hr class="border-gray-500 my-2">
        <div class="text-xs text-green-400">Inflación Acumulada: <b class="font-semibold">+${increasePercent.toFixed(1)}%</b></div>
        <div class="text-xs text-gray-300">(Representa ${money(increaseAmount)} más)</div>
        <hr class="border-gray-500 my-2">
        <div class="text-xs text-yellow-400">Ahorro mensual necesario: <b class="font-semibold">${money(monthlySavings)}</b></div>
      `;

      tooltipEl.innerHTML = innerHtml;
    }

    const { offsetLeft: positionX, offsetTop: positionY } = chart.canvas;
    const chartWidth = chart.width;
    const tooltipWidth = 280;
    const tooltipHeight = 150;
    
    let left = positionX + tooltip.caretX;
    
    if (tooltip.caretX > chartWidth - tooltipWidth - 40) {
      left = positionX + tooltip.caretX - tooltipWidth - 20;
    } else {
      left = positionX + tooltip.caretX + 20;
    }
    
    let top = positionY + tooltip.caretY - tooltipHeight - 20;
    
    if (top < positionY) {
      top = positionY + tooltip.caretY + 20;
      tooltipEl.style.transform = 'translateY(0)';
    } else {
      tooltipEl.style.transform = 'translateY(0)';
    }

    tooltipEl.style.opacity = '1';
    tooltipEl.style.left = left + 'px';
    tooltipEl.style.top = top + 'px';
    tooltipEl.style.minWidth = '260px';
  };

  const toggleTool = (key: string) => {
    setTools(prev => prev.map(t => t.key === key ? { ...t, selected: !t.selected } : t));
  };

  const drawChart = () => {
    if (!chartRef.current) return;

    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
    }

    const labels: string[] = [];
    const data: number[] = [];
    
    for (let i = 1; i <= years; i++) {
      const yearSpend = spendToday * Math.pow(1 + inflation / 100, i - 1);
      labels.push(`Año ${i}`);
      data.push(yearSpend);
    }

    const ctx = chartRef.current.getContext('2d');
    if (!ctx) return;

    chartInstanceRef.current = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Gasto anual',
          data,
          borderColor: 'rgb(34, 197, 94)',
          backgroundColor: 'rgba(34, 197, 94, 0.1)',
          tension: 0.4,
          fill: true,
          pointRadius: 3,
          pointHoverRadius: 8,
          pointHitRadius: 20
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        aspectRatio: 16 / 10,
        interaction: {
          intersect: false,
          mode: 'index'
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            enabled: false,
            position: 'nearest',
            external: externalTooltipHandler
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: (value) => money(Number(value))
            }
          }
        }
      }
    });
  };

  // Draw chart on mount and when values change
  useEffect(() => {
    setTimeout(() => drawChart(), 100);
  }, [spendToday, years, inflation]);

  const handleFinish = async () => {
    const calculatorData = {
      spendToday,
      years,
      inflation,
      tools: tools.filter(t => t.selected)
    };
    
    localStorage.setItem('mdc_vacation_calculator', JSON.stringify(calculatorData));
    await updateProposal({ calculator_data: calculatorData });
    
    if (isEmbed) {
      window.postMessage('closeModal', '*');
    } else {
      navigate('/dashboard');
    }
  };

  const calculateTotalInvestment = (): number => {
    let total = 0;
    for (let i = 1; i <= years; i++) {
      total += spendToday * Math.pow(1 + inflation / 100, i - 1);
    }
    return total;
  };

  const calculateTotalVacationCost = (): number => {
    const { nights, personsPerRoom, pricePerNight, foodPerDay, entertainment, transport, tours, allInclusive } = vacationData;
    const totalPersons = personsPerRoom.reduce((sum, p) => sum + p, 0);
    const foodDays = nights + 1;
    const accommodationCost = totalPersons * nights * pricePerNight;
    const foodCost = allInclusive ? 0 : totalPersons * foodDays * foodPerDay;
    return accommodationCost + foodCost + entertainment + transport + tours;
  };

  const applyVacationCost = () => {
    if (vacationData.useVacationTotal) {
      const total = calculateTotalVacationCost();
      setSpendToday(total);
    } else {
      setSpendToday(vacationData.comfortableAnnualSpend || calculateTotalVacationCost());
    }
    setShowVacationModal(false);
    setTimeout(() => drawChart(), 100);
  };

  const selectedToolsCount = tools.filter(t => t.selected).length;

  return (
    <div className="min-h-screen text-gray-900" 
         style={{ background: 'radial-gradient(1200px 500px at 20% -10%, rgba(147,51,234,.15), transparent 60%), linear-gradient(180deg, #fff, #f6f6f6)' }}>
      
      <style>{`
        input[type="number"]::-webkit-inner-spin-button,
        input[type="number"]::-webkit-outer-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
        input[type="number"] {
          -moz-appearance: textfield;
        }
      `}</style>

      <section className="relative w-full overflow-hidden" style={{ height: 'min(22vh, 180px)' }}>
        <div className="absolute inset-0 bg-center bg-cover" 
             style={{ backgroundImage: `url('/assets/proyeccion-vacacional/body-3.jpg')` }} />
        <div className="absolute inset-0 bg-gradient-to-t from-white via-white/70" />
      </section>

      <main className="max-w-6xl mx-auto -mt-20 px-4 pb-12">
        <header className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <img src="/assets/logos/logo-xcaret.png" alt="MDC" className="h-10" />
            <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">Calculadora Vacacional</h1>
          </div>
        </header>

        <div className="bg-white border rounded-2xl" style={{ boxShadow: '0 10px 30px rgba(0,0,0,.06)' }}>
          <div className="flex items-center justify-between px-6 py-3 border-b bg-white">
            <div className="text-sm text-gray-600">
              Proyección de inversión vacacional
            </div>
            <div className="flex items-center gap-2">
              {!isEmbed && (
                <button 
                  onClick={() => navigateToMesa(navigate, mesaContext)} 
                  className="px-4 py-2 rounded-xl border bg-gray-100 text-gray-700 hover:bg-gray-200"
                >
                  {mesaContext?.mesaId ? `← Mesa ${mesaContext.mesaId}` : '← Dashboard'}
                </button>
              )}
              <button 
                onClick={handleFinish} 
                className="px-4 py-2 rounded-xl bg-purple-600 text-white hover:bg-purple-700" 
                style={{ boxShadow: '0 6px 20px rgba(147,51,234,.35)' }}
              >
                Finalizar
              </button>
            </div>
          </div>

          <div className="p-4 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 22vh - 100px)' }}>
            <div className="grid md:grid-cols-[.9fr_1.1fr] gap-4">
              <div className="space-y-3">
                <button 
                  onClick={() => setShowVacationModal(true)}
                  className="w-full rounded-2xl border bg-white p-3 cursor-pointer hover:shadow-lg transition-shadow text-left"
                >
                  <div className="text-xs uppercase tracking-wide text-gray-500 mb-1">Gasto en el último año</div>
                  <div className="font-semibold text-2xl text-green-600">{money(spendToday * Math.pow(1 + inflation / 100, years - 1))}</div>
                  <div className="text-xs text-gray-500 mt-1">Ahorro mensual necesario (año {years}): <b>{money((spendToday * Math.pow(1 + inflation / 100, years - 1)) / 12)}</b></div>
                  <div className="text-xs text-blue-600 mt-2 font-medium">💡 Click aquí para calcular tu gasto real</div>
                </button>
                
                <button onClick={() => setShowAccumulated(!showAccumulated)} className="w-full px-4 py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold">
                  💰 {showAccumulated ? 'Ocultar' : 'Ver'} Inversión Acumulada Total
                </button>
                
                {showAccumulated && (
                  <div className="rounded-2xl border bg-white p-3" style={{ boxShadow: '0 6px 20px rgba(212,175,55,.35)' }}>
                    <div className="text-xs uppercase tracking-wide text-gray-500">Inversión vacacional acumulada</div>
                    <div className="font-semibold text-2xl">{money(calculateTotalInvestment())}</div>
                  </div>
                )}
                
                {/* Selector de herramientas con logos clickeables */}
                <button 
                  onClick={() => setShowToolsSelector(!showToolsSelector)} 
                  className="w-full text-sm px-4 py-3 rounded-xl border hover:bg-gray-50 flex items-center justify-between"
                >
                  <span className="flex items-center gap-2">
                    🛠️ Herramientas Seleccionadas
                    {selectedToolsCount > 0 && (
                      <span className="bg-green-500 text-white text-xs px-2 py-0.5 rounded-full font-medium">
                        {selectedToolsCount}
                      </span>
                    )}
                  </span>
                  {showToolsSelector ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                
                {showToolsSelector && (
                  <div className="p-3 rounded-xl border bg-gray-50 space-y-2">
                    <p className="text-xs text-gray-500 text-center mb-2">Click en los logos para seleccionar</p>
                    <div className="grid grid-cols-5 gap-2">
                      {tools.map(tool => (
                        <button
                          key={tool.key}
                          onClick={() => toggleTool(tool.key)}
                          className={`
                            p-2 rounded-xl border-2 transition-all duration-200 bg-white
                            ${tool.selected 
                              ? 'border-green-500 ring-2 ring-green-400 ring-offset-1 shadow-md' 
                              : 'border-gray-200 grayscale opacity-50 hover:opacity-80 hover:grayscale-0'
                            }
                          `}
                          title={tool.name}
                        >
                          <img 
                            src={tool.logo} 
                            className="w-10 h-10 mx-auto object-contain" 
                            alt={tool.name} 
                          />
                        </button>
                      ))}
                    </div>
                    {selectedToolsCount > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2 pt-2 border-t">
                        {tools.filter(t => t.selected).map(tool => (
                          <span 
                            key={tool.key} 
                            className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full"
                          >
                            {tool.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="grid md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-sm font-medium mb-1">Gasto anual</label>
                    <input type="number" min="0" step="100" value={spendToday} onChange={(e) => setSpendToday(+e.target.value)} className="w-full rounded-lg border px-3 py-2" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Años (1–60)</label>
                    <input type="range" min="1" max="60" value={years} onChange={(e) => setYears(+e.target.value)} className="w-full" />
                    <div className="text-sm font-medium">{years} años</div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Inflación (0–7%)</label>
                    <input type="range" min="0" max="7" step="0.1" value={inflation} onChange={(e) => setInflation(+e.target.value)} className="w-full" />
                    <div className="text-sm font-medium">{inflation.toFixed(1)}% anual</div>
                  </div>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="rounded-2xl border bg-white p-3">
                  <div className="text-xs uppercase tracking-wide text-gray-500 mb-2">Evolución del gasto anual</div>
                  <div className="relative w-full" style={{ maxHeight: '400px', aspectRatio: '16 / 10' }}>
                    <canvas ref={chartRef} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="text-center mt-4 pb-4 text-xs text-gray-400">
          <span>powered by </span>
          <span className="text-red-500 font-semibold">PURURU</span>
        </div>
      </main>

      {/* Modal para calcular gasto vacacional */}
      {showVacationModal && (
        <div 
          className="fixed inset-0 flex items-center justify-center z-[1000] p-4" 
          style={{ background: 'rgba(0, 0, 0, 0.5)' }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setShowVacationModal(false);
            }
          }}
        >
          <div 
            className="bg-white rounded-2xl max-w-[900px] w-full max-h-[90vh] overflow-y-auto relative"
            style={{ boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <button 
              onClick={() => setShowVacationModal(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center text-2xl transition-transform hover:scale-110 z-10"
            >
              ×
            </button>
            
            <div className="p-6">
              <h2 className="text-2xl font-semibold text-center mb-4">Calcula tu gasto vacacional real 🏖️</h2>
              
              <div className="grid md:grid-cols-2 gap-6">
                {/* Columna izquierda - Formulario */}
                <div className="space-y-4">
                  {/* Sección 1: Categoría + Nombre */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium mb-1.5">¿En qué tipo de alojamiento?</label>
                      <input 
                        type="range" 
                        min="0" 
                        max="10" 
                        value={vacationData.category} 
                        onChange={(e) => setVacationData({...vacationData, category: +e.target.value})}
                        className="w-full"
                      />
                      <div className="text-center text-sm mt-1 min-h-[1.5rem]">{getCategoryLabel(vacationData.category)}</div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1.5">Nombre del lugar (opcional)</label>
                      <input 
                        type="text" 
                        placeholder="Hotel..." 
                        value={vacationData.name}
                        onChange={(e) => setVacationData({...vacationData, name: e.target.value})}
                        className="w-full rounded-lg border px-2 py-1.5 text-sm"
                      />
                    </div>
                  </div>

                  {/* Sección 2: Todo Incluido */}
                  <div className="rounded-lg border-2 border-blue-200 bg-blue-50 p-3">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={vacationData.allInclusive}
                        onChange={(e) => setVacationData({...vacationData, allInclusive: e.target.checked, foodPerDay: e.target.checked ? 0 : vacationData.foodPerDay})}
                        className="w-5 h-5"
                      />
                      <span className="text-sm font-semibold">✅ ¿Es un hotel todo incluido?</span>
                    </label>
                  </div>

                  {/* Resto del formulario */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium mb-1.5">¿Cuántas noches?</label>
                      <div className="flex items-center justify-center gap-3 p-1 bg-gray-50 rounded-lg border">
                        <button 
                          onClick={() => setVacationData({...vacationData, nights: Math.max(1, vacationData.nights - 1)})} 
                          className="w-8 h-8 rounded-full bg-white border-2 border-gray-200 hover:bg-purple-600 hover:text-white hover:border-purple-600 transition-all"
                        >
                          −
                        </button>
                        <div className="text-xl font-semibold min-w-[2.5rem] text-center">{vacationData.nights}</div>
                        <button 
                          onClick={() => setVacationData({...vacationData, nights: Math.min(15, vacationData.nights + 1)})} 
                          className="w-8 h-8 rounded-full bg-white border-2 border-gray-200 hover:bg-purple-600 hover:text-white hover:border-purple-600 transition-all"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1.5">¿Cuántas habitaciones?</label>
                      <div className="flex items-center justify-center gap-3 p-1 bg-gray-50 rounded-lg border">
                        <button 
                          onClick={() => {
                            const newRooms = Math.max(1, vacationData.rooms - 1);
                            setVacationData({...vacationData, rooms: newRooms, personsPerRoom: vacationData.personsPerRoom.slice(0, newRooms)});
                          }} 
                          className="w-8 h-8 rounded-full bg-white border-2 border-gray-200 hover:bg-purple-600 hover:text-white hover:border-purple-600 transition-all"
                        >
                          −
                        </button>
                        <div className="text-xl font-semibold min-w-[2.5rem] text-center">{vacationData.rooms}</div>
                        <button 
                          onClick={() => {
                            const newRooms = Math.min(10, vacationData.rooms + 1);
                            setVacationData({...vacationData, rooms: newRooms, personsPerRoom: [...vacationData.personsPerRoom, 2]});
                          }} 
                          className="w-8 h-8 rounded-full bg-white border-2 border-gray-200 hover:bg-purple-600 hover:text-white hover:border-purple-600 transition-all"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Personas por habitación */}
                  <div className="space-y-2">
                    <label className="block text-xs font-medium">Personas por habitación</label>
                    {Array.from({ length: vacationData.rooms }).map((_, idx) => (
                      <div key={idx} className="flex items-center gap-2 mb-2">
                        <span className="text-xs text-gray-600 min-w-[80px]">Habitación {idx + 1}:</span>
                        <div className="flex items-center gap-2 flex-1">
                          <button 
                            onClick={() => {
                              const newPersons = [...vacationData.personsPerRoom];
                              newPersons[idx] = Math.max(1, (newPersons[idx] || 2) - 1);
                              setVacationData({...vacationData, personsPerRoom: newPersons});
                            }}
                            className="w-7 h-7 rounded-full bg-white border-2 border-gray-200 hover:bg-purple-600 hover:text-white hover:border-purple-600 transition-all text-sm"
                          >
                            −
                          </button>
                          <div className="text-base font-semibold min-w-[2rem] text-center">
                            {vacationData.personsPerRoom[idx] || 2}
                          </div>
                          <button 
                            onClick={() => {
                              const newPersons = [...vacationData.personsPerRoom];
                              newPersons[idx] = Math.min(4, (newPersons[idx] || 2) + 1);
                              setVacationData({...vacationData, personsPerRoom: newPersons});
                            }}
                            className="w-7 h-7 rounded-full bg-white border-2 border-gray-200 hover:bg-purple-600 hover:text-white hover:border-purple-600 transition-all text-sm"
                          >
                            +
                          </button>
                          <span className="text-xs text-gray-500 ml-2">personas</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-medium">Precio por noche por persona</label>
                    <input 
                      type="number" 
                      placeholder="$0" 
                      value={vacationData.pricePerNight || ''}
                      onChange={(e) => setVacationData({...vacationData, pricePerNight: +e.target.value || 0})}
                      className="w-full rounded-lg border px-2 py-1.5 text-sm"
                    />
                  </div>

                  {!vacationData.allInclusive && (
                    <div className="space-y-2">
                      <label className="block text-xs font-medium">Gasto en comida por día por persona</label>
                      <input 
                        type="number" 
                        placeholder="$0" 
                        value={vacationData.foodPerDay || ''}
                        onChange={(e) => setVacationData({...vacationData, foodPerDay: +e.target.value || 0})}
                        className="w-full rounded-lg border px-2 py-1.5 text-sm"
                      />
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="block text-xs font-medium">Entretenimiento (total)</label>
                    <input 
                      type="number" 
                      placeholder="$0" 
                      value={vacationData.entertainment || ''}
                      onChange={(e) => setVacationData({...vacationData, entertainment: +e.target.value || 0})}
                      className="w-full rounded-lg border px-2 py-1.5 text-sm"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-medium">Transporte (total)</label>
                    <input 
                      type="number" 
                      placeholder="$0" 
                      value={vacationData.transport || ''}
                      onChange={(e) => setVacationData({...vacationData, transport: +e.target.value || 0})}
                      className="w-full rounded-lg border px-2 py-1.5 text-sm"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-medium">Tours y actividades (total)</label>
                    <input 
                      type="number" 
                      placeholder="$0" 
                      value={vacationData.tours || ''}
                      onChange={(e) => setVacationData({...vacationData, tours: +e.target.value || 0})}
                      className="w-full rounded-lg border px-2 py-1.5 text-sm"
                    />
                  </div>
                </div>

                {/* Columna derecha - Resumen */}
                <div className="space-y-4">
                  <div className="rounded-xl border-2 border-purple-200 bg-purple-50 p-4">
                    <h3 className="text-lg font-semibold mb-3 text-purple-900">Resumen de Costos</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Alojamiento:</span>
                        <span className="font-semibold">{money(vacationData.personsPerRoom.reduce((s, p) => s + p, 0) * vacationData.nights * vacationData.pricePerNight)}</span>
                      </div>
                      {!vacationData.allInclusive && (
                        <div className="flex justify-between">
                          <span>Comida:</span>
                          <span className="font-semibold">{money(vacationData.personsPerRoom.reduce((s, p) => s + p, 0) * (vacationData.nights + 1) * vacationData.foodPerDay)}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span>Entretenimiento:</span>
                        <span className="font-semibold">{money(vacationData.entertainment)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Transporte:</span>
                        <span className="font-semibold">{money(vacationData.transport)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Tours:</span>
                        <span className="font-semibold">{money(vacationData.tours)}</span>
                      </div>
                      <hr className="border-purple-300 my-2" />
                      <div className="flex justify-between text-lg font-bold text-purple-900">
                        <span>Total:</span>
                        <span>{money(calculateTotalVacationCost())}</span>
                      </div>
                    </div>
                  </div>

                  <button 
                    onClick={applyVacationCost}
                    className="w-full px-4 py-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold"
                  >
                    Usar este monto en la proyección
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalculadoraVacacional;
