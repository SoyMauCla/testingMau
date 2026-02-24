import React from 'react';
import { Lock, TrendingUp, DollarSign } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface StickyValidationBarsProps {
  enganchePercentage: number;
  engancheValid: boolean;
  engancheUsed: number;
  engancheLimit: number;
  tope30Percentage: number;
  tope30Valid: boolean;
  tope30Used: number;
  tope30Limit: number;
  // NUEVO: Base Comisionable para vista rápida
  baseComisionable?: number;
  ventaNeta?: number;
}

const getBarColor = (percentage: number, isValid: boolean): string => {
  if (!isValid || percentage > 100) return 'bg-red-500';
  if (percentage > 90) return 'bg-red-500';
  if (percentage > 70) return 'bg-orange-500';
  if (percentage > 50) return 'bg-yellow-500';
  return 'bg-green-500';
};

const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

// Lógica de color para Base Comisionable
const getBaseColor = (base: number, ventaNeta: number): string => {
  if (!ventaNeta || ventaNeta <= 0) return 'text-gray-500';
  const ratio = base / ventaNeta;
  if (ratio >= 0.70) return 'text-green-600 font-bold';
  if (ratio >= 0.50) return 'text-amber-600 font-semibold';
  return 'text-red-600 font-bold animate-pulse';
};

export const StickyValidationBars: React.FC<StickyValidationBarsProps> = ({
  enganchePercentage,
  engancheValid,
  engancheUsed,
  engancheLimit,
  tope30Percentage,
  tope30Valid,
  tope30Used,
  tope30Limit,
  baseComisionable,
  ventaNeta,
}) => {
  const engancheMargin = Math.max(0, engancheLimit - engancheUsed);
  const tope30Margin = Math.max(0, tope30Limit - tope30Used);

  return (
    <TooltipProvider>
      <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-gray-200 px-4 py-2">
        <div className="flex gap-6 items-center">
          {/* Candado de Enganche */}
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex-1 flex items-center gap-2 cursor-help">
                <Lock 
                  className={`h-3.5 w-3.5 flex-shrink-0 ${
                    engancheValid ? 'text-green-600' : 'text-red-500'
                  }`} 
                />
                <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-300 ${getBarColor(enganchePercentage, engancheValid)} ${
                      !engancheValid ? 'animate-pulse' : ''
                    }`}
                    style={{ width: `${Math.min(enganchePercentage, 100)}%` }}
                  />
                </div>
                <span className={`text-xs font-mono w-12 text-right font-medium ${
                  engancheValid ? 'text-gray-700' : 'text-red-600'
                }`}>
                  {enganchePercentage.toFixed(0)}%
                </span>
              </div>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="max-w-xs">
              <div className="text-sm">
                <p className="font-semibold mb-1">🔒 Candado de Enganche</p>
                <p>{formatCurrency(engancheUsed)} / {formatCurrency(engancheLimit)}</p>
                <p className="text-green-600">Margen: {formatCurrency(engancheMargin)}</p>
              </div>
            </TooltipContent>
          </Tooltip>

          {/* Tope 25% */}
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex-1 flex items-center gap-2 cursor-help">
                <TrendingUp 
                  className={`h-3.5 w-3.5 flex-shrink-0 ${
                    tope30Valid ? 'text-green-600' : 'text-red-500'
                  }`} 
                />
                <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-300 ${getBarColor(tope30Percentage, tope30Valid)} ${
                      !tope30Valid ? 'animate-pulse' : ''
                    }`}
                    style={{ width: `${Math.min(tope30Percentage, 100)}%` }}
                  />
                </div>
                <span className={`text-xs font-mono w-12 text-right font-medium ${
                  tope30Valid ? 'text-gray-700' : 'text-red-600'
                }`}>
                  {tope30Percentage.toFixed(0)}%
                </span>
              </div>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="max-w-xs">
              <div className="text-sm">
                <p className="font-semibold mb-1">📊 Tope 25%</p>
                <p>{formatCurrency(tope30Used)} / {formatCurrency(tope30Limit)}</p>
                <p className="text-green-600">Margen: {formatCurrency(tope30Margin)}</p>
              </div>
            </TooltipContent>
          </Tooltip>

          {/* Base Comisionable - Vista Rápida */}
          {baseComisionable !== undefined && ventaNeta !== undefined && (
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-1.5 pl-4 border-l border-gray-300 cursor-help">
                  <DollarSign className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">BASE:</span>
                  <span className={`text-sm font-mono ${getBaseColor(baseComisionable, ventaNeta)}`}>
                    ${baseComisionable.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </span>
                </div>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="max-w-xs">
                <div className="text-sm">
                  <p className="font-semibold mb-1">💰 Base Comisionable</p>
                  <p>Venta Neta (sin IVA): ${ventaNeta.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                  <p>Base: ${baseComisionable.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                  <p className={getBaseColor(baseComisionable, ventaNeta)}>
                    Ratio: {((baseComisionable / ventaNeta) * 100).toFixed(1)}%
                  </p>
                </div>
              </TooltipContent>
            </Tooltip>
          )}
        </div>
      </div>
    </TooltipProvider>
  );
};
