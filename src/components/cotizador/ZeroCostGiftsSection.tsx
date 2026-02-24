// Sección de Regalos Sin Costo (solo checkbox) para el Worksheet
// Estos regalos afectan la percepción del cliente pero NO los costos de packeo

import React, { useState, useRef } from 'react';
import { Gift, Edit2 } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ZeroCostGifts, MembershipLevel, RegaloCustom } from '@/types/incentives';

interface ZeroCostGiftsSectionProps {
  gifts: ZeroCostGifts;
  membershipLevel: MembershipLevel;
  onChange: (gifts: ZeroCostGifts) => void;
}

// Definición de cada regalo (excluyendo el regalo custom que tiene UI especial)
interface GiftDefinition {
  key: Exclude<keyof ZeroCostGifts, 'regaloCustom'>;
  icon: string;
  label: string;
  getValue: (membershipLevel: MembershipLevel) => number | null;
  getNote: (membershipLevel: MembershipLevel) => string;
  microCost?: number;
}

const GIFT_DEFINITIONS: GiftDefinition[] = [
  {
    key: 'certificadoRenovacion',
    icon: '📜',
    label: 'Certificado de Renovación',
    getValue: (ml) => ml.precio * 0.5,
    getNote: (ml) => `Doble de años • 50% de $${ml.precio.toLocaleString()}`
  },
  {
    key: 'certificadoAccesoCdlp',
    icon: '🏝️',
    label: 'Acceso Casa de la Playa',
    getValue: () => null,
    getNote: () => 'Acceso exclusivo sin costo adicional'
  },
  {
    key: 'bonoRci4Semanas',
    icon: '🌍',
    label: 'Bono RCI - 4 Semanas',
    getValue: () => 16000,
    getNote: () => '$339 USD impuesto/semana • Valor $4,000/semana'
  },
  {
    key: 'cruiseRewards',
    icon: '🚢',
    label: 'Cruise Rewards',
    getValue: (ml) => ml.topes.cruise,
    getNote: (ml) => `$${ml.topes.cruise.toLocaleString()} USD • Renovable con X365`
  },
  {
    key: 'certificadoTurquia',
    icon: '🇹🇷',
    label: '6 Noches en Turquía',
    getValue: () => 5000,
    getNote: () => 'Experiencia internacional de lujo',
    microCost: 150
  },
  {
    key: 'certificadoAccesoIlimitado',
    icon: '♾️',
    label: 'Acceso Ilimitado',
    getValue: () => 1000,
    getNote: () => 'HXM y HXA • Cualquier fecha'
  },
  {
    key: 'preciosCongelados',
    icon: '❄️',
    label: 'Precios Congelados',
    getValue: () => null,
    getNote: () => 'Tu inversión protegida contra inflación'
  }
];

