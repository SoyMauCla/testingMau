// Componente para configurar "Noches Libres" - cantidad variable de noches Move In
// Permite al asesor escribir directamente el número de noches (1-10)

import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, Settings, Hotel, Users, Baby, Moon, Info, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { 
  MoveInnHotel, 
  MoveInnOccupancy 
} from '@/types/incentives';
import { 
  MOVE_INN_HOTEL_RATES, 
  calculateDailyMoveInnRate,
  calculateDynamicMoveInnCost 
} from '@/data/incentivesPolicy';

export interface FreeNightsConfiguratorProps {
  nights: number;
  count: number;
  config: MoveInnOccupancy | null;
  onUpdate: (nights: number, count: number, config: MoveInnOccupancy | null) => void;
  canIncrement?: boolean;
  blockReason?: string;
  disabled?: boolean;
}

const defaultConfig: MoveInnOccupancy = {
  hotel: 'XCARET_MEXICO',
  extraAdults: 0,
  extraChildren: 0,
  infants: 0,
  teens: 0,
};

export const FreeNightsConfigurator: React.FC<FreeNightsConfiguratorProps> = ({
  nights,
  count,
  config,
  onUpdate,
  canIncrement = true,
  blockReason,
  disabled = false,
}) => {
  const [showConfig, setShowConfig] = useState(false);
  const [localConfig, setLocalConfig] = useState<MoveInnOccupancy>(config || defaultConfig);
  const [localNights, setLocalNights] = useState(nights);
  
  const hasSelection = count > 0 && localNights > 0;

  // Sincronizar cuando cambian props externas
  useEffect(() => {
    if (config) {
      setLocalConfig(config);
    }
  }, [config]);

  useEffect(() => {
    setLocalNights(nights);
  }, [nights]);

  // Calcular costo dinámico
  const dynamicCost = useMemo(() => {
    if (localNights <= 0) return 0;
    return calculateDynamicMoveInnCost(
      localNights,
      localConfig.hotel,
      localConfig.extraAdults,
      localConfig.extraChildren
    );
  }, [localNights, localConfig]);

  // Calcular tarifa diaria
  const dailyRate = useMemo(() => {
    return calculateDailyMoveInnRate(
      localConfig.hotel,
      localConfig.extraAdults,
      localConfig.extraChildren
    );
  }, [localConfig]);

  const hotelRates = MOVE_INN_HOTEL_RATES[localConfig.hotel];

  // Handlers para la configuración
  const handleHotelChange = (hotel: MoveInnHotel) => {
    const newConfig: MoveInnOccupancy = {
      ...localConfig,
      hotel,
      extraChildren: MOVE_INN_HOTEL_RATES[hotel].allowsChildren ? localConfig.extraChildren : 0,
    };
    setLocalConfig(newConfig);
    if (count > 0 && localNights > 0) {
      onUpdate(localNights, count, newConfig);
    }
  };

  const handleExtraAdultsChange = (delta: number) => {
    const newValue = Math.max(0, Math.min(4, localConfig.extraAdults + delta));
    const newConfig = { ...localConfig, extraAdults: newValue };
    setLocalConfig(newConfig);
    if (count > 0 && localNights > 0) {
      onUpdate(localNights, count, newConfig);
    }
  };

  const handleExtraChildrenChange = (delta: number) => {
    const newValue = Math.max(0, Math.min(4, localConfig.extraChildren + delta));
    const newConfig = { ...localConfig, extraChildren: newValue };
    setLocalConfig(newConfig);
    if (count > 0 && localNights > 0) {
      onUpdate(localNights, count, newConfig);
    }
  };

  const handleNightsChange = (value: number) => {
    const clampedValue = Math.max(0, Math.min(10, value));
    setLocalNights(clampedValue);
    if (count > 0 && clampedValue > 0) {
      onUpdate(clampedValue, count, localConfig);
    } else if (clampedValue === 0) {
      onUpdate(0, 0, null);
    }
  };

  const handleCountChange = (newCount: number) => {
    if (newCount < 0) return;
    if (newCount > 0 && localNights > 0) {
      onUpdate(localNights, newCount, localConfig);
      if (!showConfig) setShowConfig(true);
    } else {
      onUpdate(localNights, newCount, newCount > 0 ? localConfig : null);
    }
  };

  return (
    <div className={`rounded-xl border-2 border-dashed p-4 space-y-3 transition-all ${
      hasSelection 
        ? 'border-violet-400 bg-gradient-to-r from-violet-50 to-fuchsia-50 shadow-md' 
        : 'border-muted bg-muted/20'
    }`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`p-2 rounded-lg ${hasSelection ? 'bg-violet-500 text-white' : 'bg-muted text-muted-foreground'}`}>
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="font-semibold text-sm">Noches Libres</p>
              <Badge variant="outline" className="text-[10px] border-violet-300 text-violet-600">
                Flexible
              </Badge>
            </div>
            {hasSelection && (
              <p className="text-xs text-muted-foreground">
                ${(dynamicCost * count).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
              </p>
            )}
          </div>
        </div>

        {/* Config toggle */}
        {hasSelection && (
          <Button
            variant="ghost"
            size="sm"
            className={`h-8 w-8 p-0 ${showConfig ? 'bg-violet-100' : ''}`}
            onClick={() => setShowConfig(!showConfig)}
          >
            <Settings className={`h-4 w-4 transition-transform ${showConfig ? 'rotate-90' : ''}`} />
          </Button>
        )}
      </div>

      {/* Selector principal: Noches × Cantidad */}
      <div className="grid grid-cols-2 gap-3">
        {/* Noches */}
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground flex items-center gap-1">
            <Moon className="h-3 w-3" />
            Noches
          </Label>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-full"
              onClick={() => handleNightsChange(localNights - 1)}
              disabled={disabled || localNights <= 0}
            >
              <Minus className="h-3 w-3" />
            </Button>
            <Input
              type="number"
              inputMode="numeric"
              value={localNights || ''}
              onChange={e => handleNightsChange(parseInt(e.target.value) || 0)}
              className="w-14 text-center h-8 font-bold"
              min={0}
              max={10}
              disabled={disabled}
            />
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-full"
              onClick={() => handleNightsChange(localNights + 1)}
              disabled={disabled || localNights >= 10}
            >
              <Plus className="h-3 w-3" />
            </Button>
          </div>
          <p className="text-[10px] text-muted-foreground text-center">1-10 noches</p>
        </div>

        {/* Cantidad */}
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">Cantidad</Label>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-full"
              onClick={() => handleCountChange(count - 1)}
              disabled={disabled || count <= 0}
            >
              <Minus className="h-3 w-3" />
            </Button>
            <span className="w-8 text-center font-bold text-lg">{count}</span>
            <Button
              variant="outline"
              size="icon"
              className={`h-8 w-8 rounded-full ${!canIncrement && count > 0 ? 'border-amber-400 text-amber-500' : ''}`}
              onClick={() => handleCountChange(count + 1)}
              disabled={disabled || localNights === 0}
              title={!canIncrement ? blockReason : undefined}
            >
              <Plus className="h-3 w-3" />
            </Button>
          </div>
          <p className="text-[10px] text-muted-foreground text-center">Certificados</p>
        </div>
      </div>

      {/* Bloqueo visual */}
      {blockReason && !canIncrement && (
        <p className="text-xs text-amber-500 text-center">{blockReason}</p>
      )}

      {/* Panel de configuración expandible */}
      <AnimatePresence>
        {hasSelection && showConfig && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-4 pt-3 border-t border-violet-200"
          >
            {/* Selector de Hotel */}
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <Hotel className="h-3 w-3" />
                Hotel
              </Label>
              <Select 
                value={localConfig.hotel} 
                onValueChange={(v) => handleHotelChange(v as MoveInnHotel)}
              >
                <SelectTrigger className={`w-full ${
                  localConfig.hotel === 'XCARET_MEXICO' ? 'border-pink-300 bg-pink-50' :
                  localConfig.hotel === 'XCARET_ARTE' ? 'border-blue-300 bg-blue-50' :
                  'border-amber-300 bg-amber-50'
                }`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="XCARET_MEXICO">
                    <div className="flex flex-col items-start">
                      <span className="font-medium text-pink-700">Hotel Xcaret México</span>
                      <span className="text-xs text-muted-foreground">$443.96/noche base</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="XCARET_ARTE">
                    <div className="flex flex-col items-start">
                      <span className="font-medium text-blue-700">Hotel Xcaret Arte</span>
                      <span className="text-xs text-muted-foreground">$547.60/noche base • Solo 16+</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="CASA_DE_LA_PLAYA">
                    <div className="flex flex-col items-start">
                      <span className="font-medium text-amber-700">La Casa de la Playa</span>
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
                <div className="flex items-center justify-between bg-white/70 rounded-lg p-2">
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

              {/* Niños Extra */}
              <div className="space-y-2">
                <Label className={`text-xs font-medium flex items-center gap-1 ${
                  !hotelRates.allowsChildren ? 'text-muted-foreground/50' : 'text-muted-foreground'
                }`}>
                  <Baby className="h-3 w-3" />
                  Niños (6-17)
                </Label>
                <div className={`flex items-center justify-between rounded-lg p-2 ${
                  hotelRates.allowsChildren ? 'bg-white/70' : 'bg-muted/20 opacity-50'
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
                  {hotelRates.allowsChildren ? `+$${hotelRates.extraChildCost.toFixed(2)}/noche` : 'No permitido'}
                </p>
              </div>
            </div>

            {/* Resumen de costos */}
            <div className="bg-white/80 rounded-lg p-3 space-y-2 border border-violet-200">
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
                  <span className="text-violet-600">${dailyRate.toFixed(2)} USD</span>
                </div>
              </div>

              <div className="bg-violet-100/80 rounded-md p-2 mt-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">
                    Total ({localNights} noches × {count} cert.):
                  </span>
                  <span className="text-lg font-bold text-violet-700">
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

export default FreeNightsConfigurator;
