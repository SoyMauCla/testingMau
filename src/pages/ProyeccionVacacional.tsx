import { useEffect, useState, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Chart, registerables } from 'chart.js';
import { useProposal } from '@/hooks/useProposal';

Chart.register(...registerables);

interface Tool {
  key: string;
  name: string;
  unit: 'nights' | 'weeks';
  logo: string;
  selected: boolean;
  nights?: number;
  weeks?: number;
  max?: number;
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

const ProyeccionVacacional = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isEmbed = searchParams.get('embed') === 'true';
  const { updateProposal } = useProposal();
  const chartRef = useRef<HTMLCanvasElement | null>(null);
  const chartInstanceRef = useRef<Chart | null>(null);

  const [step, setStep] = useState(1);
  const [totalNights, setTotalNights] = useState(7);
  const [beneficiaries, setBeneficiaries] = useState(1);
  const [nightsPerBeneficiary, setNightsPerBeneficiary] = useState(7);
  const [showDistribution, setShowDistribution] = useState(false);
  const [spendToday, setSpendToday] = useState(2500);
  const [years, setYears] = useState(30);
  const [inflation, setInflation] = useState(0);
  const [showAccumulated, setShowAccumulated] = useState(false);
  const [showNights, setShowNights] = useState(false);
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
    { key: 'xcaret', name: 'Hoteles Xcaret', unit: 'nights', logo: '/assets/logos/logo-xcaret.png', selected: true, nights: 0 },
    { key: 'xperience365', name: 'Xperience365', unit: 'nights', logo: '/assets/logos/logo-xperience365.png', selected: true, nights: 0 },
    { key: 'rci', name: 'RCI', unit: 'weeks', logo: '/assets/logos/logo-rci.png', selected: true, weeks: 0, max: 4 },
    { key: 'signature', name: 'Signature', unit: 'weeks', logo: '/assets/logos/logo-signature.png', selected: false, weeks: 0, max: 2 },
    { key: 'premium', name: 'Prime Vacation', unit: 'nights', logo: '/assets/logos/logo-prime.png', selected: false, nights: 0 }
  ]);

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
    const chartHeight = chart.height;
    const tooltipWidth = 280;
    const tooltipHeight = 150; // Altura aproximada del tooltip
    
    // Calcular posición horizontal con margen de seguridad
    let left = positionX + tooltip.caretX;
    
    // Si está muy a la derecha, moverlo a la izquierda del punto
    if (tooltip.caretX > chartWidth - tooltipWidth - 40) {
      left = positionX + tooltip.caretX - tooltipWidth - 20;
    } else {
      left = positionX + tooltip.caretX + 20;
    }
    
    // Calcular posición vertical - arriba del punto, pero verificar límites
    let top = positionY + tooltip.caretY - tooltipHeight - 20;
    
    // Si el tooltip se sale por arriba, colocarlo debajo del punto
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

  const totalNightsPerYear = totalNights + (beneficiaries * nightsPerBeneficiary);
  const assignedNights = tools.filter(t => t.unit === 'nights' && t.selected).reduce((acc, t) => acc + (t.nights || 0), 0);
  const remainingNights = totalNightsPerYear - assignedNights;

  const toggleTool = (key: string) => {
    setTools(prev => prev.map(t => t.key === key ? { ...t, selected: !t.selected } : t));
  };

  const updateToolValue = (key: string, value: number) => {
    // No permitir valores negativos
    const safeValue = Math.max(0, value);
    
    setTools(prev => prev.map(t => {
      if (t.key === key) {
        return t.unit === 'nights' ? { ...t, nights: safeValue } : { ...t, weeks: safeValue };
      }
      return t;
    }));
  };

  const handleRedistribute = () => {
    setTools(prev => prev.map(t => {
      if (!t.selected) return t;
      
      // Para herramientas de noches
      if (t.unit === 'nights') {
        if (t.key === 'xcaret') {
          // Asignar 4 noches a Xcaret
          return { ...t, nights: 4 };
        } else if (t.key === 'xperience365') {
          // Asignar el resto a X365
          const xcaretNights = 4;
          return { ...t, nights: Math.max(0, totalNightsPerYear - xcaretNights) };
        } else {
          // Otras herramientas de noches quedan en 0
          return { ...t, nights: 0 };
        }
      }
      
      // RCI y Signature son independientes, inicializar en 1
      return { ...t, weeks: 1 };
    }));

    setShowDistribution(true);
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

  // Cargar datos previos desde localStorage al iniciar
  useEffect(() => {
    const savedData = localStorage.getItem('mdc_vacation_projection');
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        if (parsed.spendToday) setSpendToday(parsed.spendToday);
        if (parsed.years) setYears(parsed.years);
        if (parsed.beneficiaries) setBeneficiaries(parsed.beneficiaries);
        if (parsed.inflation !== undefined) setInflation(parsed.inflation);
        if (parsed.totalNights) setTotalNights(parsed.totalNights);
        if (parsed.nightsPerBeneficiary) setNightsPerBeneficiary(parsed.nightsPerBeneficiary);
        if (parsed.tools) setTools(parsed.tools);
      } catch (e) {
        console.error('Error loading vacation projection data:', e);
      }
    }
  }, []);

  useEffect(() => {
    if (step === 3) {
      setTimeout(() => drawChart(), 100);
    }
  }, [step, spendToday, years, inflation]);

  const handleNext = async () => {
    if (step === 1) {
      if (tools.filter(t => t.selected).length === 0) {
        alert('Selecciona al menos una herramienta');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    } else {
      const projectionData = {
        totalNights,
        beneficiaries,
        nightsPerBeneficiary,
        totalNightsPerYear,
        spendToday,
        years,
        inflation,
        tools: tools.filter(t => t.selected)
      };
      
      // Calcular el gasto acumulado con inflación
      let gastoAcumulado = 0;
      for (let i = 1; i <= years; i++) {
        gastoAcumulado += spendToday * Math.pow(1 + inflation / 100, i - 1);
      }
      
      // Extraer distribución de noches/semanas
      const selectedTools = tools.filter(t => t.selected);
      const xcaretTool = selectedTools.find(t => t.key === 'xcaret');
      const x365Tool = selectedTools.find(t => t.key === 'xperience365');
      const rciTool = selectedTools.find(t => t.key === 'rci');
      const signatureTool = selectedTools.find(t => t.key === 'signature');
      
      // Guardar en formato para resumen ejecutivo
      const summaryProyeccion = {
        gastoActual: spendToday,
        años: years,
        inflacion: inflation,
        gastoAcumulado: Math.round(gastoAcumulado),
        beneficiarios: beneficiaries,
        nochesDistribucion: {
          xcaret: xcaretTool?.nights || 0,
          x365: x365Tool?.nights || 0,
          rci: rciTool?.weeks || 0,
          signature: signatureTool?.weeks || 0
        }
      };
      
      // Actualizar el localStorage con la estructura correcta
      const updatedProjectionData = {
        ...projectionData,
        summaryFormat: summaryProyeccion
      };
      localStorage.setItem('mdc_vacation_projection', JSON.stringify(updatedProjectionData));
      
      await updateProposal({ projection_data: updatedProjectionData });
      
      if (isEmbed) {
        window.close();
      } else {
        navigate('/dashboard');
      }
    }
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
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
    
    // Re-renderizar la gráfica si estamos en step 3
    if (step === 3) {
      setTimeout(() => drawChart(), 100);
    }
  };

  const getStepNote = (): string => {
    if (step === 1) return 'Pantalla 1 · ¿Cuántas noches al año te ves vacacionando?';
    if (step === 2) return 'Pantalla 2 · ¿Con cuántos beneficiarios te ves viajando?';
    return 'Pantalla 3 · Proyección de inversión';
  };

  const calculateTotalInvestment = (): number => {
    let total = 0;
    for (let i = 1; i <= years; i++) {
      total += spendToday * Math.pow(1 + inflation / 100, i - 1);
    }
    return total;
  };

  const monthlySavings = spendToday / 12;

  return (
    <div className="min-h-screen text-gray-900" 
         style={{ background: 'radial-gradient(1200px 500px at 20% -10%, rgba(255,215,0,.15), transparent 60%), linear-gradient(180deg, #fff, #f6f6f6)' }}>
      
      <style>{`
        /* Ocultar flechas de inputs numéricos */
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
             style={{ backgroundImage: `url('/assets/proyeccion-vacacional/body-${step}.jpg')` }} />
        <div className="absolute inset-0 bg-gradient-to-t from-white via-white/70" />
      </section>

      <main className="max-w-6xl mx-auto -mt-20 px-4 pb-12">
        <header className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <img src="/assets/logos/logo-xcaret.png" alt="MDC" className="h-10" />
            <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">Proyección Vacacional</h1>
          </div>
          <div className="hidden sm:flex items-center gap-2">
            {[1, 2, 3].map(s => (
              <span key={s} className={`px-3 py-1 rounded-full border text-sm ${step === s ? 'bg-black text-white border-black' : 'bg-white border-gray-200'}`}>
                {s}. {s === 1 ? 'Herramientas' : s === 2 ? 'Beneficiarios' : 'Proyección'}
              </span>
            ))}
          </div>
        </header>

        <div className="bg-white border rounded-2xl" style={{ boxShadow: '0 10px 30px rgba(0,0,0,.06)' }}>
          <div className="flex items-center justify-between px-6 py-3 border-b bg-white">
            <div className="text-sm text-gray-600">{getStepNote()}</div>
            <div className="flex items-center gap-2">
              {!isEmbed && (
                <button onClick={() => navigate('/dashboard')} className="px-4 py-2 rounded-xl border bg-gray-100 text-gray-700 hover:bg-gray-200">
                  ← Dashboard
                </button>
              )}
              {step > 1 && (
                <button onClick={handleBack} className="px-4 py-2 rounded-xl border">← Volver</button>
              )}
              <button onClick={handleNext} className="px-4 py-2 rounded-xl bg-black text-white" style={{ boxShadow: '0 6px 20px rgba(212,175,55,.35)' }}>
                {step === 3 ? 'Finalizar' : 'Continuar →'}
              </button>
            </div>
          </div>

          <div className="p-4 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 22vh - 100px)' }}>
            {step === 1 && (
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="text-center mb-3">
                    <h2 className="text-xl font-semibold mb-1">¿Cuántas noches al año te ves vacacionando? 🏖️</h2>
                    <p className="text-sm text-gray-600">Esto nos ayudará a personalizar tus opciones</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Total de noches por año <span className="opacity-60">(sugerido 7-14)</span></label>
                    <input type="number" min="1" max="60" value={totalNights} onChange={(e) => setTotalNights(+e.target.value)} className="w-full rounded-lg border px-3 py-2" />
                  </div>
                  
                  <div className="rounded-2xl border bg-white p-3 text-center">
                    <div className="text-xs uppercase tracking-wide text-gray-500">Noches a Distribuir</div>
                    <div className="font-semibold text-4xl">{totalNights}</div>
                  </div>

                  <div className="text-sm font-medium mt-4">Selecciona las herramientas que te ves utilizando:</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {tools.map(tool => (
                      <label key={tool.key} className="flex items-center gap-3 p-3 rounded-xl border hover:bg-gray-50 cursor-pointer">
                        <input type="checkbox" checked={tool.selected} onChange={() => toggleTool(tool.key)} />
                        <img src={tool.logo} className="w-6 h-6" alt={tool.name} />
                        <span className="text-sm">{tool.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="rounded-xl overflow-hidden border md:h-full">
                  <div className="h-full bg-center bg-cover min-h-[300px]" style={{ backgroundImage: "url('/assets/proyeccion-vacacional/body-2.jpg')" }} />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div className="text-center mb-3">
                    <h2 className="text-xl font-semibold mb-1">¿Con cuántos beneficiarios te ves viajando? 👨‍👩‍👧‍👦</h2>
                    <p className="text-sm text-gray-600">Tú y quienes más disfrutarán de estas vacaciones</p>
                  </div>

                  <div className="rounded-2xl border-2 border-blue-200 bg-blue-50 p-3 text-center">
                    <div className="text-xs uppercase tracking-wide text-blue-700">Noches del Titular (Tú)</div>
                    <div className="font-semibold text-3xl text-blue-700">{totalNights}</div>
                    <div className="text-xs text-gray-600 mt-1">Elegiste esto en el paso anterior</div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">¿Cuántos beneficiarios adicionales? <span className="opacity-60">(0–12)</span></label>
                    <input type="range" min="0" max="12" value={beneficiaries} onChange={(e) => setBeneficiaries(+e.target.value)} className="w-full" />
                    <div className="mt-2 text-lg font-semibold">{beneficiaries} beneficiario(s) adicional(es)</div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">Noches por beneficiario (por año) <span className="opacity-60">(sugerido 7)</span></label>
                    <input type="number" min="0" max="60" value={nightsPerBeneficiary} onChange={(e) => setNightsPerBeneficiary(+e.target.value)} className="w-full rounded-lg border px-3 py-2" />
                  </div>
                  
                  <div className="rounded-2xl border bg-white p-3 text-center">
                    <div className="text-xs uppercase tracking-wide text-gray-500 mb-2">Cálculo Total</div>
                    <div className="text-sm text-gray-600">
                      {totalNights} (titular) + {beneficiaries} × {nightsPerBeneficiary} = 
                    </div>
                    <div className="font-semibold text-4xl text-green-600 mt-1">{totalNightsPerYear}</div>
                    <div className="text-xs text-gray-500 mt-1">Total de noches por año</div>
                  </div>

                  <button onClick={handleRedistribute} className="w-full px-4 py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold">
                    ✨ Calcular tus Noches
                  </button>

                  {showDistribution && (
                    <div className="space-y-3 border-t-2 border-green-200 pt-4 mt-4">
                      <div className="text-sm font-semibold text-green-700 flex items-center gap-2">
                        <span>✓</span> Distribución actualizada - Ajusta si lo deseas:
                      </div>
                      
                      <div className="rounded-2xl border bg-white p-3">
                        <div className="flex justify-between items-center">
                          <div className="text-xs uppercase tracking-wide text-gray-500">Noches a distribuir: <b className="text-lg">{totalNightsPerYear}</b></div>
                          <div className="text-xs uppercase tracking-wide text-gray-500">Noches restantes: <b className={`text-lg ${remainingNights > 0 ? 'text-red-600' : 'text-green-600'}`}>{remainingNights}</b></div>
                        </div>
                        <div className="text-xs text-gray-500 mt-2 text-center">Las semanas (RCI/Signature) son independientes 📅</div>
                      </div>
                      
                      <div className="space-y-3">
                        {tools.filter(t => t.selected).map(tool => {
                          const value = tool.unit === 'nights' ? (tool.nights || 0) : (tool.weeks || 0);
                          const max = tool.unit === 'nights' ? totalNightsPerYear : (tool.max || 4);
                          const unitLabel = tool.unit === 'nights' ? 'noches' : 'semanas';
                          
                          return (
                            <div key={tool.key} className={`p-3 rounded-xl border space-y-2 ${tool.unit === 'weeks' ? 'bg-blue-50 border-blue-200' : 'bg-white'}`}>
                              <div className="flex items-center gap-3">
                                <img src={tool.logo} className="w-6 h-6" alt={tool.name} />
                                <label className="text-sm font-medium">{tool.name}</label>
                              </div>
                              <input type="range" min="0" max={max} value={value} onChange={(e) => updateToolValue(tool.key, +e.target.value)} className="w-full" />
                              <div className="text-right font-semibold">{value} {unitLabel}</div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
                <div className="rounded-xl overflow-hidden border md:h-full">
                  <div className="h-full bg-center bg-cover min-h-[300px]" style={{ backgroundImage: "url('/assets/proyeccion-vacacional/body-1.jpg')" }} />
                </div>
              </div>
            )}

            {step === 3 && (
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
                  
                  <button onClick={() => setShowNights(!showNights)} className="w-full text-sm px-4 py-2 rounded-xl border hover:bg-gray-50">
                    {showNights ? 'Ocultar' : 'Ver'} Distribución de Noches
                  </button>
                  
                  {showNights && (
                    <>
                      <div className="rounded-2xl border-2 border-gradient-to-r from-blue-400 to-purple-500 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 text-center" style={{ boxShadow: '0 8px 24px rgba(59, 130, 246, 0.3)' }}>
                        <div className="flex items-center justify-center gap-2 mb-2">
                          <span className="text-3xl">👨‍👩‍👧‍👦</span>
                          <div className="text-xs uppercase tracking-wide text-purple-700 font-semibold">Mundo Vacacional Compartido</div>
                        </div>
                        <div className="font-black text-5xl bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
                          {beneficiaries + 1}
                        </div>
                        <div className="text-sm font-medium text-gray-700">
                          {beneficiaries === 0 ? 'persona disfrutará' : beneficiaries === 1 ? '2 personas disfrutarán' : `${beneficiaries + 1} personas disfrutarán`} de estas experiencias
                        </div>
                        <div className="mt-2 text-xs text-purple-600 font-semibold">
                          ✨ Creando recuerdos inolvidables juntos
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 p-2 rounded-xl border bg-gray-50">
                        {tools.filter(t => t.selected && ((t.nights || 0) > 0 || (t.weeks || 0) > 0)).map(tool => (
                          <div key={tool.key} className="rounded-xl border p-2 text-center bg-white">
                            <img src={tool.logo} className="h-8 mx-auto mb-1" alt={tool.name} />
                            <div className="font-bold text-xl">{tool.unit === 'nights' ? tool.nights : tool.weeks}</div>
                            <div className="text-xs text-gray-600">{tool.name.split(' ')[0]} / {tool.unit === 'nights' ? 'noches' : 'semanas'}</div>
                          </div>
                        ))}
                      </div>
                    </>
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
            )}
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
          onClick={() => setShowVacationModal(false)}
        >
          <div 
            className="bg-white rounded-2xl max-w-[900px] w-full max-h-[90vh] overflow-y-auto relative"
            style={{ boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}
            onClick={(e) => e.stopPropagation()}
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
                        id="allInclusiveCheck"
                        checked={vacationData.allInclusive}
                        onChange={(e) => setVacationData({...vacationData, allInclusive: e.target.checked, foodPerDay: e.target.checked ? 0 : vacationData.foodPerDay})}
                        className="w-5 h-5"
                      />
                      <span className="text-sm font-semibold">✅ ¿Es un hotel todo incluido?</span>
                    </label>
                  </div>

                  {/* Sección 3: Noches + Habitaciones */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium mb-1.5">¿Cuántas noches?</label>
                      <div className="flex items-center justify-center gap-3 p-1 bg-gray-50 rounded-lg border">
                        <button 
                          onClick={() => setVacationData({...vacationData, nights: Math.max(1, vacationData.nights - 1)})} 
                          className="w-8 h-8 rounded-full bg-white border-2 border-gray-200 hover:bg-black hover:text-white hover:border-black transition-all"
                        >
                          −
                        </button>
                        <div className="text-xl font-semibold min-w-[2.5rem] text-center">{vacationData.nights}</div>
                        <button 
                          onClick={() => setVacationData({...vacationData, nights: Math.min(15, vacationData.nights + 1)})} 
                          className="w-8 h-8 rounded-full bg-white border-2 border-gray-200 hover:bg-black hover:text-white hover:border-black transition-all"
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
                          className="w-8 h-8 rounded-full bg-white border-2 border-gray-200 hover:bg-black hover:text-white hover:border-black transition-all"
                        >
                          −
                        </button>
                        <div className="text-xl font-semibold min-w-[2.5rem] text-center">{vacationData.rooms}</div>
                        <button 
                          onClick={() => {
                            const newRooms = Math.min(10, vacationData.rooms + 1);
                            setVacationData({...vacationData, rooms: newRooms, personsPerRoom: [...vacationData.personsPerRoom, 2]});
                          }} 
                          className="w-8 h-8 rounded-full bg-white border-2 border-gray-200 hover:bg-black hover:text-white hover:border-black transition-all"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Sección 4: Personas por habitación */}
                  {vacationData.rooms === 1 ? (
                    <div>
                      <label className="block text-xs font-medium mb-1.5">¿Cuántas personas en la habitación?</label>
                      <div className="flex items-center justify-center gap-3 p-1 bg-gray-50 rounded-lg border">
                        <button 
                          onClick={() => {
                            const newPersons = [...vacationData.personsPerRoom];
                            newPersons[0] = Math.max(1, newPersons[0] - 1);
                            setVacationData({...vacationData, personsPerRoom: newPersons});
                          }} 
                          className="w-8 h-8 rounded-full bg-white border-2 border-gray-200 hover:bg-black hover:text-white hover:border-black transition-all"
                        >
                          −
                        </button>
                        <div className="text-xl font-semibold min-w-[2.5rem] text-center">{vacationData.personsPerRoom[0]}</div>
                        <button 
                          onClick={() => {
                            const newPersons = [...vacationData.personsPerRoom];
                            newPersons[0] = Math.min(6, newPersons[0] + 1);
                            setVacationData({...vacationData, personsPerRoom: newPersons});
                          }} 
                          className="w-8 h-8 rounded-full bg-white border-2 border-gray-200 hover:bg-black hover:text-white hover:border-black transition-all"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-gray-50 rounded-lg p-2 space-y-2">
                      <div className="text-xs font-medium text-gray-600 mb-1">Personas por habitación:</div>
                      {vacationData.personsPerRoom.map((persons, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <label className="text-xs font-medium min-w-[50px]">Hab. {idx + 1}:</label>
                          <div className="flex items-center gap-2 p-1 bg-white rounded border" style={{ width: '130px' }}>
                            <button 
                              onClick={() => {
                                const newPersons = [...vacationData.personsPerRoom];
                                newPersons[idx] = Math.max(1, newPersons[idx] - 1);
                                setVacationData({...vacationData, personsPerRoom: newPersons});
                              }} 
                              className="w-7 h-7 rounded-full bg-white border border-gray-200 hover:bg-black hover:text-white text-sm transition-all"
                            >
                              −
                            </button>
                            <div className="text-base font-semibold flex-1 text-center">{persons}</div>
                            <button 
                              onClick={() => {
                                const newPersons = [...vacationData.personsPerRoom];
                                newPersons[idx] = Math.min(6, newPersons[idx] + 1);
                                setVacationData({...vacationData, personsPerRoom: newPersons});
                              }} 
                              className="w-7 h-7 rounded-full bg-white border border-gray-200 hover:bg-black hover:text-white text-sm transition-all"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Sección 5: Costos principales */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium mb-1.5">Costo por persona/noche</label>
                      <div className="flex items-center gap-1">
                        <span className="text-lg font-semibold">$</span>
                        <input 
                          type="number" 
                          min="0" 
                          step="100" 
                          placeholder="1500"
                          value={vacationData.pricePerNight || ''}
                          onChange={(e) => setVacationData({...vacationData, pricePerNight: +e.target.value})}
                          className="flex-1 rounded-lg border px-2 py-1.5 text-sm"
                        />
                      </div>
                    </div>
                    {!vacationData.allInclusive && (
                      <div>
                        <label className="block text-xs font-medium mb-1.5">Comida por persona/día</label>
                        <div className="flex items-center gap-1">
                          <span className="text-lg font-semibold">$</span>
                          <input 
                            type="number" 
                            min="0" 
                            step="50" 
                            placeholder="800"
                            value={vacationData.foodPerDay || ''}
                            onChange={(e) => setVacationData({...vacationData, foodPerDay: +e.target.value})}
                            className="flex-1 rounded-lg border px-2 py-1.5 text-sm"
                          />
                        </div>
                        <div className="text-xs text-gray-500 mt-1">Para {vacationData.nights + 1} días</div>
                      </div>
                    )}
                  </div>

                  {/* Sección 6: Gastos adicionales */}
                  <div className="rounded-lg border border-gray-200 bg-gray-50 p-2">
                    <div className="text-xs font-medium text-gray-600 mb-1.5">Gastos adicionales:</div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-xs font-medium mb-1">Entretenimiento</label>
                        <div className="flex items-center gap-1">
                          <span className="text-sm font-semibold">$</span>
                          <input 
                            type="number" 
                            min="0" 
                            step="100" 
                            placeholder="2000"
                            value={vacationData.entertainment || ''}
                            onChange={(e) => setVacationData({...vacationData, entertainment: +e.target.value})}
                            className="flex-1 rounded-lg border px-2 py-1.5 text-sm"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">Transporte</label>
                        <div className="flex items-center gap-1">
                          <span className="text-sm font-semibold">$</span>
                          <input 
                            type="number" 
                            min="0" 
                            step="100" 
                            placeholder="3000"
                            value={vacationData.transport || ''}
                            onChange={(e) => setVacationData({...vacationData, transport: +e.target.value})}
                            className="flex-1 rounded-lg border px-2 py-1.5 text-sm"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">Tours</label>
                        <div className="flex items-center gap-1">
                          <span className="text-sm font-semibold">$</span>
                          <input 
                            type="number" 
                            min="0" 
                            step="100" 
                            placeholder="4000"
                            value={vacationData.tours || ''}
                            onChange={(e) => setVacationData({...vacationData, tours: +e.target.value})}
                            className="flex-1 rounded-lg border px-2 py-1.5 text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Sección 7: Total de esta vacación */}
                  <div 
                    className="rounded-xl p-4 text-center text-white"
                    style={{ 
                      background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)', 
                      boxShadow: '0 10px 30px rgba(245, 158, 11, 0.3)' 
                    }}
                  >
                    <div className="text-xs opacity-90 mb-1">Esta vacación te está costando:</div>
                    <div className="text-3xl font-bold">{money(calculateTotalVacationCost())}</div>
                  </div>

                  {/* Sección 8: Selección de gasto */}
                  <div className="rounded-lg border-2 border-green-200 bg-green-50 p-3">
                    <div className="text-sm font-semibold mb-2">¿Qué gasto quieres usar para tu proyección?</div>
                    <div className="space-y-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input 
                          type="radio" 
                          id="useVacationTotal"
                          name="vacationOption"
                          checked={vacationData.useVacationTotal}
                          onChange={() => setVacationData({...vacationData, useVacationTotal: true})}
                          className="w-4 h-4"
                        />
                        <span className="text-sm">Usar el total de esta vacación</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input 
                          type="radio" 
                          id="useComfortableSpend"
                          name="vacationOption"
                          checked={!vacationData.useVacationTotal}
                          onChange={() => setVacationData({...vacationData, useVacationTotal: false})}
                          className="w-4 h-4"
                        />
                        <span className="text-sm">Usar un gasto cómodo anual</span>
                      </label>
                      
                      {!vacationData.useVacationTotal && (
                        <div className="mt-2 pl-6">
                          <label className="block text-xs font-medium mb-1">Gasto cómodo anual:</label>
                          <div className="flex items-center gap-1">
                            <span className="text-lg font-semibold">$</span>
                            <input 
                              type="number" 
                              id="comfortableAnnualSpend"
                              min="0" 
                              step="1000" 
                              placeholder="50000"
                              value={vacationData.comfortableAnnualSpend || ''}
                              onChange={(e) => setVacationData({...vacationData, comfortableAnnualSpend: +e.target.value})}
                              className="flex-1 rounded-lg border px-2 py-1.5"
                            />
                          </div>
                          <div className="text-xs text-gray-600 mt-1">💚 Un monto que te haga sentir tranquilo</div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Sección 9: Botón aplicar */}
                  <button 
                    onClick={applyVacationCost}
                    className="w-full px-4 py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold transition-colors"
                  >
                    Aplicar a mi Proyección
                  </button>
                </div>

                {/* Columna derecha - Imagen decorativa */}
                <div className="hidden md:block rounded-xl overflow-hidden border border-gray-200 h-full min-h-[500px]">
                  <div 
                    className="h-full bg-center bg-cover" 
                    style={{ backgroundImage: "url('/assets/proyeccion-vacacional/body-1.jpg')" }} 
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProyeccionVacacional;
