import { Card, CardContent } from '@/components/ui/card';
import { FREQUENCY_OPTIONS } from '@/types/survey';

interface SurveySlide5Props {
  survey: any;
}

export const SurveySlide5 = ({ survey }: SurveySlide5Props) => {
  const { state, updateFormData } = survey;
  const { formData } = state;

  const handleFrequencySelect = (frequency: string) => {
    updateFormData({ frecuenciaEscapadas: frequency });
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-[hsl(var(--mdc-secondary))] mb-2">
          Frecuencia de viajes
        </h1>
        <p className="text-[hsl(var(--survey-text-secondary))] text-lg">
          Entender sus hábitos de viaje nos ayuda a crear la propuesta perfecta
        </p>
      </div>

      <Card>
        <CardContent className="p-6">
          <h3 className="text-xl font-semibold text-[hsl(var(--mdc-secondary))] mb-6 border-l-4 border-[hsl(var(--mdc-primary))] pl-4">
            ¿Con qué frecuencia se dan una escapada al año?
          </h3>
          
          <div className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-9 gap-3">
            {FREQUENCY_OPTIONS.map((frequency) => (
              <button
                key={frequency}
                onClick={() => handleFrequencySelect(frequency)}
                className={`
                  py-4 px-4 rounded-lg border-2 transition-all duration-200 text-lg font-semibold
                  ${formData.frecuenciaEscapadas === frequency
                    ? 'bg-[hsl(var(--mdc-primary))] border-[hsl(var(--mdc-primary))] text-white'
                    : 'bg-[hsl(var(--survey-chip))] border-[hsl(var(--survey-border))] text-[hsl(var(--survey-text-primary))] hover:bg-[hsl(var(--survey-chip-hover))] hover:border-[hsl(var(--mdc-primary))]'
                  }
                `}
              >
                {frequency}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="bg-gradient-to-r from-[hsl(var(--mdc-primary))]/5 to-[hsl(var(--mdc-secondary))]/5 rounded-lg p-6 border border-[hsl(var(--mdc-primary))]/20">
        <p className="text-[hsl(var(--survey-text-secondary))] text-center italic">
          Su frecuencia de viajes nos permite calcular el valor que nuestro programa puede ofrecerles.
        </p>
      </div>
    </div>
  );
};