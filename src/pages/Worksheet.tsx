import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Gift, Minus, Plus, Ship, Globe, Hotel, Award, AlertCircle, Check, Sparkles, Lock, TrendingUp, Plane, DollarSign, Anchor, ChevronDown, Edit3, ArrowRight, ArrowLeft, FileSpreadsheet, Calendar, CreditCard } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { MembershipLevel, IncentiveSelection, IncentiveSummary, PackeoValidation, MoveInnOccupancy, MoveInnDetailedSelection, PremiumCertificateHotel, FreeNightRoom, ReturnCertificate, ZeroCostGifts, INITIAL_ZERO_COST_GIFTS } from '@/types/incentives';
import { MOVE_INN_COSTS, FIRST_VISIT_COSTS, EXTRA_SERVICES_COSTS, CLUB_CASH_LIMITS, PREMIUM_CERTIFICATE_COSTS, MEMBERSHIP_LEVELS, CONTRACT_COST_OPTIONS, PREMIUM_CERTIFICATES_INCLUDED, PREMIUM_CERTIFICATE_COSTS_BY_HOTEL, getPremiumLimits, getClubCashLimit, calculateIncentiveSummary, createEmptySelection, validatePackeo, canAddIncentive, calculateFirstVisitCost, calculateTotalPackeoCost, calculatePremiumCost, calculateExtraServicesCost, calculatePackeoUtilidad, calculateDetailedLiberationMilestones, calculatePremiumCertificateCost, getPackeoErrorMessage, REGLA_CANDADO_ENGANCHE, REGLA_TOPE_30, calculateTotalDynamicMoveInnCost, syncMoveInnFromDetailed, createEmptyMoveInnDetailed, calculateNightDeduction, getAuthorizedNights, calculateRCIDeduction, COMMISSION_ENGINE_V2 } from '@/data/incentivesPolicy';
import { toast } from 'sonner';
import { useTipoCambioGlobal } from '@/hooks/useTipoCambioGlobal';
import { MoveInConfigurator } from '@/components/incentives/MoveInConfigurator';
import { FreeRoomsConfigurator } from '@/components/incentives/FreeRoomsConfigurator';
import { ReturnCertificatesConfigurator } from '@/components/incentives/ReturnCertificatesConfigurator';
import { StickyValidationBars } from '@/components/cotizador/StickyValidationBars';
import { ZeroCostGiftsSection } from '@/components/cotizador/ZeroCostGiftsSection';

// Formatear mes/año
const formatMonthYear = (monthStr: string): string => {
  const [year, month] = monthStr.split('-');
  const date = new Date(parseInt(year), parseInt(month) - 1);
  return date.toLocaleDateString('es-MX', {
    month: 'long',
    year: 'numeric'
  });
};

// Colores por gema
const GEMA_COLORS: Record<string, {
  bg: string;
  text: string;
  border: string;
  gradient: string;
}> = {
  'Perla': {
    bg: 'bg-gray-100',
    text: 'text-gray-700',
    border: 'border-gray-300',
    gradient: 'from-gray-200 to-gray-100'
  },
  'Plata': {
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    border: 'border-slate-400',
    gradient: 'from-slate-300 to-slate-100'
  },
  'Oro': {
    bg: 'bg-amber-100',
    text: 'text-amber-800',
    border: 'border-amber-400',
    gradient: 'from-amber-300 to-amber-100'
  },
  'Platino': {
    bg: 'bg-zinc-200',
    text: 'text-zinc-800',
    border: 'border-zinc-500',
    gradient: 'from-zinc-400 to-zinc-200'
  },
  'Diamante': {
    bg: 'bg-cyan-100',
    text: 'text-cyan-800',
    border: 'border-cyan-400',
    gradient: 'from-cyan-300 to-cyan-100'
  },
  'Diamante Azul': {
    bg: 'bg-blue-100',
    text: 'text-blue-800',
    border: 'border-blue-500',
    gradient: 'from-blue-400 to-blue-100'
  },
  'Black': {
    bg: 'bg-gray-900',
    text: 'text-white',
    border: 'border-gray-700',
    gradient: 'from-gray-800 to-gray-900'
  }
};

// Tipo para opción de costo de contrato
type CostoContratoOption = 'costo1' | 'costo2';

// Componente de barra de progreso
const ProgressBar: React.FC<{
  percentage: number;
  label: string;
  used: number;
  limit: number;
  isValid: boolean;
}> = ({
  percentage,
  label,
  used,
  limit,
  isValid
}) => {
  const getColor = () => {
    if (!isValid) return 'bg-red-500';
    if (percentage >= 90) return 'bg-red-500';
    if (percentage >= 70) return 'bg-yellow-500';
    return 'bg-green-500';
  };
  const getTextColor = () => {
    if (!isValid) return 'text-red-600';
    if (percentage >= 90) return 'text-red-600';
    if (percentage >= 70) return 'text-yellow-600';
    return 'text-green-600';
  };
  return <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="font-medium">{label}</span>
        <span className={getTextColor()}>
          ${used.toLocaleString(undefined, {
          minimumFractionDigits: 2
        })} / ${limit.toLocaleString(undefined, {
          minimumFractionDigits: 2
        })}
        </span>
      </div>
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <motion.div className={`h-full ${getColor()} rounded-full`} initial={{
        width: 0
      }} animate={{
        width: `${Math.min(percentage, 100)}%`
      }} transition={{
        duration: 0.3
      }} />
      </div>
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{percentage.toFixed(1)}% usado</span>
        <span className={isValid ? 'text-green-600' : 'text-red-600'}>
          {isValid ? `✅ Margen: $${(limit - used).toLocaleString()}` : '❌ Excedido'}
        </span>
      </div>
    </div>;
};

