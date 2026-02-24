import React, { useState, useEffect, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Gift, Minus, Plus, Ship, Globe, Hotel, Award, AlertCircle, Check, 
  Sparkles, Lock, TrendingUp, Plane, DollarSign, Anchor, ChevronDown, Edit3,
  Calendar, CreditCard
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MembershipLevel,
  IncentiveSelection,
  IncentiveSummary,
  PackeoValidation,
} from '@/types/incentives';
import {
  MOVE_INN_COSTS,
  FIRST_VISIT_COSTS,
  EXTRA_SERVICES_COSTS,
  CLUB_CASH_LIMITS,
  PREMIUM_CERTIFICATE_COSTS,
  MEMBERSHIP_LEVELS,
  getPremiumLimits,
  getClubCashLimit,
  calculateIncentiveSummary,
  createEmptySelection,
  validatePackeo,
  canAddIncentive,
  calculateFirstVisitCost,
  calculateTotalPackeoCost,
  calculateExtraServicesCost,
  calculatePackeoUtilidad,
  calculateLiberationMilestones,
  calculateDetailedLiberationMilestones,
  getPackeoErrorMessage,
  REGLA_CANDADO_ENGANCHE,
  REGLA_TOPE_30,
} from '@/data/incentivesPolicy';
import { ExtraServicesSelection } from '@/types/incentives';
import { toast } from 'sonner';
import { StickyValidationBars } from '@/components/cotizador/StickyValidationBars';

// Formatear mes/año
const formatMonthYear = (monthStr: string): string => {
  const [year, month] = monthStr.split('-');
  const date = new Date(parseInt(year), parseInt(month) - 1);
  return date.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' });
};

interface IncentivesCalculatorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  membershipLevel: MembershipLevel | null;
  anticipo: number; // Monto del anticipo en USD
  precioMembresia: number; // Precio total en USD (precio de venta)
  precioLista?: number; // Precio de lista del nivel detectado (para Packeo de Utilidad)
  costoContrato?: number; // Costo del contrato en USD
  plan?: 'USD' | 'MXN'; // Plan de financiamiento
  tipoCambio?: number; // Tipo de cambio
  startMonth?: string; // Fecha de primera mensualidad
  onApply: (selection: IncentiveSelection, summary: IncentiveSummary, newPrecioVenta?: number, newLevel?: MembershipLevel, newAnticipo?: number) => void;
}

