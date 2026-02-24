import { Card, CardContent } from '@/components/ui/card';

interface SurveySlide4Props {
  survey: any;
}

export const SurveySlide4 = ({ survey }: SurveySlide4Props) => {
  const { state, updateFormData } = survey;
  const { formData } = state;

  const handleDecisionMakerSelect = (decisionMaker: string) => {
    updateFormData({ tomadorDecisiones: decisionMaker });
  };

  // Generate options dynamically from party members
  const decisionMakerOptions = formData.integrantes.map(member => member.nombre).filter(Boolean);

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-[hsl(var(--mdc-secondary))] mb-2">
          Toma de decisiones
        </h1>
        <p className="text-[hsl(var(--survey-text-secondary))] text-lg">
          Identificar al decisor principal nos ayuda a dirigir mejor la conversación
        </p>
      </div>

      <Card>
        <CardContent className="p-6">
          <h3 className="text-xl font-semibold text-[hsl(var(--mdc-secondary))] mb-6 border-l-4 border-[hsl(var(--mdc-primary))] pl-4">
            ¿Quién toma principalmente las decisiones sobre las vacaciones?
          </h3>
          
          {decisionMakerOptions.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {decisionMakerOptions.map((name) => (
                <button
                  key={name}
                  onClick={() => handleDecisionMakerSelect(name)}
                  className={`
                    py-6 px-6 rounded-lg border-2 transition-all duration-200 text-base font-medium
                    ${formData.tomadorDecisiones === name
                      ? 'bg-[hsl(var(--mdc-primary))] border-[hsl(var(--mdc-primary))] text-white'
                      : 'bg-[hsl(var(--survey-chip))] border-[hsl(var(--survey-border))] text-[hsl(var(--survey-text-primary))] hover:bg-[hsl(var(--survey-chip-hover))] hover:border-[hsl(var(--mdc-primary))]'
                    }
                  `}
                >
                  {name}
                </button>
              ))}
              <button
                onClick={() => handleDecisionMakerSelect('Ambos / Todos')}
                className={`
                  py-6 px-6 rounded-lg border-2 transition-all duration-200 text-base font-medium
                  ${formData.tomadorDecisiones === 'Ambos / Todos'
                    ? 'bg-[hsl(var(--mdc-primary))] border-[hsl(var(--mdc-primary))] text-white'
                    : 'bg-[hsl(var(--survey-chip))] border-[hsl(var(--survey-border))] text-[hsl(var(--survey-text-primary))] hover:bg-[hsl(var(--survey-chip-hover))] hover:border-[hsl(var(--mdc-primary))]'
                  }
                `}
              >
                Ambos / Todos
              </button>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-[hsl(var(--survey-text-secondary))] mb-4">
                Primero necesita agregar integrantes en la diapositiva 1
              </p>
              <button
                onClick={() => survey.goToSlide(1)}
                className="px-6 py-3 bg-[hsl(var(--mdc-primary))] text-white rounded-lg hover:bg-[hsl(var(--mdc-primary))]/90 transition-colors"
              >
                Ir a Diapositiva 1
              </button>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="bg-gradient-to-r from-[hsl(var(--mdc-primary))]/5 to-[hsl(var(--mdc-secondary))]/5 rounded-lg p-6 border border-[hsl(var(--mdc-primary))]/20">
        <p className="text-[hsl(var(--survey-text-secondary))] text-center italic">
          Conocer quién toma las decisiones nos permite personalizar mejor nuestra presentación.
        </p>
      </div>
    </div>
  );
};