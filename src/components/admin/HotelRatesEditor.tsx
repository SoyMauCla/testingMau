import { useState } from 'react';
import { X, Save, Loader2, Hotel } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useHotelRatesConfig } from '@/hooks/useHotelRatesConfig';
import { toast } from 'sonner';
import type { MoveInHotel } from '@/types/incentives';

interface HotelRatesEditorProps {
  onClose: () => void;
}

export const HotelRatesEditor = ({ onClose }: HotelRatesEditorProps) => {
  const { rows, isLoading, error, updateRate } = useHotelRatesConfig();
  const [editValues, setEditValues] = useState<Record<string, string>>({});
  const [savingHotel, setSavingHotel] = useState<string | null>(null);

  const handleEdit = (hotelId: string, field: string, value: string) => {
    setEditValues((prev) => ({
      ...prev,
      [`${hotelId}-${field}`]: value,
    }));
  };

  const handleSave = async (hotelId: MoveInHotel) => {
    setSavingHotel(hotelId);
    try {
      const updates: Record<string, unknown> = {};
      
      Object.entries(editValues).forEach(([key, value]) => {
        if (key.startsWith(hotelId)) {
          const field = key.replace(`${hotelId}-`, '');
          if (['base_double', 'base_single', 'extra_adult', 'extra_child'].includes(field)) {
            updates[field] = parseFloat(value);
          }
        }
      });

      if (Object.keys(updates).length > 0) {
        await updateRate(hotelId, updates);
        toast.success('Tarifas actualizadas correctamente');
        setEditValues((prev) => {
          const copy = { ...prev };
          Object.keys(copy).forEach((key) => {
            if (key.startsWith(hotelId)) delete copy[key];
          });
          return copy;
        });
      }
    } catch (err) {
      toast.error('Error al actualizar las tarifas');
    } finally {
      setSavingHotel(null);
    }
  };

  const getValue = (hotelId: string, field: string, defaultValue: number) => {
    const key = `${hotelId}-${field}`;
    return editValues[key] !== undefined ? editValues[key] : String(defaultValue);
  };

  const hasChanges = (hotelId: string) => {
    return Object.keys(editValues).some((key) => key.startsWith(hotelId));
  };

  if (isLoading) {
    return (
      <Card className="bg-white border-gray-200 shadow-lg">
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-gray-500" />
          <span className="ml-2 text-gray-500">Cargando tarifas...</span>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="bg-white border-red-300 shadow-lg">
        <CardContent className="py-4">
          <p className="text-red-600">{error}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white border-gray-200 shadow-lg">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg text-slate-800">Tarifas de Hoteles Move In</CardTitle>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {rows.map((hotel) => (
            <div
              key={hotel.hotel_id}
              className="bg-gray-50 border border-gray-100 rounded-lg p-4 space-y-3"
            >
              <div className="flex items-center gap-2 mb-3">
                <Hotel className="h-5 w-5 text-blue-500" />
                <h3 className="font-medium text-slate-800">{hotel.label}</h3>
              </div>

              <div className="space-y-2">
                <div>
                  <label className="text-xs text-blue-600">Base Doble (2 pax)</label>
                  <div className="flex items-center gap-1">
                    <span className="text-gray-500 text-sm">$</span>
                    <Input
                      type="number"
                      step="0.01"
                      value={getValue(hotel.hotel_id, 'base_double', hotel.base_double)}
                      onChange={(e) => handleEdit(hotel.hotel_id, 'base_double', e.target.value)}
                      className="h-8 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs text-blue-600">Base Sencilla (1 pax)</label>
                  <div className="flex items-center gap-1">
                    <span className="text-gray-500 text-sm">$</span>
                    <Input
                      type="number"
                      step="0.01"
                      value={getValue(hotel.hotel_id, 'base_single', hotel.base_single)}
                      onChange={(e) => handleEdit(hotel.hotel_id, 'base_single', e.target.value)}
                      className="h-8 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs text-blue-600">Adulto Extra/noche</label>
                  <div className="flex items-center gap-1">
                    <span className="text-gray-500 text-sm">$</span>
                    <Input
                      type="number"
                      step="0.01"
                      value={getValue(hotel.hotel_id, 'extra_adult', hotel.extra_adult)}
                      onChange={(e) => handleEdit(hotel.hotel_id, 'extra_adult', e.target.value)}
                      className="h-8 text-sm"
                    />
                  </div>
                </div>

                {hotel.allows_children && (
                  <div>
                    <label className="text-xs text-blue-600">Niño 6-17/noche</label>
                    <div className="flex items-center gap-1">
                      <span className="text-gray-500 text-sm">$</span>
                      <Input
                        type="number"
                        step="0.01"
                        value={getValue(hotel.hotel_id, 'extra_child', hotel.extra_child)}
                        onChange={(e) => handleEdit(hotel.hotel_id, 'extra_child', e.target.value)}
                        className="h-8 text-sm"
                      />
                    </div>
                  </div>
                )}
              </div>

              {hasChanges(hotel.hotel_id) && (
                <Button
                  size="sm"
                  onClick={() => handleSave(hotel.hotel_id as MoveInHotel)}
                  disabled={savingHotel === hotel.hotel_id}
                  className="w-full mt-2"
                >
                  {savingHotel === hotel.hotel_id ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Save className="h-4 w-4 mr-2" />
                  )}
                  Guardar Cambios
                </Button>
              )}

              <div className="text-xs text-gray-500 mt-2">
                {hotel.allows_children ? '✓ Permite niños' : '✗ Solo 16+'}
                {hotel.allows_infants && ' • ✓ Infantes gratis'}
              </div>
            </div>
          ))}
        </div>

        <p className="text-xs text-gray-500 mt-4">
          Todas las tarifas son en USD por noche.
        </p>
      </CardContent>
    </Card>
  );
};
