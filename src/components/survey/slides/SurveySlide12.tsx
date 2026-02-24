import { Card, CardContent } from '@/components/ui/card';

interface SurveySlide12Props {
  survey: any;
}

export const SurveySlide12 = ({ survey }: SurveySlide12Props) => {
  const { state, updateFormData } = survey;
  const { formData } = state;

  const handlePresentationSelect = (hasAttended: boolean) => {
    updateFormData({ presentacionAnterior: hasAttended });
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-[hsl(var(--mdc-secondary))] mb-2">
          Experiencia previa
        </h1>
        <p className="text-[hsl(var(--survey-text-secondary))] text-lg">
          Su experiencia pasada nos ayuda a personalizar nuestra conversación
        </p>
      </div>

      <Card>
        <CardContent className="p-8">
          <h3 className="text-xl font-semibold text-[hsl(var(--mdc-secondary))] mb-8 border-l-4 border-[hsl(var(--mdc-primary))] pl-4">
            ¿Han asistido antes a una presentación de un club vacacional?
          </h3>
          
          <div className="flex gap-6 justify-center">
            <button
              onClick={() => handlePresentationSelect(true)}
              className={`
                py-6 px-12 rounded-full border-2 transition-all duration-200 text-xl font-medium min-w-[150px]
                ${formData.presentacionAnterior === true
                  ? 'bg-[hsl(var(--mdc-primary))] border-[hsl(var(--mdc-primary))] text-white'
                  : 'bg-[hsl(var(--survey-chip))] border-[hsl(var(--survey-border))] text-[hsl(var(--survey-text-primary))] hover:bg-[hsl(var(--survey-chip-hover))] hover:border-[hsl(var(--mdc-primary))]'
                }
              `}
            >
              Sí
            </button>
            <button
              onClick={() => handlePresentationSelect(false)}
              className={`
                py-6 px-12 rounded-full border-2 transition-all duration-200 text-xl font-medium min-w-[150px]
                ${formData.presentacionAnterior === false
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

      <div className="bg-gradient-to-r from-[hsl(var(--mdc-primary))]/5 to-[hsl(var(--mdc-secondary))]/5 rounded-lg p-6 border border-[hsl(var(--mdc-primary))]/20">
        <p className="text-[hsl(var(--survey-text-secondary))] text-center italic">
          {formData.presentacionAnterior === true && 
            "Perfecto, esto nos ayudará a enfocar mejor nuestra conversación basándose en su experiencia previa."
          }
          {formData.presentacionAnterior === false && 
            "Excelente, podremos explicarle todo desde el principio de manera clara y sencilla."
          }
          {formData.presentacionAnterior === null && 
            "Su respuesta nos ayudará a adaptar nuestra presentación a su nivel de familiaridad con este tipo de programas."
          }
        </p>
      </div>
    </div>
  );
};