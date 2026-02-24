import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

interface SurveySlide21Props {
  survey: any;
}

export const SurveySlide21 = ({ survey }: SurveySlide21Props) => {
  const navigate = useNavigate();

  const handleGoToOffice = () => {
    // Navigate to the presentation
    navigate('/presentation');
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-[hsl(var(--mdc-secondary))] mb-6">
          ¡Gracias por completar nuestra evaluación!
        </h1>
        <p className="text-[hsl(var(--survey-text-secondary))] text-xl">
          Hemos recopilado toda la información necesaria para ofrecerle una propuesta personalizada
        </p>
      </div>

      <Card className="border-2 border-[hsl(var(--mdc-primary))]/30">
        <CardContent className="p-12 text-center">
          <div className="space-y-8">
            <div className="w-24 h-24 bg-gradient-to-br from-[hsl(var(--mdc-primary))] to-[hsl(var(--mdc-secondary))] rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-white font-bold text-3xl">✓</span>
            </div>
            
            <h2 className="text-3xl font-bold text-[hsl(var(--mdc-secondary))] mb-4">
              Su perfil está completo
            </h2>
            
            <p className="text-[hsl(var(--survey-text-primary))] text-lg mb-8">
              Nuestro equipo de asesores especializados ya está preparando una propuesta 
              que se adapte perfectamente a sus necesidades y presupuesto.
            </p>

            <div className="bg-gradient-to-r from-[hsl(var(--mdc-primary))]/10 to-[hsl(var(--mdc-secondary))]/10 rounded-lg p-6 mb-8">
              <p className="text-[hsl(var(--survey-text-secondary))] text-lg">
                <span className="font-semibold text-[hsl(var(--mdc-secondary))]">El siguiente paso:</span> 
                <br />
                Acompáñanos a nuestra oficina para una presentación personalizada donde le mostraremos 
                exactamente cómo México Destination Club puede transformar sus vacaciones familiares.
              </p>
            </div>

            <Button 
              onClick={handleGoToOffice}
              size="lg"
              className="bg-gradient-to-r from-[hsl(var(--mdc-primary))] to-[hsl(var(--mdc-secondary))] hover:from-[hsl(var(--mdc-primary))]/90 hover:to-[hsl(var(--mdc-secondary))]/90 text-white font-bold py-4 px-8 text-xl rounded-full shadow-lg transform hover:scale-105 transition-all duration-300"
            >
              🏢 Vamos a la Oficina
            </Button>

            <p className="text-[hsl(var(--survey-text-secondary))] text-sm mt-4">
              Al continuar, podrá conocer la historia completa de Xcaret y descubrir todos los beneficios exclusivos que le esperan.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};