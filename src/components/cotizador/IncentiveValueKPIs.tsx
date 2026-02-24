// KPIs de Valor Percibido de Regalos para el Cliente
// Muestra el valor de mercado que el cliente recibe con sus incentivos

import { motion, AnimatePresence } from 'framer-motion';
import { Gift, TrendingUp, Info, ChevronDown, ChevronUp } from 'lucide-react';
import { IncentiveSelection, IncentiveSummary } from '@/types/incentives';
import { calculatePerceivedValue, PerceivedValueItem } from '@/data/incentivesPolicy';
import { useMemo, useState } from 'react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';

interface IncentiveValueKPIsProps {
  selection: IncentiveSelection;
  summary?: IncentiveSummary;
  exchangeEnabled?: boolean;
  exchangeRate?: number;
  defaultExpanded?: boolean;
}

export function IncentiveValueKPIs({ 
  selection, 
  summary,
  exchangeEnabled = false,
  exchangeRate = 1,
  defaultExpanded = false,
}: IncentiveValueKPIsProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  // Calcular valor percibido
  const perceivedValueData = useMemo(() => {
    return calculatePerceivedValue(selection);
  }, [selection]);

  // Si no hay items, no mostrar nada
  if (perceivedValueData.items.length === 0) {
    return null;
  }

  const formatCurrency = (value: number) => {
    if (exchangeEnabled && exchangeRate > 1) {
      return `$${(value * exchangeRate).toLocaleString('es-MX', { maximumFractionDigits: 0 })} MXN`;
    }
    return `$${value.toLocaleString('en-US', { maximumFractionDigits: 0 })} USD`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 rounded-2xl border-2 border-green-200 shadow-lg overflow-hidden"
    >
      {/* Toggle Button Header */}
      <Button
        variant="ghost"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-4 flex items-center justify-between hover:bg-green-100/50 rounded-none h-auto"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 bg-green-600 rounded-xl">
            <Gift className="w-5 h-5 text-white" />
          </div>
          <div className="text-left">
            <h3 className="text-lg font-bold text-green-800">
              {isExpanded ? 'Incentivos de Primera Visita' : 'Mostrar Incentivos de Primera Visita'}
            </h3>
            <p className="text-xs text-green-600">
              {isExpanded 
                ? 'Valor que recibes con tu membresía' 
                : `${perceivedValueData.items.length} beneficios • ${formatCurrency(perceivedValueData.totalPerceivedValue)} en valor`
              }
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!isExpanded && (
            <span className="text-sm font-semibold text-green-700 bg-green-100 px-3 py-1 rounded-full">
              {formatCurrency(perceivedValueData.totalPerceivedValue)}
            </span>
          )}
          {isExpanded ? (
            <ChevronUp className="w-5 h-5 text-green-600" />
          ) : (
            <ChevronDown className="w-5 h-5 text-green-600" />
          )}
        </div>
      </Button>

      {/* Expandable Content - Using CSS for stable layout */}
      <div 
        className={`grid transition-all duration-300 ease-in-out ${
          isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <div className="p-6 pt-2">
            {/* Info tooltip */}
            <div className="flex justify-end mb-3">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button className="p-2 hover:bg-green-100 rounded-full transition-colors">
                      <Info className="w-4 h-4 text-green-600" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="left" className="max-w-xs">
                    <p className="text-sm">
                      Estos son los valores de mercado de los beneficios que recibes. 
                      Por ejemplo, una semana RCI tiene un valor público de $4,000 USD, 
                      pero como socio solo pagas $339 USD de impuesto local.
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>

            {/* Grid de beneficios */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-5">
              {perceivedValueData.items.map((item, index) => (
                <BenefitCard 
                  key={index} 
                  item={item} 
                  formatCurrency={formatCurrency}
                  delay={isExpanded ? index * 0.1 : 0}
                />
              ))}
            </div>

            {/* Total */}
            <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl p-5 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <TrendingUp className="w-6 h-6" />
                  <div>
                    <div className="text-sm font-medium opacity-90">Valor Total que Recibes</div>
                    <div className="text-xs opacity-75">Beneficios incluidos con tu membresía</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-black">
                    {formatCurrency(perceivedValueData.totalPerceivedValue)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

interface BenefitCardProps {
  item: PerceivedValueItem;
  formatCurrency: (value: number) => string;
  delay?: number;
}

function BenefitCard({ item, formatCurrency, delay = 0 }: BenefitCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.3 }}
      className="bg-white rounded-xl p-4 border border-green-200 hover:border-green-400 hover:shadow-md transition-all group"
    >
      <div className="flex items-start gap-3">
        <span className="text-2xl">{item.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-gray-800 truncate">{item.label}</div>
          <div className="text-xs text-gray-500">{item.quantity}</div>
        </div>
      </div>
      <div className="mt-3">
        {item.perceivedValue > 0 ? (
          <div className="text-xl font-bold text-green-700">
            {formatCurrency(item.perceivedValue)}
          </div>
        ) : (
          <div className="text-sm font-medium text-gray-500 italic">
            Beneficio exclusivo
          </div>
        )}
        {item.savingsNote && (
          <div className="text-xs text-green-600 mt-1">
            {item.savingsNote}
          </div>
        )}
        {/* Micro-costo operativo (ej: Turquía $150) */}
        {item.microCost && item.microCost > 0 && (
          <div className="text-xs text-gray-400 mt-1 italic">
            (Costo op: ${item.microCost.toLocaleString()} USD)
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default IncentiveValueKPIs;
