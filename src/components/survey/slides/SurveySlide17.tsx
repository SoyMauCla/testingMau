import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { PROGRAM_USAGE } from '@/types/survey';

interface SurveySlide17Props {
  survey: any;
}

export const SurveySlide17 = ({ survey }: SurveySlide17Props) => {
  const { state, updateFormData } = survey;
  const { formData } = state;

  const handleUsageToggle = (usage: string, checked: boolean) => {
    let updatedUsage;
    if (checked) {
      updatedUsage = [...(formData.usoPrograma || []), usage];
    } else {
      updatedUsage = (formData.usoPrograma || []).filter(u => u !== usage);
    }
    updateFormData({ usoPrograma: updatedUsage });
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-[hsl(var(--mdc-secondary))] mb-2">
          ¿Cómo se ven usando el programa?
        </h1>
        <p className="text-[hsl(var(--survey-text-secondary))] text-lg">
          Entender su visión nos ayuda a mostrar el valor perfecto para ustedes
        </p>
      </div>

      <Card>
        <CardContent className="p-8">
          <h3 className="text-xl font-semibold text-[hsl(var(--mdc-secondary))] mb-8 border-l-4 border-[hsl(var(--mdc-primary))] pl-4">
            Seleccione todas las opciones que les interesan
          </h3>
          
          <div className="space-y-6">
            {PROGRAM_USAGE.map((usage) => (
              <div key={usage} className="flex items-start space-x-4 p-6 rounded-lg border border-[hsl(var(--survey-border))] hover:bg-[hsl(var(--survey-chip))]/30 transition-colors">
                <Checkbox
                  id={usage}
                  checked={(formData.usoPrograma || []).includes(usage)}
                  onCheckedChange={(checked) => handleUsageToggle(usage, checked as boolean)}
                  className="mt-1"
                />
                <div className="flex-1">
                  <Label
                    htmlFor={usage}
                    className="text-[hsl(var(--survey-text-primary))] font-medium text-lg leading-relaxed cursor-pointer block"
                  >
                    {usage}
                  </Label>
                  <p className="text-[hsl(var(--survey-text-secondary))] mt-2 text-sm">
                    {usage === 'Viajar por el mundo' && 'Acceso a más de 900,000 hoteles internacionalmente'}
                    {usage === 'Viajar por México' && 'Descubrir la riqueza de destinos nacionales con tarifas preferenciales'}
                    {usage === 'Regresar a Xcaret' && 'Disfrutar de sus parques y hoteles favoritos una y otra vez'}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {formData.usoPrograma && formData.usoPrograma.length > 0 && (
            <div className="mt-8 p-6 bg-gradient-to-r from-[hsl(var(--mdc-primary))]/10 to-[hsl(var(--mdc-secondary))]/10 rounded-lg border border-[hsl(var(--mdc-primary))]/30">
              <h4 className="font-semibold text-[hsl(var(--mdc-secondary))] mb-3">
                Su visión del programa incluye:
              </h4>
              <ul className="space-y-2">
                {formData.usoPrograma.map((usage, index) => (
                  <li key={index} className="text-[hsl(var(--survey-text-primary))] flex items-center">
                    <span className="w-2 h-2 bg-[hsl(var(--mdc-primary))] rounded-full mr-3"></span>
                    {usage}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="bg-gradient-to-r from-[hsl(var(--mdc-primary))]/5 to-[hsl(var(--mdc-secondary))]/5 rounded-lg p-6 border border-[hsl(var(--mdc-primary))]/20">
        <p className="text-[hsl(var(--survey-text-secondary))] text-center italic">
          Su visión nos permite demostrar exactamente cómo el programa se adapta a sus sueños de viaje.
        </p>
      </div>
    </div>
  );
};