// Colores por gema
const GEMA_COLORS: Record<string, { bg: string; text: string; border: string; gradient: string }> = {
  'Perla': { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-300', gradient: 'from-gray-200 to-gray-100' },
  'Plata': { bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-400', gradient: 'from-slate-300 to-slate-100' },
  'Oro': { bg: 'bg-amber-100', text: 'text-amber-800', border: 'border-amber-400', gradient: 'from-amber-300 to-amber-100' },
  'Platino': { bg: 'bg-zinc-200', text: 'text-zinc-800', border: 'border-zinc-500', gradient: 'from-zinc-400 to-zinc-200' },
  'Diamante': { bg: 'bg-cyan-100', text: 'text-cyan-800', border: 'border-cyan-400', gradient: 'from-cyan-300 to-cyan-100' },
  'Diamante Azul': { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-500', gradient: 'from-blue-400 to-blue-100' },
  'Black': { bg: 'bg-gray-900', text: 'text-white', border: 'border-gray-700', gradient: 'from-gray-800 to-gray-900' },
};

// Componente de barra de progreso con colores dinámicos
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

// Componente Counter mejorado - SIN BLOQUEO DURO (excepto N/A)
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
  value, max, onChange, disabled, cost, canIncrement = true, blockReason 
}) => {
  const isNA = max === null;
  const canDecrease = value > 0;
  // CAMBIO: Solo bloquea si es N/A. Ya NO bloquea por superar el max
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

export const IncentivesCalculatorDialog: React.FC<IncentivesCalculatorDialogProps> = ({
  open,
  onOpenChange,
  membershipLevel,
  anticipo,
  precioMembresia,
  precioLista,
  costoContrato = 0,
  plan: propPlan = 'USD',
  tipoCambio: propTipoCambio = 20,
  startMonth: propStartMonth,
  onApply,
}) => {
  // Estado local para plan y financiamiento
  const [localPlan, setLocalPlan] = useState<'USD' | 'MXN'>(propPlan);
  const [localTipoCambio, setLocalTipoCambio] = useState<number>(propTipoCambio);
  const [localStartMonth, setLocalStartMonth] = useState<string>(() => {
    if (propStartMonth) return propStartMonth;
    const now = new Date();
    now.setMonth(now.getMonth() + 1);
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [selection, setSelection] = useState<IncentiveSelection | null>(null);
  
  // NUEVO: Estado para el nivel de membresía seleccionado (editable)
  const [selectedLevel, setSelectedLevel] = useState<MembershipLevel | null>(membershipLevel);
  
  // NUEVO: Estado para el precio de venta editable
  const [editablePrecioVenta, setEditablePrecioVenta] = useState<number>(precioMembresia);
  
  // NUEVO: Estado para el porcentaje de anticipo editable
  const [anticipoPorcentaje, setAnticipoPorcentaje] = useState<number>(() => {
    // Detectar el porcentaje inicial basado en el anticipo recibido
    if (precioMembresia > 0) {
      const pct = (anticipo / precioMembresia) * 100;
      if (pct >= 45) return 50;
      if (pct >= 20) return 25;
      return 15;
    }
    return 25;
  });
  
  // Anticipo calculado basado en el porcentaje y precio editable
  const editableAnticipo = useMemo(() => {
    return Math.round(editablePrecioVenta * (anticipoPorcentaje / 100));
  }, [editablePrecioVenta, anticipoPorcentaje]);

  // Obtener todos los niveles de la misma gema para el selector
  const levelOptionsForGema = useMemo(() => {
    if (!membershipLevel) return [];
    return MEMBERSHIP_LEVELS.filter(l => l.gema === membershipLevel.gema);
  }, [membershipLevel]);

  // Reset selection when membership level changes from outside
  useEffect(() => {
    if (membershipLevel) {
      setSelectedLevel(membershipLevel);
      setEditablePrecioVenta(precioMembresia);
      setSelection(createEmptySelection(membershipLevel));
      // Detectar porcentaje del anticipo original
      if (precioMembresia > 0) {
        const pct = (anticipo / precioMembresia) * 100;
        if (pct >= 45) setAnticipoPorcentaje(50);
        else if (pct >= 20) setAnticipoPorcentaje(25);
        else setAnticipoPorcentaje(15);
      }
    }
  }, [membershipLevel, precioMembresia, anticipo]);
  
  // Reset selection when selected level changes internally
  useEffect(() => {
    if (selectedLevel) {
      setSelection(createEmptySelection(selectedLevel));
    }
  }, [selectedLevel]);

  // El nivel activo es el seleccionado (no el detectado)
  const activeLevel = selectedLevel || membershipLevel;

  // Calcular validación de packeo en tiempo real usando el precio editable
  const packeoValidation = useMemo<PackeoValidation | null>(() => {
    if (!selection || !activeLevel) return null;
    return validatePackeo(selection, editableAnticipo, editablePrecioVenta);
  }, [selection, editableAnticipo, editablePrecioVenta, activeLevel]);

  const premiumLimits = useMemo(() => 
    activeLevel ? getPremiumLimits(activeLevel.gema) : { total: 0, max2a1: 0 }, 
    [activeLevel]
  );
  
  const summary = useMemo(() => 
    selection ? calculateIncentiveSummary(selection) : null, 
    [selection]
  );
  
  const colors = activeLevel 
    ? (GEMA_COLORS[activeLevel.gema] || GEMA_COLORS['Perla'])
    : GEMA_COLORS['Perla'];

  // Club Cash tope - DEBE estar antes del early return
  const clubCashTope = useMemo(() => {
    if (!activeLevel || !packeoValidation) return 0;
    // Calcular el margen disponible SIN contar el Club Cash actual
    const currentCostWithoutClubCash = packeoValidation.costoFirstVisit - (selection?.clubCash || 0);
    const margenDisponible = editableAnticipo - currentCostWithoutClubCash;
    return getClubCashLimit(activeLevel.gema, margenDisponible);
  }, [activeLevel, packeoValidation, editableAnticipo, selection?.clubCash]);

  // Packeo de Utilidad - Ingeniería Financiera (usa precio del nivel seleccionado)
  const packeoUtilidad = useMemo(() => {
    if (!activeLevel || !packeoValidation) return null;
    // El precio de lista es el del NIVEL SELECCIONADO (no el detectado)
    const precioListaReal = activeLevel.precio;
    return calculatePackeoUtilidad(precioListaReal, editablePrecioVenta, packeoValidation.costoTotal);
  }, [activeLevel, editablePrecioVenta, packeoValidation]);

  // Valores con tipo de cambio aplicado
  const valoresConTipoCambio = useMemo(() => {
    const factor = localPlan === 'MXN' ? localTipoCambio : 1;
    const moneda = localPlan === 'MXN' ? 'MXN' : 'USD';
    
    return {
      totalMembresia: editablePrecioVenta * factor,
      anticipoConvertido: editableAnticipo * factor,
      costoContratoConvertido: costoContrato * factor,
      totalPagarHoy: (editableAnticipo + costoContrato) * factor,
      moneda,
      factor
    };
  }, [editablePrecioVenta, editableAnticipo, costoContrato, localPlan, localTipoCambio]);

  // Cálculo de financiamiento
  const financiamiento = useMemo(() => {
    const totalAFinanciar = editablePrecioVenta - editableAnticipo;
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
      tasaAnual = localPlan === 'MXN' ? 0.18 : 0.10; // 18% MXN, 10% USD
      const r = tasaAnual / 12;
      mensualidad = totalAFinanciar * r / (1 - Math.pow(1 + r, -totalMeses));
    }
    
    // Ajustar por tipo de cambio si es MXN
    const factor = localPlan === 'MXN' ? localTipoCambio : 1;
    
    return {
      totalAFinanciar: totalAFinanciar * factor,
      mensualidad: mensualidad * factor,
      totalMeses,
      tasaAnual,
      fechaInicio: localStartMonth,
      moneda: localPlan === 'MXN' ? 'MXN' : 'USD'
    };
  }, [editablePrecioVenta, editableAnticipo, anticipoPorcentaje, localPlan, localTipoCambio, localStartMonth]);

  // Early return if no membership level or selection
  if (!activeLevel || !selection || !summary || !packeoValidation) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Gift className="w-5 h-5" />
              Calculadora de Regalos Oficiales
            </DialogTitle>
          </DialogHeader>
          <div className="text-center py-8 text-muted-foreground">
            <AlertCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No se detectó una membresía válida.</p>
            <p className="text-sm mt-2">Ingresa un precio de membresía mayor a $11,000 USD.</p>
            {anticipo <= 0 && (
              <p className="text-sm mt-2 text-amber-600">
                ⚠️ También necesitas seleccionar un anticipo (25% o 50%).
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // Función para verificar si se puede incrementar un item (ahora solo informativo)
  const getIncrementStatus = (itemCost: number, isFirstVisit: boolean): { canIncrement: boolean; reason?: string } => {
    const currentFirstVisit = calculateFirstVisitCost(selection);
    const currentTotal = calculateTotalPackeoCost(selection);
    
    const result = canAddIncentive(
      currentFirstVisit,
      currentTotal,
      itemCost,
      editableAnticipo,
      editablePrecioVenta,
      isFirstVisit
    );
    
    return {
      canIncrement: result.allowed,
      reason: result.reason,
    };
  };

  // Handlers para actualizar selección con validación
  const updateMoveInn = (key: 'n3' | 'n4' | 'n5' | 'n6', value: number) => {
    setSelection(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        moveInn: { ...prev.moveInn, [key]: value },
      };
    });
  };

  const updatePlataformas = (key: 'registry' | 'select' | 'elite', value: number) => {
    setSelection(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        plataformas: { ...prev.plataformas, [key]: value },
      };
    });
  };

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
    
    // Validación en tiempo real
    if (value > clubCashTope) {
      toast.error(`Club Cash excede el límite de $${clubCashTope.toLocaleString()} USD`, {
        description: activeLevel?.gema === 'Black' 
          ? 'Tope máximo para nivel Black' 
          : 'Limitado por el anticipo o tope de $2,500 USD',
        duration: 3000,
      });
    }
  };

  const handleClubCashBlur = () => {
    // Forzar límite al perder focus
    if (selection && selection.clubCash > clubCashTope) {
      setSelection(prev => {
        if (!prev) return prev;
        return { ...prev, clubCash: clubCashTope };
      });
      toast.info(`Club Cash ajustado al máximo permitido: $${clubCashTope.toLocaleString()} USD`);
    }
  };

  const updateTourYate = (value: number) => {
    setSelection(prev => {
      if (!prev) return prev;
      return { ...prev, tourYate: value };
    });
  };

  const handleApply = () => {
    if (selection && summary && activeLevel) {
      // Pasar el precio editable, nivel y anticipo al padre
      const priceChanged = editablePrecioVenta !== precioMembresia;
      const levelChanged = selectedLevel?.id !== membershipLevel?.id;
      const anticipoChanged = editableAnticipo !== anticipo;
      
      onApply(
        selection, 
        summary, 
        priceChanged ? editablePrecioVenta : undefined,
        levelChanged ? selectedLevel || undefined : undefined,
        anticipoChanged ? editableAnticipo : undefined
      );
      onOpenChange(false);
    }
  };

  const isValid = packeoValidation.cumpleEnganche && packeoValidation.cumple30Porciento;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[95vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div className={`p-2 rounded-full bg-gradient-to-br ${colors.gradient}`}>
              <Gift className={`h-5 w-5 ${activeLevel.gema === 'Black' ? 'text-white' : colors.text}`} />
            </div>
            <div>
              <span className="text-lg">Calculadora de Regalos Oficiales</span>
              <Badge className={`ml-2 ${colors.bg} ${colors.text} ${colors.border}`}>
                {activeLevel.gema}
              </Badge>
            </div>
          </DialogTitle>
        </DialogHeader>

        {/* Sticky Validation Bars */}
        <StickyValidationBars
          enganchePercentage={packeoValidation.porcentajeEngancheUsado}
          engancheValid={packeoValidation.cumpleEnganche}
          engancheUsed={packeoValidation.costoFirstVisit}
          engancheLimit={packeoValidation.limiteEnganche}
          tope30Percentage={packeoValidation.porcentaje30Usado}
          tope30Valid={packeoValidation.cumple30Porciento}
          tope30Used={packeoValidation.costoTotal}
          tope30Limit={packeoValidation.limite30Porciento}
        />

        {/* Header con SELECTOR DE NIVEL y PRECIO EDITABLE */}
        <div className={`p-3 rounded-lg bg-gradient-to-r ${colors.gradient} ${colors.border} border`}>
          <div className="flex justify-between items-start flex-wrap gap-3">
            {/* Selector de nivel */}
            <div className="space-y-1">
              <p className={`text-xs font-medium ${activeLevel.gema === 'Black' ? 'text-gray-300' : 'text-muted-foreground'}`}>
                <Edit3 className="h-3 w-3 inline mr-1" />
                Nivel de Membresía (editable)
              </p>
              <Select
                value={activeLevel.id}
                onValueChange={(value) => {
                  const level = MEMBERSHIP_LEVELS.find(l => l.id === value);
                  if (level) setSelectedLevel(level);
                }}
              >
                <SelectTrigger className="w-[180px] h-9 bg-white/90 border-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {levelOptionsForGema.map((level) => (
                    <SelectItem key={level.id} value={level.id}>
                      {level.nombre} - ${level.precio.toLocaleString()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className={`text-xs ${activeLevel.gema === 'Black' ? 'text-gray-300' : 'text-muted-foreground'}`}>
                {activeLevel.años} años de membresía
              </p>
            </div>
            
            {/* Precio de venta editable */}
            <div className="space-y-1">
              <p className={`text-xs font-medium ${activeLevel.gema === 'Black' ? 'text-gray-300' : 'text-muted-foreground'}`}>
                <Edit3 className="h-3 w-3 inline mr-1" />
                Precio de Venta (editable)
              </p>
              <div className="flex items-center gap-1">
                <span className="text-sm font-medium">$</span>
                <Input
                  type="number"
                  value={editablePrecioVenta}
                  onChange={(e) => setEditablePrecioVenta(parseFloat(e.target.value) || 0)}
                  className="w-[130px] h-9 bg-white/90 border-2 text-right font-semibold"
                  min={activeLevel.precio}
                />
                <span className="text-sm">USD</span>
              </div>
              {editablePrecioVenta < activeLevel.precio && (
                <p className="text-xs text-red-500">⚠️ Menor que precio lista</p>
              )}
            </div>
            
            {/* Anticipo - EDITABLE con selector de porcentaje */}
            <div className="space-y-1">
              <p className={`text-xs font-medium ${activeLevel.gema === 'Black' ? 'text-gray-300' : 'text-muted-foreground'}`}>
                <Edit3 className="h-3 w-3 inline mr-1" />
                Anticipo (editable)
              </p>
              <div className="flex items-center gap-2">
                <Select
                  value={anticipoPorcentaje.toString()}
                  onValueChange={(value) => setAnticipoPorcentaje(parseInt(value))}
                >
                  <SelectTrigger className="w-[80px] h-9 bg-white/90 border-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">15%</SelectItem>
                    <SelectItem value="25">25%</SelectItem>
                    <SelectItem value="50">50%</SelectItem>
                  </SelectContent>
                </Select>
                <span className={`font-bold ${activeLevel.gema === 'Black' ? 'text-white' : colors.text}`}>
                  ${editableAnticipo.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* KPIs FINANCIEROS CON TIPO DE CAMBIO */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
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

        {/* Configuración de Plan y Financiamiento */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
          {/* Selector de Plan */}
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground flex items-center gap-1">
              <CreditCard className="h-3 w-3" /> Plan
            </p>
            <div className="flex gap-1">
              <Button
                variant={localPlan === 'USD' ? 'default' : 'outline'}
                size="sm"
                className={`flex-1 h-8 ${localPlan === 'USD' ? 'bg-blue-600 hover:bg-blue-700' : ''}`}
                onClick={() => setLocalPlan('USD')}
              >
                USD
              </Button>
              <Button
                variant={localPlan === 'MXN' ? 'default' : 'outline'}
                size="sm"
                className={`flex-1 h-8 ${localPlan === 'MXN' ? 'bg-blue-600 hover:bg-blue-700' : ''}`}
                onClick={() => setLocalPlan('MXN')}
              >
                MXN
              </Button>
            </div>
          </div>

          {/* Tipo de Cambio (solo si es MXN) */}
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Tipo de Cambio</p>
            <div className="flex items-center gap-1">
              <span className="text-sm">$</span>
              <Input
                type="number"
                value={localTipoCambio.toFixed(4)}
                onChange={(e) => setLocalTipoCambio(parseFloat(e.target.value) || 20)}
                className={`bg-white/90 border-2 text-right h-8 w-28 ${localPlan !== 'MXN' ? 'opacity-50' : ''}`}
                disabled={localPlan !== 'MXN'}
                step={0.0001}
              />
            </div>
          </div>

          {/* Primera Mensualidad */}
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground flex items-center gap-1">
              <Calendar className="h-3 w-3" /> Primera Mensualidad
            </p>
            <Input
              type="month"
              value={localStartMonth}
              onChange={(e) => setLocalStartMonth(e.target.value)}
              className="bg-white/90 border-2 h-8"
              min={`${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`}
            />
          </div>

          {/* Tasa de Interés */}
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Tasa de Interés</p>
            <div className="p-2 rounded-lg bg-white/90 border-2 text-center">
              <p className={`text-lg font-bold ${anticipoPorcentaje === 50 ? 'text-green-600' : 'text-blue-600'}`}>
                {anticipoPorcentaje === 50 ? '0%' : localPlan === 'MXN' ? '18%' : '10%'}
              </p>
              <p className="text-[10px] text-muted-foreground">
                {anticipoPorcentaje === 50 ? 'Sin intereses' : 'Anual'}
              </p>
            </div>
          </div>
        </div>

        {/* KPIs de Financiamiento */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-3 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg border border-indigo-200">
          <div className="text-center">
            <p className="text-xs text-muted-foreground mb-1">💳 Total a Financiar</p>
            <p className="text-lg font-bold text-indigo-700">
              ${financiamiento.totalAFinanciar.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-xs text-indigo-600">{financiamiento.moneda}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground mb-1">📅 Mensualidad</p>
            <p className="text-xl font-bold text-cyan-700">
              ${financiamiento.mensualidad.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-xs text-cyan-600">{financiamiento.moneda}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground mb-1">Plazo</p>
            <p className="text-lg font-bold text-slate-700">{financiamiento.totalMeses} meses</p>
            <p className="text-xs text-muted-foreground">
              {financiamiento.tasaAnual > 0 
                ? `${(financiamiento.tasaAnual * 100).toFixed(0)}% anual` 
                : 'Sin intereses'}
            </p>
          </div>
          <div className="text-center p-2 rounded-lg bg-cyan-100 border border-cyan-300">
            <p className="text-xs font-medium text-cyan-800 mb-1">🗓️ Primera Mensualidad</p>
            <p className="text-lg font-bold text-cyan-800">{formatMonthYear(localStartMonth)}</p>
          </div>
        </div>
        {packeoUtilidad && (
          <div className="p-3 bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg border border-amber-200">
            <div className="flex justify-between items-center text-sm flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Precio Lista:</span>
                <span className="font-semibold text-slate-700">${activeLevel.precio.toLocaleString()}</span>
                <span className="text-xs text-muted-foreground">({activeLevel.nombre})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Precio Venta:</span>
                <span className="font-semibold text-slate-700">${editablePrecioVenta.toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-lg bg-white/50">
                <span className="font-medium">Sobreprecio:</span>
                <span className={`font-bold text-lg ${packeoUtilidad.utilidadInicial > 0 ? 'text-amber-600' : 'text-green-600'}`}>
                  ${packeoUtilidad.utilidadInicial.toLocaleString()}
                </span>
              </div>
            </div>
            {packeoUtilidad.utilidadInicial > 0 && (
              <p className="text-xs text-amber-700 mt-2 text-center">
                💡 Puedes convertir este sobreprecio en regalos para el cliente (Packeo de Utilidad)
              </p>
            )}
          </div>
        )}

        {/* KPIs DE INGENIERÍA FINANCIERA - PACKEO DE UTILIDAD - SIEMPRE VISIBLE */}
        {packeoUtilidad && (
          <div className="grid grid-cols-3 gap-2 p-3 bg-gradient-to-r from-slate-50 to-blue-50 rounded-lg border">
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Sobreprecio</p>
              <p className={`font-bold ${packeoUtilidad.utilidadInicial > 0 ? 'text-amber-600' : 'text-slate-400'}`}>
                ${packeoUtilidad.utilidadInicial.toLocaleString()}
              </p>
              <p className="text-[10px] text-muted-foreground">Margen inicial</p>
            </div>
            <div className="text-center border-x">
              <p className="text-xs text-muted-foreground">Base Comisionable</p>
              <p className="font-bold text-green-600">
                ${packeoUtilidad.baseComisionable.toLocaleString()}
              </p>
              <p className="text-[10px] text-muted-foreground">Lista + Incentivos</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Utilidad Final</p>
              <p className={`font-bold ${packeoUtilidad.utilidadFinal > 0 ? 'text-blue-600' : 'text-green-600'}`}>
                ${packeoUtilidad.utilidadFinal.toLocaleString()}
              </p>
              <p className="text-[10px] text-muted-foreground">{packeoUtilidad.porcentajeUtilidad.toFixed(1)}%</p>
            </div>
          </div>
        )}

        {/* INDICADORES FINANCIEROS EN TIEMPO REAL */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-muted/30 rounded-lg border">
          {/* Candado de Enganche */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Lock className={`h-4 w-4 ${packeoValidation.cumpleEnganche ? 'text-green-600' : 'text-red-600'}`} />
              <span className="font-semibold text-sm">{REGLA_CANDADO_ENGANCHE.nombre}</span>
            </div>
            <ProgressBar
              percentage={packeoValidation.porcentajeEngancheUsado}
              label="Primera Visita vs Anticipo"
              used={packeoValidation.costoFirstVisit}
              limit={packeoValidation.limiteEnganche}
              isValid={packeoValidation.cumpleEnganche}
            />
          </div>

          {/* Tope 30% */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <TrendingUp className={`h-4 w-4 ${packeoValidation.cumple30Porciento ? 'text-green-600' : 'text-red-600'}`} />
              <span className="font-semibold text-sm">{REGLA_TOPE_30.nombre}</span>
            </div>
            <ProgressBar
              percentage={packeoValidation.porcentaje30Usado}
              label="Total Packeo vs 30%"
              used={packeoValidation.costoTotal}
              limit={packeoValidation.limite30Porciento}
              isValid={packeoValidation.cumple30Porciento}
            />
          </div>
        </div>

        {/* Errores de validación - Mensaje Unificado */}
        <AnimatePresence>
          {!isValid && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-red-50 border-2 border-red-300 rounded-lg p-4"
            >
              <div className="flex items-start gap-3">
                <AlertCircle className="h-6 w-6 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-red-700 font-medium">
                  {getPackeoErrorMessage(packeoValidation)}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <Separator />

        {/* INCENTIVOS DE PRIMERA VISITA */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 bg-amber-50 p-2 rounded-lg border border-amber-200">
            <Lock className="h-5 w-5 text-amber-600" />
            <div>
              <h3 className="font-semibold text-amber-800">INCENTIVOS DE PRIMERA VISITA</h3>
              <p className="text-xs text-amber-600">Limitados por el anticipo (${editableAnticipo.toLocaleString()} USD)</p>
            </div>
          </div>
          
          {/* MOVE INN */}
          <div className="space-y-3 pl-2 border-l-4 border-amber-300">
            <div className="flex items-center gap-2">
              <Hotel className="h-5 w-5 text-primary" />
              <h4 className="font-medium">MOVE INN</h4>
              <span className="text-xs text-muted-foreground">(Certificados de noches para 2 personas)</span>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {(['n3', 'n4', 'n5', 'n6'] as const).map((key) => {
                const nights = parseInt(key.replace('n', ''));
                const max = activeLevel.topes.moveInn[key];
                const cost = MOVE_INN_COSTS[key];
                const incrementStatus = getIncrementStatus(cost, true);
                
                return (
                  <div key={key} className="text-center p-3 rounded-lg bg-muted/50">
                    <p className="font-medium mb-2">{nights} Noches</p>
                    <Counter
                      value={selection.moveInn[key]}
                      max={max}
                      onChange={(v) => updateMoveInn(key, v)}
                      cost={cost}
                      canIncrement={incrementStatus.canIncrement}
                      blockReason={incrementStatus.reason}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* FLYBACK */}
          <div className="space-y-3 pl-2 border-l-4 border-amber-300">
            <div className="flex items-center gap-2">
              <Plane className="h-5 w-5 text-purple-500" />
              <h4 className="font-medium">FLYBACK $500 ANUAL</h4>
              <span className="text-xs text-muted-foreground">(Reembolso de vuelo por 10 años)</span>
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
                <p>Relación: 2:1 (Precio/Costo)</p>
              </div>
            </div>
          </div>

          {/* CLUB CASH */}
          <div className="space-y-3 pl-2 border-l-4 border-amber-300">
            <div className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-green-500" />
              <h4 className="font-medium">CLUB CASH</h4>
              <span className="text-xs text-muted-foreground">(Crédito directo - costo 1:1)</span>
            </div>
            
            <div className="flex items-center gap-4 p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold">$</span>
                <Input
                  type="number"
                  value={selection.clubCash || ''}
                  onChange={(e) => updateClubCash(parseFloat(e.target.value) || 0)}
                  onBlur={handleClubCashBlur}
                  placeholder="0"
                  className={`w-28 ${selection.clubCash > clubCashTope ? 'border-red-500 focus:ring-red-500' : ''}`}
                  min={0}
                  max={clubCashTope}
                />
                <span className="text-sm text-muted-foreground">USD</span>
              </div>
              <div className="text-sm">
                <p className="text-muted-foreground">
                  Límite: <strong className={selection.clubCash > clubCashTope ? 'text-red-600' : 'text-green-600'}>
                    ${clubCashTope.toLocaleString()} USD
                  </strong>
                </p>
                <p className="text-xs text-muted-foreground">
                  {activeLevel.gema === 'Black' 
                    ? `(Tope Black: $${CLUB_CASH_LIMITS.black.toLocaleString()})` 
                    : `(Tope general: $${CLUB_CASH_LIMITS.default.toLocaleString()} o anticipo)`}
                </p>
              </div>
            </div>
            {selection.clubCash > clubCashTope && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="text-xs text-red-600 bg-red-50 p-2 rounded-lg border border-red-200"
              >
                ⚠️ El monto excede el límite. Se ajustará automáticamente al máximo permitido.
              </motion.div>
            )}
          </div>

          {/* TOUR YATE */}
          <div className="space-y-3 pl-2 border-l-4 border-amber-300">
            <div className="flex items-center gap-2">
              <Anchor className="h-5 w-5 text-cyan-500" />
              <h4 className="font-medium">TOUR EN YATE</h4>
              <span className="text-xs text-muted-foreground">(3 horas, 8 personas)</span>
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
                <p>Relación: 1:1</p>
              </div>
            </div>
          </div>

          {/* Subtotal Primera Visita */}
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
        </div>

        <Separator />

        {/* SERVICIOS EXTRA 2026 */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 bg-purple-50 p-2 rounded-lg border border-purple-200">
            <Sparkles className="h-5 w-5 text-purple-600" />
            <div>
              <h3 className="font-semibold text-purple-800">SERVICIOS EXTRA 2026</h3>
              <p className="text-xs text-purple-600">Lista de Precios 2026 - Sujetos a Tope 30%</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 pl-2 border-l-4 border-purple-300">
            {/* Cena HA/XAAC 2 personas */}
            <div className="text-center p-3 rounded-lg bg-muted/50">
              <p className="font-medium text-sm mb-2">Cena HA/XAAC 2pax</p>
              <Counter
                value={selection.extraServices?.cenaHaXaac2pax || 0}
                max={10}
                onChange={(v) => {
                  setSelection(prev => {
                    if (!prev) return prev;
                    return {
                      ...prev,
                      extraServices: { ...prev.extraServices!, cenaHaXaac2pax: v }
                    };
                  });
                }}
                cost={EXTRA_SERVICES_COSTS.cenaHaXaac2pax}
                canIncrement={getIncrementStatus(EXTRA_SERVICES_COSTS.cenaHaXaac2pax, false).canIncrement}
                blockReason={getIncrementStatus(EXTRA_SERVICES_COSTS.cenaHaXaac2pax, false).reason}
              />
            </div>
            
            {/* Cena HA/XAAC 1 persona */}
            <div className="text-center p-3 rounded-lg bg-muted/50">
              <p className="font-medium text-sm mb-2">Cena HA/XAAC 1pax</p>
              <Counter
                value={selection.extraServices?.cenaHaXaac1pax || 0}
                max={10}
                onChange={(v) => {
                  setSelection(prev => {
                    if (!prev) return prev;
                    return {
                      ...prev,
                      extraServices: { ...prev.extraServices!, cenaHaXaac1pax: v }
                    };
                  });
                }}
                cost={EXTRA_SERVICES_COSTS.cenaHaXaac1pax}
                canIncrement={getIncrementStatus(EXTRA_SERVICES_COSTS.cenaHaXaac1pax, false).canIncrement}
                blockReason={getIncrementStatus(EXTRA_SERVICES_COSTS.cenaHaXaac1pax, false).reason}
              />
            </div>
            
            {/* Acceso Ilimitado */}
            <div className="text-center p-3 rounded-lg bg-muted/50">
              <p className="font-medium text-sm mb-2">Acceso Ilimitado</p>
              <Counter
                value={selection.extraServices?.accesoIlimitado || 0}
                max={5}
                onChange={(v) => {
                  setSelection(prev => {
                    if (!prev) return prev;
                    return {
                      ...prev,
                      extraServices: { ...prev.extraServices!, accesoIlimitado: v }
                    };
                  });
                }}
                cost={EXTRA_SERVICES_COSTS.accesoIlimitado}
                canIncrement={getIncrementStatus(EXTRA_SERVICES_COSTS.accesoIlimitado, false).canIncrement}
                blockReason={getIncrementStatus(EXTRA_SERVICES_COSTS.accesoIlimitado, false).reason}
              />
            </div>
            
            {/* Recorrimiento Mensualidad */}
            <div className="text-center p-3 rounded-lg bg-muted/50">
              <p className="font-medium text-sm mb-2">Recorrimiento Mensual</p>
              <Counter
                value={selection.extraServices?.recorrimientoMensualidad || 0}
                max={12}
                onChange={(v) => {
                  setSelection(prev => {
                    if (!prev) return prev;
                    return {
                      ...prev,
                      extraServices: { ...prev.extraServices!, recorrimientoMensualidad: v }
                    };
                  });
                }}
                cost={EXTRA_SERVICES_COSTS.recorrimientoMensualidad}
                canIncrement={getIncrementStatus(EXTRA_SERVICES_COSTS.recorrimientoMensualidad, false).canIncrement}
                blockReason={getIncrementStatus(EXTRA_SERVICES_COSTS.recorrimientoMensualidad, false).reason}
              />
            </div>
            
            {/* Semana Bonus RCI */}
            <div className="text-center p-3 rounded-lg bg-muted/50">
              <p className="font-medium text-sm mb-2">Semana Bonus RCI</p>
              <Counter
                value={selection.extraServices?.semanaBonusRci || 0}
                max={50}
                onChange={(v) => {
                  setSelection(prev => {
                    if (!prev) return prev;
                    return {
                      ...prev,
                      extraServices: { ...prev.extraServices!, semanaBonusRci: v }
                    };
                  });
                }}
                cost={EXTRA_SERVICES_COSTS.semanaBonusRci}
                canIncrement={getIncrementStatus(EXTRA_SERVICES_COSTS.semanaBonusRci, false).canIncrement}
                blockReason={getIncrementStatus(EXTRA_SERVICES_COSTS.semanaBonusRci, false).reason}
              />
            </div>
            
            {/* Certificado CDLP */}
            <div className="text-center p-3 rounded-lg bg-muted/50">
              <p className="font-medium text-sm mb-2">Cert. Casa de la Playa</p>
              <Counter
                value={selection.extraServices?.certificadoCdlp || 0}
                max={20}
                onChange={(v) => {
                  setSelection(prev => {
                    if (!prev) return prev;
                    return {
                      ...prev,
                      extraServices: { ...prev.extraServices!, certificadoCdlp: v }
                    };
                  });
                }}
                cost={EXTRA_SERVICES_COSTS.certificadoCdlp}
                canIncrement={getIncrementStatus(EXTRA_SERVICES_COSTS.certificadoCdlp, false).canIncrement}
                blockReason={getIncrementStatus(EXTRA_SERVICES_COSTS.certificadoCdlp, false).reason}
              />
            </div>
          </div>
          
          {/* Subtotal Servicios Extra */}
          {summary.extraServicesValue > 0 && (
            <motion.div 
              className="flex justify-end p-2 bg-purple-50 rounded-lg border border-purple-200"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <span className="font-bold text-purple-800">
                ✨ Costo Servicios Extra: ${summary.extraServicesValue.toLocaleString()} USD
              </span>
            </motion.div>
          )}
        </div>

        <Separator />

        {/* INCLUIDOS SIN COSTO DE PACKEO */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 bg-green-50 p-2 rounded-lg border border-green-200">
            <Check className="h-5 w-5 text-green-600" />
            <div>
              <h3 className="font-semibold text-green-800">INCLUIDOS EN LA MEMBRESÍA</h3>
              <p className="text-xs text-green-600">Sin costo de packeo - según nivel de membresía</p>
            </div>
          </div>

          {/* PLATAFORMAS */}
          <div className="space-y-3 pl-2 border-l-4 border-green-300">
            <div className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-blue-500" />
              <h4 className="font-medium">PLATAFORMAS</h4>
              <span className="text-xs text-muted-foreground">(Semanas máximas según membresía)</span>
            </div>
            
            <div className="grid grid-cols-3 gap-3">
              {(['registry', 'select', 'elite'] as const).map((key) => {
                const max = activeLevel.topes.plataformas[key];
                const label = key.charAt(0).toUpperCase() + key.slice(1);
                return (
                  <div key={key} className="text-center p-3 rounded-lg bg-muted/50">
                    <p className="font-medium mb-2">{label}</p>
                    <Counter
                      value={selection.plataformas[key]}
                      max={max}
                      onChange={(v) => updatePlataformas(key, v)}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* RCI & CRUISE */}
          <div className="grid grid-cols-2 gap-4 pl-2 border-l-4 border-green-300">
            {/* RCI */}
            <div className="p-4 rounded-lg bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200">
              <div className="flex items-center gap-2 mb-2">
                <Award className="h-5 w-5 text-orange-600" />
                <h4 className="font-semibold text-orange-800">RCI</h4>
              </div>
              {activeLevel.topes.rci > 0 ? (
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-green-600" />
                  <span className="font-bold text-orange-700">{activeLevel.topes.rci} semanas bono</span>
                </div>
              ) : (
                <span className="text-sm text-muted-foreground">No incluido</span>
              )}
            </div>

            {/* CRUISE */}
            <div className="p-4 rounded-lg bg-gradient-to-br from-cyan-50 to-cyan-100 border border-cyan-200">
              <div className="flex items-center gap-2 mb-2">
                <Ship className="h-5 w-5 text-cyan-600" />
                <h4 className="font-semibold text-cyan-800">CRUISE</h4>
              </div>
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-green-600" />
                <span className="font-bold text-cyan-700">${activeLevel.topes.cruise.toLocaleString()} USD</span>
              </div>
            </div>
          </div>
        </div>

        {/* PASO 3: LIBERACIÓN POR HITOS DE PAGO */}
        {((selection.certificadosPremium || 0) + (selection.certificadosInternacionales || 0) > 0 ||
          selection.moveInn.n3 + selection.moveInn.n4 + selection.moveInn.n5 + selection.moveInn.n6 > 0) && (
          <>
            <Separator />
            <div className="space-y-3">
              <div className="flex items-center gap-2 bg-blue-50 p-2 rounded-lg border border-blue-200">
                <Lock className="h-5 w-5 text-blue-600" />
                <div>
                  <h3 className="font-semibold text-blue-800">CALENDARIO DE LIBERACIÓN</h3>
                  <p className="text-xs text-blue-600">Certificados se desbloquean conforme avanzas en tus pagos</p>
                </div>
              </div>

              {/* Fórmula explicativa */}
              <div className="text-xs text-muted-foreground bg-muted/30 p-2 rounded-lg">
                <p className="font-medium mb-1">📊 Fórmula: (100% - %Enganche) / N° Certificados = Tramos de pago</p>
                <p>Enganche: {((anticipo / precioMembresia) * 100).toFixed(1)}% | 
                   Certificados: {(selection.certificadosPremium || 0) + (selection.certificadosInternacionales || 0) + 
                                 selection.moveInn.n3 + selection.moveInn.n4 + selection.moveInn.n5 + selection.moveInn.n6}
                </p>
              </div>

              {/* Lista de hitos */}
              <div className="space-y-2 pl-2 border-l-4 border-blue-300">
                {calculateDetailedLiberationMilestones(
                  (anticipo / precioMembresia) * 100,
                  {
                    moveInn: selection.moveInn,
                    certificadosPremium: selection.certificadosPremium,
                    certificadosInternacionales: selection.certificadosInternacionales
                  }
                ).map((milestone) => (
                  <motion.div 
                    key={milestone.certificadoNumero}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: milestone.certificadoNumero * 0.1 }}
                    className="flex justify-between items-center p-3 bg-blue-50/50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-7 h-7 rounded-full bg-blue-500 text-white text-xs flex items-center justify-center font-bold">
                        {milestone.certificadoNumero}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-semibold text-blue-900">
                          {milestone.tipo}
                        </span>
                        <span className="text-xs text-blue-600/80">
                          {milestone.detalle}
                        </span>
                      </div>
                    </div>
                    <span className="font-medium text-blue-700 text-sm">
                      🔓 Al {milestone.porcentajeRequerido.toFixed(0)}%
                    </span>
                  </motion.div>
                ))}
              </div>

              {/* Nota explicativa */}
              <div className="text-xs text-muted-foreground italic p-2 bg-amber-50 rounded-lg border border-amber-200">
                💡 <strong>Importante:</strong> Los certificados quedan BLOQUEADOS hasta que el socio pague el porcentaje correspondiente de su membresía.
              </div>
            </div>
          </>
        )}

        <Separator />

        {/* RESUMEN FINANCIERO */}
        <div className={`p-4 rounded-lg border-2 ${isValid ? 'bg-green-50 border-green-300' : 'bg-red-50 border-red-300'}`}>
          <h3 className={`font-bold mb-3 flex items-center gap-2 ${isValid ? 'text-green-800' : 'text-red-800'}`}>
            <Gift className="h-5 w-5" />
            RESUMEN FINANCIERO DE PACKEO
          </h3>
          
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Primera Visita:</p>
                <p className="font-bold">${packeoValidation.costoFirstVisit.toLocaleString(undefined, { minimumFractionDigits: 2 })} USD</p>
              </div>
              <div>
                <p className="text-muted-foreground">Anticipo:</p>
                <p className={`font-bold ${packeoValidation.cumpleEnganche ? 'text-green-600' : 'text-red-600'}`}>
                  ${anticipo.toLocaleString()} USD {packeoValidation.cumpleEnganche ? '✅' : '❌'}
                </p>
              </div>
            </div>
            
            <Separator />
            
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Total Packeo:</p>
                <p className="font-bold">${packeoValidation.costoTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })} USD</p>
              </div>
              <div>
                <p className="text-muted-foreground">Límite 30%:</p>
                <p className={`font-bold ${packeoValidation.cumple30Porciento ? 'text-green-600' : 'text-red-600'}`}>
                  ${packeoValidation.limite30Porciento.toLocaleString(undefined, { minimumFractionDigits: 2 })} USD {packeoValidation.cumple30Porciento ? '✅' : '❌'}
                </p>
              </div>
            </div>

            <Separator />

            <div className="bg-white/50 p-3 rounded-lg">
              <div className="flex justify-between text-sm mb-1">
                <span>💡 Margen en Enganche:</span>
                <span className="font-bold text-green-600">${packeoValidation.margenEnganche.toLocaleString()} USD</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>💡 Margen en Tope 30%:</span>
                <span className="font-bold text-green-600">${packeoValidation.margen30Porciento.toLocaleString(undefined, { minimumFractionDigits: 2 })} USD</span>
              </div>
            </div>
          </div>
        </div>

        {/* Botones de acción */}
        <div className="flex gap-3 pt-2">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => onOpenChange(false)}
          >
            Cancelar
          </Button>
          <Button
            className={`flex-1 ${isValid 
              ? 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700' 
              : 'bg-red-500 cursor-not-allowed'
            }`}
            onClick={handleApply}
            disabled={!isValid}
          >
            {isValid ? (
              <>
                <Check className="h-4 w-4 mr-2" />
                Aplicar Selección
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

export default IncentivesCalculatorDialog;