// Componente Counter
interface CounterProps {
  value: number;
  max: number | null;
  onChange: (value: number) => void;
  disabled?: boolean;
  cost?: number;
  canIncrement?: boolean;
  blockReason?: string;
}
const Counter: React.FC<CounterProps> = ({
  value,
  max,
  onChange,
  disabled,
  cost,
  canIncrement = true,
  blockReason
}) => {
  const isNA = max === null;
  const canDecrease = value > 0;
  const canIncrease = !isNA;
  const isOverLimit = max !== null && value >= max;
  const isOverRecommended = max !== null && value > max;
  return <div className={`flex flex-col items-center gap-1 ${isNA ? 'opacity-40' : ''}`}>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="icon" className="h-7 w-7 rounded-full" onClick={() => onChange(Math.max(0, value - 1))} disabled={disabled || isNA || !canDecrease}>
          <Minus className="h-3 w-3" />
        </Button>
        <span className={`w-8 text-center font-bold text-lg ${isNA ? 'text-muted-foreground' : isOverRecommended ? 'text-amber-600' : ''}`}>
          {isNA ? 'NA' : value}
        </span>
        <Button variant="outline" size="icon" className={`h-7 w-7 rounded-full ${isOverLimit ? 'border-amber-400 text-amber-500 hover:border-amber-500' : ''}`} onClick={() => onChange(value + 1)} disabled={disabled || isNA} title={isOverLimit ? `Máximo recomendado: ${max}` : undefined}>
          <Plus className="h-3 w-3" />
        </Button>
      </div>
      {!isNA && max !== null && <span className={`text-xs ${isOverRecommended ? 'text-amber-600 font-medium' : 'text-muted-foreground'}`}>
          {isOverRecommended ? `⚠️ Excede máx: ${max}` : `Máx: ${max}`}
        </span>}
      {cost !== undefined && !isNA && <span className="text-xs text-green-600 font-medium">${cost.toLocaleString()}</span>}
      {blockReason && !canIncrement && !isNA && <span className="text-xs text-amber-500 text-center max-w-[100px]">{blockReason}</span>}
    </div>;
};
const Worksheet: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isEmbedded = searchParams.get('embed') === 'true';

  // Obtener gemas únicas
  const gemas = useMemo(() => {
    const uniqueGemas = [...new Set(MEMBERSHIP_LEVELS.map(l => l.gema))];
    return uniqueGemas;
  }, []);

  // Estado inicial
  const [selectedGema, setSelectedGema] = useState<string>('Oro');
  const [selectedLevel, setSelectedLevel] = useState<MembershipLevel | null>(null);
  const [precioVenta, setPrecioVenta] = useState<number>(0);
  const [anticipoPorcentaje, setAnticipoPorcentaje] = useState<15 | 25 | 50>(25);
  const [costoContratoOption, setCostoContratoOption] = useState<CostoContratoOption>('costo1');

  // Costo de contrato derivado automáticamente según gema y opción seleccionada
  const costoContrato = useMemo(() => {
    const options = CONTRACT_COST_OPTIONS[selectedGema];
    if (!options) return 1239;
    return costoContratoOption === 'costo1' ? options.costo1 : options.costo2;
  }, [selectedGema, costoContratoOption]);

  // Estados para financiamiento
  const [plan, setPlan] = useState<'USD' | 'MXN'>('USD');
  const [tipoCambio, setTipoCambio] = useState<number>(20.0000);
  const [startMonth, setStartMonth] = useState<string>(() => {
    const now = new Date();
    now.setMonth(now.getMonth() + 1);
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [selection, setSelection] = useState<IncentiveSelection | null>(null);

  // Sincronizar con tipo de cambio global
  const {
    tipoCambio: tipoCambioGlobal,
    isLoading: isLoadingTipoCambio
  } = useTipoCambioGlobal();
  useEffect(() => {
    if (!isLoadingTipoCambio && tipoCambioGlobal) {
      setTipoCambio(tipoCambioGlobal);
    }
  }, [tipoCambioGlobal, isLoadingTipoCambio]);

  // Filtrar niveles por gema
  const levelsForGema = useMemo(() => {
    return MEMBERSHIP_LEVELS.filter(l => l.gema === selectedGema);
  }, [selectedGema]);

  // Inicializar nivel cuando cambia la gema
  useEffect(() => {
    const levels = MEMBERSHIP_LEVELS.filter(l => l.gema === selectedGema);
    if (levels.length > 0) {
      setSelectedLevel(levels[0]);
      setPrecioVenta(levels[0].precio);
      // El costoContrato se actualiza automáticamente via useMemo
    }
    // Resetear anticipo a 25% si es Perla o Plata y está en 15%
    if ((selectedGema === 'Perla' || selectedGema === 'Plata') && anticipoPorcentaje === 15) {
      setAnticipoPorcentaje(25);
      toast.info(`${selectedGema} requiere mínimo 25% de anticipo`);
    }
  }, [selectedGema, anticipoPorcentaje]);

  // Crear selección vacía cuando cambia el nivel
  useEffect(() => {
    if (selectedLevel) {
      setSelection(createEmptySelection(selectedLevel));
    }
  }, [selectedLevel]);

  // Anticipo calculado
  const anticipo = useMemo(() => {
    return Math.round(precioVenta * (anticipoPorcentaje / 100));
  }, [precioVenta, anticipoPorcentaje]);

  // Validación de packeo
  const packeoValidation = useMemo<PackeoValidation | null>(() => {
    if (!selection || !selectedLevel) return null;
    return validatePackeo(selection, anticipo, precioVenta);
  }, [selection, anticipo, precioVenta, selectedLevel]);
  const premiumLimits = useMemo(() => selectedLevel ? getPremiumLimits(selectedLevel.gema) : {
    total: 0,
    max2a1: 0
  }, [selectedLevel]);
  const summary = useMemo(() => selection ? calculateIncentiveSummary(selection) : null, [selection]);

  // Club Cash tope
  const clubCashTope = useMemo(() => {
    if (!selectedLevel || !packeoValidation) return 0;
    const currentCostWithoutClubCash = packeoValidation.costoFirstVisit - (selection?.clubCash || 0);
    const margenDisponible = anticipo - currentCostWithoutClubCash;
    return getClubCashLimit(selectedLevel.gema, margenDisponible);
  }, [selectedLevel, packeoValidation, anticipo, selection?.clubCash]);

  // Packeo de Utilidad - MOVIDO después de rciDeduction y nightRecovery (ver línea ~540)

  // Factor IVA México - Venta Neta (sin IVA)
  const IVA_FACTOR = 1.16;
  const ventaNeta = useMemo(() => {
    return precioVenta / IVA_FACTOR;
  }, [precioVenta]);

  // Valores con tipo de cambio aplicado
  const valoresConTipoCambio = useMemo(() => {
    const factor = plan === 'MXN' ? tipoCambio : 1;
    const moneda = plan === 'MXN' ? 'MXN' : 'USD';
    return {
      totalMembresia: precioVenta * factor,
      anticipoConvertido: anticipo * factor,
      costoContratoConvertido: costoContrato * factor,
      totalPagarHoy: (anticipo + costoContrato) * factor,
      moneda,
      factor
    };
  }, [precioVenta, anticipo, costoContrato, plan, tipoCambio]);

  // Cálculo de financiamiento
  const financiamiento = useMemo(() => {
    const totalAFinanciar = precioVenta - anticipo;
    let totalMeses = 0;
    let mensualidad = 0;
    let tasaAnual = 0;
    if (anticipoPorcentaje === 50) {
      // 50% anticipo: 36 meses SIN intereses
      totalMeses = 36;
      mensualidad = totalAFinanciar / 36;
    } else {
      // 15% o 25% anticipo: 48 meses CON intereses
      totalMeses = 48;
      tasaAnual = plan === 'MXN' ? 0.18 : 0.10; // 18% MXN, 10% USD
      const r = tasaAnual / 12;
      mensualidad = totalAFinanciar * r / (1 - Math.pow(1 + r, -totalMeses));
    }

    // Ajustar por tipo de cambio si es MXN
    const factor = plan === 'MXN' ? tipoCambio : 1;
    return {
      totalAFinanciar: totalAFinanciar * factor,
      mensualidad: mensualidad * factor,
      totalMeses,
      tasaAnual,
      fechaInicio: startMonth,
      moneda: plan === 'MXN' ? 'MXN' : 'USD'
    };
  }, [precioVenta, anticipo, anticipoPorcentaje, plan, tipoCambio, startMonth]);
  const colors = selectedLevel ? GEMA_COLORS[selectedLevel.gema] || GEMA_COLORS['Perla'] : GEMA_COLORS['Perla'];

  // Verificar si se puede incrementar
  const getIncrementStatus = (itemCost: number, isFirstVisit: boolean) => {
    if (!selection) return {
      canIncrement: false,
      reason: 'Sin selección'
    };
    const currentFirstVisit = calculateFirstVisitCost(selection);
    const currentTotal = calculateTotalPackeoCost(selection);
    const result = canAddIncentive(currentFirstVisit, currentTotal, itemCost, anticipo, precioVenta, isFirstVisit);
    return {
      canIncrement: result.allowed,
      reason: result.reason
    };
  };

  // Handlers
  const updateMoveInnDetailed = useCallback((key: 'n3' | 'n4' | 'n5' | 'n6', count: number, config: MoveInnOccupancy | null) => {
    setSelection(prev => {
      if (!prev) return prev;
      const newMoveInnDetailed: MoveInnDetailedSelection = {
        ...prev.moveInnDetailed!,
        [key]: {
          count,
          config
        }
      };

      // Sincronizar con legacy moveInn
      const newMoveInn = syncMoveInnFromDetailed(newMoveInnDetailed);
      return {
        ...prev,
        moveInn: newMoveInn,
        moveInnDetailed: newMoveInnDetailed
      };
    });
  }, []);

  // Handler para agregar un cuarto libre
  const addFreeRoom = useCallback(() => {
    setSelection(prev => {
      if (!prev) return prev;
      const newRoom: FreeNightRoom = {
        id: crypto.randomUUID(),
        nights: 2,
        hotel: 'XCARET_MEXICO',
        extraAdults: 0,
        extraChildren: 0,
        infants: 0,
        teens: 0,
      };
      const newFreeRooms = [...(prev.moveInnDetailed?.freeRooms || []), newRoom];
      const newMoveInnDetailed = { ...prev.moveInnDetailed!, freeRooms: newFreeRooms };
      return { ...prev, moveInnDetailed: newMoveInnDetailed };
    });
  }, []);

  // Handler para eliminar un cuarto libre
  const removeFreeRoom = useCallback((id: string) => {
    setSelection(prev => {
      if (!prev) return prev;
      const newFreeRooms = (prev.moveInnDetailed?.freeRooms || []).filter(r => r.id !== id);
      const newMoveInnDetailed = { ...prev.moveInnDetailed!, freeRooms: newFreeRooms };
      return { ...prev, moveInnDetailed: newMoveInnDetailed };
    });
  }, []);

  // Handler para actualizar un cuarto libre
  const updateFreeRoom = useCallback((id: string, updates: Partial<FreeNightRoom>) => {
    setSelection(prev => {
      if (!prev) return prev;
      const newFreeRooms = (prev.moveInnDetailed?.freeRooms || []).map(r => 
        r.id === id ? { ...r, ...updates } : r
      );
      const newMoveInnDetailed = { ...prev.moveInnDetailed!, freeRooms: newFreeRooms };
      return { ...prev, moveInnDetailed: newMoveInnDetailed };
    });
  }, []);

  // Legacy handler para compatibilidad
  const updateMoveInn = (key: 'n3' | 'n4' | 'n5' | 'n6', value: number) => {
    setSelection(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        moveInn: {
          ...prev.moveInn,
          [key]: value
        }
      };
    });
  };
  const updateFlyback = (value: number) => {
    setSelection(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        flyback: value
      };
    });
  };
  const updateClubCash = (value: number) => {
    setSelection(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        clubCash: value
      };
    });
    if (value > clubCashTope) {
      toast.error(`Club Cash excede el límite de $${clubCashTope.toLocaleString()} USD`);
    }
  };
  const updateTourYate = (value: number) => {
    setSelection(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        tourYate: value
      };
    });
  };

  // Handler para Certificados Premium 2026
  const updatePremiumCertificates = (cantidad: number, hotel: PremiumCertificateHotel) => {
    setSelection(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        premiumCertificates: {
          cantidad,
          hotel
        },
        // Sync con legacy para compatibilidad
        certificadosPremium: cantidad
      };
    });
  };

  // Handler para agregar un certificado de regreso
  const addReturnCertificate = useCallback(() => {
    setSelection(prev => {
      if (!prev) return prev;
      const newCert: ReturnCertificate = {
        id: crypto.randomUUID(),
        nights: 7, // Default 1 semana
        hotel: 'XCARET_MEXICO',
      };
      const newCerts = [...(prev.returnCertificates || []), newCert];
      return { ...prev, returnCertificates: newCerts };
    });
  }, []);

  // Handler para eliminar un certificado de regreso
  const removeReturnCertificate = useCallback((id: string) => {
    setSelection(prev => {
      if (!prev) return prev;
      const newCerts = (prev.returnCertificates || []).filter(c => c.id !== id);
      return { ...prev, returnCertificates: newCerts };
    });
  }, []);

  // Handler para actualizar un certificado de regreso
  const updateReturnCertificate = useCallback((id: string, updates: Partial<ReturnCertificate>) => {
    setSelection(prev => {
      if (!prev) return prev;
      const newCerts = (prev.returnCertificates || []).map(c => 
        c.id === id ? { ...c, ...updates } : c
      );
      return { ...prev, returnCertificates: newCerts };
    });
  }, []);

  // Calcular DEDUCCIÓN por noches otorgadas (cada noche RESTA de la base)
  const nightDeduction = useMemo(() => {
    if (!selectedLevel || !selection) {
      return {
        authorizedNights: 0,
        awardedNights: 0,
        nightRate: 0,
        deductionAmount: 0,
      };
    }
    const totalAwardedNights = (selection.returnCertificates || []).reduce((sum, cert) => sum + cert.nights, 0);
    return calculateNightDeduction(selectedLevel.id, selectedLevel.gema, totalAwardedNights);
  }, [selectedLevel, selection]);

  // Handler para actualizar semanas RCI extra
  const updateRCIWeeksExtra = useCallback((extraWeeks: number) => {
    setSelection(prev => prev ? { ...prev, rciWeeksExtra: extraWeeks } : prev);
  }, []);

  // Handler para actualizar Regalos Sin Costo (checkboxes)
  const updateZeroCostGifts = useCallback((gifts: ZeroCostGifts) => {
    setSelection(prev => prev ? { ...prev, zeroCostGifts: gifts } : prev);
  }, []);

  // Cálculo de deducción RCI
  const rciDeduction = useMemo(() => {
    const extraWeeks = selection?.rciWeeksExtra || 0;
    return calculateRCIDeduction(extraWeeks);
  }, [selection?.rciWeeksExtra]);

  // Packeo de Utilidad - Fórmula correcta 2026
  // Base = (Venta/1.16) - CostoIncentivos - DeducciónRCI - DeducciónNoches
  // Las noches otorgadas RESTAN de la base (no suman)
  const packeoUtilidad = useMemo(() => {
    if (!selectedLevel || !packeoValidation) return null;
    
    // TODAS las deducciones se SUMAN a los costos (para que se resten de la base)
    const costoAjustado = packeoValidation.costoTotal 
      + rciDeduction.totalDeduction      // RCI extra ($60/semana) - RESTA
      + nightDeduction.deductionAmount;  // Noches dadas × $431.03 - RESTA
    
    return calculatePackeoUtilidad(selectedLevel.precio, precioVenta, costoAjustado);
  }, [selectedLevel, precioVenta, packeoValidation, rciDeduction, nightDeduction]);

  // Aplicar y navegar al cotizador
  const handleApplyAndQuote = () => {
    if (!selection || !summary || !selectedLevel || !packeoValidation) return;
    const worksheetData = {
      level: selectedLevel,
      precioVenta,
      anticipoPorcentaje,
      anticipo,
      costoContrato,
      selection,
      summary,
      plan,
      tipoCambio,
      startMonth,
      timestamp: Date.now()
    };
    localStorage.setItem('mdc_worksheet_data', JSON.stringify(worksheetData));
    toast.success('Datos guardados. Redirigiendo al Cotizador...', {
      duration: 1500
    });
    setTimeout(() => {
      navigate('/cotizador-membresias?fromWorksheet=true');
    }, 500);
  };
  const isValid = packeoValidation?.cumpleEnganche && packeoValidation?.cumple30Porciento;
  if (!selectedLevel || !selection) {
    return <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <p className="text-muted-foreground">Cargando...</p>
      </div>;
  }
  return <div className={`min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 ${isEmbedded ? '' : 'py-4'}`}>
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            {!isEmbedded && <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')} className="mr-2">
                <ArrowLeft className="h-5 w-5" />
              </Button>}
            <img 
              src="/assets/logos/logo-mdc-worksheet.png" 
              alt="México Destination Club" 
              className="h-14 w-auto object-contain"
            />
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Worksheet</h1>
              <p className="text-sm text-muted-foreground">Hoja de Trabajo - Empieza por el Packeo</p>
            </div>
          </div>
        <Badge className={`${colors.bg} ${colors.text} ${colors.border} border`}>
            {selectedGema}
          </Badge>
        </div>

        {/* Mini-barras sticky de validación */}
        {packeoValidation && (
          <StickyValidationBars
            enganchePercentage={packeoValidation.porcentajeEngancheUsado}
            engancheValid={packeoValidation.cumpleEnganche}
            engancheUsed={packeoValidation.costoFirstVisit}
            engancheLimit={packeoValidation.limiteEnganche}
            tope30Percentage={packeoValidation.porcentaje30Usado}
            tope30Valid={packeoValidation.cumple30Porciento}
            tope30Used={packeoValidation.costoTotal}
            tope30Limit={packeoValidation.limite30Porciento}
            baseComisionable={packeoUtilidad?.baseComisionable}
            ventaNeta={ventaNeta}
          />
        )}

        {/* Selectores principales */}
        <div className={`p-4 rounded-xl bg-gradient-to-r ${colors.gradient} ${colors.border} border mb-6`}>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {/* Selector de Gema */}
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">Gema</p>
              <Select value={selectedGema} onValueChange={setSelectedGema}>
                <SelectTrigger className="bg-white/90 border-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {gemas.map(gema => <SelectItem key={gema} value={gema}>{gema}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            {/* Selector de Nivel */}
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">Nivel</p>
              <Select value={selectedLevel.id} onValueChange={id => {
              const level = levelsForGema.find(l => l.id === id);
              if (level) {
                setSelectedLevel(level);
                setPrecioVenta(level.precio);
              }
            }}>
                <SelectTrigger className="bg-white/90 border-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {levelsForGema.map(level => <SelectItem key={level.id} value={level.id}>
                      {level.nombre} - ${level.precio.toLocaleString()}
                    </SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            {/* Precio de Venta */}
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">Precio Venta</p>
              <div className="flex items-center gap-1">
                <span className="text-sm">$</span>
                <Input type="number" value={precioVenta} onChange={e => setPrecioVenta(parseFloat(e.target.value) || 0)} className="bg-white/90 border-2 text-right" min={selectedLevel.precio} />
              </div>
            </div>

            {/* Anticipo */}
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">Anticipo</p>
              <Select value={anticipoPorcentaje.toString()} onValueChange={v => setAnticipoPorcentaje(parseInt(v) as 15 | 25 | 50)}>
                <SelectTrigger className="bg-white/90 border-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {/* 15% solo disponible para Oro y superiores */}
                  {(selectedGema !== 'Perla' && selectedGema !== 'Plata') && (
                    <SelectItem value="15">15% • 48 meses</SelectItem>
                  )}
                  <SelectItem value="25">25% • 48 meses</SelectItem>
                  <SelectItem value="50">50% • 36 MSI</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-center font-semibold">${anticipo.toLocaleString()}</p>
              <p className={`text-[10px] text-center ${anticipoPorcentaje === 50 ? 'text-green-600' : 'text-amber-600'}`}>
                {anticipoPorcentaje === 50 ? '✓ Sin intereses' : `${plan === 'MXN' ? '18%' : '10%'} anual`}
              </p>
            </div>

            {/* Costo Contrato - Selector Dual */}
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">Costo Contrato</p>
              <div className="flex gap-1">
                <Button variant={costoContratoOption === 'costo1' ? 'default' : 'outline'} size="sm" className={`flex-1 h-8 text-xs ${costoContratoOption === 'costo1' ? 'bg-slate-700 hover:bg-slate-800' : ''}`} onClick={() => setCostoContratoOption('costo1')}>
                  ${CONTRACT_COST_OPTIONS[selectedGema]?.costo1.toLocaleString() || '—'}
                </Button>
                <Button variant={costoContratoOption === 'costo2' ? 'default' : 'outline'} size="sm" className={`flex-1 h-8 text-xs ${costoContratoOption === 'costo2' ? 'bg-amber-600 hover:bg-amber-700' : ''}`} onClick={() => setCostoContratoOption('costo2')}>
                  ${CONTRACT_COST_OPTIONS[selectedGema]?.costo2.toLocaleString() || '—'}
                </Button>
              </div>
              <p className="text-[10px] text-center text-muted-foreground">
                {CONTRACT_COST_OPTIONS[selectedGema]?.label || 'Contract Fee'}
              </p>
            </div>
          </div>
        </div>

        {/* KPIs Financieros - Pago Inicial con Tipo de Cambio */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200 mb-4">
          <div className="text-center">
            <p className="text-xs text-muted-foreground mb-1">💎 Total Membresía</p>
            <p className="text-lg font-bold text-blue-700">
              ${valoresConTipoCambio.totalMembresia.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}
            </p>
            <p className="text-xs text-blue-600">{valoresConTipoCambio.moneda}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground mb-1">Anticipo</p>
            <p className="text-lg font-bold text-green-700">
              ${valoresConTipoCambio.anticipoConvertido.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}
            </p>
            <p className="text-xs text-green-600">{anticipoPorcentaje}% - {valoresConTipoCambio.moneda}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground mb-1">Costo Contrato</p>
            <p className="text-lg font-bold text-slate-700">
              ${valoresConTipoCambio.costoContratoConvertido.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}
            </p>
            <p className="text-xs text-muted-foreground">{valoresConTipoCambio.moneda}</p>
          </div>
          <div className="text-center p-2 rounded-lg bg-green-100 border border-green-300">
            <p className="text-xs font-medium text-green-800 mb-1">💰 TOTAL A PAGAR HOY</p>
            <p className="text-xl font-bold text-green-800">
              ${valoresConTipoCambio.totalPagarHoy.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}
            </p>
            <p className="text-xs text-green-700">{valoresConTipoCambio.moneda}</p>
          </div>
        </div>

        {/* Configuración de Plan y Financiamiento */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200 mb-4">
          {/* Selector de Plan */}
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground flex items-center gap-1">
              <CreditCard className="h-3 w-3" /> Plan
            </p>
            <div className="flex gap-1">
              <Button variant={plan === 'USD' ? 'default' : 'outline'} size="sm" className={`flex-1 h-8 ${plan === 'USD' ? 'bg-blue-600 hover:bg-blue-700' : ''}`} onClick={() => setPlan('USD')}>
                USD
              </Button>
              <Button variant={plan === 'MXN' ? 'default' : 'outline'} size="sm" className={`flex-1 h-8 ${plan === 'MXN' ? 'bg-blue-600 hover:bg-blue-700' : ''}`} onClick={() => setPlan('MXN')}>
                MXN
              </Button>
            </div>
          </div>

          {/* Tipo de Cambio (solo si es MXN) */}
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Tipo de Cambio</p>
            <div className="flex items-center gap-1">
              <span className="text-sm">$</span>
              <Input type="number" value={tipoCambio.toFixed(4)} onChange={e => setTipoCambio(parseFloat(e.target.value) || 20)} className={`bg-white/90 border-2 text-right h-8 w-28 ${plan !== 'MXN' ? 'opacity-50' : ''}`} disabled={plan !== 'MXN'} step={0.0001} />
            </div>
          </div>

          {/* Primera Mensualidad */}
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground flex items-center gap-1">
              <Calendar className="h-3 w-3" /> Primera Mensualidad
            </p>
            <Input type="month" value={startMonth} onChange={e => setStartMonth(e.target.value)} className="bg-white/90 border-2 h-8" min={`${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`} />
          </div>

          {/* Tasa de Interés */}
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Tasa de Interés</p>
            <div className="p-2 rounded-lg bg-white/90 border-2 text-center">
              <p className={`text-lg font-bold ${anticipoPorcentaje === 50 ? 'text-green-600' : 'text-blue-600'}`}>
                {anticipoPorcentaje === 50 ? '0%' : plan === 'MXN' ? '18%' : '10%'}
              </p>
              <p className="text-[10px] text-muted-foreground">
                {anticipoPorcentaje === 50 ? 'Sin intereses' : 'Anual'}
              </p>
            </div>
          </div>
        </div>

        {/* KPIs de Financiamiento */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-3 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg border border-indigo-200 mb-6">
          <div className="text-center">
            <p className="text-xs text-muted-foreground mb-1">💳 Total a Financiar</p>
            <p className="text-lg font-bold text-indigo-700">
              ${financiamiento.totalAFinanciar.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}
            </p>
            <p className="text-xs text-indigo-600">{financiamiento.moneda}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground mb-1">📅 Mensualidad</p>
            <p className="text-xl font-bold text-cyan-700">
              ${financiamiento.mensualidad.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}
            </p>
            <p className="text-xs text-cyan-600">{financiamiento.moneda}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground mb-1">Plazo</p>
            <p className="text-lg font-bold text-slate-700">{financiamiento.totalMeses} meses</p>
            <p className="text-xs text-muted-foreground">
              {financiamiento.tasaAnual > 0 ? `${(financiamiento.tasaAnual * 100).toFixed(0)}% anual` : 'Sin intereses'}
            </p>
          </div>
          <div className="text-center p-2 rounded-lg bg-cyan-100 border border-cyan-300">
            <p className="text-xs font-medium text-cyan-800 mb-1">🗓️ Primera Mensualidad</p>
            <p className="text-lg font-bold text-cyan-800">{formatMonthYear(startMonth)}</p>
          </div>
        </div>

        {/* Packeo de Utilidad */}
        {packeoUtilidad && <div className="grid grid-cols-3 gap-2 p-3 bg-gradient-to-r from-slate-50 to-blue-50 rounded-lg border mb-6">
            <div className="text-center">
              <p className="text-xs text-muted-foreground">SP</p>
              <p className={`font-bold ${packeoUtilidad.utilidadInicial > 0 ? 'text-amber-600' : 'text-slate-400'}`}>
                ${packeoUtilidad.utilidadInicial.toLocaleString()}
              </p>
            </div>
            <div className="text-center border-x">
              <p className="text-xs text-muted-foreground">BC</p>
              <p className="font-bold text-green-600">
                ${packeoUtilidad.baseComisionable.toLocaleString()}
              </p>
            </div>
            <div className="text-center">
              <p className="text-xs text-muted-foreground">UT</p>
              <p className={`font-bold ${packeoUtilidad.utilidadFinal > 0 ? 'text-blue-600' : 'text-green-600'}`}>
                ${packeoUtilidad.utilidadFinal.toLocaleString()}
              </p>
            </div>
          </div>}

        {/* Indicadores Financieros */}
        {packeoValidation && <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-muted/30 rounded-lg border mb-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Lock className={`h-4 w-4 ${packeoValidation.cumpleEnganche ? 'text-green-600' : 'text-red-600'}`} />
                <span className="font-semibold text-sm">{REGLA_CANDADO_ENGANCHE.nombre}</span>
              </div>
              <ProgressBar percentage={packeoValidation.porcentajeEngancheUsado} label="Primera Visita vs Anticipo" used={packeoValidation.costoFirstVisit} limit={packeoValidation.limiteEnganche} isValid={packeoValidation.cumpleEnganche} />
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <TrendingUp className={`h-4 w-4 ${packeoValidation.cumple30Porciento ? 'text-green-600' : 'text-red-600'}`} />
                <span className="font-semibold text-sm">{REGLA_TOPE_30.nombre}</span>
              </div>
              <ProgressBar percentage={packeoValidation.porcentaje30Usado} label="Total Packeo vs 30%" used={packeoValidation.costoTotal} limit={packeoValidation.limite30Porciento} isValid={packeoValidation.cumple30Porciento} />
            </div>
          </div>}

        {/* Error de validación */}
        <AnimatePresence>
          {packeoValidation && !isValid && <motion.div initial={{
          opacity: 0,
          height: 0
        }} animate={{
          opacity: 1,
          height: 'auto'
        }} exit={{
          opacity: 0,
          height: 0
        }} className="bg-red-50 border-2 border-red-300 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-6 w-6 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-red-700 font-medium">
                  {getPackeoErrorMessage(packeoValidation)}
                </p>
              </div>
            </motion.div>}
        </AnimatePresence>

        <Separator className="my-6" />

        {/* INCENTIVOS DE PRIMERA VISITA */}
        <div className="space-y-4 mb-6">
          <div className="flex items-center gap-2 bg-amber-50 p-2 rounded-lg border border-amber-200">
            <Lock className="h-5 w-5 text-amber-600" />
            <div>
              <h3 className="font-semibold text-amber-800">INCENTIVOS DE PRIMERA VISITA</h3>
              <p className="text-xs text-amber-600">Limitados por el anticipo (${anticipo.toLocaleString()} USD)</p>
            </div>
          </div>
          
          {/* MOVE IN - Motor de Precios Dinámico 2026 */}
          <div className="space-y-3 pl-2 border-l-4 border-amber-300">
            <div className="flex items-center gap-2">
              <Hotel className="h-5 w-5 text-primary" />
              <h4 className="font-medium">MOVE IN</h4>
              <Badge variant="outline" className="text-xs">Precios dinámicos 2026</Badge>
            </div>
            
            {/* Noches Libres - Cuartos Individuales 2026 */}
            <div className="mb-4">
              <FreeRoomsConfigurator
                rooms={selection.moveInnDetailed?.freeRooms || []}
                onAddRoom={addFreeRoom}
                onRemoveRoom={removeFreeRoom}
                onUpdateRoom={updateFreeRoom}
                canAddMore={getIncrementStatus(500, true).canIncrement}
                blockReason={getIncrementStatus(500, true).reason}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(['n3', 'n4', 'n5', 'n6'] as const).map(key => {
              const nights = parseInt(key.replace('n', '')) as 3 | 4 | 5 | 6;
              const max = selectedLevel.topes.moveInn[key];
              const detailedData = selection.moveInnDetailed?.[key];
              const incrementStatus = getIncrementStatus(500, true); // Base check

              return <MoveInConfigurator key={key} nights={nights} count={detailedData?.count || 0} config={detailedData?.config || null} max={max} onUpdate={(count, config) => updateMoveInnDetailed(key, count, config)} canIncrement={incrementStatus.canIncrement} blockReason={incrementStatus.reason} />;
            })}
            </div>
          </div>

          {/* FLYBACK */}
          <div className="space-y-3 pl-2 border-l-4 border-amber-300">
            <div className="flex items-center gap-2">
              <Plane className="h-5 w-5 text-purple-500" />
              <h4 className="font-medium">FLYBACK $500 ANUAL</h4>
            </div>
            
            <div className="flex items-center gap-4 p-3 rounded-lg bg-muted/50">
              <Counter value={selection.flyback} max={premiumLimits.total} onChange={updateFlyback} cost={FIRST_VISIT_COSTS.flyback500} canIncrement={getIncrementStatus(FIRST_VISIT_COSTS.flyback500, true).canIncrement} blockReason={getIncrementStatus(FIRST_VISIT_COSTS.flyback500, true).reason} />
              <div className="text-sm text-muted-foreground">
                <p>Costo de packeo: <strong>${FIRST_VISIT_COSTS.flyback500.toLocaleString()} USD</strong> c/u</p>
              </div>
            </div>
          </div>

          {/* CLUB CASH */}
          <div className="space-y-3 pl-2 border-l-4 border-amber-300">
            <div className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-green-500" />
              <h4 className="font-medium">CLUB CASH</h4>
            </div>
            
            <div className="flex items-center gap-4 p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold">$</span>
                <Input type="number" value={selection.clubCash || ''} onChange={e => updateClubCash(parseFloat(e.target.value) || 0)} placeholder="0" className={`w-28 ${selection.clubCash > clubCashTope ? 'border-red-500' : ''}`} min={0} />
                <span className="text-sm text-muted-foreground">USD</span>
              </div>
              <div className="text-sm">
                <p className="text-muted-foreground">
                  Límite: <strong className={selection.clubCash > clubCashTope ? 'text-red-600' : 'text-green-600'}>
                    ${clubCashTope.toLocaleString()} USD
                  </strong>
                </p>
              </div>
            </div>
          </div>

          {/* TOUR YATE */}
          <div className="space-y-3 pl-2 border-l-4 border-amber-300">
            <div className="flex items-center gap-2">
              <Anchor className="h-5 w-5 text-cyan-500" />
              <h4 className="font-medium">TOUR EN YATE</h4>
            </div>
            
            <div className="flex items-center gap-4 p-3 rounded-lg bg-muted/50">
              <Counter value={selection.tourYate} max={5} onChange={updateTourYate} cost={FIRST_VISIT_COSTS.tourYate} canIncrement={getIncrementStatus(FIRST_VISIT_COSTS.tourYate, true).canIncrement} blockReason={getIncrementStatus(FIRST_VISIT_COSTS.tourYate, true).reason} />
              <div className="text-sm text-muted-foreground">
                <p>Costo de packeo: <strong>${FIRST_VISIT_COSTS.tourYate.toLocaleString()} USD</strong> c/u</p>
              </div>
            </div>
          </div>

          {/* Subtotal Primera Visita */}
          {packeoValidation && <motion.div className="flex justify-end p-2 bg-amber-50 rounded-lg border border-amber-200" animate={{
          backgroundColor: packeoValidation.cumpleEnganche ? '#fef3c7' : '#fee2e2',
          borderColor: packeoValidation.cumpleEnganche ? '#fcd34d' : '#fca5a5'
        }}>
              <span className={`font-bold ${packeoValidation.cumpleEnganche ? 'text-amber-800' : 'text-red-700'}`}>
                ⚡ Costo Primera Visita: ${packeoValidation.costoFirstVisit.toLocaleString(undefined, {
              minimumFractionDigits: 2
            })} USD
              </span>
            </motion.div>}
        </div>

        <Separator className="my-6" />

        {/* CERTIFICADOS DE REGRESO - RECUPERACIÓN DE BASE */}
        <div className="space-y-4 mb-6">
          <div className="flex items-center gap-2 bg-emerald-50 p-2 rounded-lg border border-emerald-200">
            <Award className="h-5 w-5 text-emerald-600" />
            <div>
              <h3 className="font-semibold text-emerald-800">CERTIFICADOS DE REGRESO (Semanas Premium)</h3>
              <p className="text-xs text-emerald-600">
                Noches autorizadas: {getAuthorizedNights(selectedLevel.id)} • Recupera base al ahorrar noches
              </p>
            </div>
          </div>

          <ReturnCertificatesConfigurator
            levelId={selectedLevel.id}
            gema={selectedLevel.gema}
            certificates={selection.returnCertificates || []}
            onAddCertificate={addReturnCertificate}
            onRemoveCertificate={removeReturnCertificate}
            onUpdateCertificate={updateReturnCertificate}
          />

          {/* Mostrar Deducción por Noches Otorgadas */}
          {nightDeduction.awardedNights > 0 && (
            <motion.div 
              className="p-4 bg-amber-50 border border-amber-200 rounded-lg"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <p className="text-amber-700 font-medium flex items-center gap-2">
                📉 Deducción por Noches: -${nightDeduction.deductionAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
              </p>
              <p className="text-sm text-amber-600 mt-1">
                {nightDeduction.awardedNights} noches otorgadas × ${nightDeduction.nightRate.toLocaleString('en-US', { minimumFractionDigits: 2 })} = 
                Se resta de la base comisionable
              </p>
            </motion.div>
          )}
        </div>

        {/* SEMANAS RCI - Con deducción de base */}
        <div className="space-y-4 mb-6">
          <div className="flex items-center gap-2 bg-blue-50 p-2 rounded-lg border border-blue-200">
            <Globe className="h-5 w-5 text-blue-600" />
            <div>
              <h3 className="font-semibold text-blue-800">SEMANAS RCI</h3>
              <p className="text-xs text-blue-600">
                {selectedLevel.topes.rci} semanas incluidas + 4 semanas bono • $60 USD por semana extra (resta de base)
              </p>
            </div>
          </div>
          
          <div className="p-4 rounded-xl bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-200">
            {/* Badge de incluidas */}
            <div className="flex items-center justify-between mb-4">
              <Badge className="bg-blue-100 text-blue-700 border-blue-300">
                ✅ {selectedLevel.topes.rci} semanas incluidas + 4 bono
              </Badge>
            </div>
            
            {/* Contador de semanas extra */}
            <div className="flex items-center justify-center gap-6 mb-4">
              <span className="text-sm font-medium text-blue-800">Semanas extra:</span>
              <Counter
                value={selection.rciWeeksExtra || 0}
                max={50}
                onChange={updateRCIWeeksExtra}
                cost={COMMISSION_ENGINE_V2.rciExtraWeekCost}
              />
            </div>
            
            {/* Deducción de base */}
            {rciDeduction.extraWeeks > 0 && (
              <motion.div 
                className="p-3 bg-amber-50 border border-amber-200 rounded-lg"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <p className="text-amber-700 font-medium">
                  💰 Deducción de Base: -${rciDeduction.totalDeduction.toLocaleString()} USD
                </p>
                <p className="text-xs text-amber-600">
                  {rciDeduction.extraWeeks} semanas extra × $60 = Se resta de la Base Comisionable
                </p>
              </motion.div>
            )}
          </div>
        </div>

        <Separator className="my-6" />

        {/* SERVICIOS EXTRA 2026 */}
        <div className="space-y-4 mb-6">
          <div className="flex items-center gap-2 bg-purple-50 p-2 rounded-lg border border-purple-200">
            <Sparkles className="h-5 w-5 text-purple-600" />
            <div>
              <h3 className="font-semibold text-purple-800">SERVICIOS EXTRA 2026</h3>
              <p className="text-xs text-purple-600">Sujetos a Tope 30%</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 pl-2 border-l-4 border-purple-300">
            {/* Cenas y servicios extra */}
            {[{
            key: 'cenaHaXaac2pax',
            label: 'Cena HA/XAAC 2pax',
            max: 10,
            cost: EXTRA_SERVICES_COSTS.cenaHaXaac2pax
          }, {
            key: 'cenaHaXaac1pax',
            label: 'Cena HA/XAAC 1pax',
            max: 10,
            cost: EXTRA_SERVICES_COSTS.cenaHaXaac1pax
          }, {
            key: 'accesoIlimitado',
            label: 'Acceso Ilimitado',
            max: 5,
            cost: EXTRA_SERVICES_COSTS.accesoIlimitado
          }, {
            key: 'recorrimientoMensualidad',
            label: 'Recorrimiento Mensual',
            max: 12,
            cost: EXTRA_SERVICES_COSTS.recorrimientoMensualidad
          }, {
            key: 'certificadoCdlp',
            label: 'Cert. Casa de la Playa',
            max: 20,
            cost: EXTRA_SERVICES_COSTS.certificadoCdlp
          }].map(({
            key,
            label,
            max,
            cost
          }) => <div key={key} className="text-center p-3 rounded-lg bg-muted/50">
                <p className="font-medium text-sm mb-2">{label}</p>
                <Counter value={(selection.extraServices as any)?.[key] || 0} max={max} onChange={v => {
              setSelection(prev => {
                if (!prev) return prev;
                return {
                  ...prev,
                  extraServices: {
                    ...prev.extraServices!,
                    [key]: v
                  }
                };
              });
            }} cost={cost} canIncrement={getIncrementStatus(cost, false).canIncrement} blockReason={getIncrementStatus(cost, false).reason} />
              </div>)}
          </div>
          
          {summary && summary.extraServicesValue > 0 && <motion.div className="flex justify-end p-2 bg-purple-50 rounded-lg border border-purple-200" initial={{
          opacity: 0
        }} animate={{
          opacity: 1
        }}>
              <span className="font-bold text-purple-800">
                ✨ Costo Servicios Extra: ${summary.extraServicesValue.toLocaleString()} USD
              </span>
            </motion.div>}
        </div>

        {/* REGALOS SIN COSTO (Solo checkbox de visibilidad) */}
        <div className="mb-6">
          <ZeroCostGiftsSection
            gifts={selection.zeroCostGifts || INITIAL_ZERO_COST_GIFTS}
            membershipLevel={selectedLevel}
            onChange={updateZeroCostGifts}
          />
        </div>

        <Separator className="my-6" />

        {/* RESUMEN Y BOTÓN DE ACCIÓN */}
        {packeoValidation && <div className={`p-4 rounded-lg border-2 mb-6 ${isValid ? 'bg-green-50 border-green-300' : 'bg-red-50 border-red-300'}`}>
            <h3 className={`font-bold mb-3 flex items-center gap-2 ${isValid ? 'text-green-800' : 'text-red-800'}`}>
              <Gift className="h-5 w-5" />
              RESUMEN FINANCIERO
            </h3>
            
            <div className="grid grid-cols-2 gap-4 text-sm mb-4">
              <div>
                <p className="text-muted-foreground">Primera Visita:</p>
                <p className="font-bold">${packeoValidation.costoFirstVisit.toLocaleString()} USD</p>
              </div>
              <div>
                <p className="text-muted-foreground">Total Packeo:</p>
                <p className="font-bold">${packeoValidation.costoTotal.toLocaleString()} USD</p>
              </div>
            </div>

            <div className="bg-white/50 p-3 rounded-lg mb-4">
              <div className="flex justify-between text-sm mb-1">
                <span>💡 Margen en Enganche:</span>
                <span className="font-bold text-green-600">${packeoValidation.margenEnganche.toLocaleString()} USD</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>💡 Margen en Tope 30%:</span>
                <span className="font-bold text-green-600">${packeoValidation.margen30Porciento.toLocaleString()} USD</span>
              </div>
            </div>
          </div>}

        {/* Botón de acción */}
        <div className="flex gap-3 pb-8">
          <Button variant="outline" className="flex-1" onClick={() => navigate('/dashboard')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Cancelar
          </Button>
          <Button className={`flex-1 ${isValid ? 'bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700' : 'bg-red-500 cursor-not-allowed'}`} onClick={handleApplyAndQuote} disabled={!isValid}>
            {isValid ? <>
                Aplicar y Cotizar
                <ArrowRight className="h-4 w-4 ml-2" />
              </> : <>
                <AlertCircle className="h-4 w-4 mr-2" />
                Corrige los errores
              </>}
          </Button>
        </div>
      </div>
    </div>;
};
export default Worksheet;