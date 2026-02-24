import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, X } from 'lucide-react';
import { WHEN_OPTIONS } from '@/types/survey';

interface SurveySlide8Props {
  survey: any;
}

export const SurveySlide8 = ({ survey }: SurveySlide8Props) => {
  const { state, addFuturePlan, updateFuturePlan, removeFuturePlan } = survey;
  const { formData } = state;

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-[hsl(var(--mdc-secondary))] mb-2">
          ¿A dónde planean ir?
        </h1>
        <p className="text-[hsl(var(--survey-text-secondary))] text-lg">
          Sus planes futuros nos ayudan a diseñar el programa perfecto para ustedes
        </p>
      </div>

      <Card>
        <CardContent className="p-6">
          <h3 className="text-xl font-semibold text-[hsl(var(--mdc-secondary))] mb-6 border-l-4 border-[hsl(var(--mdc-primary))] pl-4">
            Sus próximos destinos soñados
          </h3>
          
          <div className="space-y-6">
            {formData.planesDestinos.map((plan, index) => (
              <div key={plan.id} className="p-4 border border-[hsl(var(--survey-border))] rounded-lg bg-[hsl(var(--survey-chip))]/30">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-semibold text-[hsl(var(--mdc-secondary))]">
                    Plan {index + 1}
                  </h4>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => removeFuturePlan(plan.id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor={`destino-${plan.id}`} className="text-[hsl(var(--survey-text-primary))]">
                      Destino
                    </Label>
                    <Input
                      id={`destino-${plan.id}`}
                      value={plan.destino}
                      onChange={(e) => updateFuturePlan(plan.id, { destino: e.target.value })}
                      placeholder="Ej: Europa, Japón, Caribe"
                      className="mt-1"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor={`cuando-${plan.id}`} className="text-[hsl(var(--survey-text-primary))]">
                      ¿Cuándo?
                    </Label>
                    <Select
                      value={plan.cuando}
                      onValueChange={(value) => updateFuturePlan(plan.id, { cuando: value })}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Seleccionar período" />
                      </SelectTrigger>
                      <SelectContent>
                        {WHEN_OPTIONS.map((when) => (
                          <SelectItem key={when} value={when}>
                            {when}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor={`estimado-${plan.id}`} className="text-[hsl(var(--survey-text-primary))]">
                      Estimado vacacional (USD)
                    </Label>
                    <Input
                      id={`estimado-${plan.id}`}
                      type="number"
                      value={plan.estimado || ''}
                      onChange={(e) => updateFuturePlan(plan.id, { estimado: Number(e.target.value) })}
                      placeholder="0"
                      className="mt-1"
                    />
                  </div>
                </div>
              </div>
            ))}
            
            <Button
              onClick={addFuturePlan}
              variant="outline"
              className="w-full border-dashed border-2 border-[hsl(var(--mdc-primary))] text-[hsl(var(--mdc-primary))] hover:bg-[hsl(var(--mdc-primary))]/5"
            >
              <Plus className="h-4 w-4 mr-2" />
              Agregar otro destino
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="bg-gradient-to-r from-[hsl(var(--mdc-primary))]/5 to-[hsl(var(--mdc-secondary))]/5 rounded-lg p-6 border border-[hsl(var(--mdc-primary))]/20">
        <p className="text-[hsl(var(--survey-text-secondary))] text-center italic">
          Sus planes futuros nos permiten demostrar cómo nuestro programa hará realidad estos sueños con ahorros significativos.
        </p>
      </div>
    </div>
  );
};