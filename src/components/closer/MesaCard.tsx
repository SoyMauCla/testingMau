import { useState } from 'react';
import { Settings, Users, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { MesaCloser } from '@/types/closerMesa';
import { MesaConfigDialog } from './MesaConfigDialog';
import { MesaSummary } from './MesaSummary';

interface MesaCardProps {
  mesa: MesaCloser;
  onSelect: () => void;
  onUpdate: (updates: Partial<MesaCloser>) => void;
  onClear: () => void;
}

export const MesaCard = ({ mesa, onSelect, onUpdate, onClear }: MesaCardProps) => {
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  return (
    <>
      <div className="flex flex-col">
        <div 
          className="relative group cursor-pointer"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onClick={mesa.isConfigured ? onSelect : () => setIsConfigOpen(true)}
        >
          {/* Square Card Container */}
          <div 
            className={`
              aspect-square rounded-2xl p-4 flex flex-col items-center justify-center
              transition-all duration-300 relative overflow-hidden
              ${mesa.isConfigured 
                ? 'bg-gradient-to-br from-slate-50 to-slate-100 border-2 border-green-400 shadow-lg hover:shadow-xl hover:scale-105' 
                : 'bg-slate-50 border-2 border-dashed border-slate-200 hover:border-slate-300 hover:bg-slate-100'
              }
            `}
          >
            {/* Configured Checkmark */}
            {mesa.isConfigured && (
              <div className="absolute top-3 right-3 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            )}

            {/* Action Buttons on Hover */}
            {isHovered && mesa.isConfigured && (
              <div className="absolute top-3 left-3 flex gap-1 animate-fade-in">
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7 bg-white/90 hover:bg-white text-slate-600 shadow-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsConfigOpen(true);
                  }}
                >
                  <Settings className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7 bg-white/90 hover:bg-white text-slate-500 shadow-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    onClear();
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}

            {/* Card Content */}
            {mesa.isConfigured ? (
              <>
                {/* Mesa Number Badge */}
                <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center mb-3 shadow-lg">
                  <span className="text-white text-2xl font-bold">{mesa.numeroMesa || mesa.id}</span>
                </div>
                
                {/* Family Name */}
                <h3 className="text-base font-bold text-slate-800 text-center line-clamp-1 mb-1">
                  {mesa.nombreFamilia}
                </h3>
                
                {/* Liner Name */}
                {mesa.nombreLiner && (
                  <p className="text-xs text-slate-500 text-center">
                    Liner: {mesa.nombreLiner}
                  </p>
                )}

                {/* Currency Badge */}
                <div className="mt-2 px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                  {mesa.moneda || 'USD'}
                </div>
              </>
            ) : (
              <>
                {/* Empty State */}
                <div className="w-16 h-16 rounded-xl bg-slate-200 flex items-center justify-center mb-3">
                  <Users className="h-8 w-8 text-slate-400" />
                </div>
                
                <h3 className="text-base font-medium text-slate-500 text-center mb-1">
                  Mesa {mesa.id}
                </h3>
                
                <p className="text-xs text-slate-400 text-center">
                  Click para configurar
                </p>
              </>
            )}
          </div>

          {/* Card Label */}
          <p className="text-center mt-3 text-sm font-medium text-slate-700">
            {mesa.isConfigured ? mesa.nombreFamilia : `Mesa ${mesa.id}`}
          </p>
        </div>

        {/* Expandable Summary - only for configured mesas */}
        {mesa.isConfigured && (
          <MesaSummary mesa={mesa} />
        )}
      </div>

      <MesaConfigDialog
        isOpen={isConfigOpen}
        onClose={() => setIsConfigOpen(false)}
        mesa={mesa}
        onSave={onUpdate}
      />
    </>
  );
};