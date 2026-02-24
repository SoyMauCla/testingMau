import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface SurveySlide14Props {
  survey: any;
}

export const SurveySlide14 = ({ survey }: SurveySlide14Props) => {
  const { state, updateFormData } = survey;
  const { formData } = state;

  const handleCommitmentChange = (commitment: string) => {
    const currentCommitments = formData.compromiso || [];
    const updated = currentCommitments.includes(commitment)
      ? currentCommitments.filter(c => c !== commitment)
      : [...currentCommitments, commitment];
    updateFormData({ compromiso: updated });
  };

  const commitmentOptions = [
    'Asistir a una presentación de 90 minutos',
    'Completar un tour de las instalaciones',
    'Reunirme con un asesor de ventas',
    'Considerar seriamente la propuesta',
    'Tomar una decisión el mismo día',
    'Ningún compromiso específico'
  ];

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-[hsl(var(--mdc-secondary))] mb-2">
          Compromiso de participación
        </h1>
        <p className="text-[hsl(var(--survey-text-secondary))] text-lg">
          ¿Qué estarían dispuestos a comprometerse durante la presentación?
        </p>
      </div>

      <Card>
        <CardContent className="p-8">
          <h3 className="text-xl font-semibold text-[hsl(var(--mdc-secondary))] mb-8 border-l-4 border-[hsl(var(--mdc-primary))] pl-4">
            Seleccione todos los que apliquen
          </h3>
          
          <div className="grid gap-4">
            {commitmentOptions.map((option) => (
              <Button
                key={option}
                variant="outline"
                onClick={() => handleCommitmentChange(option)}
                className={`p-4 h-auto text-left justify-start border-2 transition-all duration-200 ${
                  formData.compromiso?.includes(option)
                    ? 'bg-[hsl(var(--mdc-primary))] border-[hsl(var(--mdc-primary))] text-white hover:bg-[hsl(var(--mdc-primary))]/90'
                    : 'bg-white border-[hsl(var(--survey-border))] text-[hsl(var(--survey-text-primary))] hover:border-[hsl(var(--mdc-primary))] hover:bg-[hsl(var(--mdc-primary))]/5'
                }`}
              >
                <div>
                  <p className="font-medium">{option}</p>
                </div>
              </Button>
            ))}
          </div>

          {formData.compromiso && formData.compromiso.length > 0 && (
            <div className="mt-8 p-6 bg-gradient-to-r from-[hsl(var(--mdc-primary))]/10 to-[hsl(var(--mdc-secondary))]/10 rounded-lg border border-[hsl(var(--mdc-primary))]/30">
              <h4 className="font-semibold text-[hsl(var(--mdc-secondary))] mb-3">
                Compromisos seleccionados:
              </h4>
              <ul className="space-y-2">
                {formData.compromiso.map((commitment, index) => (
                  <li key={index} className="text-[hsl(var(--survey-text-primary))] flex items-center">
                    <span className="w-2 h-2 bg-[hsl(var(--mdc-primary))] rounded-full mr-3"></span>
                    {commitment}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};