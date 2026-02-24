import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, X } from 'lucide-react';
import { YEAR_OPTIONS } from '@/types/survey';

interface SurveySlide6Props {
  survey: any;
}

export const SurveySlide6 = ({ survey }: SurveySlide6Props) => {
  const { state, addPreviousTrip, updatePreviousTrip, removePreviousTrip } = survey;
  const { formData } = state;

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-[hsl(var(--mdc-secondary))] mb-2">
          Sus aventuras más recientes
        </h1>
        <p className="text-[hsl(var(--survey-text-secondary))] text-lg">
          Conocer sus experiencias pasadas nos ayuda a entender sus preferencias
        </p>
      </div>

      <Card>
        <CardContent className="p-6">
          <h3 className="text-xl font-semibold text-[hsl(var(--mdc-secondary))] mb-6 border-l-4 border-[hsl(var(--mdc-primary))] pl-4">
            Cuéntenos sobre sus viajes recientes
          </h3>
          
          <div className="space-y-6">
            {formData.aventurasRecientes.map((trip, index) => (
              <div key={trip.id} className="p-4 border border-[hsl(var(--survey-border))] rounded-lg bg-[hsl(var(--survey-chip))]/30">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-semibold text-[hsl(var(--mdc-secondary))]">
                    Viaje {index + 1}
                  </h4>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => removePreviousTrip(trip.id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor={`destino-${trip.id}`} className="text-[hsl(var(--survey-text-primary))]">
                      Destino/Hotel
                    </Label>
                    <Input
                      id={`destino-${trip.id}`}
                      value={trip.destino}
                      onChange={(e) => updatePreviousTrip(trip.id, { destino: e.target.value })}
                      placeholder="Ej: Cancún, Hotel Xcaret"
                      className="mt-1"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor={`año-${trip.id}`} className="text-[hsl(var(--survey-text-primary))]">
                      Año
                    </Label>
                    <Select
                      value={trip.año}
                      onValueChange={(value) => updatePreviousTrip(trip.id, { año: value })}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Seleccionar año" />
                      </SelectTrigger>
                      <SelectContent>
                        {YEAR_OPTIONS.map((year) => (
                          <SelectItem key={year} value={year}>
                            {year}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor={`gasto-${trip.id}`} className="text-[hsl(var(--survey-text-primary))]">
                      Gasto estimado (USD)
                    </Label>
                    <Input
                      id={`gasto-${trip.id}`}
                      type="number"
                      value={trip.gastoEstimado || ''}
                      onChange={(e) => updatePreviousTrip(trip.id, { gastoEstimado: Number(e.target.value) })}
                      placeholder="0"
                      className="mt-1"
                    />
                  </div>
                </div>
              </div>
            ))}
            
            <Button
              onClick={addPreviousTrip}
              variant="outline"
              className="w-full border-dashed border-2 border-[hsl(var(--mdc-primary))] text-[hsl(var(--mdc-primary))] hover:bg-[hsl(var(--mdc-primary))]/5"
            >
              <Plus className="h-4 w-4 mr-2" />
              Agregar otro viaje
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="bg-gradient-to-r from-[hsl(var(--mdc-primary))]/5 to-[hsl(var(--mdc-secondary))]/5 rounded-lg p-6 border border-[hsl(var(--mdc-primary))]/20">
        <p className="text-[hsl(var(--survey-text-secondary))] text-center italic">
          Sus experiencias pasadas nos ayudan a demostrar cómo nuestro programa puede mejorar sus futuros viajes.
        </p>
      </div>
    </div>
  );
};