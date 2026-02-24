import { Card, CardContent } from '@/components/ui/card';
import { XCARET_EXPERIENCE_OPTIONS } from '@/types/survey';

interface SurveySlide2Props {
  survey: any; // TODO: Type properly
}

export const SurveySlide2 = ({ survey }: SurveySlide2Props) => {
  const { state, updateFormData } = survey;
  const { formData } = state;

  const handleFirstTimeSelect = (isFirstTime: boolean) => {
    updateFormData({ primeraVezRivieraMaya: isFirstTime });
  };

  const handleXcaretExperienceSelect = (experience: string) => {
    updateFormData({ experienciaXcaret: experience });
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-[hsl(var(--mdc-secondary))] mb-2">
          Conociendo su experiencia
        </h1>
        <p className="text-[hsl(var(--survey-text-secondary))] text-lg">
          Ayúdanos a entender mejor su relación con el destino
        </p>
      </div>

      {/* Primera vez en Riviera Maya */}
      <Card>
        <CardContent className="p-6">
          <h3 className="text-xl font-semibold text-[hsl(var(--mdc-secondary))] mb-4 border-l-4 border-[hsl(var(--mdc-primary))] pl-4">
            ¿Es su primera vez en la Riviera Maya?
          </h3>
          
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => handleFirstTimeSelect(true)}
              className={`
                py-4 px-8 rounded-full border-2 transition-all duration-200 text-lg font-medium min-w-[120px]
                ${formData.primeraVezRivieraMaya === true
                  ? 'bg-[hsl(var(--mdc-primary))] border-[hsl(var(--mdc-primary))] text-white'
                  : 'bg-[hsl(var(--survey-chip))] border-[hsl(var(--survey-border))] text-[hsl(var(--survey-text-primary))] hover:bg-[hsl(var(--survey-chip-hover))] hover:border-[hsl(var(--mdc-primary))]'
                }
              `}
            >
              Sí
            </button>
            <button
              onClick={() => handleFirstTimeSelect(false)}
              className={`
                py-4 px-8 rounded-full border-2 transition-all duration-200 text-lg font-medium min-w-[120px]
                ${formData.primeraVezRivieraMaya === false
                  ? 'bg-[hsl(var(--mdc-primary))] border-[hsl(var(--mdc-primary))] text-white'
                  : 'bg-[hsl(var(--survey-chip))] border-[hsl(var(--survey-border))] text-[hsl(var(--survey-text-primary))] hover:bg-[hsl(var(--survey-chip-hover))] hover:border-[hsl(var(--mdc-primary))]'
                }
              `}
            >
              No
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Experiencia con Xcaret */}
      <Card>
        <CardContent className="p-6">
          <h3 className="text-xl font-semibold text-[hsl(var(--mdc-secondary))] mb-4 border-l-4 border-[hsl(var(--mdc-primary))] pl-4">
            ¿Han visitado antes los parques o se han hospedado en los hoteles de Grupo Xcaret?
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {XCARET_EXPERIENCE_OPTIONS.map((option) => (
              <button
                key={option}
                onClick={() => handleXcaretExperienceSelect(option)}
                className={`
                  py-4 px-6 rounded-lg border-2 transition-all duration-200 text-base font-medium
                  ${formData.experienciaXcaret === option
                    ? 'bg-[hsl(var(--mdc-primary))] border-[hsl(var(--mdc-primary))] text-white'
                    : 'bg-[hsl(var(--survey-chip))] border-[hsl(var(--survey-border))] text-[hsl(var(--survey-text-primary))] hover:bg-[hsl(var(--survey-chip-hover))] hover:border-[hsl(var(--mdc-primary))]'
                  }
                `}
              >
                {option}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Información contextual */}
      <div className="bg-gradient-to-r from-[hsl(var(--mdc-primary))]/5 to-[hsl(var(--mdc-secondary))]/5 rounded-lg p-6 border border-[hsl(var(--mdc-primary))]/20">
        <p className="text-[hsl(var(--survey-text-secondary))] text-center italic">
          Esta información nos ayuda a personalizar nuestra conversación según su nivel de familiaridad con nuestros servicios.
        </p>
      </div>
    </div>
  );
};