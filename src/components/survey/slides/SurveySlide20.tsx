import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { COMMITMENT_OPTIONS } from '@/types/survey';

interface SurveySlide20Props {
  survey: any;
}

export const SurveySlide20 = ({ survey }: SurveySlide20Props) => {
  const { state, updateFormData } = survey;
  const { formData } = state;

  const handleCommitmentToggle = (commitment: string, checked: boolean) => {
    let updatedCommitments;
    if (checked) {
      updatedCommitments = [...formData.compromiso, commitment];
    } else {
      updatedCommitments = formData.compromiso.filter(c => c !== commitment);
    }
    updateFormData({ compromiso: updatedCommitments });
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-[hsl(var(--mdc-secondary))] mb-2">
          Una conversación honesta
        </h1>
        <p className="text-[hsl(var(--survey-text-secondary))] text-lg">
          Para que esto funcione para todos, necesitamos estar en la misma página
        </p>
      </div>

      <Card>
        <CardContent className="p-6">
          <h3 className="text-xl font-semibold text-[hsl(var(--mdc-secondary))] mb-6 border-l-4 border-[hsl(var(--mdc-primary))] pl-4">
            Para que esto funcione, tenemos que:
          </h3>
          
          <div className="space-y-6">
            {COMMITMENT_OPTIONS.map((commitment) => (
              <div key={commitment} className="flex items-start space-x-4 p-4 rounded-lg hover:bg-[hsl(var(--survey-chip))]/30 transition-colors">
                <Checkbox
                  id={commitment}
                  checked={formData.compromiso.includes(commitment)}
                  onCheckedChange={(checked) => handleCommitmentToggle(commitment, checked as boolean)}
                  className="mt-1"
                />
                <Label
                  htmlFor={commitment}
                  className="text-[hsl(var(--survey-text-primary))] font-medium text-lg leading-relaxed cursor-pointer"
                >
                  {commitment}
                </Label>
              </div>
            ))}
          </div>

          {formData.compromiso.length > 0 && (
            <div className="mt-6 p-4 bg-gradient-to-r from-[hsl(var(--mdc-primary))]/10 to-[hsl(var(--mdc-secondary))]/10 rounded-lg border border-[hsl(var(--mdc-primary))]/30">
              <h4 className="font-semibold text-[hsl(var(--mdc-secondary))] mb-2">
                Compromisos seleccionados:
              </h4>
              <ul className="text-[hsl(var(--survey-text-primary))] text-sm space-y-1">
                {formData.compromiso.map((commitment, index) => (
                  <li key={index} className="flex items-start">
                    <span className="w-2 h-2 bg-[hsl(var(--mdc-primary))] rounded-full mr-2 mt-2 flex-shrink-0"></span>
                    <span>{commitment}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="bg-gradient-to-r from-[hsl(var(--mdc-primary))]/5 to-[hsl(var(--mdc-secondary))]/5 rounded-lg p-6 border border-[hsl(var(--mdc-primary))]/20">
        <p className="text-[hsl(var(--survey-text-secondary))] text-center italic">
          Estos compromisos aseguran que tanto ustedes como nosotros invirtamos nuestro tiempo de manera productiva.
        </p>
      </div>
    </div>
  );
};