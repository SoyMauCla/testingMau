import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface SurveySlide11Props {
  survey: any;
}

export const SurveySlide11 = ({ survey }: SurveySlide11Props) => {
  const { state, updateFormData } = survey;
  const { formData } = state;

  const handleBudgetChange = (value: string) => {
    const numericValue = value.replace(/[^\d]/g, ''); // Remove non-numeric characters
    updateFormData({ presupuestoAnual: numericValue ? Number(numericValue) : 0 });
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-[hsl(var(--mdc-secondary))] mb-2">
          Su zona de confort para sus viajes
        </h1>
        <p className="text-[hsl(var(--survey-text-secondary))] text-lg">
          ¿Cuál es el presupuesto anual que manejan cómodamente para vacaciones?
        </p>
      </div>

      <Card>
        <CardContent className="p-8">
          <h3 className="text-xl font-semibold text-[hsl(var(--mdc-secondary))] mb-8 border-l-4 border-[hsl(var(--mdc-primary))] pl-4">
            Presupuesto anual para vacaciones
          </h3>
          
          <div className="max-w-md mx-auto">
            <Label htmlFor="presupuesto-anual" className="text-[hsl(var(--survey-text-primary))] font-medium text-lg">
              Presupuesto anual (USD)
            </Label>
            <div className="relative mt-3">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[hsl(var(--survey-text-secondary))] text-lg">
                $
              </span>
              <Input
                id="presupuesto-anual"
                type="text"
                value={formData.presupuestoAnual || ''}
                onChange={(e) => handleBudgetChange(e.target.value)}
                placeholder="gasto vacacional"
                className="pl-8 text-lg h-14 text-center"
              />
            </div>
            <p className="text-[hsl(var(--survey-text-secondary))] text-sm mt-2 text-center">
              Incluya todos los gastos de viaje: hoteles, vuelos, comida, entretenimiento, etc.
            </p>
          </div>

          {formData.presupuestoAnual > 0 && (
            <div className="mt-8 p-6 bg-gradient-to-r from-[hsl(var(--mdc-primary))]/10 to-[hsl(var(--mdc-secondary))]/10 rounded-lg border border-[hsl(var(--mdc-primary))]/30">
              <h4 className="font-semibold text-[hsl(var(--mdc-secondary))] mb-3 text-center">
                Su presupuesto anual para vacaciones:
              </h4>
              <p className="text-3xl font-bold text-[hsl(var(--mdc-primary))] text-center">
                ${formData.presupuestoAnual.toLocaleString()} USD
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="bg-gradient-to-r from-[hsl(var(--mdc-primary))]/5 to-[hsl(var(--mdc-secondary))]/5 rounded-lg p-6 border border-[hsl(var(--mdc-primary))]/20">
        <p className="text-[hsl(var(--survey-text-secondary))] text-center italic">
          <span className="font-semibold">Información confidencial:</span> Este dato nos permite calcular exactamente cómo nuestro programa se ajusta a su presupuesto y los ahorros que puede generar.
        </p>
      </div>
    </div>
  );
};