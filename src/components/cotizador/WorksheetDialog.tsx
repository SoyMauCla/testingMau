import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Gift, Minus, Plus, Ship, Globe, Hotel, Award, AlertCircle, Check, Sparkles, Lock, TrendingUp, Plane, DollarSign, Anchor, ArrowLeft, FileSpreadsheet, Calendar, CreditCard } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { MembershipLevel, IncentiveSelection, IncentiveSummary, PackeoValidation, MoveInnOccupancy, MoveInnDetailedSelection, PremiumCertificateHotel, FreeNightRoom, ReturnCertificate, ZeroCostGifts, INITIAL_ZERO_COST_GIFTS } from '@/types/incentives';
import { MOVE_INN_COSTS, FIRST_VISIT_COSTS, EXTRA_SERVICES_COSTS, CLUB_CASH_LIMITS, PREMIUM_CERTIFICATE_COSTS, MEMBERSHIP_LEVELS, CONTRACT_COST_OPTIONS, PREMIUM_CERTIFICATES_INCLUDED, PREMIUM_CERTIFICATE_COSTS_BY_HOTEL, getPremiumLimits, getClubCashLimit, calculateIncentiveSummary, createEmptySelection, validatePackeo, canAddIncentive, calculateFirstVisitCost, calculateTotalPackeoCost, calculatePremiumCost, calculateExtraServicesCost, calculatePackeoUtilidad, calculateDetailedLiberationMilestones, calculatePremiumCertificateCost, getPackeoErrorMessage, REGLA_CANDADO_ENGANCHE, REGLA_TOPE_30, calculateTotalDynamicMoveInnCost, syncMoveInnFromDetailed, createEmptyMoveInnDetailed, detectMembershipLevel, calculateNightDeduction, getAuthorizedNights, calculateRCIDeduction, COMMISSION_ENGINE_V2 } from '@/data/incentivesPolicy';
import { toast } from 'sonner';
import { useTipoCambioGlobal } from '@/hooks/useTipoCambioGlobal';
import { MoveInConfigurator } from '@/components/incentives/MoveInConfigurator';
import { FreeRoomsConfigurator } from '@/components/incentives/FreeRoomsConfigurator';
import { StickyValidationBars } from '@/components/cotizador/StickyValidationBars';
import { ReturnCertificatesConfigurator } from '@/components/incentives/ReturnCertificatesConfigurator';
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
  'Perla': { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-300', gradient: 'from-gray-200 to-gray-100' },
  'Plata': { bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-400', gradient: 'from-slate-300 to-slate-100' },
  'Oro': { bg: 'bg-amber-100', text: 'text-amber-800', border: 'border-amber-400', gradient: 'from-amber-300 to-amber-100' },
  'Platino': { bg: 'bg-zinc-200', text: 'text-zinc-800', border: 'border-zinc-500', gradient: 'from-zinc-400 to-zinc-200' },
  'Diamante': { bg: 'bg-cyan-100', text: 'text-cyan-800', border: 'border-cyan-400', gradient: 'from-cyan-300 to-cyan-100' },
  'Diamante Azul': { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-500', gradient: 'from-blue-400 to-blue-100' },
  'Black': { bg: 'bg-gray-900', text: 'text-white', border: 'border-gray-700', gradient: 'from-gray-800 to-gray-900' }
};

type CostoContratoOption = 'costo1' | 'costo2';

// Componente de barra de progreso
const ProgressBar: React.FC<{
  percentage: number;
  label: string;
  used: number;
  limit: number;
  isValid: boolean;
}> = ({ percentage, label, used, limit, isValid }) => {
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
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="font-medium">{label}</span>
        <span className={getTextColor()}>
          ${used.toLocaleString(undefined, { minimumFractionDigits: 2 })} / ${limit.toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </span>
      </div>
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <motion.div
          className={`h-full ${getColor()} rounded-full`}
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(percentage, 100)}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{percentage.toFixed(1)}% usado</span>
        <span className={isValid ? 'text-green-600' : 'text-red-600'}>
          {isValid ? `✅ Margen: $${(limit - used).toLocaleString()}` : '❌ Excedido'}
        </span>
      </div>
    </div>
  );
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

const Counter: React.FC<CounterProps> = ({ value, max, onChange, disabled, cost, canIncrement = true, blockReason }) => {
  const isNA = max === null;
  const canDecrease = value > 0;
  const canIncrease = !isNA;
  const isOverLimit = max !== null && value >= max;
  const isOverRecommended = max !== null && value > max;
  
  return (
    <div className={`flex flex-col items-center gap-1 ${isNA ? 'opacity-40' : ''}`}>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="icon"
          className="h-7 w-7 rounded-full"
          onClick={() => onChange(Math.max(0, value - 1))}
          disabled={disabled || isNA || !canDecrease}
        >
          <Minus className="h-3 w-3" />
        </Button>
        <span className={`w-8 text-center font-bold text-lg ${isNA ? 'text-muted-foreground' : isOverRecommended ? 'text-amber-600' : ''}`}>
          {isNA ? 'NA' : value}
        </span>
        <Button
          variant="outline"
          size="icon"
          className={`h-7 w-7 rounded-full ${isOverLimit ? 'border-amber-400 text-amber-500 hover:border-amber-500' : ''}`}
          onClick={() => onChange(value + 1)}
          disabled={disabled || isNA}
          title={isOverLimit ? `Máximo recomendado: ${max}` : undefined}
        >
          <Plus className="h-3 w-3" />
        </Button>
      </div>
      {!isNA && max !== null && (
        <span className={`text-xs ${isOverRecommended ? 'text-amber-600 font-medium' : 'text-muted-foreground'}`}>
          {isOverRecommended ? `⚠️ Excede máx: ${max}` : `Máx: ${max}`}
        </span>
      )}
      {cost !== undefined && !isNA && (
        <span className="text-xs text-green-600 font-medium">${cost.toLocaleString()}</span>
      )}
      {blockReason && !canIncrement && !isNA && (
        <span className="text-xs text-amber-500 text-center max-w-[100px]">{blockReason}</span>
      )}
    </div>
  );
};

// Detectar opción de costo contrato basado en valor recibido
const detectCostoContratoOption = (gema: string, costoRecibido: number): CostoContratoOption => {
  const options = CONTRACT_COST_OPTIONS[gema];
  if (!options) return 'costo1';
  
  // Si el costo recibido coincide con costo2, usar esa opcion
  if (Math.abs(costoRecibido - options.costo2) < 1) return 'costo2';
  return 'costo1';
};

interface WorksheetDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  panel: 'A' | 'B';
  initialData: {
    price: number;
    anticipoPorcentaje: 15 | 25 | 50;
    costoContrato: number;
    plan: 'USD' | 'MXN';
    tipoCambio: number;
    startMonth: string;
    gema?: string;
    // Incentivos previos para persistencia bidireccional
    selection?: IncentiveSelection;
  };
  onApply: (data: {
    level: MembershipLevel;
    precioVenta: number;
    anticipoPorcentaje: 15 | 25 | 50;
    anticipo: number;
    costoContrato: number;
    selection: IncentiveSelection;
    summary: IncentiveSummary;
    plan: 'USD' | 'MXN';
    tipoCambio: number;
    startMonth: string;
  }) => void;
}

export const WorksheetDialog: React.FC<WorksheetDialogProps> = ({
  open,
  onOpenChange,
  panel,
  initialData,
  onApply
}) => {
  // Obtener gemas únicas
  const gemas = useMemo(() => {
    const uniqueGemas = [...new Set(MEMBERSHIP_LEVELS.map(l => l.gema))];
    return uniqueGemas;
  }, []);

  // Detectar gema inicial
  const initialLevel = useMemo(() => {
    if (initialData.gema) {
      const levels = MEMBERSHIP_LEVELS.filter(l => l.gema === initialData.gema);
      return levels[0] || null;
    }
    return detectMembershipLevel(initialData.price);
  }, [initialData.gema, initialData.price]);

  // Estado inicial
  const [selectedGema, setSelectedGema] = useState<string>(initialLevel?.gema || 'Oro');
  const [selectedLevel, setSelectedLevel] = useState<MembershipLevel | null>(initialLevel);
  const [precioVenta, setPrecioVenta] = useState<number>(initialData.price || 0);
  const [anticipoPorcentaje, setAnticipoPorcentaje] = useState<15 | 25 | 50>(initialData.anticipoPorcentaje || 25);
  const [costoContratoOption, setCostoContratoOption] = useState<CostoContratoOption>('costo1');
  const [gemaChangedManually, setGemaChangedManually] = useState(false);

  // Costo de contrato derivado automáticamente según gema y opción seleccionada
  const costoContrato = useMemo(() => {
    const options = CONTRACT_COST_OPTIONS[selectedGema];
    if (!options) return 1239;
    return costoContratoOption === 'costo1' ? options.costo1 : options.costo2;
  }, [selectedGema, costoContratoOption]);

  // Estados para financiamiento
  const [plan, setPlan] = useState<'USD' | 'MXN'>(initialData.plan || 'USD');
  const [tipoCambio, setTipoCambio] = useState<number>(initialData.tipoCambio || 20.0);
  const [startMonth, setStartMonth] = useState<string>(initialData.startMonth || (() => {
    const now = new Date();
    now.setMonth(now.getMonth() + 1);
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  })());
  const [selection, setSelection] = useState<IncentiveSelection | null>(null);

  // Sincronizar con tipo de cambio global
  const { tipoCambio: tipoCambioGlobal, isLoading: isLoadingTipoCambio } = useTipoCambioGlobal();
  useEffect(() => {
    if (!isLoadingTipoCambio && tipoCambioGlobal) {
      setTipoCambio(tipoCambioGlobal);
    }
  }, [tipoCambioGlobal, isLoadingTipoCambio]);

  // Reset when dialog opens with new data
  useEffect(() => {
    if (open && initialData) {
      const level = initialData.gema 
        ? MEMBERSHIP_LEVELS.filter(l => l.gema === initialData.gema)[0]
        : detectMembershipLevel(initialData.price);
      
      if (level) {
        setSelectedGema(level.gema);
        setSelectedLevel(level);
        setPrecioVenta(initialData.price || level.precio);
        
        // PERSISTENCIA BIDIRECCIONAL: Usar incentivos previos si existen
        if (initialData.selection) {
          // Actualizar membershipLevel en la selección para que coincida con el nivel actual
          setSelection({
            ...initialData.selection,
            membershipLevel: level
          });
        } else {
          setSelection(createEmptySelection(level));
        }
        
        // Detectar opción de costo contrato basada en valor recibido
        const detectedOption = detectCostoContratoOption(level.gema, initialData.costoContrato);
        setCostoContratoOption(detectedOption);
      }
      setAnticipoPorcentaje(initialData.anticipoPorcentaje || 25);
      setPlan(initialData.plan || 'USD');
      setTipoCambio(initialData.tipoCambio || 20);
      setStartMonth(initialData.startMonth || (() => {
        const now = new Date();
        now.setMonth(now.getMonth() + 1);
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      })());
    }
  }, [open, initialData]);

  // Filtrar niveles por gema
  const levelsForGema = useMemo(() => {
    return MEMBERSHIP_LEVELS.filter(l => l.gema === selectedGema);
  }, [selectedGema]);

  // Inicializar nivel cuando cambia la gema
  // IMPORTANTE: Solo resetear el precio si el usuario cambió la gema manualmente,
  // NO cuando se carga desde initialData (que ya tiene el precio correcto)
  useEffect(() => {
    const levels = MEMBERSHIP_LEVELS.filter(l => l.gema === selectedGema);
    if (levels.length > 0) {
      setSelectedLevel(levels[0]);
      // Solo resetear precio si el cambio fue manual, no al cargar initialData
      if (gemaChangedManually) {
        setPrecioVenta(levels[0].precio);
      }
    }
    // Resetear anticipo a 25% si es Perla o Plata y está en 15%
    if ((selectedGema === 'Perla' || selectedGema === 'Plata') && anticipoPorcentaje === 15) {
      setAnticipoPorcentaje(25);
      toast.info(`${selectedGema} requiere mínimo 25% de anticipo`);
    }
    // Reset flag después de aplicar
    if (gemaChangedManually) {
      setGemaChangedManually(false);
    }
  }, [selectedGema, gemaChangedManually]);

  // Crear selección vacía cuando cambia el nivel SOLO si no hay selección previa
  // (esto evita sobrescribir incentivos cargados desde initialData.selection)
  useEffect(() => {
    if (selectedLevel && !selection) {
      setSelection(createEmptySelection(selectedLevel));
    }
  }, [selectedLevel, selection]);

  // Anticipo calculado
  const anticipo = useMemo(() => {
    return Math.round(precioVenta * (anticipoPorcentaje / 100));
  }, [precioVenta, anticipoPorcentaje]);

  // Validación de packeo
  const packeoValidation = useMemo<PackeoValidation | null>(() => {
    if (!selection || !selectedLevel) return null;
    return validatePackeo(selection, anticipo, precioVenta);
  }, [selection, anticipo, precioVenta, selectedLevel]);
  
  const premiumLimits = useMemo(() => selectedLevel ? getPremiumLimits(selectedLevel.gema) : { total: 0, max2a1: 0 }, [selectedLevel]);
  const summary = useMemo(() => selection ? calculateIncentiveSummary(selection) : null, [selection]);

  // Club Cash tope
  const clubCashTope = useMemo(() => {
    if (!selectedLevel || !packeoValidation) return 0;
    const currentCostWithoutClubCash = packeoValidation.costoFirstVisit - (selection?.clubCash || 0);
    const margenDisponible = anticipo - currentCostWithoutClubCash;
    return getClubCashLimit(selectedLevel.gema, margenDisponible);
  }, [selectedLevel, packeoValidation, anticipo, selection?.clubCash]);

  // Packeo de Utilidad - MOVIDO después de rciDeduction y nightRecovery (ver línea ~550)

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
      totalMeses = 36;
      mensualidad = totalAFinanciar / 36;
    } else {
      totalMeses = 48;
      tasaAnual = plan === 'MXN' ? 0.18 : 0.10;
      const r = tasaAnual / 12;
      mensualidad = totalAFinanciar * r / (1 - Math.pow(1 + r, -totalMeses));
    }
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
    if (!selection) return { canIncrement: false, reason: 'Sin selección' };
    const currentFirstVisit = calculateFirstVisitCost(selection);
    const currentTotal = calculateTotalPackeoCost(selection);
    const result = canAddIncentive(currentFirstVisit, currentTotal, itemCost, anticipo, precioVenta, isFirstVisit);
    return { canIncrement: result.allowed, reason: result.reason };
  };

  // Handlers
  const updateMoveInnDetailed = useCallback((key: 'n3' | 'n4' | 'n5' | 'n6', count: number, config: MoveInnOccupancy | null) => {
    setSelection(prev => {
      if (!prev) return prev;
      const newMoveInnDetailed: MoveInnDetailedSelection = {
        ...prev.moveInnDetailed!,
        [key]: { count, config }
      };
      const newMoveInn = syncMoveInnFromDetailed(newMoveInnDetailed);
      return { ...prev, moveInn: newMoveInn, moveInnDetailed: newMoveInnDetailed };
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

  const updateFlyback = (value: number) => {
    setSelection(prev => {
      if (!prev) return prev;
      return { ...prev, flyback: value };
    });
  };

  const updateClubCash = (value: number) => {
    setSelection(prev => {
      if (!prev) return prev;
      return { ...prev, clubCash: value };
    });
    if (value > clubCashTope) {
      toast.error(`Club Cash excede el límite de $${clubCashTope.toLocaleString()} USD`);
    }
  };

  const updateTourYate = (value: number) => {
    setSelection(prev => {
      if (!prev) return prev;
      return { ...prev, tourYate: value };
    });
  };

  const updatePremiumCertificates = (cantidad: number, hotel: PremiumCertificateHotel) => {
    setSelection(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        premiumCertificates: { cantidad, hotel },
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
        nights: 7,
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

  const handleApply = () => {
    if (!selection || !summary || !selectedLevel || !packeoValidation) return;
    
    onApply({
      level: selectedLevel,
      precioVenta,
      anticipoPorcentaje,
      anticipo,
      costoContrato,
      selection,
      summary,
      plan,
      tipoCambio,
      startMonth
    });
    
    onOpenChange(false);
    toast.success(`Panel ${panel} actualizado con éxito`);
  };

  const isValid = packeoValidation?.cumpleEnganche && packeoValidation?.cumple30Porciento;

  if (!selectedLevel || !selection) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5" />
              Worksheet - Panel {panel}
            </DialogTitle>
          </DialogHeader>
          <div className="text-center py-8 text-muted-foreground">
            <AlertCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>Cargando...</p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[95vh] overflow-hidden p-0">
        {/* Header */}
        <div className={`p-4 bg-gradient-to-r ${colors.gradient} border-b flex items-center justify-between`}>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-white/80">
              <FileSpreadsheet className="h-5 w-5 text-pink-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">Worksheet - Panel {panel}</h2>
              <p className="text-xs text-muted-foreground">Configuración de Packeo e Incentivos</p>
            </div>
          </div>
          <Badge className={`${colors.bg} ${colors.text} ${colors.border} border`}>
            {selectedGema}
          </Badge>
        </div>

        {/* Sticky Validation Bars */}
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

        {/* Scrollable Content */}
        <div className="overflow-y-auto max-h-[calc(95vh-220px)] p-4">
          {/* Selectores principales */}
          <div className={`p-4 rounded-xl bg-gradient-to-r ${colors.gradient} ${colors.border} border mb-4`}>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {/* Selector de Gema */}
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Gema</p>
                <Select value={selectedGema} onValueChange={(value) => { setGemaChangedManually(true); setSelectedGema(value); }}>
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
                    {levelsForGema.map(level => (
                      <SelectItem key={level.id} value={level.id}>
                        {level.nombre} - ${level.precio.toLocaleString()}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Precio de Venta */}
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Precio Venta</p>
                <div className="flex items-center gap-1">
                  <span className="text-sm">$</span>
                  <Input
                    type="number"
                    value={precioVenta}
                    onChange={e => setPrecioVenta(parseFloat(e.target.value) || 0)}
                    className="bg-white/90 border-2 text-right"
                    min={selectedLevel.precio}
                  />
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
                    {/* 15% solo disponible para Oro, Platino, Diamante, Diamante Azul, Black */}
                    {(selectedGema !== 'Perla' && selectedGema !== 'Plata') && (
                      <SelectItem value="15">15% • 48 meses</SelectItem>
                    )}
                    <SelectItem value="25">25% • 48 meses</SelectItem>
                    <SelectItem value="50">50% • 36 MSI</SelectItem>
                  </SelectContent>
                </Select>
                <div className="text-center">
                  <p className="text-xs font-semibold">${anticipo.toLocaleString()}</p>
                  <p className={`text-[10px] ${anticipoPorcentaje === 50 ? 'text-green-600' : 'text-amber-600'}`}>
                    {anticipoPorcentaje === 50 ? '✓ Sin intereses' : `${plan === 'MXN' ? '18%' : '10%'} anual`}
                  </p>
                </div>
              </div>

              {/* Costo Contrato - Selector Dual */}
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Costo Contrato</p>
                <div className="flex gap-1">
                  <Button
                    variant={costoContratoOption === 'costo1' ? 'default' : 'outline'}
                    size="sm"
                    className={`flex-1 h-8 text-xs ${costoContratoOption === 'costo1' ? 'bg-slate-700 hover:bg-slate-800' : ''}`}
                    onClick={() => setCostoContratoOption('costo1')}
                  >
                    ${CONTRACT_COST_OPTIONS[selectedGema]?.costo1.toLocaleString() || '—'}
                  </Button>
                  <Button
                    variant={costoContratoOption === 'costo2' ? 'default' : 'outline'}
                    size="sm"
                    className={`flex-1 h-8 text-xs ${costoContratoOption === 'costo2' ? 'bg-amber-600 hover:bg-amber-700' : ''}`}
                    onClick={() => setCostoContratoOption('costo2')}
                  >
                    ${CONTRACT_COST_OPTIONS[selectedGema]?.costo2.toLocaleString() || '—'}
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* KPIs Financieros */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200 mb-4">
            <div className="text-center">
              <p className="text-xs text-muted-foreground mb-1">💎 Total Membresía</p>
              <p className="text-lg font-bold text-blue-700">
                ${valoresConTipoCambio.totalMembresia.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              <p className="text-xs text-blue-600">{valoresConTipoCambio.moneda}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-muted-foreground mb-1">Anticipo</p>
              <p className="text-lg font-bold text-green-700">
                ${valoresConTipoCambio.anticipoConvertido.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              <p className="text-xs text-green-600">{anticipoPorcentaje}% - {valoresConTipoCambio.moneda}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-muted-foreground mb-1">Costo Contrato</p>
              <p className="text-lg font-bold text-slate-700">
                ${valoresConTipoCambio.costoContratoConvertido.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              <p className="text-xs text-muted-foreground">{valoresConTipoCambio.moneda}</p>
            </div>
            <div className="text-center p-2 rounded-lg bg-green-100 border border-green-300">
              <p className="text-xs font-medium text-green-800 mb-1">💰 TOTAL A PAGAR HOY</p>
              <p className="text-xl font-bold text-green-800">
                ${valoresConTipoCambio.totalPagarHoy.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              <p className="text-xs text-green-700">{valoresConTipoCambio.moneda}</p>
            </div>
          </div>

          {/* Plan y Financiamiento */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200 mb-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <CreditCard className="h-3 w-3" /> Plan
              </p>
              <div className="flex gap-1">
                <Button variant={plan === 'USD' ? 'default' : 'outline'} size="sm" className={`flex-1 h-8 ${plan === 'USD' ? 'bg-blue-600 hover:bg-blue-700' : ''}`} onClick={() => setPlan('USD')}>USD</Button>
                <Button variant={plan === 'MXN' ? 'default' : 'outline'} size="sm" className={`flex-1 h-8 ${plan === 'MXN' ? 'bg-blue-600 hover:bg-blue-700' : ''}`} onClick={() => setPlan('MXN')}>MXN</Button>
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">Tipo de Cambio</p>
              <Input
                type="number"
                value={tipoCambio.toFixed(4)}
                onChange={e => setTipoCambio(parseFloat(e.target.value) || 20)}
                className={`bg-white/90 border-2 text-right h-8 ${plan !== 'MXN' ? 'opacity-50' : ''}`}
                disabled={plan !== 'MXN'}
              />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <Calendar className="h-3 w-3" /> Primera Mensualidad
              </p>
              <Input type="month" value={startMonth} onChange={e => setStartMonth(e.target.value)} className="bg-white/90 border-2 h-8" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">Mensualidad</p>
              <div className="p-2 rounded-lg bg-white/90 border-2 text-center">
                <p className="text-lg font-bold text-cyan-700">
                  ${financiamiento.mensualidad.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p className="text-[10px] text-muted-foreground">{financiamiento.totalMeses} meses</p>
              </div>
            </div>
          </div>

          {/* Packeo de Utilidad */}
          {packeoUtilidad && (
            <div className="grid grid-cols-3 gap-2 p-3 bg-gradient-to-r from-slate-50 to-blue-50 rounded-lg border mb-4">
              <div className="text-center">
                <p className="text-xs text-muted-foreground">SP</p>
                <p className={`font-bold ${packeoUtilidad.utilidadInicial > 0 ? 'text-amber-600' : 'text-slate-400'}`}>
                  ${packeoUtilidad.utilidadInicial.toLocaleString()}
                </p>
              </div>
              <div className="text-center border-x">
                <p className="text-xs text-muted-foreground">BC</p>
                <p className="font-bold text-green-600">${packeoUtilidad.baseComisionable.toLocaleString()}</p>
              </div>
              <div className="text-center">
                <p className="text-xs text-muted-foreground">UT</p>
                <p className={`font-bold ${packeoUtilidad.utilidadFinal > 0 ? 'text-blue-600' : 'text-green-600'}`}>
                  ${packeoUtilidad.utilidadFinal.toLocaleString()}
                </p>
              </div>
            </div>
          )}

          {/* Indicadores Financieros */}
          {packeoValidation && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-muted/30 rounded-lg border mb-4">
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
            </div>
          )}

          {/* Error de validación */}
          <AnimatePresence>
            {packeoValidation && !isValid && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-red-50 border-2 border-red-300 rounded-lg p-4 mb-4"
              >
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-6 w-6 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-red-700 font-medium">{getPackeoErrorMessage(packeoValidation)}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <Separator className="my-4" />

          {/* INCENTIVOS DE PRIMERA VISITA */}
          <div className="space-y-4 mb-4">
            <div className="flex items-center gap-2 bg-amber-50 p-2 rounded-lg border border-amber-200">
              <Lock className="h-5 w-5 text-amber-600" />
              <div>
                <h3 className="font-semibold text-amber-800">INCENTIVOS DE PRIMERA VISITA</h3>
                <p className="text-xs text-amber-600">Limitados por el anticipo (${anticipo.toLocaleString()} USD)</p>
              </div>
            </div>
            
            {/* MOVE INN */}
            <div className="space-y-3 pl-2 border-l-4 border-amber-300">
              <div className="flex items-center gap-2">
                <Hotel className="h-5 w-5 text-primary" />
                <h4 className="font-medium">MOVE INN</h4>
                <Badge variant="outline" className="text-xs">Precios dinámicos 2026</Badge>
              </div>
              
              {/* Noches Libres - Cuartos Individuales 2026 - PRIMERO */}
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

              {/* Paquetes empaquetados n3-n6 - DESPUÉS */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(['n3', 'n4', 'n5', 'n6'] as const).map(key => {
                  const nights = parseInt(key.replace('n', '')) as 3 | 4 | 5 | 6;
                  const max = selectedLevel.topes.moveInn[key];
                  const detailedData = selection.moveInnDetailed?.[key];
                  const incrementStatus = getIncrementStatus(500, true);

                  return (
                    <MoveInConfigurator
                      key={key}
                      nights={nights}
                      count={detailedData?.count || 0}
                      config={detailedData?.config || null}
                      max={max}
                      onUpdate={(count, config) => updateMoveInnDetailed(key, count, config)}
                      canIncrement={incrementStatus.canIncrement}
                      blockReason={incrementStatus.reason}
                    />
                  );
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
                <Counter
                  value={selection.flyback}
                  max={premiumLimits.total}
                  onChange={updateFlyback}
                  cost={FIRST_VISIT_COSTS.flyback500}
                  canIncrement={getIncrementStatus(FIRST_VISIT_COSTS.flyback500, true).canIncrement}
                  blockReason={getIncrementStatus(FIRST_VISIT_COSTS.flyback500, true).reason}
                />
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
                  <Input
                    type="number"
                    value={selection.clubCash || ''}
                    onChange={e => updateClubCash(parseFloat(e.target.value) || 0)}
                    placeholder="0"
                    className={`w-28 ${selection.clubCash > clubCashTope ? 'border-red-500' : ''}`}
                    min={0}
                  />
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
                <Counter
                  value={selection.tourYate}
                  max={5}
                  onChange={updateTourYate}
                  cost={FIRST_VISIT_COSTS.tourYate}
                  canIncrement={getIncrementStatus(FIRST_VISIT_COSTS.tourYate, true).canIncrement}
                  blockReason={getIncrementStatus(FIRST_VISIT_COSTS.tourYate, true).reason}
                />
                <div className="text-sm text-muted-foreground">
                  <p>Costo de packeo: <strong>${FIRST_VISIT_COSTS.tourYate.toLocaleString()} USD</strong> c/u</p>
                </div>
              </div>
            </div>

            {/* Subtotal Primera Visita */}
            {packeoValidation && (
              <motion.div
                className="flex justify-end p-2 bg-amber-50 rounded-lg border border-amber-200"
                animate={{
                  backgroundColor: packeoValidation.cumpleEnganche ? '#fef3c7' : '#fee2e2',
                  borderColor: packeoValidation.cumpleEnganche ? '#fcd34d' : '#fca5a5'
                }}
              >
                <span className={`font-bold ${packeoValidation.cumpleEnganche ? 'text-amber-800' : 'text-red-700'}`}>
                  ⚡ Costo Primera Visita: ${packeoValidation.costoFirstVisit.toLocaleString(undefined, { minimumFractionDigits: 2 })} USD
                </span>
              </motion.div>
            )}
          </div>

          <Separator className="my-4" />

          {/* CERTIFICADOS DE REGRESO - RECUPERACIÓN DE BASE */}
          <div className="space-y-4 mb-4">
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
          <div className="space-y-4 mb-4">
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

          <Separator className="my-4" />

          {/* SERVICIOS EXTRA 2026 */}
          <div className="space-y-4 mb-4">
            <div className="flex items-center gap-2 bg-purple-50 p-2 rounded-lg border border-purple-200">
              <Sparkles className="h-5 w-5 text-purple-600" />
              <div>
                <h3 className="font-semibold text-purple-800">SERVICIOS EXTRA 2026</h3>
                <p className="text-xs text-purple-600">Sujetos a Tope 30%</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 pl-2 border-l-4 border-purple-300">
              {[
                { key: 'cenaHaXaac2pax', label: 'Cena HA/XAAC 2pax', max: 10, cost: EXTRA_SERVICES_COSTS.cenaHaXaac2pax },
                { key: 'cenaHaXaac1pax', label: 'Cena HA/XAAC 1pax', max: 10, cost: EXTRA_SERVICES_COSTS.cenaHaXaac1pax },
                { key: 'accesoIlimitado', label: 'Acceso Ilimitado', max: 5, cost: EXTRA_SERVICES_COSTS.accesoIlimitado },
                { key: 'recorrimientoMensualidad', label: 'Recorrimiento Mensual', max: 12, cost: EXTRA_SERVICES_COSTS.recorrimientoMensualidad },
                { key: 'certificadoCdlp', label: 'Cert. Casa de la Playa', max: 20, cost: EXTRA_SERVICES_COSTS.certificadoCdlp }
              ].map(({ key, label, max, cost }) => (
                <div key={key} className="text-center p-3 rounded-lg bg-muted/50">
                  <p className="font-medium text-sm mb-2">{label}</p>
                  <Counter
                    value={(selection.extraServices as any)?.[key] || 0}
                    max={max}
                    onChange={v => {
                      setSelection(prev => {
                        if (!prev) return prev;
                        return {
                          ...prev,
                          extraServices: { ...prev.extraServices!, [key]: v }
                        };
                      });
                    }}
                    cost={cost}
                    canIncrement={getIncrementStatus(cost, false).canIncrement}
                    blockReason={getIncrementStatus(cost, false).reason}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* REGALOS SIN COSTO (Solo checkbox de visibilidad) */}
          <div className="mb-4">
            <ZeroCostGiftsSection
              gifts={selection.zeroCostGifts || INITIAL_ZERO_COST_GIFTS}
              membershipLevel={selectedLevel}
              onChange={updateZeroCostGifts}
            />
          </div>

          {/* RESUMEN Y BOTÓN DE ACCIÓN */}
          {packeoValidation && (
            <div className={`p-4 rounded-lg border-2 ${isValid ? 'bg-green-50 border-green-300' : 'bg-red-50 border-red-300'}`}>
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

              <div className="bg-white/50 p-3 rounded-lg">
                <div className="flex justify-between text-sm mb-1">
                  <span>💡 Margen en Enganche:</span>
                  <span className="font-bold text-green-600">${packeoValidation.margenEnganche.toLocaleString()} USD</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>💡 Margen en Tope 30%:</span>
                  <span className="font-bold text-green-600">${packeoValidation.margen30Porciento.toLocaleString()} USD</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer with actions */}
        <div className="p-4 border-t bg-muted/30 flex gap-3">
          <Button variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Cancelar
          </Button>
          <Button
            className={`flex-1 ${isValid ? 'bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700' : 'bg-red-500 cursor-not-allowed'}`}
            onClick={handleApply}
            disabled={!isValid}
          >
            {isValid ? (
              <>
                Aplicar al Panel {panel}
                <Check className="h-4 w-4 ml-2" />
              </>
            ) : (
              <>
                <AlertCircle className="h-4 w-4 mr-2" />
                Corrige los errores
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default WorksheetDialog;
