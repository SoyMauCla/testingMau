import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface SurveySlide18Props {
  survey: any;
}

export const SurveySlide18 = ({ survey }: SurveySlide18Props) => {
  const { nextSlide } = survey;

  const handleGoToOffice = () => {
    // Avanzar a la siguiente diapositiva
    nextSlide();
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-[hsl(var(--mdc-secondary))] mb-6">
          ¡Perfecto!
        </h1>
        <p className="text-[hsl(var(--survey-text-secondary))] text-xl mb-8">
          Ya tenemos toda la información necesaria para crear la propuesta perfecta para ustedes
        </p>
      </div>

      <Card className="border-2 border-[hsl(var(--mdc-primary))]/30">
        <CardContent className="p-12">
          <div className="text-center space-y-8">
            <div className="w-24 h-24 bg-gradient-to-br from-[hsl(var(--mdc-primary))] to-[hsl(var(--mdc-secondary))] rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-white font-bold text-4xl">🏢</span>
            </div>
            
            <div>
              <h2 className="text-2xl font-bold text-[hsl(var(--mdc-secondary))] mb-4">
                Es momento de conocer nuestra oficina
              </h2>
              <p className="text-[hsl(var(--survey-text-primary))] text-lg mb-6">
                Nuestro equipo de especialistas les presentará una propuesta personalizada basada en toda la información que han compartido.
              </p>
            </div>

            <div className="bg-gradient-to-r from-[hsl(var(--mdc-primary))]/10 to-[hsl(var(--mdc-secondary))]/10 rounded-lg p-6 border border-[hsl(var(--mdc-primary))]/20">
              <h3 className="font-semibold text-[hsl(var(--mdc-secondary))] mb-2">
                En la oficina podrán:
              </h3>
              <ul className="text-[hsl(var(--survey-text-primary))] text-left max-w-md mx-auto space-y-2">
                <li className="flex items-start">
                  <span className="w-2 h-2 bg-[hsl(var(--mdc-primary))] rounded-full mr-3 mt-2 flex-shrink-0"></span>
                  <span>Ver su propuesta personalizada</span>
                </li>
                <li className="flex items-start">
                  <span className="w-2 h-2 bg-[hsl(var(--mdc-primary))] rounded-full mr-3 mt-2 flex-shrink-0"></span>
                  <span>Conocer todos los beneficios en detalle</span>
                </li>
                <li className="flex items-start">
                  <span className="w-2 h-2 bg-[hsl(var(--mdc-primary))] rounded-full mr-3 mt-2 flex-shrink-0"></span>
                  <span>Resolver todas sus dudas</span>
                </li>
                <li className="flex items-start">
                  <span className="w-2 h-2 bg-[hsl(var(--mdc-primary))] rounded-full mr-3 mt-2 flex-shrink-0"></span>
                  <span>Recibir promociones exclusivas</span>
                </li>
              </ul>
            </div>

            <Button
              onClick={handleGoToOffice}
              className="bg-gradient-to-r from-[hsl(var(--mdc-primary))] to-[hsl(var(--mdc-secondary))] hover:from-[hsl(var(--mdc-primary))]/90 hover:to-[hsl(var(--mdc-secondary))]/90 text-white font-bold text-lg px-12 py-4 rounded-full shadow-lg transform hover:scale-105 transition-all duration-200"
            >
              ¡Vamos a la oficina! 🚀
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};