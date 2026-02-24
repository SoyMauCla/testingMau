import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { VACATION_MOTIVATIONS } from '@/types/survey';

interface SurveySlide9Props {
  survey: any;
}

export const SurveySlide9 = ({ survey }: SurveySlide9Props) => {
  const { state, updateFormData } = survey;
  const { formData } = state;

  const handleMotivationToggle = (motivation: string, checked: boolean) => {
    let updatedMotivations;
    if (checked) {
      updatedMotivations = [...formData.ilusionesVacaciones, motivation];
    } else {
      updatedMotivations = formData.ilusionesVacaciones.filter(m => m !== motivation);
    }
    updateFormData({ ilusionesVacaciones: updatedMotivations });
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-[hsl(var(--mdc-secondary))] mb-2">
          ¿Qué les ilusiona en las vacaciones?
        </h1>
        <p className="text-[hsl(var(--survey-text-secondary))] text-lg">
          Entender lo que más valoran nos ayuda a personalizar su experiencia
        </p>
      </div>

      <Card>
        <CardContent className="p-6">
          <h3 className="text-xl font-semibold text-[hsl(var(--mdc-secondary))] mb-6 border-l-4 border-[hsl(var(--mdc-primary))] pl-4">
            Seleccione todo lo que aplique
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {VACATION_MOTIVATIONS.map((motivation) => (
              <div key={motivation} className="flex items-start space-x-3 p-4 rounded-lg hover:bg-[hsl(var(--survey-chip))]/30 transition-colors">
                <Checkbox
                  id={motivation}
                  checked={formData.ilusionesVacaciones.includes(motivation)}
                  onCheckedChange={(checked) => handleMotivationToggle(motivation, checked as boolean)}
                  className="mt-1"
                />
                <Label
                  htmlFor={motivation}
                  className="text-[hsl(var(--survey-text-primary))] font-medium text-base leading-relaxed cursor-pointer"
                >
                  {motivation}
                </Label>
              </div>
            ))}
          </div>

          {formData.ilusionesVacaciones.length > 0 && (
            <div className="mt-6 p-4 bg-gradient-to-r from-[hsl(var(--mdc-primary))]/10 to-[hsl(var(--mdc-secondary))]/10 rounded-lg border border-[hsl(var(--mdc-primary))]/30">
              <h4 className="font-semibold text-[hsl(var(--mdc-secondary))] mb-2">
                Has seleccionado {formData.ilusionesVacaciones.length} motivacion{formData.ilusionesVacaciones.length !== 1 ? 'es' : ''}:
              </h4>
              <ul className="text-[hsl(var(--survey-text-primary))] text-sm">
                {formData.ilusionesVacaciones.map((motivation, index) => (
                  <li key={index} className="flex items-center">
                    <span className="w-2 h-2 bg-[hsl(var(--mdc-primary))] rounded-full mr-2"></span>
                    {motivation}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="bg-gradient-to-r from-[hsl(var(--mdc-primary))]/5 to-[hsl(var(--mdc-secondary))]/5 rounded-lg p-6 border border-[hsl(var(--mdc-primary))]/20">
        <p className="text-[hsl(var(--survey-text-secondary))] text-center italic">
          Sus motivaciones nos ayudan a diseñar experiencias que realmente conecten con lo que buscan en sus vacaciones.
        </p>
      </div>
    </div>
  );
};