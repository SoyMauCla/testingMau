import { Card, CardContent } from '@/components/ui/card';
import { PLANNING_METHOD_OPTIONS } from '@/types/survey';

interface SurveySlide3Props {
  survey: any;
}

export const SurveySlide3 = ({ survey }: SurveySlide3Props) => {
  const { state, updateFormData } = survey;
  const { formData } = state;

  const handlePlanningMethodSelect = (method: string) => {
    updateFormData({ planificacionVacaciones: method });
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-[hsl(var(--mdc-secondary))] mb-2">
          Planificación de vacaciones
        </h1>
        <p className="text-[hsl(var(--survey-text-secondary))] text-lg">
          Conocer su estilo nos ayuda a brindarle mejor servicio
        </p>
      </div>

      <Card>
        <CardContent className="p-6">
          <h3 className="text-xl font-semibold text-[hsl(var(--mdc-secondary))] mb-6 border-l-4 border-[hsl(var(--mdc-primary))] pl-4">
            ¿Cómo suelen planificar sus vacaciones?
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PLANNING_METHOD_OPTIONS.map((option) => (
              <button
                key={option}
                onClick={() => handlePlanningMethodSelect(option)}
                className={`
                  py-6 px-6 rounded-lg border-2 transition-all duration-200 text-base font-medium
                  ${formData.planificacionVacaciones === option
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

      <div className="bg-gradient-to-r from-[hsl(var(--mdc-primary))]/5 to-[hsl(var(--mdc-secondary))]/5 rounded-lg p-6 border border-[hsl(var(--mdc-primary))]/20">
        <p className="text-[hsl(var(--survey-text-secondary))] text-center italic">
          Su método de planificación nos ayuda a adaptar nuestra propuesta a su forma de organizar viajes.
        </p>
      </div>
    </div>
  );
};