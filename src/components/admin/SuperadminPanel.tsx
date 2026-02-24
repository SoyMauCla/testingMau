import { useState } from 'react';
import { Settings, ChevronDown, ChevronUp, DollarSign, Globe, Hotel, Image, Calculator } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Button } from '@/components/ui/button';
import { MembershipConfigEditor } from './MembershipConfigEditor';
import { PerceivedValuesEditor } from './PerceivedValuesEditor';
import { HotelRatesEditor } from './HotelRatesEditor';
import { SlidesUploader } from './SlidesUploader';

interface SuperadminPanelProps {
  className?: string;
}

export const SuperadminPanel = ({ className }: SuperadminPanelProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeEditor, setActiveEditor] = useState<string | null>(null);

  const adminButtons = [
    { id: 'memberships', icon: Calculator, label: 'Precios Membresías', color: 'bg-blue-500' },
    { id: 'perceived', icon: DollarSign, label: 'Valores Percibidos', color: 'bg-green-500' },
    { id: 'hotels', icon: Hotel, label: 'Tarifas Hoteles', color: 'bg-orange-500' },
    { id: 'slides-es', icon: Image, label: 'Diapositivas ES', color: 'bg-purple-500' },
    { id: 'slides-en', icon: Globe, label: 'Diapositivas EN', color: 'bg-pink-500' },
  ];

  return (
    <div className={`bg-white border border-gray-200 rounded-lg shadow-lg ${className}`}>
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <Button
            variant="ghost"
            className="w-full flex items-center justify-between p-4 hover:bg-gray-50"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Settings className="h-5 w-5 text-blue-600" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-slate-800">Panel de Administración</p>
                <p className="text-xs text-gray-500">Solo visible para superadmins</p>
              </div>
            </div>
            {isOpen ? (
              <ChevronUp className="h-5 w-5 text-gray-500" />
            ) : (
              <ChevronDown className="h-5 w-5 text-gray-500" />
            )}
          </Button>
        </CollapsibleTrigger>

        <CollapsibleContent className="p-4 pt-0">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {adminButtons.map((btn) => (
              <Button
                key={btn.id}
                variant="outline"
                className={`flex flex-col items-center gap-2 h-auto py-4 border-gray-200 hover:border-blue-300 hover:bg-gray-50 transition-all ${
                  activeEditor === btn.id ? 'ring-2 ring-blue-500 bg-blue-50' : ''
                }`}
                onClick={() => setActiveEditor(activeEditor === btn.id ? null : btn.id)}
              >
                <div className={`p-2 rounded-lg ${btn.color}`}>
                  <btn.icon className="h-4 w-4 text-white" />
                </div>
                <span className="text-xs text-center text-slate-700">{btn.label}</span>
              </Button>
            ))}
          </div>

          {/* Editores */}
          {activeEditor === 'memberships' && (
            <div className="mt-4">
              <MembershipConfigEditor onClose={() => setActiveEditor(null)} />
            </div>
          )}

          {activeEditor === 'perceived' && (
            <div className="mt-4">
              <PerceivedValuesEditor onClose={() => setActiveEditor(null)} />
            </div>
          )}

          {activeEditor === 'hotels' && (
            <div className="mt-4">
              <HotelRatesEditor onClose={() => setActiveEditor(null)} />
            </div>
          )}

          {activeEditor === 'slides-es' && (
            <div className="mt-4">
              <SlidesUploader language="es" onClose={() => setActiveEditor(null)} />
            </div>
          )}

          {activeEditor === 'slides-en' && (
            <div className="mt-4">
              <SlidesUploader language="en" onClose={() => setActiveEditor(null)} />
            </div>
          )}
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
};
