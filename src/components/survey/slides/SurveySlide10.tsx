import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { VALUED_FEATURES } from '@/types/survey';

interface SurveySlide10Props {
  survey: any;
}

export const SurveySlide10 = ({ survey }: SurveySlide10Props) => {
  const { state, updateFormData } = survey;
  const { formData } = state;

  const handleFeatureToggle = (feature: string, checked: boolean) => {
    let updatedFeatures;
    if (checked) {
      updatedFeatures = [...formData.valoran, feature];
    } else {
      updatedFeatures = formData.valoran.filter(f => f !== feature);
    }
    updateFormData({ valoran: updatedFeatures });
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-[hsl(var(--mdc-secondary))] mb-2">
          Lo que más valoran
        </h1>
        <p className="text-[hsl(var(--survey-text-secondary))] text-lg">
          Conocer sus prioridades nos permite destacar los beneficios más relevantes
        </p>
      </div>

      <Card>
        <CardContent className="p-6">
          <h3 className="text-xl font-semibold text-[hsl(var(--mdc-secondary))] mb-6 border-l-4 border-[hsl(var(--mdc-primary))] pl-4">
            Seleccione las características que más valoran
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {VALUED_FEATURES.map((feature) => (
              <div key={feature} className="flex items-start space-x-3 p-4 rounded-lg hover:bg-[hsl(var(--survey-chip))]/30 transition-colors">
                <Checkbox
                  id={feature}
                  checked={formData.valoran.includes(feature)}
                  onCheckedChange={(checked) => handleFeatureToggle(feature, checked as boolean)}
                  className="mt-1"
                />
                <Label
                  htmlFor={feature}
                  className="text-[hsl(var(--survey-text-primary))] font-medium text-base leading-relaxed cursor-pointer"
                >
                  {feature}
                </Label>
              </div>
            ))}
          </div>

          {formData.valoran.length > 0 && (
            <div className="mt-6 p-4 bg-gradient-to-r from-[hsl(var(--mdc-primary))]/10 to-[hsl(var(--mdc-secondary))]/10 rounded-lg border border-[hsl(var(--mdc-primary))]/30">
              <h4 className="font-semibold text-[hsl(var(--mdc-secondary))] mb-2">
                Has seleccionado {formData.valoran.length} característica{formData.valoran.length !== 1 ? 's' : ''}:
              </h4>
              <ul className="text-[hsl(var(--survey-text-primary))] text-sm space-y-1">
                {formData.valoran.map((feature, index) => (
                  <li key={index} className="flex items-start">
                    <span className="w-2 h-2 bg-[hsl(var(--mdc-primary))] rounded-full mr-2 mt-2 flex-shrink-0"></span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="bg-gradient-to-r from-[hsl(var(--mdc-primary))]/5 to-[hsl(var(--mdc-secondary))]/5 rounded-lg p-6 border border-[hsl(var(--mdc-primary))]/20">
        <p className="text-[hsl(var(--survey-text-secondary))] text-center italic">
          Sus preferencias nos permiten enfocar la conversación en los beneficios que realmente les importan.
        </p>
      </div>
    </div>
  );
};