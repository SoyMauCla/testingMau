import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface SurveySlide7Props {
  survey: any;
}

export const SurveySlide7 = ({ survey }: SurveySlide7Props) => {
  const { state, updateFormData } = survey;
  const { formData } = state;

  const handleCostChange = (field: string, value: number) => {
    updateFormData({
      costosActuales: {
        ...formData.costosActuales,
        [field]: value
      }
    });
  };

  // Get suggested values from previous slides
  const suggestedNights = formData.estancia.noches || 0;
  const suggestedPersons = formData.integrantes.length || 0;

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-[hsl(var(--mdc-secondary))] mb-2">
          ¿Cuánto les cuesta hoy?
        </h1>
        <p className="text-[hsl(var(--survey-text-secondary))] text-lg">
          Entender su inversión actual nos ayuda a demostrar el valor de nuestro programa
        </p>
      </div>

      <Card>
        <CardContent className="p-6">
          <h3 className="text-xl font-semibold text-[hsl(var(--mdc-secondary))] mb-6 border-l-4 border-[hsl(var(--mdc-primary))] pl-4">
            Costos de sus vacaciones actuales
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <Label htmlFor="hotel-por-noche" className="text-[hsl(var(--survey-text-primary))] font-medium">
                Hotel por noche (USD)
              </Label>
              <Input
                id="hotel-por-noche"
                type="number"
                value={formData.costosActuales.hotelPorNoche || ''}
                onChange={(e) => handleCostChange('hotelPorNoche', Number(e.target.value))}
                placeholder=""
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="noches" className="text-[hsl(var(--survey-text-primary))] font-medium">
                Noches
                {suggestedNights > 0 && (
                  <span className="text-[hsl(var(--mdc-primary))] text-sm ml-2">
                    (Sugerido: {suggestedNights})
                  </span>
                )}
              </Label>
              <Input
                id="noches"
                type="number"
                value={formData.costosActuales.noches || ''}
                onChange={(e) => handleCostChange('noches', Number(e.target.value))}
                placeholder={suggestedNights > 0 ? suggestedNights.toString() : ''}
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="vuelos" className="text-[hsl(var(--survey-text-primary))] font-medium">
                Vuelos por persona (USD)
              </Label>
              <Input
                id="vuelos"
                type="number"
                value={formData.costosActuales.vuelosPorPersona || ''}
                onChange={(e) => handleCostChange('vuelosPorPersona', Number(e.target.value))}
                placeholder=""
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="personas" className="text-[hsl(var(--survey-text-primary))] font-medium">
                Personas
                {suggestedPersons > 0 && (
                  <span className="text-[hsl(var(--mdc-primary))] text-sm ml-2">
                    (Sugerido: {suggestedPersons})
                  </span>
                )}
              </Label>
              <Input
                id="personas"
                type="number"
                value={formData.costosActuales.personas || ''}
                onChange={(e) => handleCostChange('personas', Number(e.target.value))}
                placeholder={suggestedPersons > 0 ? suggestedPersons.toString() : ''}
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="parques" className="text-[hsl(var(--survey-text-primary))] font-medium">
                Parques/Tours por persona (USD)
              </Label>
              <Input
                id="parques"
                type="number"
                value={formData.costosActuales.parquesToursPorPersona || ''}
                onChange={(e) => handleCostChange('parquesToursPorPersona', Number(e.target.value))}
                placeholder=""
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="comidas" className="text-[hsl(var(--survey-text-primary))] font-medium">
                Comidas y extras (USD)
              </Label>
              <Input
                id="comidas"
                type="number"
                value={formData.costosActuales.comidasExtras || ''}
                onChange={(e) => handleCostChange('comidasExtras', Number(e.target.value))}
                placeholder=""
                className="mt-2"
              />
            </div>
          </div>

          {/* Calculate total if all fields are filled */}
          {formData.costosActuales.hotelPorNoche > 0 && 
           formData.costosActuales.noches > 0 && 
           formData.costosActuales.vuelosPorPersona > 0 && 
           formData.costosActuales.personas > 0 && (
            <div className="mt-8 p-4 bg-gradient-to-r from-[hsl(var(--mdc-primary))]/10 to-[hsl(var(--mdc-secondary))]/10 rounded-lg border border-[hsl(var(--mdc-primary))]/30">
              <h4 className="font-semibold text-[hsl(var(--mdc-secondary))] mb-2">Costo total estimado:</h4>
              <p className="text-2xl font-bold text-[hsl(var(--mdc-primary))]">
                ${(
                  (formData.costosActuales.hotelPorNoche * formData.costosActuales.noches) +
                  (formData.costosActuales.vuelosPorPersona * formData.costosActuales.personas) +
                  (formData.costosActuales.parquesToursPorPersona * formData.costosActuales.personas) +
                  formData.costosActuales.comidasExtras
                ).toLocaleString()} USD
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="bg-gradient-to-r from-[hsl(var(--mdc-primary))]/5 to-[hsl(var(--mdc-secondary))]/5 rounded-lg p-6 border border-[hsl(var(--mdc-primary))]/20">
        <p className="text-[hsl(var(--survey-text-secondary))] text-center italic">
          Esta información nos permite calcular exactamente cuánto pueden ahorrar con nuestro programa.
        </p>
      </div>
    </div>
  );
};