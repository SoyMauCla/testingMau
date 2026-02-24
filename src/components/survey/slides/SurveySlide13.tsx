import { Card, CardContent } from '@/components/ui/card';

interface SurveySlide13Props {
  survey: any;
}

export const SurveySlide13 = ({ survey }: SurveySlide13Props) => {
  const { state, updateFormData } = survey;
  const { formData } = state;

  const handleResultSelect = (result: string) => {
    updateFormData({ resultadoPresentacion: result });
  };

  const resultOptions = [
    'Nos unimos y actualmente somos socios',
    'Nos gustó, pero decidimos no unirnos en ese momento',
    'No nos convenció la propuesta'
  ];

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-[hsl(var(--mdc-secondary))] mb-2">
          Su experiencia anterior
        </h1>
        <p className="text-[hsl(var(--survey-text-secondary))] text-lg">
          Gracias por compartirlo. Para entender mejor su perspectiva...
        </p>
      </div>

      <Card>
        <CardContent className="p-6">
          <h3 className="text-xl font-semibold text-[hsl(var(--mdc-secondary))] mb-6 border-l-4 border-[hsl(var(--mdc-primary))] pl-4">
            ¿Cuál fue el resultado de esa presentación?
          </h3>
          
          <div className="space-y-4">
            {resultOptions.map((option) => (
              <button
                key={option}
                onClick={() => handleResultSelect(option)}
                className={`
                  w-full py-6 px-6 rounded-lg border-2 transition-all duration-200 text-left
                  ${formData.resultadoPresentacion === option
                    ? 'bg-[hsl(var(--mdc-primary))] border-[hsl(var(--mdc-primary))] text-white'
                    : 'bg-[hsl(var(--survey-chip))] border-[hsl(var(--survey-border))] text-[hsl(var(--survey-text-primary))] hover:bg-[hsl(var(--survey-chip-hover))] hover:border-[hsl(var(--mdc-primary))]'
                  }
                `}
              >
                <span className="text-base font-medium">{option}</span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="bg-gradient-to-r from-[hsl(var(--mdc-primary))]/5 to-[hsl(var(--mdc-secondary))]/5 rounded-lg p-6 border border-[hsl(var(--mdc-primary))]/20">
        <p className="text-[hsl(var(--survey-text-secondary))] text-center italic">
          Su experiencia previa nos permite adaptar nuestra presentación para abordar sus intereses específicos.
        </p>
      </div>
    </div>
  );
};