// Componente reutilizable para configurar Move In con precios dinámicos 2026
// Soporta selección de hotel y ocupación (adultos/niños extras)

import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, Settings, Hotel, Users, Baby, ChevronDown, AlertCircle, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { 
  MoveInHotel, 
  MoveInOccupancy,
  MoveInDetailedSelection 
} from '@/types/incentives';
import { 
  MOVE_IN_HOTEL_RATES, 
  calculateDailyMoveInRate,
  calculateDynamicMoveInCost 
} from '@/data/incentivesPolicy';

export interface MoveInConfiguratorProps {
  nights: 3 | 4 | 5 | 6;
  count: number;
  config: MoveInOccupancy | null;
  max: number | null;
  onUpdate: (count: number, config: MoveInOccupancy | null) => void;
  canIncrement?: boolean;
  blockReason?: string;
  disabled?: boolean;
}

// Legacy alias for backwards compatibility
export type MoveInnConfiguratorProps = MoveInConfiguratorProps;

const defaultConfig: MoveInOccupancy = {
  hotel: 'XCARET_MEXICO',
  isSingleOccupancy: false,
  extraAdults: 0,
  extraChildren: 0,
  infants: 0,
  teens: 0,
};

export const MoveInConfigurator: React.FC<MoveInConfiguratorProps> = ({
  nights,
  count,
  config,
  max,
  onUpdate,
  canIncrement = true,
  blockReason,
  disabled = false,
}) => {
  const [showConfig, setShowConfig] = useState(false);
  const [localConfig, setLocalConfig] = useState<MoveInOccupancy>(config || defaultConfig);
  
  const isNA = max === null;
  const isOverRecommended = max !== null && count > max;
  const isOverLimit = !canIncrement && count > 0 && !isNA;
  const canDecrease = count > 0;

  // Sincronizar config local cuando cambia externamente
  useEffect(() => {
    if (config) {
      setLocalConfig(config);
    }
  }, [config]);

  // Calcular costo dinámico
  const dynamicCost = useMemo(() => {
    return calculateDynamicMoveInCost(
      nights,
      localConfig.hotel,
      localConfig.extraAdults,
      localConfig.extraChildren,
      localConfig.teens || 0,
      localConfig.isSingleOccupancy
    );
  }, [nights, localConfig]);

  // Calcular tarifa diaria para mostrar breakdown
  const dailyRate = useMemo(() => {
    return calculateDailyMoveInRate(
      localConfig.hotel,
      localConfig.extraAdults,
      localConfig.extraChildren,
      localConfig.teens || 0,
      localConfig.isSingleOccupancy
    );
  }, [localConfig]);

  const hotelRates = MOVE_IN_HOTEL_RATES[localConfig.hotel];

  // Handlers para la configuración
  const handleHotelChange = (hotel: MoveInHotel) => {
    const newConfig: MoveInOccupancy = {
      ...localConfig,
      hotel,
      // Reset niños si el hotel no los permite
      extraChildren: MOVE_IN_HOTEL_RATES[hotel].allowsChildren ? localConfig.extraChildren : 0,
    };
    setLocalConfig(newConfig);
    if (count > 0) {
      onUpdate(count, newConfig);
    }
  };

  const handleExtraAdultsChange = (delta: number) => {
    const newValue = Math.max(0, Math.min(4, localConfig.extraAdults + delta));
    const newConfig = { ...localConfig, extraAdults: newValue };
    setLocalConfig(newConfig);
    if (count > 0) {
      onUpdate(count, newConfig);
    }
  };

  const handleExtraChildrenChange = (delta: number) => {
    const newValue = Math.max(0, Math.min(4, localConfig.extraChildren + delta));
    const newConfig = { ...localConfig, extraChildren: newValue };
    setLocalConfig(newConfig);
    if (count > 0) {
      onUpdate(count, newConfig);
    }
  };

  // Handler para cambiar el conteo
  const handleCountChange = (newCount: number) => {
    if (newCount < 0 || isNA) return;
    onUpdate(newCount, newCount > 0 ? localConfig : null);
    if (newCount > 0 && !showConfig) {
      setShowConfig(true);
    }
  };

  return (
    <div className={`rounded-xl border bg-card p-4 space-y-3 transition-all ${
      count > 0 ? 'border-primary/30 shadow-sm' : 'border-muted'
    } ${isNA ? 'opacity-50 pointer-events-none' : ''}`}>
      {/* Header con contador */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`p-2 rounded-lg ${count > 0 ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
            <Hotel className="h-4 w-4" />
          </div>
          <div>
            <p className="font-semibold text-sm">{nights} Noches</p>
            {!isNA && count > 0 && (
              <p className="text-xs text-muted-foreground">
                ${dynamicCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
              </p>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Botón de config */}
          {count > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className={`h-8 w-8 p-0 ${showConfig ? 'bg-primary/10' : ''}`}
              onClick={() => setShowConfig(!showConfig)}
            >
              <Settings className={`h-4 w-4 transition-transform ${showConfig ? 'rotate-90' : ''}`} />
            </Button>
          )}
          
          {/* Counter */}
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-full"
              onClick={() => handleCountChange(count - 1)}
              disabled={disabled || isNA || !canDecrease}
            >
              <Minus className="h-3 w-3" />
            </Button>
            <span className={`w-8 text-center font-bold text-lg ${
              isNA ? 'text-muted-foreground' : isOverRecommended ? 'text-amber-600' : ''
            }`}>
              {isNA ? 'NA' : count}
            </span>
            <Button
              variant="outline"
              size="icon"
              className={`h-8 w-8 rounded-full ${isOverLimit ? 'border-amber-400 text-amber-500' : ''}`}
              onClick={() => handleCountChange(count + 1)}
              disabled={disabled || isNA}
              title={isOverLimit ? blockReason : undefined}
            >
              <Plus className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </div>

      {/* Indicadores */}
      {!isNA && max !== null && (
        <div className="flex items-center justify-between text-xs">
          <span className={isOverRecommended ? 'text-amber-600 font-medium' : 'text-muted-foreground'}>
            {isOverRecommended ? `⚠️ Excede máx: ${max}` : `Máx recomendado: ${max}`}
          </span>
          {blockReason && !canIncrement && (
            <span className="text-amber-500">{blockReason}</span>
          )}
        </div>
      )}

      {/* Panel de configuración expandible */}
      <AnimatePresence>
        {count > 0 && showConfig && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-4 pt-3 border-t"
          >
            {/* Selector de Hotel */}
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <Hotel className="h-3 w-3" />
                Hotel
              </Label>
              <Select 
                value={localConfig.hotel} 
                onValueChange={(v) => handleHotelChange(v as MoveInHotel)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="XCARET_MEXICO">
                    <div className="flex flex-col items-start">
                      <span>Hotel Xcaret México</span>
                      <span className="text-xs text-muted-foreground">$443.96/noche base</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="XCARET_ARTE">
                    <div className="flex flex-col items-start">
                      <span>Hotel Xcaret Arte</span>
                      <span className="text-xs text-muted-foreground">$547.60/noche base • Solo 16+</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="CASA_DE_LA_PLAYA">
                    <div className="flex flex-col items-start">
                      <span>La Casa de la Playa</span>
                      <span className="text-xs text-muted-foreground">$1,743.95/noche base • Solo 16+</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Personas Extra */}
            <div className="grid grid-cols-2 gap-4">
              {/* Adultos Extra */}
              <div className="space-y-2">
                <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  Adultos Extra
                </Label>
                <div className="flex items-center justify-between bg-muted/50 rounded-lg p-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => handleExtraAdultsChange(-1)}
                    disabled={localConfig.extraAdults <= 0}
                  >
                    <Minus className="h-3 w-3" />
                  </Button>
                  <span className="font-bold">{localConfig.extraAdults}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => handleExtraAdultsChange(1)}
                    disabled={localConfig.extraAdults >= 4}
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground text-center">
                  +${hotelRates.extraAdultCost.toFixed(2)}/noche
                </p>
              </div>

              {/* Niños Extra (solo si el hotel lo permite) */}
              <div className="space-y-2">
                <Label className={`text-xs font-medium flex items-center gap-1 ${
                  !hotelRates.allowsChildren ? 'text-muted-foreground/50' : 'text-muted-foreground'
                }`}>
                  <Baby className="h-3 w-3" />
                  Niños (6-17)
                  {!hotelRates.allowsChildren && (
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger>
                          <AlertCircle className="h-3 w-3 text-amber-500" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p className="text-xs">Este hotel solo admite huéspedes de 16+ años</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  )}
                </Label>
                <div className={`flex items-center justify-between rounded-lg p-2 ${
                  hotelRates.allowsChildren ? 'bg-muted/50' : 'bg-muted/20 opacity-50'
                }`}>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => handleExtraChildrenChange(-1)}
                    disabled={!hotelRates.allowsChildren || localConfig.extraChildren <= 0}
                  >
                    <Minus className="h-3 w-3" />
                  </Button>
                  <span className="font-bold">
                    {hotelRates.allowsChildren ? localConfig.extraChildren : 'N/A'}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => handleExtraChildrenChange(1)}
                    disabled={!hotelRates.allowsChildren || localConfig.extraChildren >= 4}
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground text-center">
                  {hotelRates.allowsChildren 
                    ? `+$${hotelRates.extraChildCost.toFixed(2)}/noche`
                    : 'No permitido'}
                </p>
              </div>
            </div>

            {/* Resumen de costos */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 rounded-lg p-3 space-y-2">
              <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
                <Info className="h-3 w-3" />
                Desglose de costo
              </div>
              
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Base (ocp. doble):</span>
                  <span>${hotelRates.baseDoubleOccupancy.toFixed(2)}</span>
                </div>
                {localConfig.extraAdults > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      {localConfig.extraAdults} adulto{localConfig.extraAdults > 1 ? 's' : ''} extra:
                    </span>
                    <span>+${(localConfig.extraAdults * hotelRates.extraAdultCost).toFixed(2)}</span>
                  </div>
                )}
                {hotelRates.allowsChildren && localConfig.extraChildren > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      {localConfig.extraChildren} niño{localConfig.extraChildren > 1 ? 's' : ''} (6-17):
                    </span>
                    <span>+${(localConfig.extraChildren * hotelRates.extraChildCost).toFixed(2)}</span>
                  </div>
                )}
                <div className="border-t pt-1 mt-1 flex justify-between font-medium">
                  <span>Tarifa/noche:</span>
                  <span className="text-primary">${dailyRate.toFixed(2)} USD</span>
                </div>
              </div>

              <div className="bg-white/60 dark:bg-slate-900/60 rounded-md p-2 mt-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">
                    Total ({nights} noches × {count} cert.):
                  </span>
                  <span className="text-lg font-bold text-primary">
                    ${(dynamicCost * count).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MoveInConfigurator;
