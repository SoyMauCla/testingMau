import { useState } from 'react';
import { ChevronDown, ChevronUp, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { MesaCloser } from '@/types/closerMesa';
import { getMesaToolsStatus, type ToolStatus } from '@/utils/mesaStorage';

interface MesaSummaryProps {
  mesa: MesaCloser;
}

export const MesaSummary = ({ mesa }: MesaSummaryProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const toolsStatus = getMesaToolsStatus(mesa.id);
  
  const quotedTools = toolsStatus.filter(t => t.hasData);
  const pendingTools = toolsStatus.filter(t => !t.hasData);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: mesa.moneda || 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className="mt-2">
      <button
        onClick={(e) => {
          e.stopPropagation();
          setIsExpanded(!isExpanded);
        }}
        className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm text-slate-600 transition-colors"
      >
        <span>📋 {isExpanded ? 'Ocultar Resumen' : 'Ver Resumen'}</span>
        {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="mt-3 p-4 bg-white rounded-xl border border-slate-200 shadow-sm space-y-4">
              {/* Info básica */}
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="bg-slate-50 rounded-lg p-2">
                  <span className="text-slate-500 text-xs">Liner</span>
                  <p className="font-medium text-slate-700 truncate">
                    {mesa.nombreLiner || 'No asignado'}
                  </p>
                </div>
                <div className="bg-slate-50 rounded-lg p-2">
                  <span className="text-slate-500 text-xs">Gasto Anual</span>
                  <p className="font-medium text-slate-700">
                    {mesa.presupuestoAnual ? formatCurrency(mesa.presupuestoAnual) : 'No definido'}
                  </p>
                </div>
              </div>

              {/* Herramientas Cotizadas */}
              {quotedTools.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                      <Check className="h-3 w-3 text-white" />
                    </div>
                    <span className="text-sm font-medium text-green-700">Cotizado ({quotedTools.length})</span>
                  </div>
                  <div className="bg-green-50 rounded-lg p-3 border border-green-200">
                    <div className="grid grid-cols-3 gap-3">
                      {quotedTools.map((tool) => (
                        <ToolCard key={tool.key} tool={tool} isQuoted />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Herramientas Pendientes */}
              {pendingTools.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-5 h-5 bg-slate-300 rounded-full flex items-center justify-center">
                      <span className="text-xs text-white">⏳</span>
                    </div>
                    <span className="text-sm font-medium text-slate-500">Pendiente ({pendingTools.length})</span>
                  </div>
                  <div className="bg-slate-100 rounded-lg p-3 border border-slate-200">
                    <div className="grid grid-cols-3 gap-3">
                      {pendingTools.map((tool) => (
                        <ToolCard key={tool.key} tool={tool} isQuoted={false} />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const ToolCard = ({ tool, isQuoted }: { tool: ToolStatus; isQuoted: boolean }) => {
  return (
    <div className="flex flex-col items-center text-center">
      <div className={`
        relative w-12 h-12 rounded-lg flex items-center justify-center p-1
        ${isQuoted 
          ? 'bg-white border-2 border-green-400 shadow-sm' 
          : 'bg-slate-200 border border-slate-300'
        }
      `}>
        <img 
          src={tool.logo} 
          alt={tool.name}
          className={`w-full h-full object-contain ${!isQuoted ? 'grayscale opacity-50' : ''}`}
        />
        {isQuoted && (
          <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
            <Check className="h-2.5 w-2.5 text-white" />
          </div>
        )}
      </div>
      <span className={`text-[10px] mt-1 leading-tight ${isQuoted ? 'text-slate-700' : 'text-slate-400'}`}>
        {tool.name}
      </span>
      {isQuoted && tool.summary && (
        <span className="text-[9px] text-green-600 font-medium mt-0.5 leading-tight">
          {tool.summary}
        </span>
      )}
      {!isQuoted && (
        <span className="text-[9px] text-slate-400 mt-0.5">
          Pendiente
        </span>
      )}
    </div>
  );
};
