import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { saveToolData, getMesaIdFromContext } from '@/utils/mesaStorage';

interface MesaContext {
  mesaId: string;
  internalId: number;
  returnTo?: string;
  nombreFamilia?: string;
}

const SocioVsNoSocio = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [embedMode, setEmbedMode] = useState(false);
  const [fromPresentation, setFromPresentation] = useState(false);
  const [mesaContext, setMesaContext] = useState<MesaContext | null>(null);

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

  // Detectar si viene desde la presentación
  useEffect(() => {
    const isFromPresentation = sessionStorage.getItem('fromPresentation') === 'true';
    setFromPresentation(isFromPresentation);
    
    // Limpiar el flag después de detectarlo
    if (isFromPresentation) {
      sessionStorage.removeItem('fromPresentation');
    }
  }, []);

  // Detectar modo embebido (?embed=1)
  useEffect(() => {
    setEmbedMode(new URLSearchParams(location.search).get('embed') === '1');
  }, [location.search]);

  // Función para regresar a la presentación
  const handleBackToPresentation = () => {
    navigate('/presentation');
  };

  // Función para regresar al dashboard o mesa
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

  // Estado de la calculadora
  const [state, setState] = useState({
    personas: 2,
    noches: 2,
    cuartos: 1,
    ocupantesPorCuarto: [2],
    precioHuesped: 0,
    precioSocio: 0,
    moneda: 'USD',
    fx: 1,
    selectedParks: new Set(),
    selectedGourmet: new Set(),
    selectedTransport: new Set(),
    selectedBebida: null as string | null,
    selectedHotel: null as 'comun' | 'cinco_estrellas' | 'cinco_diamantes' | 'custom' | 'package' | null,
    confettiFired: false,
    customHotel: {
      category: '' as string,
      pricePerNight: 0 as number,
      configured: false as boolean
    },
    customPackage: {
      category: '' as string,
      totalCost: 0 as number,
      configured: false as boolean
    }
  });

  const [currentSlide, setCurrentSlide] = useState(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [showComparison, setShowComparison] = useState(false);
  const [isHotelConfigModalVisible, setIsHotelConfigModalVisible] = useState(false);
  const [isPackageConfigModalVisible, setIsPackageConfigModalVisible] = useState(false);
  const [tempHotelCategory, setTempHotelCategory] = useState('');
  const [tempHotelPrice, setTempHotelPrice] = useState('');
  const [tempPackageCategory, setTempPackageCategory] = useState('');
  const [tempPackageCost, setTempPackageCost] = useState('');
  
  // Estados para calculadora de precio por persona
  const [isPriceCalculatorOpen, setIsPriceCalculatorOpen] = useState(false);
  const [calcPrecioTotalNoSocio, setCalcPrecioTotalNoSocio] = useState('');
  const [calcPrecioTotalSocio, setCalcPrecioTotalSocio] = useState('');
  const [calcNoches, setCalcNoches] = useState(2);
  const [calcPersonas, setCalcPersonas] = useState(2);

  // Interfaces
  interface Item {
    id: string;
    name: string;
    price: number;
    icon: string;
    type?: string;
    priceless?: boolean;
  }

  // Datos base en USD
  const BASE_PARKS_USD: Item[] = [
    { id:'xcaret', name:'Xcaret Park', price:209.99, icon: 'fas fa-tree' }, 
    { id:'xelha', name:'Xel-Há Park', price:164.99, icon: 'fas fa-fish' },
    { id:'xplor', name:'Xplor Park', price:194.99, icon: 'fas fa-helmet-safety' }, 
    { id:'xplor_f', name:'Xplor Fuego', price:164.99, icon: 'fas fa-fire' },
    { id:'xenses', name:'Xenses', price:114.99, icon: 'fas fa-lightbulb' }, 
    { id:'xoximilco', name:'Xoximilco', price:144.99, icon: 'fas fa-music' },
    { id:'xenotes', name:'Tour Xenotes', price:149.99, icon: 'fas fa-water' }, 
    { id:'xichen', name:'Tour Xichén', price:194.99, icon: 'fas fa-monument' },
  ];

  const BASE_GOURMET_USD: Item[] = [
    { id: 'desayuno', name: 'Desayuno Gourmet Diario', price: 20, icon: 'fas fa-coffee' }, 
    { id: 'comida', name: 'Comida Gourmet Diaria', price: 30, icon: 'fas fa-utensils' },
    { id: 'cena', name: 'Cena Gourmet Diaria', price: 50, icon: 'fas fa-wine-glass' }, 
    { id: 'cena_esp', name: 'Cena Especial de Autor', price: 100, icon: 'fas fa-star' },
    { id: 'bebidas', name: 'Bebidas & Snacks en Piscina', price: 30, icon: 'fas fa-cocktail' },
  ];

  const BASE_TRANSPORT_USD: Item[] = [
    { id: 'llegada', name: 'Transporte Aeropuerto -> Hotel', price: 75, icon: 'fas fa-plane-arrival' },
    { id: 'salida', name: 'Transporte Hotel -> Aeropuerto', price: 75, icon: 'fas fa-plane-departure' },
    { id: 'vip', name: 'Acceso Salón VIP Aeropuerto', price: 50, priceless: true, icon: 'fas fa-crown' },
  ];

  const BASE_BEBIDAS_USD: Item[] = [
    { id: 'premium_clasico', name: 'Premium Clásico', price: 50, icon: 'fas fa-glass-whiskey' },
    { id: 'premium_reserva', name: 'Premium Reserva', price: 100, icon: 'fas fa-wine-bottle' },
    { id: 'premium_gran_reserva', name: 'Premium Gran Reserva', price: 150, icon: 'fas fa-gem' }
  ];

  const [allItems, setAllItems] = useState<Item[]>([]);

  // Funciones de formato y utilidades
  const fmt = (amount) => new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: state.moneda,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);

  // Decidir moneda y convertir precios
  const decideCurrency = () => {
    const avgPrice = (state.precioSocio + state.precioHuesped) / 2;
    let newMoneda, newFx;
    
    if (avgPrice > 1500) { 
      newMoneda = 'MXN'; 
      newFx = 20;
    } else { 
      newMoneda = 'USD'; 
      newFx = 1; 
    }

    const applyFx = (item) => ({ ...item, price: +(item.price * newFx) });
    const newAllItems = [
      ...BASE_PARKS_USD.map(applyFx).map(it => ({...it, type: 'parks'})),
      ...BASE_GOURMET_USD.map(applyFx).map(it => ({...it, type: 'gourmet'})),
      ...BASE_TRANSPORT_USD.map(applyFx).map(it => ({...it, type: 'transport'})),
      ...BASE_BEBIDAS_USD.map(applyFx).map(it => ({...it, type: 'bebidas'}))
    ];

    setState(prev => ({ ...prev, moneda: newMoneda, fx: newFx }));
    setAllItems(newAllItems);
  };

  // Renderizar selectores de ocupantes por cuarto
  const renderRoomSelectors = () => {
    if (state.cuartos === 1) {
      return (
        <div className="room-selectors-container">
          <div className="room-selector">
            <label htmlFor="single-room-occupants">Personas en el Cuarto</label>
            <select
              id="single-room-occupants"
              value={state.personas}
              onChange={(e) => {
                const newPersonas = parseInt(e.target.value);
                setState(prev => ({ 
                  ...prev, 
                  personas: newPersonas,
                  ocupantesPorCuarto: [newPersonas]
                }));
              }}
            >
              <option value={2}>2 personas</option>
              <option value={3}>3 personas</option>
              <option value={4}>4 personas</option>
            </select>
          </div>
        </div>
      );
    }
    
    return (
      <div className="room-selectors-container">
        {Array.from({ length: state.cuartos }, (_, i) => (
          <div key={i} className="room-selector">
            <label htmlFor={`room-occupants-${i}`}>Personas en Cuarto {i + 1}</label>
            <select
              id={`room-occupants-${i}`}
              value={state.ocupantesPorCuarto[i] || 2}
              onChange={(e) => {
                const newOcupantes = [...state.ocupantesPorCuarto];
                newOcupantes[i] = parseInt(e.target.value);
                setState(prev => ({ ...prev, ocupantesPorCuarto: newOcupantes }));
                calcularEstancia();
              }}
            >
              <option value={2}>2 personas</option>
              <option value={3}>3 personas</option>
              <option value={4}>4 personas</option>
            </select>
          </div>
        ))}
      </div>
    );
  };

  // Calcular estancia
  const calcularEstancia = () => {
    const numCuartosPrevio = state.cuartos;
    
    setState(prev => {
      const newState = { ...prev };
      
      if (newState.cuartos !== numCuartosPrevio) {
        while (newState.ocupantesPorCuarto.length < newState.cuartos) {
          newState.ocupantesPorCuarto.push(2);
        }
        if (newState.ocupantesPorCuarto.length > newState.cuartos) {
          newState.ocupantesPorCuarto.length = newState.cuartos;
        }
      }
      
      newState.personas = newState.ocupantesPorCuarto.reduce((sum, current) => sum + current, 0);
      
      return newState;
    });
  };

  // Cálculos
  const calculations = {
    totalHuesped: state.precioHuesped * state.personas * state.noches,
    totalSocio: state.precioSocio * state.personas * state.noches,
    ahorroEstancia: (state.precioHuesped * state.personas - state.precioSocio * state.personas) * state.noches,
    costoEstancia: state.precioSocio * state.personas * state.noches,
    valorIncluido: computeSelectedTotal(),
    resultadoNeto: (state.precioSocio * state.personas * state.noches) - computeSelectedTotal(),
    porcentajeCubierto: state.precioSocio * state.personas * state.noches > 0 
      ? (computeSelectedTotal() / (state.precioSocio * state.personas * state.noches)) * 100 
      : (computeSelectedTotal() > 0 ? 100 : 0)
  };

  const porcentajeAhorro = calculations.totalHuesped > 0 
    ? (calculations.ahorroEstancia / calculations.totalHuesped) * 100 
    : 0;

  // Computar total seleccionado
  function computeSelectedTotal(): number {
    let grandTotal = 0;
    
    const parksValue = Array.from(state.selectedParks).reduce((total: number, id: string) => {
      const item = allItems.find(x => x.id === id);
      return total + (item && !item.priceless ? item.price : 0);
    }, 0);
    const parksTotal: number = Number(parksValue) * Number(state.personas);
    grandTotal += parksTotal;

    const gourmetDailyValue = Array.from(state.selectedGourmet).reduce((total: number, id: string) => {
      const item = allItems.find(x => x.id === id);
      return total + (item && !item.priceless ? item.price : 0);
    }, 0);
    const gourmetTotal: number = Number(gourmetDailyValue) * Number(state.personas) * Number(state.noches);
    grandTotal += gourmetTotal;

    const transportTotal = Array.from(state.selectedTransport).reduce((total: number, id: string) => {
      const item = allItems.find(x => x.id === id);
      return total + (item && !item.priceless ? item.price : 0);
    }, 0);
    grandTotal += Number(transportTotal);

    const bebidaItem = allItems.find(x => x.id === state.selectedBebida && x.type === 'bebidas');
    const bebidasTotal = bebidaItem ? bebidaItem.price * state.personas * state.noches : 0;
    grandTotal += bebidasTotal;

    // Agregar hotel/paquete seleccionado
    if (state.selectedHotel) {
      if (state.selectedHotel === 'package') {
        // Paquete personalizado - NO se multiplica por noches
        const packageCost = state.customPackage.totalCost;
        grandTotal += packageCost;
      } else if (state.selectedHotel === 'custom') {
        // Hotel personalizado - SÍ se multiplica por noches y cuartos
        const hotelCost = state.customHotel.pricePerNight * state.noches * state.cuartos;
        grandTotal += hotelCost;
      } else {
        // Hoteles predefinidos - SÍ aplican tipo de cambio y se multiplican
        const hotelPrices = {
          'comun': 100,
          'cinco_estrellas': 350,
          'cinco_diamantes': 850
        };
        const hotelCost = hotelPrices[state.selectedHotel] * state.noches * state.cuartos * state.fx;
        grandTotal += hotelCost;
      }
    }

    return grandTotal;
  }

  // Cálculos de comparación para nueva visualización
  const costoSocio = calculations.totalSocio;
  const gastoActual = computeSelectedTotal();
  const porcentajeVsSocio = costoSocio > 0 ? (gastoActual / costoSocio) * 100 : 0;
  const diferencia = Math.abs(gastoActual - costoSocio);

  // Calcular precio del hotel seleccionado
  const calcularPrecioHotel = () => {
    if (!state.selectedHotel) return 0;
    
    if (state.selectedHotel === 'package') {
      return state.customPackage.totalCost;
    }
    
    if (state.selectedHotel === 'custom') {
      return state.customHotel.pricePerNight * state.noches * state.cuartos;
    }
    
    const prices = { comun: 100, cinco_estrellas: 350, cinco_diamantes: 850 };
    return prices[state.selectedHotel] * state.noches * state.cuartos * state.fx;
  };

  // Toggle item
  const toggleItem = (itemId, type) => {
    setState(prev => {
      const stateKey = `selected${type.charAt(0).toUpperCase() + type.slice(1)}`;
      const selectedSet = new Set(prev[stateKey]);
      
      if (selectedSet.has(itemId)) {
        selectedSet.delete(itemId);
      } else {
        selectedSet.add(itemId);
      }
      
      return { ...prev, [stateKey]: selectedSet };
    });
  };

  // Toggle hotel (exclusivo)
  const toggleHotel = (hotelType: 'comun' | 'cinco_estrellas' | 'cinco_diamantes' | 'custom' | 'package') => {
    setState(prev => ({
      ...prev,
      selectedHotel: prev.selectedHotel === hotelType ? null : hotelType
    }));
  };

  // Toggle bebida (exclusivo)
  const toggleBebida = (bebidaId: string) => {
    setState(prev => ({
      ...prev,
      selectedBebida: prev.selectedBebida === bebidaId ? null : bebidaId
    }));
  };

  // Resetear solo configuración de hotel/paquete custom
  const resetCustomConfig = () => {
    setState(prev => ({
      ...prev,
      customHotel: {
        category: '',
        pricePerNight: 0,
        configured: false
      },
      customPackage: {
        category: '',
        totalCost: 0,
        configured: false
      },
      selectedHotel: null
    }));
  };

  // Limpiar selecciones
  const clearAllSelections = () => {
    setState(prev => ({
      ...prev,
      selectedParks: new Set(),
      selectedGourmet: new Set(),
      selectedTransport: new Set(),
      selectedBebida: null,
      selectedHotel: null,
      customHotel: {
        category: '',
        pricePerNight: 0,
        configured: false
      },
      customPackage: {
        category: '',
        totalCost: 0,
        configured: false
      }
    }));
  };

  // Manejar guardado de hotel personalizado
  const handleSaveCustomHotel = () => {
    const price = parseFloat(tempHotelPrice);
    if (!tempHotelCategory || !price || price <= 0) return;
    
    setState(prev => ({
      ...prev,
      customHotel: {
        category: tempHotelCategory,
        pricePerNight: price,
        configured: true
      },
      selectedHotel: 'custom'
    }));
    setIsHotelConfigModalVisible(false);
    setTempHotelCategory('');
    setTempHotelPrice('');
  };

  const handleCancelCustomHotel = () => {
    setIsHotelConfigModalVisible(false);
    setTempHotelCategory('');
    setTempHotelPrice('');
  };

  // Manejar guardado de paquete personalizado
  const handleSaveCustomPackage = () => {
    const cost = parseFloat(tempPackageCost);
    if (!tempPackageCategory || !cost || cost <= 0) return;
    
    setState(prev => ({
      ...prev,
      customPackage: {
        category: tempPackageCategory,
        totalCost: cost,
        configured: true
      },
      selectedHotel: 'package'
    }));
    setIsPackageConfigModalVisible(false);
    setTempPackageCategory('');
    setTempPackageCost('');
  };

  const handleCancelCustomPackage = () => {
    setIsPackageConfigModalVisible(false);
    setTempPackageCategory('');
    setTempPackageCost('');
  };

  // Función para calcular precio por persona
  const handleCalculatePricePerPerson = () => {
    const precioNoSocio = parseFloat(calcPrecioTotalNoSocio) || 0;
    const precioSocio = parseFloat(calcPrecioTotalSocio) || 0;
    
    if (precioNoSocio > 0 && precioSocio > 0 && calcNoches > 0 && calcPersonas > 0) {
      const precioHuespedCalculado = precioNoSocio / calcNoches / calcPersonas;
      const precioSocioCalculado = precioSocio / calcNoches / calcPersonas;
      
      setState(prev => ({
        ...prev,
        precioHuesped: Math.round(precioHuespedCalculado * 100) / 100,
        precioSocio: Math.round(precioSocioCalculado * 100) / 100,
        noches: calcNoches,
        personas: calcPersonas
      }));
      
      // Guardar en localStorage para el resumen ejecutivo (con prefijo de mesa si aplica)
      const totalNoSocio = Math.round(precioHuespedCalculado * calcNoches * calcPersonas * 100) / 100;
      const totalSocio = Math.round(precioSocioCalculado * calcNoches * calcPersonas * 100) / 100;
      const summaryData = {
        precioNoSocio: Math.round(precioHuespedCalculado * 100) / 100,
        precioSocio: Math.round(precioSocioCalculado * 100) / 100,
        noches: calcNoches,
        personas: calcPersonas,
        totalNoSocio,
        totalSocio,
        ahorro: totalNoSocio - totalSocio,
        moneda: 'USD' as const
      };
      saveToolData('mdc_summary_socio', summaryData);
      
      setIsPriceCalculatorOpen(false);
      
      // Resetear los valores del calculador
      setCalcPrecioTotalNoSocio('');
      setCalcPrecioTotalSocio('');
      setCalcNoches(2);
      setCalcPersonas(2);
    }
  };

  // Confetti
  const launchConfetti = () => {
    const duration = 3 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 1000 };
    
    function randomInRange(min, max) { return Math.random() * (max - min) + min; }
    
    const interval = setInterval(() => {
      const timeLeft = animationEnd - Date.now();
      if (timeLeft <= 0) return clearInterval(interval);
      const particleCount = 50 * (timeLeft / duration);
      
      if ((window as any).confetti) {
        (window as any).confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
        (window as any).confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
      }
    }, 250);
  };

  // Guardar en Supabase
  const saveCalculatorData = async () => {
    try {
      const calculatorData = {
        calculator_type: 'socio_vs_nosocio',
        config_data: {
          personas: state.personas,
          noches: state.noches,
          cuartos: state.cuartos,
          ocupantesPorCuarto: state.ocupantesPorCuarto,
          precioHuesped: state.precioHuesped,
          precioSocio: state.precioSocio,
          moneda: state.moneda,
          fx: state.fx,
          customHotel: state.customHotel
        },
        selected_items: {
          parks: Array.from(state.selectedParks) as string[],
          gourmet: Array.from(state.selectedGourmet) as string[],
          transport: Array.from(state.selectedTransport) as string[],
          bebida: state.selectedBebida,
          selectedHotel: state.selectedHotel
        } as any,
        results: {
          totalHuesped: calculations.totalHuesped,
          totalSocio: calculations.totalSocio,
          ahorroEstancia: calculations.ahorroEstancia,
          costoEstancia: calculations.costoEstancia,
          valorIncluido: calculations.valorIncluido,
          resultadoNeto: calculations.resultadoNeto,
          porcentajeCubierto: calculations.porcentajeCubierto,
          porcentajeAhorro: porcentajeAhorro,
          hotelComparison: state.selectedHotel ? {
            type: state.selectedHotel,
            cost: calcularPrecioHotel()
          } : null
        },
        total_savings: calculations.ahorroEstancia + Math.abs(calculations.resultadoNeto < 0 ? calculations.resultadoNeto : 0)
      };

      const { error } = await supabase
        .from('calculator_results')
        .insert(calculatorData);

      if (error) {
        console.error('Error saving calculator data:', error);
      }
    } catch (error) {
      console.error('Error saving calculator data:', error);
    }
  };

  // Efectos
  // Cargar hotel y paquete personalizados desde localStorage
  useEffect(() => {
    const savedHotel = localStorage.getItem('customHotel');
    const savedPackage = localStorage.getItem('customPackage');
    
    if (savedHotel) {
      try {
        const parsed = JSON.parse(savedHotel);
        setState(prev => ({ ...prev, customHotel: parsed }));
      } catch (e) {
        console.error('Error loading custom hotel:', e);
      }
    }
    
    if (savedPackage) {
      try {
        const parsed = JSON.parse(savedPackage);
        setState(prev => ({ ...prev, customPackage: parsed }));
      } catch (e) {
        console.error('Error loading custom package:', e);
      }
    }
  }, []);

  // Guardar hotel y paquete personalizados en localStorage
  useEffect(() => {
    if (state.customHotel.configured) {
      localStorage.setItem('customHotel', JSON.stringify(state.customHotel));
    }
  }, [state.customHotel]);
  
  useEffect(() => {
    if (state.customPackage.configured) {
      localStorage.setItem('customPackage', JSON.stringify(state.customPackage));
    }
  }, [state.customPackage]);

  useEffect(() => {
    decideCurrency();
  }, [state.precioHuesped, state.precioSocio]);

  useEffect(() => {
    if (calculations.resultadoNeto < 0 && !state.confettiFired && calculations.valorIncluido > 0) {
      launchConfetti();
      setState(prev => ({ ...prev, confettiFired: true }));
    }
  }, [calculations.resultadoNeto, state.confettiFired, calculations.valorIncluido]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (calculations.valorIncluido > 0) {
        saveCalculatorData();
      }
    }, 1000);

    return () => clearTimeout(timeoutId);
  }, [state.selectedParks, state.selectedGourmet, state.selectedTransport, state.selectedBebida, state.selectedHotel]);

  return (
    <div className="min-h-screen" style={{ background: '#F8F9FA', fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}>
      {/* Cargar FontAwesome y Confetti */}
      <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.2.0/css/all.min.css" rel="stylesheet" />
      <script src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.2/dist/confetti.browser.min.js"></script>
      
      {/* Estilos CSS inline para mantener el diseño original */}
      <style>{`
        :root {
          --bg: #F8F9FA; --card: #FFFFFF; --border: #DEE2E6; --text: #212529; --muted: #6C757D;
          --primary: #AD884A; --green: #00A799; --red: #D9534F; --blue: #3498DB; --orange: #F39C12;
          --radius: 16px; --shadow: 0 8px 16px rgba(0, 0, 0, 0.05);
        }
        .shell{max-width:1200px;margin:16px auto 24px;padding:0 16px; position: relative;}
        .card{background:var(--card);border:1px solid var(--border);border-radius:var(--radius);box-shadow:var(--shadow)}
        .slide{display:none}
        .slide.active{display:block}
        .grid1, .grid2{display:grid;grid-template-columns:1.05fr 0.95fr;gap:14px}
        @media (max-width:1024px){.grid1, .grid2{grid-template-columns:1fr}}
        .panel, .kpi-block, .parks{padding:16px}
        .section-title{display:flex;gap:8px;align-items:center;margin:0 0 10px;font-weight:700;color:var(--text)}
        .input-group{margin-bottom:12px}
        .input-label{display:block;margin-bottom:6px;font-size:14px;font-weight:600}
        .input-wrapper{position:relative}
        .currency{position:absolute;left:12px;top:50%;transform:translateY(-50%);color:var(--muted);font-weight:700}
        .input-field{width:100%;padding:10px 12px 10px 30px;border:1px solid var(--border);border-radius:12px;background:#fff;color:var(--text);font-weight:600;outline:none; transition: all 0.2s ease;}
        .input-field:focus{border-color:var(--primary);box-shadow:0 0 0 4px rgba(173, 136, 74, .15)}
        .controls{display:grid;grid-template-columns:1fr 1fr;gap:12px}
        .control{border:1px solid var(--border);border-radius:12px;padding:12px;background:#F8F9FA}
        .control-label{font-size:12px;font-weight:700;margin-bottom:6px}
        input[type=range].slider{width:100%;accent-color:var(--primary)}
        .slider-value{text-align:center;font-weight:700;color:var(--text)}
        .summary{padding:12px}
        .summary h4{margin:0 0 8px;font-size:12px;color:var(--muted);text-transform:uppercase;letter-spacing:.04em;font-weight:700}
        .summary-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
        .summary-card{border:1px solid var(--border);border-radius:14px;padding:12px;background:#fff}
        .summary-card .label{font-size:12px;color:var(--muted);font-weight:700;margin-bottom:6px}
        .summary-card .value{font-size:clamp(18px,3.4vw,24px);font-weight:700}
        .right1{display:flex;flex-direction:column;gap:12px;padding:12px}
        .image-frame{border:1px solid var(--border);border-radius:14px;overflow:hidden;aspect-ratio:4/3;background:#eef2f7}
        .image-frame img{width:100%;height:100%;object-fit:cover}
        .price-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}
        .price-card{padding:12px;text-align:center;border:1px solid var(--border);border-radius:14px;background:#fff}
        .price-card.guest{border-left:5px solid var(--red)}
        .price-card.member{border-left:5px solid var(--green)}
        .amount{font-size:clamp(20px,3.4vw,30px);font-weight:700;margin-bottom:4px}
        .amount.member{color:var(--green)} .amount.guest{color:var(--red)}
        .desc{color:#334155;font-weight:500;font-size:13px}
        .savings{border-radius:14px;padding:14px;color:#fff;text-align:center;background:linear-gradient(135deg, var(--primary) 0%, var(--green) 100%);box-shadow:0 8px 20px rgba(0, 167, 153, .25), 0 2px 4px rgba(0,0,0,.08)}
        .savings .big{font-size:clamp(22px,4.6vw,34px);font-weight:700;text-shadow:0 2px 6px rgba(0,0,0,.35)}
        .footer1{margin-top:10px;display:flex;justify-content:flex-end}
        .btn{appearance:none;border:none;cursor:pointer;border-radius:999px;padding:12px 18px;font-weight:700; transition: all 0.2s ease-in-out;}
        .btn-primary{background:var(--text);color:#fff;box-shadow:0 6px 12px rgba(0,0,0,.15); transform: translateY(0);}
        .btn-primary:hover{background:var(--primary); transform: translateY(-2px); box-shadow:0 8px 20px rgba(173, 136, 74, .25);}
        .btn-ghost{appearance:none;border:1px solid var(--border);background:#fff;color:var(--text);border-radius:10px;padding:10px 12px;font-weight:700}
        .kpi-block{display:flex;flex-direction:column;gap:16px}
        .parks{padding:16px}
        .group-title{margin:6px 0 8px;color:var(--muted);font-weight:700;font-size:12px;letter-spacing:.04em;text-transform:uppercase}
        .toggle{appearance:none;border:1px solid var(--border);background:#fff;color:var(--text);border-radius:12px;padding:10px 12px;font-weight:700;display:flex;justify-content:space-between;align-items:center;width:100%;cursor:pointer;margin-bottom:8px; transition: all 0.2s ease;}
        .toggle[aria-pressed="true"]{color:var(--green); border-color:var(--green);box-shadow:0 0 0 4px rgba(0, 167, 153, .15)}
        .badge{font-weight:800;color:var(--primary);background:rgba(173, 136, 74, .08);border:1px solid rgba(173, 136, 74, .2);border-radius:999px;padding:2px 8px;font-size:12px}
        .badge.priceless { background: var(--primary); color: white; border-color: var(--primary); }
        .nav2{margin-top:8px;display:flex;justify-content:space-between;gap:8px}
        .value-meter { border: 1px solid var(--border); border-radius: var(--radius); padding: 16px; }
        .meter-header { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 8px; }
        .meter-label { font-size: 14px; font-weight: 600; color: var(--muted); }
        .meter-value { font-size: 18px; font-weight: 700; color: var(--text); }
        .meter-bar-container { width: 100%; background-color: #e9ecef; border-radius: 8px; height: 24px; overflow: hidden; position: relative; }
        .meter-bar { height: 100%; width: 0; border-radius: 8px; background-color: var(--blue); transition: width 0.4s ease-out, background-color 0.4s ease; }
        .meter-bar-text { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); color: white; font-size: 12px; font-weight: 700; text-shadow: 0 1px 2px rgba(0,0,0,0.4); }
        .final-result { text-align: center; padding: 12px; border-radius: 14px; margin-top: 12px; transition: background .3s ease; }
        .final-result .headline { font-size: clamp(18px, 4vw, 28px); font-weight: 800; margin-bottom: 4px; }
        .final-result .subtext { font-size: 14px; font-weight: 500; }
        .result-paying { background: #f8f9fa; border: 1px solid var(--border); }
        .result-saving { background: linear-gradient(135deg, var(--primary) 0%, var(--green) 100%); color: white; box-shadow: 0 8px 20px rgba(0, 167, 153, .25);}
        .gourmet-breakdown { background-color: #F8F9FA; border: 1px solid var(--border); border-radius: 12px; padding: 12px; margin-top: 8px; font-size: 13px; color: var(--muted); display: none; }
        .gourmet-breakdown.visible { display: block; }
        .gourmet-breakdown strong { color: var(--text); font-weight: 700; }
        .btn-secondary { background: #fff; color: var(--primary); border: 1px solid var(--primary); padding: 8px 16px; font-size: 14px; margin-top: 12px; width: 100%; }
        .btn-secondary:hover { background: rgba(173, 136, 74, .05); }
        .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.6); z-index: 998; display: none; align-items: center; justify-content: center; }
        .modal-overlay.visible { display: flex; }
        .modal-content { background: var(--bg); border-radius: var(--radius); box-shadow: 0 20px 40px rgba(0,0,0,0.3); width: 90%; max-width: 600px; max-height: 90vh; overflow-y: auto; padding: 24px; position: relative; }
        .modal-close { position: absolute; top: 12px; right: 12px; background: #e9ecef; border: none; border-radius: 50%; width: 32px; height: 32px; font-size: 16px; cursor: pointer; color: var(--muted); }
        .modal-title { font-size: 24px; font-weight: 800; color: var(--primary); margin: 0 0 8px; }
        .modal-subtitle { font-size: 16px; color: var(--muted); margin: 0 0 20px; }
        .summary-section { margin-bottom: 20px; }
        .summary-section h4 { font-size: 14px; text-transform: uppercase; letter-spacing: .05em; color: var(--muted); border-bottom: 1px solid var(--border); padding-bottom: 6px; margin: 0 0 12px; }
        .summary-item { display: flex; align-items: center; gap: 12px; margin-bottom: 8px; font-weight: 600; }
        .summary-item i { color: var(--green); font-size: 16px; width: 20px; text-align: center; }
        .room-selectors-container { display: flex; flex-direction: column; gap: 10px; margin-top: 10px; }
        .room-selector { display: grid; grid-template-columns: 1fr 1fr; align-items: center; gap: 10px; }
        .room-selector label { font-size: 13px; font-weight: 600; }
        .room-selector select { width: 100%; padding: 8px; border: 1px solid var(--border); border-radius: 8px; background: #fff; font-weight: 600; }
        .hotel-section { margin-top: 16px; }
        .hotel-buttons { display: flex; flex-direction: column; gap: 8px; }
        .hotel-toggle { 
          display: flex; 
          justify-content: space-between; 
          align-items: center;
          padding: 12px;
          border: 2px solid var(--border);
          border-radius: 12px;
          background: #fff;
          cursor: pointer;
          transition: all 0.2s ease;
          font-weight: 600;
        }
        .hotel-toggle:hover { border-color: var(--primary); }
        .hotel-toggle.active { 
          border-color: var(--green); 
          background: rgba(0, 167, 153, 0.05);
          box-shadow: 0 0 0 3px rgba(0, 167, 153, 0.1);
        }
        .hotel-toggle.unconfigured {
          background: var(--green);
          border-color: var(--green);
          color: white;
        }
        .hotel-toggle.unconfigured:hover {
          background: #00b8a9;
          border-color: #00b8a9;
        }
        .hotel-toggle.unconfigured .hotel-name {
          color: white;
        }
        .hotel-toggle.unconfigured .hotel-price {
          color: white;
        }
        .hotel-name { display: flex; align-items: center; gap: 8px; }
        .hotel-price { font-weight: 700; color: var(--primary); }
        .hotel-config-modal { 
          position: fixed; 
          top: 50%; 
          left: 50%; 
          transform: translate(-50%, -50%); 
          background: var(--card); 
          border-radius: var(--radius); 
          box-shadow: 0 20px 40px rgba(0,0,0,0.3); 
          padding: 24px; 
          z-index: 999; 
          width: 90%; 
          max-width: 500px; 
        }
        .hotel-config-modal h3 { 
          font-size: 20px; 
          font-weight: 700; 
          color: var(--text); 
          margin: 0 0 16px; 
        }
        .hotel-config-input-group { 
          margin-bottom: 16px; 
        }
        .hotel-config-label { 
          display: block; 
          font-size: 14px; 
          font-weight: 600; 
          margin-bottom: 8px; 
          color: var(--text); 
        }
        .hotel-config-select, .hotel-config-input { 
          width: 100%; 
          padding: 10px 12px; 
          border: 1px solid var(--border); 
          border-radius: 12px; 
          background: #fff; 
          color: var(--text); 
          font-weight: 600; 
          outline: none; 
          transition: all 0.2s ease; 
        }
        .hotel-config-select:focus, .hotel-config-input:focus { 
          border-color: var(--primary); 
          box-shadow: 0 0 0 4px rgba(173, 136, 74, .15); 
        }
        .hotel-config-buttons { 
          display: flex; 
          gap: 12px; 
          margin-top: 20px; 
        }
        .hotel-config-buttons button { 
          flex: 1; 
          padding: 12px; 
          border-radius: 10px; 
          font-weight: 700; 
          cursor: pointer; 
          transition: all 0.2s ease; 
        }
        .hotel-config-save { 
          background: var(--primary); 
          color: white; 
          border: none; 
        }
        .hotel-config-save:hover { 
          background: var(--green); 
        }
        .hotel-config-save:disabled { 
          opacity: 0.5; 
          cursor: not-allowed; 
        }
        .hotel-config-cancel { 
          background: #fff; 
          color: var(--text); 
          border: 1px solid var(--border); 
        }
        .hotel-config-cancel:hover { 
          background: #f8f9fa; 
        }
      `}</style>

      <main className="shell">
        {!embedMode && (
          <Button
            variant="ghost"
            onClick={() => {
              if (fromPresentation) {
                handleBackToPresentation();
              } else {
                handleBackToMesa();
              }
            }}
            className="mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {fromPresentation 
              ? 'Volver a Presentación' 
              : mesaContext?.returnTo === 'dashboard-unificado'
                ? `Dashboard Mesa ${mesaContext.mesaId}`
                : mesaContext?.mesaId 
                  ? `Volver a Mesa ${mesaContext.mesaId}` 
                  : 'Volver al Dashboard'}
          </Button>
        )}

        {/* Slide 1 */}
        <section id="slide1" className={`slide ${currentSlide === 1 ? 'active' : ''}`}>
          <div className="grid1">
            <div className="card panel">
              <div>
                <h3 className="section-title" style={{ marginBottom: '16px' }}>
                  <i className="fas fa-calculator"></i> Tarifas por noche / persona
                </h3>
                
                {/* Botones en fila horizontal */}
                <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap' }}>
                  <button
                    onClick={() => setIsPriceCalculatorOpen(true)}
                    style={{
                      flex: '1',
                      minWidth: '200px',
                      backgroundColor: '#10b981',
                      color: 'white',
                      padding: '12px 20px',
                      fontSize: '14px',
                      fontWeight: '600',
                      border: 'none',
                      borderRadius: '10px',
                      cursor: 'pointer',
                      boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)',
                      transition: 'all 0.2s ease',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      whiteSpace: 'nowrap'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#059669';
                      e.currentTarget.style.transform = 'translateY(-1px)';
                      e.currentTarget.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.4)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = '#10b981';
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 2px 8px rgba(16, 185, 129, 0.3)';
                    }}
                  >
                    <i className="fas fa-calculator"></i>
                    Calcula tu precio por persona
                  </button>

                  {/* Botón Añadir a la Propuesta */}
                  {calculations.totalHuesped > 0 && calculations.totalSocio > 0 && (
                    <button 
                      type="button"
                      onClick={() => {
                        // Obtener el localStorage actual
                        let proposal = JSON.parse(localStorage.getItem('proposal') || '[]');
                        
                        // Buscar si ya existe un elemento de Hoteles Xcaret
                        const existingIndex = proposal.findIndex((item: any) => item.producto === 'Hoteles Xcaret');
                        
                        // Crear el item
                        const xcaretItem = {
                          id: 'hoteles-xcaret',
                          producto: 'Hoteles Xcaret',
                          detalle: `${state.noches} noche(s) × ${state.personas} persona(s)`,
                          ahorro: calculations.ahorroEstancia
                        };
                        
                        // Reemplazar si existe, o añadir si no existe
                        if (existingIndex >= 0) {
                          proposal[existingIndex] = xcaretItem;
                        } else {
                          proposal.push(xcaretItem);
                        }
                        localStorage.setItem('proposal', JSON.stringify(proposal));
                        
                        // Guardar también los datos para el resumen ejecutivo (con prefijo de mesa si aplica)
                        const summaryData = {
                          precioNoSocio: state.precioHuesped,
                          precioSocio: state.precioSocio,
                          noches: state.noches,
                          personas: state.personas,
                          totalNoSocio: calculations.totalHuesped,
                          totalSocio: calculations.totalSocio,
                          ahorro: calculations.ahorroEstancia,
                          moneda: state.fx < 18 ? 'USD' : 'MXN'
                        };
                        saveToolData('mdc_summary_socio', summaryData);
                        
                        // Feedback visual
                        const btn = document.activeElement as HTMLButtonElement;
                        if (btn) {
                          const originalText = btn.innerHTML;
                          btn.innerHTML = '✓ Añadido';
                          btn.disabled = true;
                          setTimeout(() => {
                            btn.innerHTML = originalText;
                            btn.disabled = false;
                          }, 2000);
                        }
                      }}
                      style={{
                        flex: '1',
                        minWidth: '200px',
                        padding: '12px 20px',
                        fontSize: '14px',
                        fontWeight: '600',
                        backgroundColor: '#3b82f6',
                        color: 'white',
                        border: 'none',
                        borderRadius: '10px',
                        cursor: 'pointer',
                        boxShadow: '0 2px 8px rgba(59, 130, 246, 0.3)',
                        transition: 'all 0.2s ease',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        whiteSpace: 'nowrap'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#2563eb';
                        e.currentTarget.style.transform = 'translateY(-1px)';
                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.4)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '#3b82f6';
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 2px 8px rgba(59, 130, 246, 0.3)';
                      }}
                    >
                      <i className="fas fa-plus-circle"></i>
                      Añadir a la Propuesta
                    </button>
                  )}
                </div>
              </div>
              <div className="input-group">
                <label className="input-label" htmlFor="precioHuesped"><i className="fas fa-user"></i> Precio huésped regular</label>
                <div className="input-wrapper">
                  <span className="currency">$</span>
                  <input 
                    type="number" 
                    id="precioHuesped" 
                    className="input-field" 
                    placeholder="p. ej. 500" 
                    min="1" 
                    step="0.01"
                    value={state.precioHuesped || ''}
                    onChange={(e) => setState(prev => ({ ...prev, precioHuesped: parseFloat(e.target.value) || 0 }))}
                  />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label" htmlFor="precioSocio"><i className="fas fa-crown"></i> Precio miembro MDC</label>
                <div className="input-wrapper">
                  <span className="currency">$</span>
                  <input 
                    type="number" 
                    id="precioSocio" 
                    className="input-field" 
                    placeholder="p. ej. 250" 
                    min="1" 
                    step="0.01"
                    value={state.precioSocio || ''}
                    onChange={(e) => setState(prev => ({ ...prev, precioSocio: parseFloat(e.target.value) || 0 }))}
                  />
                </div>
              </div>
              <h3 className="section-title" style={{marginTop:'12px'}}><i className="fas fa-cogs"></i> Configuración de Estancia</h3>
              <div className="controls">
                <div className="control">
                  <div className="control-label"><i className="fas fa-moon"></i> Noches</div>
                  <input 
                    type="range" 
                    id="noches" 
                    className="slider" 
                    min="2" 
                    max="14" 
                    value={state.noches}
                    onChange={(e) => setState(prev => ({ ...prev, noches: parseInt(e.target.value) }))}
                  />
                  <div className="slider-value"><span>{state.noches}</span></div>
                </div>
                <div className="control">
                  <div className="control-label"><i className="fas fa-door-open"></i> Cuartos</div>
                  <input 
                    type="range" 
                    id="cuartos" 
                    className="slider" 
                    min="1" 
                    max="10" 
                    value={state.cuartos}
                    onChange={(e) => {
                      const newCuartos = parseInt(e.target.value);
                      setState(prev => ({ ...prev, cuartos: newCuartos }));
                      calcularEstancia();
                    }}
                  />
                  <div className="slider-value"><span>{state.cuartos}</span></div>
                </div>
              </div>
              {renderRoomSelectors()}
              <div className="card summary" style={{marginTop:'12px'}}>
                <h4>Resumen de Estancia</h4>
                <div className="summary-grid">
                  <div className="summary-card"><div className="label">Personas</div><div className="value">{state.personas}</div></div>
                  <div className="summary-card"><div className="label">Noches</div><div className="value">{state.noches}</div></div>
                  <div className="summary-card"><div className="label">Total Noches</div><div className="value">{state.noches * state.cuartos}</div></div>
                </div>
              </div>
            </div>
            <aside className="card right1">
              <div className="image-frame"><img src="/img/lateral.jpg" alt="Inspiración Xcaret" /></div>
              <div className="price-row">
                <div className="price-card guest"><div className="amount guest">{fmt(calculations.totalHuesped)}</div><div className="desc">Costo total sin membresía</div></div>
                <div className="price-card member"><div className="amount member">{fmt(calculations.totalSocio)}</div><div className="desc">Costo total con membresía</div></div>
              </div>
              <div className="savings"><div className="big">{fmt(calculations.ahorroEstancia)}</div><div>de ahorro en estancia</div></div>
              <div className="footer1"><button className="btn btn-primary" onClick={() => setCurrentSlide(2)}>Calcular Mi Ahorro Total →</button></div>
            </aside>
          </div>
        </section>

        {/* Slide 2 */}
        <section id="slide2" className={`slide ${currentSlide === 2 ? 'active' : ''}`}>
          <div className="grid2">
            <div className="card kpi-block">
              {/* Venir como Huésped */}
              <div className="value-meter" style={{ marginBottom: '16px', borderLeft: '4px solid #f59e0b' }}>
                <div className="meter-header">
                  <span className="meter-label">
                    <i className="fas fa-user"></i> Venir como Huésped
                  </span>
                  <span className="meter-value" style={{ color: '#f59e0b' }}>
                    {fmt(calculations.totalHuesped)}
                  </span>
                </div>
                <p style={{fontSize: '12px', color: 'var(--muted)', margin: '-4px 0 12px 0'}}>
                  Costo total de tu vacación <strong>sin membresía</strong> para {state.personas} persona(s) por {state.noches} noche(s).
                </p>
              </div>

              {/* Venir como Socio */}
              <div className="value-meter">
                <div className="meter-header">
                  <span className="meter-label">Costo de Estancia (Tarifa Socio)</span>
                  <span className="meter-value">{fmt(calculations.costoEstancia)}</span>
                </div>
                <p style={{fontSize: '12px', color: 'var(--muted)', margin: '-4px 0 12px 0'}}>Costo total por <strong>{state.noches}</strong> noche(s) para <strong>{state.personas}</strong> persona(s).</p>
              </div>
              {!showComparison ? (
                <div style={{ textAlign: 'center', padding: '32px 0' }}>
                  <button 
                    onClick={() => setShowComparison(true)}
                    style={{
                      backgroundColor: '#10b981',
                      color: 'white',
                      padding: '16px 32px',
                      fontSize: '18px',
                      fontWeight: '600',
                      border: 'none',
                      borderRadius: '12px',
                      cursor: 'pointer',
                      boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
                      transition: 'all 0.3s ease',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '12px'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#059669';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 6px 16px rgba(16, 185, 129, 0.4)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = '#10b981';
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.3)';
                    }}
                  >
                    <i className="fa-solid fa-chart-line"></i>
                    Descubre la diferencia
                  </button>
                </div>
              ) : (
                <>
                  <div className="value-meter">
                    <div className="meter-header">
                      <span className="meter-label">Tu Gasto Actual vs Tarifa Socio</span>
                      <span className="meter-value">{fmt(gastoActual)}</span>
                    </div>
                    <div className="meter-bar-container" style={{ position: 'relative' }}>
                      <div 
                        className="meter-bar" 
                        style={{
                          width: `${Math.min(porcentajeVsSocio, 100)}%`,
                          backgroundColor: porcentajeVsSocio < 100 ? 'var(--blue)' : porcentajeVsSocio === 100 ? 'var(--green)' : 'var(--orange)',
                          transition: 'all 0.3s ease'
                        }}
                      >
                        <span className="meter-bar-text">
                          {Math.round(porcentajeVsSocio)}%
                        </span>
                      </div>
                      {/* Línea de referencia al 100% */}
                      <div style={{
                        position: 'absolute',
                        left: '100%',
                        top: '-8px',
                        bottom: '-8px',
                        width: '2px',
                        backgroundColor: 'var(--green)',
                        zIndex: 1
                      }}>
                        <span style={{
                          position: 'absolute',
                          top: '-24px',
                          left: '50%',
                          transform: 'translateX(-50%)',
                          fontSize: '11px',
                          fontWeight: '600',
                          color: 'var(--green)',
                          whiteSpace: 'nowrap'
                        }}>Tarifa Socio</span>
                      </div>
                    </div>
                    <p style={{fontSize: '12px', color: 'var(--muted)', margin: '8px 0 0 0'}}>
                      Tu hotel actual + experiencias seleccionadas comparado con la tarifa de socio ({fmt(costoSocio)})
                    </p>
                  </div>
                  <div className={`final-result ${gastoActual < costoSocio ? 'result-saving' : 'result-paying'}`}>
                    <div className="headline">
                      {gastoActual < costoSocio 
                        ? `💡 Por solo ${fmt(diferencia)} adicionales...`
                        : (
                          <>
                            ⚠️ Estás <span style={{ color: '#ef4444' }}>gastando</span> {fmt(diferencia)} más...
                          </>
                        )
                      }
                    </div>
                    <div className="subtext">
                      {gastoActual < costoSocio
                        ? '✨ Tendrías hotel 5 Diamantes, la mejor gastronomía y entretenimiento premium incluido'
                        : '...sin acceso a hoteles 5 Diamantes, gastronomía premium ni entretenimiento de clase mundial'
                      }
                    </div>
                  </div>
                </>
              )}
              {calculations.valorIncluido > 0 && (
                <button 
                  className="btn btn-secondary"
                  onClick={() => setIsModalVisible(true)}
                >
                  <i className="fa-solid fa-wand-magic-sparkles"></i> Revela el Resumen de Tus Vacaciones
                </button>
              )}
              <div className="nav2">
                <button className="btn-ghost" onClick={() => { setCurrentSlide(1); resetCustomConfig(); }}>← Volver a Estancia</button>
              </div>
            </div>
            <aside className="card parks">
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px'}}>
                <div className="group-title" style={{marginBottom: 0}}>Tu Viaje Actual</div>
                <button 
                  className="btn-ghost" 
                  onClick={clearAllSelections}
                  style={{fontSize: '12px', padding: '4px 12px', height: 'auto'}}
                >
                  <i className="fas fa-eraser" style={{marginRight: '6px'}}></i>
                  Limpiar
                </button>
              </div>
              <p style={{fontSize: '12px', color: 'var(--muted)', margin: '0 0 12px 0'}}>Configura tu hotel o paquete actual para comparar</p>
              <div className="hotel-buttons" style={{marginBottom: '24px'}}>
                <button
                  type="button"
                  className={`hotel-toggle ${state.selectedHotel === 'package' ? 'active' : ''} ${!state.customPackage.configured ? 'unconfigured' : ''}`}
                  onClick={() => {
                    if (state.customPackage.configured) {
                      toggleHotel('package');
                    } else {
                      setIsPackageConfigModalVisible(true);
                    }
                  }}
                >
                  <span className="hotel-name">
                    <i className="fas fa-suitcase"></i>
                    {state.customPackage.configured 
                      ? `Tu Paquete: ${state.customPackage.category}` 
                      : 'Tu Paquete (Configurar)'}
                  </span>
                  <span className="hotel-price">
                    {state.customPackage.configured 
                      ? `${fmt(state.customPackage.totalCost)} total` 
                      : '---'}
                  </span>
                </button>
                <button
                  type="button"
                  className={`hotel-toggle ${state.selectedHotel === 'custom' ? 'active' : ''} ${!state.customHotel.configured ? 'unconfigured' : ''}`}
                  onClick={() => {
                    if (state.customHotel.configured) {
                      toggleHotel('custom');
                    } else {
                      setIsHotelConfigModalVisible(true);
                    }
                  }}
                >
                  <span className="hotel-name">
                    <i className="fas fa-user-circle"></i>
                    {state.customHotel.configured 
                      ? `Tu Hotel: ${state.customHotel.category}` 
                      : 'Tu Hotel (Configurar)'}
                  </span>
                  <span className="hotel-price">
                    {state.customHotel.configured 
                      ? `${fmt(state.customHotel.pricePerNight)}/noche` 
                      : '---'}
                  </span>
                </button>
                <button
                  type="button"
                  className={`hotel-toggle ${state.selectedHotel === 'comun' ? 'active' : ''}`}
                  onClick={() => toggleHotel('comun')}
                >
                  <span className="hotel-name">
                    <i className="fas fa-hotel"></i>
                    Hotel Común
                  </span>
                  <span className="hotel-price">{fmt(100 * state.fx)}/noche</span>
                </button>
                <button
                  type="button"
                  className={`hotel-toggle ${state.selectedHotel === 'cinco_estrellas' ? 'active' : ''}`}
                  onClick={() => toggleHotel('cinco_estrellas')}
                >
                  <span className="hotel-name">
                    <i className="fas fa-star"></i>
                    Hotel 5 Estrellas
                  </span>
                  <span className="hotel-price">{fmt(350 * state.fx)}/noche</span>
                </button>
                <button
                  type="button"
                  className={`hotel-toggle ${state.selectedHotel === 'cinco_diamantes' ? 'active' : ''}`}
                  onClick={() => toggleHotel('cinco_diamantes')}
                >
                  <span className="hotel-name">
                    <i className="fas fa-gem"></i>
                    Hotel 5 Diamantes
                  </span>
                  <span className="hotel-price">{fmt(850 * state.fx)}/noche</span>
                </button>
              </div>

              <div className="group-title">Parques y Tours</div>
              <div>
                {allItems.filter(item => item.type === 'parks').map(item => (
                  <button
                    key={item.id}
                    type="button"
                    className="toggle"
                    aria-pressed={state.selectedParks.has(item.id)}
                    onClick={() => toggleItem(item.id, 'parks')}
                  >
                    <span>{item.name}</span>
                    <span className={item.priceless ? 'badge priceless' : 'badge'}>
                      {item.priceless ? 'PRICELESS' : fmt(item.price)}
                    </span>
                  </button>
                ))}
              </div>
              <div className="group-title" style={{marginTop:'16px'}}>Experiencias Gourmet y Extras</div>
              <p style={{fontSize: '12px', color: 'var(--muted)', margin: '-4px 0 12px 0'}}>Selecciona los consumos de un día. Se calculará el valor total.</p>
              <div>
                {allItems.filter(item => item.type === 'gourmet').map(item => (
                  <button
                    key={item.id}
                    type="button"
                    className="toggle"
                    aria-pressed={state.selectedGourmet.has(item.id)}
                    onClick={() => toggleItem(item.id, 'gourmet')}
                  >
                    <span>{item.name}</span>
                    <span className={item.priceless ? 'badge priceless' : 'badge'}>
                      {item.priceless ? 'PRICELESS' : fmt(item.price)}
                    </span>
                  </button>
                ))}
              </div>
              <div className="group-title" style={{marginTop:'16px'}}>🥂 Bebidas Premium</div>
              <p style={{fontSize: '12px', color: 'var(--muted)', margin: '-4px 0 12px 0'}}>Selecciona tu nivel de exclusividad. Calculamos el valor total de tu estancia.</p>
              <div>
                {allItems.filter(item => item.type === 'bebidas').map(item => (
                  <button
                    key={item.id}
                    type="button"
                    className="toggle"
                    aria-pressed={state.selectedBebida === item.id}
                    onClick={() => toggleBebida(item.id)}
                  >
                    <span><i className={item.icon} style={{marginRight: '8px'}}></i>{item.name}</span>
                    <span className="badge">
                      {fmt(item.price)}
                    </span>
                  </button>
                ))}
              </div>
              <div className="group-title" style={{marginTop:'16px'}}>Traslados de Lujo</div>
              <p style={{fontSize: '12px', color: 'var(--muted)', margin: '-4px 0 12px 0'}}>Comienza la experiencia desde que llegas.</p>
              <div>
                {allItems.filter(item => item.type === 'transport').map(item => (
                  <button
                    key={item.id}
                    type="button"
                    className="toggle"
                    aria-pressed={state.selectedTransport.has(item.id)}
                    onClick={() => toggleItem(item.id, 'transport')}
                  >
                    <span>{item.name}</span>
                    <span className={item.priceless ? 'badge priceless' : 'badge'}>
                      {item.priceless ? 'PRICELESS' : fmt(item.price)}
                    </span>
                  </button>
                ))}
              </div>
            </aside>
          </div>
        </section>

        {/* Modal de configuración de paquete personalizado */}
        {isPackageConfigModalVisible && (
          <>
            <div className="modal-overlay visible" onClick={handleCancelCustomPackage}></div>
            <div className="hotel-config-modal">
              <h3>Configura Tu Paquete</h3>
              <div className="hotel-config-input-group">
                <label className="hotel-config-label">Categoría del Paquete</label>
                <select 
                  className="hotel-config-select"
                  value={tempPackageCategory}
                  onChange={(e) => setTempPackageCategory(e.target.value)}
                >
                  <option value="">Selecciona una categoría</option>
                  <option value="1⭐ Estrella">1⭐ Estrella</option>
                  <option value="2⭐ Estrellas">2⭐ Estrellas</option>
                  <option value="Airbnb">Airbnb</option>
                  <option value="3⭐ Estrellas">3⭐ Estrellas</option>
                  <option value="4⭐ Estrellas">4⭐ Estrellas</option>
                  <option value="5⭐ Estrellas">5⭐ Estrellas</option>
                  <option value="Gran Turismo">Gran Turismo</option>
                  <option value="1💎 Diamante">1💎 Diamante</option>
                  <option value="2💎 Diamantes">2💎 Diamantes</option>
                  <option value="3💎 Diamantes">3💎 Diamantes</option>
                  <option value="4💎 Diamantes">4💎 Diamantes</option>
                  <option value="5💎 Diamantes">5💎 Diamantes</option>
                </select>
              </div>
              <div className="hotel-config-input-group">
                <label className="hotel-config-label">Costo Total del Paquete ({state.moneda})</label>
                <input 
                  type="number"
                  className="hotel-config-input"
                  placeholder="Ej: 5000"
                  min="1"
                  step="0.01"
                  value={tempPackageCost}
                  onChange={(e) => setTempPackageCost(e.target.value)}
                />
                <p style={{fontSize: '11px', color: 'var(--muted)', marginTop: '4px'}}>
                  * Costo total por toda la estancia (no se multiplica por noches)
                </p>
              </div>
              <div className="hotel-config-buttons">
                <button 
                  className="hotel-config-cancel"
                  onClick={handleCancelCustomPackage}
                >
                  Cancelar
                </button>
                <button 
                  className="hotel-config-save"
                  onClick={handleSaveCustomPackage}
                  disabled={!tempPackageCategory || !tempPackageCost || parseFloat(tempPackageCost) <= 0}
                >
                  Guardar
                </button>
              </div>
            </div>
          </>
        )}

        {/* Modal de configuración de hotel personalizado */}
        {isHotelConfigModalVisible && (
          <>
            <div className="modal-overlay visible" onClick={handleCancelCustomHotel}></div>
            <div className="hotel-config-modal">
              <h3>Configura Tu Hotel</h3>
              <div className="hotel-config-input-group">
                <label className="hotel-config-label">Categoría del Hotel</label>
                <select 
                  className="hotel-config-select"
                  value={tempHotelCategory}
                  onChange={(e) => setTempHotelCategory(e.target.value)}
                >
                  <option value="">Selecciona una categoría</option>
                  <option value="1⭐ Estrella">1⭐ Estrella</option>
                  <option value="2⭐ Estrellas">2⭐ Estrellas</option>
                  <option value="Airbnb">Airbnb</option>
                  <option value="3⭐ Estrellas">3⭐ Estrellas</option>
                  <option value="4⭐ Estrellas">4⭐ Estrellas</option>
                  <option value="5⭐ Estrellas">5⭐ Estrellas</option>
                  <option value="Gran Turismo">Gran Turismo</option>
                  <option value="1💎 Diamante">1💎 Diamante</option>
                  <option value="2💎 Diamantes">2💎 Diamantes</option>
                  <option value="3💎 Diamantes">3💎 Diamantes</option>
                  <option value="4💎 Diamantes">4💎 Diamantes</option>
                  <option value="5💎 Diamantes">5💎 Diamantes</option>
                </select>
              </div>
              <div className="hotel-config-input-group">
                <label className="hotel-config-label">Precio por Noche ({state.moneda})</label>
                <input 
                  type="number"
                  className="hotel-config-input"
                  placeholder="Ej: 200"
                  min="1"
                  step="0.01"
                  value={tempHotelPrice}
                  onChange={(e) => setTempHotelPrice(e.target.value)}
                />
              </div>
              <div className="hotel-config-buttons">
                <button 
                  className="hotel-config-cancel"
                  onClick={handleCancelCustomHotel}
                >
                  Cancelar
                </button>
                <button 
                  className="hotel-config-save"
                  onClick={handleSaveCustomHotel}
                  disabled={!tempHotelCategory || !tempHotelPrice || parseFloat(tempHotelPrice) <= 0}
                >
                  Guardar
                </button>
              </div>
            </div>
          </>
        )}

        {/* Modal de resumen */}
        {isModalVisible && (
          <div className="modal-overlay visible">
            <div className="modal-content">
              <button className="modal-close" onClick={() => setIsModalVisible(false)}>&times;</button>
              <h3 className="modal-title">¡Tus Vacaciones de Ensueño!</h3>
              <p className="modal-subtitle">Este es el resumen de la increíble experiencia que has construido.</p>
              <div>
                {/* Resumen de actividades seleccionadas */}
                {state.selectedTransport.size > 0 && (
                  <div className="summary-section">
                    <h4><i className="fa-solid fa-jet-fighter-up"></i> Traslados y Bienvenida</h4>
                    {Array.from(state.selectedTransport).map((id: string) => {
                      const item = allItems.find(it => it.id === id);
                      return item ? (
                        <div key={id} className="summary-item">
                          <i className={item.icon}></i> {item.name}
                        </div>
                      ) : null;
                    })}
                  </div>
                )}
                
                {state.selectedParks.size > 0 && (
                  <div className="summary-section">
                    <h4><i className="fa-solid fa-compass"></i> Parques y Aventuras</h4>
                    {Array.from(state.selectedParks).map((id: string) => {
                      const item = allItems.find(it => it.id === id);
                      return item ? (
                        <div key={id} className="summary-item">
                          <i className={item.icon}></i> {item.name}
                        </div>
                      ) : null;
                    })}
                  </div>
                )}
                
                {state.selectedGourmet.size > 0 && (
                  <div className="summary-section">
                    <h4><i className="fa-solid fa-utensils"></i> Experiencias Gourmet</h4>
                    {Array.from(state.selectedGourmet).map((id: string) => {
                      const item = allItems.find(it => it.id === id);
                      return item ? (
                        <div key={id} className="summary-item">
                          <i className={item.icon}></i> {item.name}
                        </div>
                      ) : null;
                    })}
                  </div>
                )}
                
                {state.selectedHotel && (
                  <div className="summary-section">
                    <h4><i className="fa-solid fa-hotel"></i> Comparativa de Hotel</h4>
                    <div className="summary-item">
                      <i className="fas fa-building"></i>
                      {state.selectedHotel === 'package' ? (
                        <>Tu Paquete ({state.customPackage.category}) = {fmt(state.customPackage.totalCost)}</>
                      ) : (
                        <>
                          {state.noches} noche(s) × {state.cuartos} cuarto(s) en {
                            state.selectedHotel === 'custom' ? `Tu Hotel (${state.customHotel.category})` :
                            state.selectedHotel === 'comun' ? 'Hotel Común' :
                            state.selectedHotel === 'cinco_estrellas' ? 'Hotel 5 Estrellas' :
                            'Hotel 5 Diamantes'
                          } = {fmt(calcularPrecioHotel())}
                        </>
                      )}
                    </div>
                  </div>
                )}
                
                {state.selectedParks.size === 0 && state.selectedGourmet.size === 0 && state.selectedTransport.size === 0 && !state.selectedHotel && (
                  <p>No has seleccionado ninguna actividad. ¡Vuelve y crea tus vacaciones soñadas!</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Modal de calculadora de precio por persona */}
        <Dialog open={isPriceCalculatorOpen} onOpenChange={setIsPriceCalculatorOpen}>
          <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-center text-green-600">
                <i className="fas fa-calculator mr-2"></i>
                Calcula tu precio por persona
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-6 py-4">
              {/* Precio Total No Socio */}
              <div>
                <label className="block text-sm font-semibold mb-2 text-gray-700">
                  <i className="fas fa-dollar-sign mr-2"></i>
                  Precio Total como No Socio
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-bold">$</span>
                  <input
                    type="number"
                    value={calcPrecioTotalNoSocio}
                    onChange={(e) => setCalcPrecioTotalNoSocio(e.target.value)}
                    placeholder="Ej: 5000"
                    className="w-full pl-8 pr-4 py-3 border-2 border-gray-300 rounded-xl focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition-all"
                  />
                </div>
              </div>

              {/* Precio Total Socio */}
              <div>
                <label className="block text-sm font-semibold mb-2 text-gray-700">
                  <i className="fas fa-crown mr-2"></i>
                  Precio Total como Socio
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-bold">$</span>
                  <input
                    type="number"
                    value={calcPrecioTotalSocio}
                    onChange={(e) => setCalcPrecioTotalSocio(e.target.value)}
                    placeholder="Ej: 3000"
                    className="w-full pl-8 pr-4 py-3 border-2 border-gray-300 rounded-xl focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition-all"
                  />
                </div>
              </div>

              {/* Noches - Botones rápidos */}
              <div>
                <label className="block text-sm font-semibold mb-3 text-gray-700">
                  <i className="fas fa-moon mr-2"></i>
                  ¿Cuántas noches se cotizó?
                </label>
                <div className="grid grid-cols-6 gap-2">
                  {[2, 3, 4, 5, 6, 7].map((nights) => (
                    <button
                      key={nights}
                      onClick={() => setCalcNoches(nights)}
                      className={`py-3 rounded-lg font-bold transition-all ${
                        calcNoches === nights
                          ? 'bg-green-500 text-white shadow-lg scale-105'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {nights}
                    </button>
                  ))}
                </div>
              </div>

              {/* Número de Personas */}
              <div>
                <label className="block text-sm font-semibold mb-3 text-gray-700">
                  <i className="fas fa-users mr-2"></i>
                  Número de Personas
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[2, 3, 4].map((people) => (
                    <button
                      key={people}
                      onClick={() => setCalcPersonas(people)}
                      className={`py-3 rounded-lg font-bold transition-all ${
                        calcPersonas === people
                          ? 'bg-green-500 text-white shadow-lg scale-105'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {people}
                    </button>
                  ))}
                </div>
              </div>

              {/* Resultado Preview */}
              {calcPrecioTotalNoSocio && calcPrecioTotalSocio && calcNoches > 0 && calcPersonas > 0 && (
                <div className="bg-green-50 border-2 border-green-200 rounded-xl p-4">
                  <p className="text-sm font-semibold text-gray-600 mb-2">Vista previa del cálculo:</p>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-500">Precio Huésped Regular</p>
                      <p className="text-xl font-bold text-red-600">
                        {fmt(parseFloat(calcPrecioTotalNoSocio) / calcNoches / calcPersonas)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Precio como Socio</p>
                      <p className="text-xl font-bold text-green-600">
                        {fmt(parseFloat(calcPrecioTotalSocio) / calcNoches / calcPersonas)}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Botón Aplicar */}
              <button
                onClick={handleCalculatePricePerPerson}
                disabled={!calcPrecioTotalNoSocio || !calcPrecioTotalSocio || calcNoches <= 0 || calcPersonas <= 0}
                className="w-full bg-green-500 hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl transition-all shadow-lg hover:shadow-xl disabled:shadow-none"
              >
                <i className="fas fa-check mr-2"></i>
                Aplicar Cálculo
              </button>
            </div>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
};

export default SocioVsNoSocio;