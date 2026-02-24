// Componente para configurar múltiples "Noches Libres" individuales
// Cada cuarto puede tener hotel, noches y ocupación diferente

import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, Trash2, Hotel, Users, Baby, Moon, Sparkles, AlertTriangle, Heart } from 'lucide-react';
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
import { Card, CardContent } from '@/components/ui/card';
import { FreeNightRoom, MoveInHotel } from '@/types/incentives';
import { 
  MOVE_IN_HOTEL_RATES, 
  calculateDailyMoveInRate,
  calculateDynamicMoveInCost 
} from '@/data/incentivesPolicy';

export interface FreeRoomsConfiguratorProps {
  rooms: FreeNightRoom[];
  onAddRoom: () => void;
  onRemoveRoom: (id: string) => void;
  onUpdateRoom: (id: string, updates: Partial<FreeNightRoom>) => void;
  canAddMore: boolean;
  blockReason?: string;
  disabled?: boolean;
}

export const FreeRoomsConfigurator: React.FC<FreeRoomsConfiguratorProps> = ({
  rooms,
  onAddRoom,
  onRemoveRoom,
  onUpdateRoom,
  canAddMore,
  blockReason,
  disabled = false,
}) => {
  // Calcular totales
  const totals = useMemo(() => {
    let totalNights = 0;
    let totalCost = 0;
    
    for (const room of rooms) {
      totalNights += room.nights;
      totalCost += calculateDynamicMoveInCost(
        room.nights,
        room.hotel,
        room.extraAdults,
        room.extraChildren,
        room.teens || 0,
        room.isSingleOccupancy
      );
    }
    
    return { totalNights, totalCost };
  }, [rooms]);

  const hasRooms = rooms.length > 0;

  return (
    <div className={`rounded-xl border-2 border-dashed p-4 space-y-3 transition-all ${
      hasRooms 
        ? 'border-violet-400 bg-gradient-to-r from-violet-50 to-fuchsia-50 shadow-md' 
        : 'border-muted bg-muted/20'
    }`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`p-2 rounded-lg ${hasRooms ? 'bg-violet-500 text-white' : 'bg-muted text-muted-foreground'}`}>
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="font-semibold text-sm">Noches Libres</p>
              <Badge variant="outline" className="text-[10px] border-violet-300 text-violet-600">
                {rooms.length} cuarto{rooms.length !== 1 ? 's' : ''}
              </Badge>
            </div>
            {hasRooms && (
              <p className="text-xs text-muted-foreground">
                {totals.totalNights} noches • ${totals.totalCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
              </p>
            )}
          </div>
        </div>

        {/* Botón agregar cuarto */}
        <Button
          variant={hasRooms ? "outline" : "default"}
          size="sm"
          onClick={onAddRoom}
          disabled={disabled || !canAddMore}
          className={`gap-1 ${!canAddMore ? 'opacity-50' : ''}`}
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Agregar Cuarto</span>
        </Button>
      </div>

      {/* Mensaje de bloqueo */}
      {blockReason && !canAddMore && (
        <div className="flex items-center gap-2 p-2 bg-amber-50 border border-amber-200 rounded-lg">
          <AlertTriangle className="h-4 w-4 text-amber-500 flex-shrink-0" />
          <p className="text-xs text-amber-600">{blockReason}</p>
        </div>
      )}

      {/* Lista de cuartos */}
      <AnimatePresence mode="popLayout">
        {rooms.map((room, index) => (
          <RoomCard
            key={room.id}
            room={room}
            index={index}
            onRemove={() => onRemoveRoom(room.id)}
            onUpdate={(updates) => onUpdateRoom(room.id, updates)}
            disabled={disabled}
          />
        ))}
      </AnimatePresence>

      {/* Placeholder si no hay cuartos */}
      {!hasRooms && (
        <div className="text-center py-6 text-muted-foreground">
          <Moon className="h-8 w-8 mx-auto mb-2 opacity-40" />
          <p className="text-sm">Click en "Agregar Cuarto" para configurar noches libres</p>
          <p className="text-xs opacity-70">Cada cuarto puede tener hotel y ocupación diferente</p>
        </div>
      )}

      {/* Resumen total */}
      {hasRooms && (
        <motion.div 
          className="bg-violet-100/80 rounded-lg p-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-violet-800">
              Total Noches Libres ({rooms.length} cuarto{rooms.length !== 1 ? 's' : ''})
            </span>
            <div className="text-right">
              <p className="text-lg font-bold text-violet-700">
                ${totals.totalCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
              </p>
              <p className="text-xs text-violet-600">{totals.totalNights} noches</p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

// Componente individual de tarjeta de cuarto
interface RoomCardProps {
  room: FreeNightRoom;
  index: number;
  onRemove: () => void;
  onUpdate: (updates: Partial<FreeNightRoom>) => void;
  disabled?: boolean;
}

const RoomCard: React.FC<RoomCardProps> = ({
  room,
  index,
  onRemove,
  onUpdate,
  disabled = false,
}) => {
  const hotelRates = MOVE_IN_HOTEL_RATES[room.hotel];
  
  const dailyRate = useMemo(() => {
    return calculateDailyMoveInRate(room.hotel, room.extraAdults, room.extraChildren, room.teens || 0, room.isSingleOccupancy);
  }, [room.hotel, room.extraAdults, room.extraChildren, room.teens, room.isSingleOccupancy]);

  const totalCost = useMemo(() => {
    return calculateDynamicMoveInCost(room.nights, room.hotel, room.extraAdults, room.extraChildren, room.teens || 0, room.isSingleOccupancy);
  }, [room.nights, room.hotel, room.extraAdults, room.extraChildren, room.teens, room.isSingleOccupancy]);

  const hotelColor = room.hotel === 'XCARET_MEXICO' 
    ? 'border-pink-300 bg-pink-50' 
    : room.hotel === 'XCARET_ARTE' 
      ? 'border-blue-300 bg-blue-50' 
      : 'border-amber-300 bg-amber-50';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
    >
      <Card className={`${hotelColor} border-2`}>
        <CardContent className="p-3 space-y-3">
          {/* Header del cuarto */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Hotel className="h-4 w-4" />
              <span className="font-medium text-sm">Cuarto {index + 1}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold">${totalCost.toFixed(2)}</span>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-red-500 hover:text-red-600 hover:bg-red-50"
                onClick={onRemove}
                disabled={disabled}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Noches y Hotel en una fila */}
          <div className="grid grid-cols-3 gap-2">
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
                  className="h-7 w-7 rounded-full"
                  onClick={() => onUpdate({ nights: Math.max(1, room.nights - 1) })}
                  disabled={disabled || room.nights <= 1}
                >
                  <Minus className="h-3 w-3" />
                </Button>
                <Input
                  type="number"
                  inputMode="numeric"
                  value={room.nights}
                  onChange={e => onUpdate({ nights: Math.max(1, Math.min(10, parseInt(e.target.value) || 1)) })}
                  className="w-10 text-center h-7 font-bold text-sm p-0"
                  min={1}
                  max={10}
                  disabled={disabled}
                />
                <Button
                  variant="outline"
                  size="icon"
                  className="h-7 w-7 rounded-full"
                  onClick={() => onUpdate({ nights: Math.min(10, room.nights + 1) })}
                  disabled={disabled || room.nights >= 10}
                >
                  <Plus className="h-3 w-3" />
                </Button>
              </div>
          </div>

            {/* Hotel */}
            <div className="col-span-2 space-y-1">
              <Label className="text-xs text-muted-foreground">Hotel</Label>
              <Select 
                value={room.hotel} 
          onValueChange={(v: MoveInHotel) => {
                  const newRates = MOVE_IN_HOTEL_RATES[v];
                  onUpdate({ 
                    hotel: v,
                    extraChildren: newRates.allowsChildren ? room.extraChildren : 0,
                    infants: newRates.allowsInfants ? room.infants : 0,
                    teens: newRates.allowsTeens ? room.teens : 0
                  });
                }}
                disabled={disabled}
              >
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="XCARET_MEXICO">
                    <span className="text-pink-700">México • ${room.isSingleOccupancy ? '332.97' : '443.96'}</span>
                  </SelectItem>
                  <SelectItem value="XCARET_ARTE">
                    <span className="text-blue-700">Arte • ${room.isSingleOccupancy ? '410.70' : '547.60'}</span>
                  </SelectItem>
                  <SelectItem value="CASA_DE_LA_PLAYA">
                    <span className="text-amber-700">CDLP • $1,743.95</span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Toggle Ocupación Sencilla/Doble */}
          <div className="flex items-center gap-3 p-2 bg-white/60 rounded-lg border">
            <Label className="text-xs text-muted-foreground">Ocupación:</Label>
            <div className="flex gap-1">
              <Button
                type="button"
                variant={!room.isSingleOccupancy ? "default" : "outline"}
                size="sm"
                className={`h-7 text-xs px-3 ${!room.isSingleOccupancy ? 'bg-primary text-primary-foreground' : ''}`}
                onClick={() => onUpdate({ isSingleOccupancy: false })}
                disabled={disabled}
              >
                Doble (2 pax)
              </Button>
              <Button
                type="button"
                variant={room.isSingleOccupancy ? "default" : "outline"}
                size="sm"
                className={`h-7 text-xs px-3 ${room.isSingleOccupancy ? 'bg-amber-500 text-white hover:bg-amber-600' : ''}`}
                onClick={() => onUpdate({ isSingleOccupancy: true })}
                disabled={disabled}
              >
                Sencilla (1 pax)
              </Button>
            </div>
            <span className="text-xs text-muted-foreground ml-auto">
              ${room.isSingleOccupancy 
                ? hotelRates.baseSingleOccupancy.toFixed(2) 
                : hotelRates.baseDoubleOccupancy.toFixed(2)}/noche
            </span>
          </div>

          {/* Personas Extra - Grid adaptativo según hotel */}
          <div className={`grid gap-2 ${room.hotel === 'XCARET_MEXICO' ? 'grid-cols-3' : 'grid-cols-3'}`}>
            {/* Adultos Extra */}
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground flex items-center gap-1">
                <Users className="h-3 w-3" />
                Adultos
              </Label>
              <div className="flex items-center gap-1 justify-center bg-white/70 rounded p-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => onUpdate({ extraAdults: Math.max(0, room.extraAdults - 1) })}
                  disabled={disabled || room.extraAdults <= 0}
                >
                  <Minus className="h-3 w-3" />
                </Button>
                <span className="w-6 text-center font-bold text-sm">{room.extraAdults}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => onUpdate({ extraAdults: Math.min(4, room.extraAdults + 1) })}
                  disabled={disabled || room.extraAdults >= 4}
                >
                  <Plus className="h-3 w-3" />
                </Button>
              </div>
              <p className="text-[10px] text-muted-foreground text-center">
                +${hotelRates.extraAdultCost.toFixed(0)}/n
              </p>
            </div>

            {/* Columna 2: Niños 6-17 (México) o Jóvenes 16+ (Arte/CDLP) */}
            {room.hotel === 'XCARET_MEXICO' ? (
              // Niños 6-17 para México
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground flex items-center gap-1">
                  <Baby className="h-3 w-3" />
                  Niños
                </Label>
                <div className="flex items-center gap-1 justify-center bg-white/70 rounded p-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => onUpdate({ extraChildren: Math.max(0, room.extraChildren - 1) })}
                    disabled={disabled || room.extraChildren <= 0}
                  >
                    <Minus className="h-3 w-3" />
                  </Button>
                  <span className="w-6 text-center font-bold text-sm">{room.extraChildren}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => onUpdate({ extraChildren: Math.min(4, room.extraChildren + 1) })}
                    disabled={disabled || room.extraChildren >= 4}
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
                <p className="text-[10px] text-muted-foreground text-center">6-17 años</p>
              </div>
            ) : (
              // Jóvenes 16+ para Arte y CDLP
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  Jóvenes
                </Label>
                <div className="flex items-center gap-1 justify-center bg-white/70 rounded p-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => onUpdate({ teens: Math.max(0, (room.teens || 0) - 1) })}
                    disabled={disabled || (room.teens || 0) <= 0}
                  >
                    <Minus className="h-3 w-3" />
                  </Button>
                  <span className="w-6 text-center font-bold text-sm">{room.teens || 0}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => onUpdate({ teens: Math.min(4, (room.teens || 0) + 1) })}
                    disabled={disabled || (room.teens || 0) >= 4}
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
                <p className="text-[10px] text-muted-foreground text-center">16+ años</p>
              </div>
            )}

            {/* Columna 3: Infantes (México) o vacío (Arte/CDLP) */}
            {room.hotel === 'XCARET_MEXICO' ? (
              // Infantes 0-5 para México
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground flex items-center gap-1">
                  <Heart className="h-3 w-3" />
                  Infantes
                </Label>
                <div className="flex items-center gap-1 justify-center bg-white/70 rounded p-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => onUpdate({ infants: Math.max(0, room.infants - 1) })}
                    disabled={disabled || room.infants <= 0}
                  >
                    <Minus className="h-3 w-3" />
                  </Button>
                  <span className="w-6 text-center font-bold text-sm">{room.infants}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => onUpdate({ infants: Math.min(4, room.infants + 1) })}
                    disabled={disabled || room.infants >= 4}
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
                <p className="text-[10px] text-muted-foreground text-center">0-5 gratis</p>
              </div>
            ) : (
              // Placeholder vacío para Arte/CDLP (solo 16+)
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground/50 flex items-center gap-1">
                  <Heart className="h-3 w-3" />
                  Menores
                </Label>
                <div className="flex items-center justify-center bg-muted/20 rounded p-1 opacity-50 h-8">
                  <span className="text-xs text-muted-foreground">N/A</span>
                </div>
                <p className="text-[10px] text-muted-foreground/50 text-center">Solo 16+</p>
              </div>
            )}
          </div>

          {/* Desglose de tarifa */}
          <div className="text-xs text-muted-foreground flex justify-between border-t pt-2">
            <span>Tarifa/noche: ${dailyRate.toFixed(2)}</span>
            <span className="font-medium">{room.nights} noches = ${totalCost.toFixed(2)}</span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default FreeRoomsConfigurator;