export function ZeroCostGiftsSection({ gifts, membershipLevel, onChange }: ZeroCostGiftsSectionProps) {
  const [customPopoverOpen, setCustomPopoverOpen] = useState(false);
  const [editingCustom, setEditingCustom] = useState<RegaloCustom>(gifts.regaloCustom);
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);

  const handleToggle = (key: Exclude<keyof ZeroCostGifts, 'regaloCustom'>, checked: boolean) => {
    onChange({
      ...gifts,
      [key]: checked
    });
  };

  const handleCustomGiftToggle = (checked: boolean) => {
    onChange({
      ...gifts,
      regaloCustom: { ...gifts.regaloCustom, enabled: checked }
    });
  };

  const handleCustomGiftSave = () => {
    onChange({
      ...gifts,
      regaloCustom: { ...editingCustom, enabled: true }
    });
    setCustomPopoverOpen(false);
  };

  // Long press handler for custom gift
  const handleLongPressStart = () => {
    longPressTimer.current = setTimeout(() => {
      setEditingCustom(gifts.regaloCustom);
      setCustomPopoverOpen(true);
    }, 500);
  };

  const handleLongPressEnd = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  // Calcular total de valor percibido de los activados
  const totalValue = GIFT_DEFINITIONS.reduce((sum, def) => {
    if (!gifts[def.key]) return sum;
    const value = def.getValue(membershipLevel);
    return sum + (value || 0);
  }, 0) + (gifts.regaloCustom.enabled ? (gifts.regaloCustom.valorPercibido || 0) : 0);

  const activeCount = GIFT_DEFINITIONS.filter(def => gifts[def.key]).length + (gifts.regaloCustom.enabled ? 1 : 0);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2 bg-amber-50 p-2 rounded-lg border border-amber-200">
        <Gift className="h-5 w-5 text-amber-600" />
        <div className="flex-1">
          <h3 className="font-semibold text-amber-800">REGALOS DE CIERRE</h3>
          <p className="text-xs text-amber-600">
            Sin costo de packeo • Solo visibilidad para el cliente
          </p>
        </div>
        {activeCount > 0 && (
          <div className="text-right">
            <div className="text-xs text-amber-600">{activeCount} activos</div>
            <div className="text-sm font-bold text-amber-700">
              ${totalValue.toLocaleString()} USD
            </div>
          </div>
        )}
      </div>

      {/* Grid de regalos */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {/* Regalos normales */}
        {GIFT_DEFINITIONS.map((def) => {
          const isActive = gifts[def.key];
          const value = def.getValue(membershipLevel);
          const note = def.getNote(membershipLevel);

          return (
            <div
              key={def.key}
              className={`
                relative p-3 rounded-xl border-2 transition-all cursor-pointer
                ${isActive 
                  ? 'bg-amber-50 border-amber-400 shadow-md' 
                  : 'bg-white border-gray-200 hover:border-amber-200'
                }
              `}
              onClick={() => handleToggle(def.key, !isActive)}
            >
              {/* Checkbox en esquina */}
              <div className="absolute top-2 right-2">
                <Checkbox
                  checked={isActive}
                  onCheckedChange={(checked) => handleToggle(def.key, !!checked)}
                  className="h-4 w-4"
                />
              </div>

              {/* Icono y label */}
              <div className="flex items-start gap-2 mb-2 pr-6">
                <span className="text-xl">{def.icon}</span>
                <Label className="text-xs font-medium text-gray-700 cursor-pointer leading-tight">
                  {def.label}
                </Label>
              </div>

              {/* Valor */}
              <div className="mt-2">
                {value !== null ? (
                  <div className={`text-sm font-bold ${isActive ? 'text-amber-700' : 'text-gray-600'}`}>
                    ${value.toLocaleString()} USD
                  </div>
                ) : (
                  <div className="text-xs text-gray-500 italic">
                    Beneficio exclusivo
                  </div>
                )}

                {/* Nota */}
                <div className="text-xs text-gray-500 mt-1 line-clamp-2">
                  {note}
                </div>

                {/* Micro-costo si existe */}
                {def.microCost && (
                  <div className="text-xs text-gray-400 mt-1 italic">
                    (Costo op: ${def.microCost} USD)
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Regalo Custom Editable con Long Press */}
        <Popover open={customPopoverOpen} onOpenChange={setCustomPopoverOpen}>
          <PopoverTrigger asChild>
            <div
              className={`
                relative p-3 rounded-xl border-2 transition-all cursor-pointer
                ${gifts.regaloCustom.enabled 
                  ? 'bg-purple-50 border-purple-400 shadow-md' 
                  : 'bg-white border-gray-200 hover:border-purple-200'
                }
              `}
              onClick={() => handleCustomGiftToggle(!gifts.regaloCustom.enabled)}
              onMouseDown={handleLongPressStart}
              onMouseUp={handleLongPressEnd}
              onMouseLeave={handleLongPressEnd}
              onTouchStart={handleLongPressStart}
              onTouchEnd={handleLongPressEnd}
            >
              {/* Checkbox + Edit icon */}
              <div className="absolute top-2 right-2 flex items-center gap-1">
                <Edit2 className="h-3 w-3 text-purple-400" />
                <Checkbox
                  checked={gifts.regaloCustom.enabled}
                  onCheckedChange={(checked) => handleCustomGiftToggle(!!checked)}
                  className="h-4 w-4"
                />
              </div>

              {/* Icono y label */}
              <div className="flex items-start gap-2 mb-2 pr-10">
                <span className="text-xl">🎁</span>
                <Label className="text-xs font-medium text-gray-700 cursor-pointer leading-tight">
                  {gifts.regaloCustom.nombre || 'Regalo Personalizado'}
                </Label>
              </div>

              {/* Valor */}
              <div className="mt-2">
                {gifts.regaloCustom.valorPercibido > 0 ? (
                  <div className={`text-sm font-bold ${gifts.regaloCustom.enabled ? 'text-purple-700' : 'text-gray-600'}`}>
                    ${gifts.regaloCustom.valorPercibido.toLocaleString()} USD
                  </div>
                ) : (
                  <div className="text-xs text-gray-500 italic">
                    Long press para editar
                  </div>
                )}

                {/* Descripción */}
                <div className="text-xs text-gray-500 mt-1 line-clamp-2">
                  {gifts.regaloCustom.descripcion || 'Mantén presionado para personalizar'}
                </div>
              </div>
            </div>
          </PopoverTrigger>

          <PopoverContent className="w-72 p-4" side="top">
            <div className="space-y-3">
              <h4 className="font-semibold text-purple-700 flex items-center gap-2">
                <Edit2 className="h-4 w-4" />
                Editar Regalo
              </h4>
              
              <div className="space-y-2">
                <Label className="text-xs text-gray-600">Nombre del regalo</Label>
                <Input
                  placeholder="Ej: Precio Socio"
                  value={editingCustom.nombre}
                  onChange={(e) => setEditingCustom({ ...editingCustom, nombre: e.target.value })}
                  className="h-8 text-sm"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-gray-600">Descripción</Label>
                <Input
                  placeholder="Ej: Precios preferenciales de por vida"
                  value={editingCustom.descripcion}
                  onChange={(e) => setEditingCustom({ ...editingCustom, descripcion: e.target.value })}
                  className="h-8 text-sm"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-gray-600">Valor percibido (USD)</Label>
                <Input
                  type="number"
                  placeholder="1000"
                  value={editingCustom.valorPercibido || ''}
                  onChange={(e) => setEditingCustom({ ...editingCustom, valorPercibido: Number(e.target.value) || 0 })}
                  className="h-8 text-sm"
                />
              </div>

              <Button 
                onClick={handleCustomGiftSave}
                className="w-full h-8 text-sm bg-purple-600 hover:bg-purple-700"
              >
                Guardar Regalo
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}

export default ZeroCostGiftsSection;
