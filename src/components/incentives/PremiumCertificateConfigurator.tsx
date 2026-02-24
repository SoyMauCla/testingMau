import React, { useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Minus, Plus, Star, Info } from 'lucide-react';
import { motion } from 'framer-motion';
import { PremiumCertificateHotel } from '@/types/incentives';
import { 
  PREMIUM_CERTIFICATES_INCLUDED,
  PREMIUM_CERTIFICATE_COSTS_BY_HOTEL,
  calculatePremiumCertificateCost,
} from '@/data/incentivesPolicy';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

export interface PremiumCertificateConfiguratorProps {
  gema: string;
  cantidad: number;
  hotel: PremiumCertificateHotel;
  onUpdate: (cantidad: number, hotel: PremiumCertificateHotel) => void;
  canIncrement?: boolean;
  blockReason?: string;
  disabled?: boolean;
}

export const PremiumCertificateConfigurator: React.FC<PremiumCertificateConfiguratorProps> = ({
  gema,
  cantidad,
  hotel,
  onUpdate,
  canIncrement = true,
  blockReason,
  disabled = false,
}) => {
  // Calcular costos usando la función oficial
  const costResult = useMemo(() => {
    return calculatePremiumCertificateCost(gema, cantidad, hotel);
  }, [gema, cantidad, hotel]);

  const included = PREMIUM_CERTIFICATES_INCLUDED[gema] || 1;
  const isOverIncluded = cantidad > included;

  const handleCountChange = (delta: number) => {
    const newCount = Math.max(0, cantidad + delta);
    onUpdate(newCount, hotel);
  };

  const handleHotelChange = (newHotel: PremiumCertificateHotel) => {
    onUpdate(cantidad, newHotel);
  };

  return (
    <div className="p-4 rounded-xl bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Star className="h-5 w-5 text-yellow-500" />
          <span className="font-semibold text-amber-800">Certificados Premium</span>
        </div>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Badge 
                variant="outline" 
                className="bg-amber-100 border-amber-300 text-amber-700 cursor-help"
              >
                <Info className="h-3 w-3 mr-1" />
                {included} incluidos
              </Badge>
            </TooltipTrigger>
            <TooltipContent>
              <p className="text-sm">
                Tu membresía <strong>{gema}</strong> incluye <strong>{included} certificado{included > 1 ? 's' : ''}</strong> sin costo de packeo.
              </p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>

      {/* Selector de Hotel - Botones grandes táctiles */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <motion.button
          type="button"
          onClick={() => handleHotelChange('XCARET_MEXICO')}
          disabled={disabled}
          className={`
            relative p-4 rounded-xl border-2 transition-all touch-manipulation
            ${hotel === 'XCARET_MEXICO' 
              ? 'bg-gradient-to-br from-pink-100 to-rose-100 border-pink-400 shadow-lg shadow-pink-200/50' 
              : 'bg-white/80 border-slate-200 hover:border-pink-300 hover:bg-pink-50/50'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer active:scale-[0.98]'}
          `}
          whileTap={{ scale: disabled ? 1 : 0.98 }}
        >
          <div className="flex flex-col items-center gap-2">
            <span className={`text-2xl font-bold ${hotel === 'XCARET_MEXICO' ? 'text-pink-700' : 'text-slate-600'}`}>
              México
            </span>
            <Badge 
              className={`text-sm px-3 py-1 ${
                hotel === 'XCARET_MEXICO' 
                  ? 'bg-pink-500 text-white border-pink-600' 
                  : 'bg-slate-100 text-slate-600 border-slate-300'
              }`}
            >
              ${PREMIUM_CERTIFICATE_COSTS_BY_HOTEL.XCARET_MEXICO}/extra
            </Badge>
          </div>
          {hotel === 'XCARET_MEXICO' && (
            <motion.div 
              className="absolute top-2 right-2 h-3 w-3 rounded-full bg-pink-500"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 500 }}
            />
          )}
        </motion.button>

        <motion.button
          type="button"
          onClick={() => handleHotelChange('XCARET_ARTE')}
          disabled={disabled}
          className={`
            relative p-4 rounded-xl border-2 transition-all touch-manipulation
            ${hotel === 'XCARET_ARTE' 
              ? 'bg-gradient-to-br from-blue-100 to-indigo-100 border-blue-400 shadow-lg shadow-blue-200/50' 
              : 'bg-white/80 border-slate-200 hover:border-blue-300 hover:bg-blue-50/50'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer active:scale-[0.98]'}
          `}
          whileTap={{ scale: disabled ? 1 : 0.98 }}
        >
          <div className="flex flex-col items-center gap-2">
            <span className={`text-2xl font-bold ${hotel === 'XCARET_ARTE' ? 'text-blue-700' : 'text-slate-600'}`}>
              Arte
            </span>
            <Badge 
              className={`text-sm px-3 py-1 ${
                hotel === 'XCARET_ARTE' 
                  ? 'bg-blue-500 text-white border-blue-600' 
                  : 'bg-slate-100 text-slate-600 border-slate-300'
              }`}
            >
              ${PREMIUM_CERTIFICATE_COSTS_BY_HOTEL.XCARET_ARTE}/extra
            </Badge>
          </div>
          {hotel === 'XCARET_ARTE' && (
            <motion.div 
              className="absolute top-2 right-2 h-3 w-3 rounded-full bg-blue-500"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 500 }}
            />
          )}
        </motion.button>
      </div>

      {/* Contador - Más grande para táctil */}
      <div className="flex items-center justify-center gap-6 mb-4 py-3">
        <Button
          variant="outline"
          size="icon"
          className="h-14 w-14 rounded-full border-2 border-amber-300 hover:bg-amber-100 touch-manipulation"
          onClick={() => handleCountChange(-1)}
          disabled={disabled || cantidad === 0}
        >
          <Minus className="h-6 w-6" />
        </Button>
        
        <motion.div 
          className="flex flex-col items-center min-w-[80px]"
          key={cantidad}
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 300 }}
        >
          <span className={`text-5xl font-bold ${isOverIncluded ? 'text-amber-600' : 'text-amber-800'}`}>
            {cantidad}
          </span>
          <span className="text-sm text-muted-foreground">
            certificados
          </span>
        </motion.div>
        
        <Button
          variant="outline"
          size="icon"
          className={`h-14 w-14 rounded-full border-2 border-amber-300 hover:bg-amber-100 touch-manipulation ${
            !canIncrement && cantidad > 0 ? 'border-amber-500' : ''
          }`}
          onClick={() => handleCountChange(1)}
          disabled={disabled || !canIncrement}
          title={!canIncrement ? blockReason : undefined}
        >
          <Plus className="h-6 w-6" />
        </Button>
      </div>

      {/* Breakdown de costos */}
      <motion.div 
        className={`p-3 rounded-lg ${isOverIncluded ? 'bg-amber-100 border border-amber-300' : 'bg-white/70 border border-amber-100'}`}
        animate={{ 
          backgroundColor: isOverIncluded ? 'rgb(254, 243, 199)' : 'rgba(255, 255, 255, 0.7)'
        }}
      >
        <div className="grid grid-cols-3 gap-2 text-sm">
          <div className="text-center">
            <p className="text-muted-foreground text-xs">Incluidos</p>
            <p className="font-bold text-emerald-600">{costResult.included}</p>
            <p className="text-xs text-emerald-500">$0 c/u</p>
          </div>
          
          <div className="text-center border-x border-amber-200">
            <p className="text-muted-foreground text-xs">Extras</p>
            <p className={`font-bold ${costResult.extras > 0 ? 'text-amber-600' : 'text-slate-400'}`}>
              {costResult.extras}
            </p>
            <p className="text-xs text-amber-500">
              ${costResult.costPerExtra} c/u
            </p>
          </div>
          
          <div className="text-center">
            <p className="text-muted-foreground text-xs">Costo Packeo</p>
            <p className={`font-bold ${costResult.totalCost > 0 ? 'text-amber-700' : 'text-emerald-600'}`}>
              ${costResult.totalCost.toLocaleString()}
            </p>
            <p className="text-xs text-muted-foreground">USD</p>
          </div>
        </div>
        
        {isOverIncluded && (
          <motion.p 
            className="text-xs text-center mt-2 text-amber-700"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            ⚠️ {costResult.extras} certificado{costResult.extras > 1 ? 's' : ''} extra × ${costResult.costPerExtra} = <strong>${costResult.totalCost}</strong> (se resta del profit)
          </motion.p>
        )}
      </motion.div>

      {/* Reason block */}
      {!canIncrement && blockReason && (
        <p className="text-xs text-center mt-2 text-amber-600">
          {blockReason}
        </p>
      )}
    </div>
  );
};

export default PremiumCertificateConfigurator;
