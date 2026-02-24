import { Card, CardContent } from '@/components/ui/card';

interface SurveySlide16Props {
  survey: any;
}

export const SurveySlide16 = ({ survey }: SurveySlide16Props) => {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-[hsl(var(--mdc-secondary))] mb-6">
          Cómo se compara la experiencia Xcaret
        </h1>
        <p className="text-[hsl(var(--survey-text-secondary))] text-xl">
          Veamos cómo México Destination Club se posiciona frente a otras formas de vacacionar.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Otras Opciones */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-[hsl(var(--mdc-secondary))] text-center">
            Otras Opciones
          </h2>
          
          <div className="space-y-6">
            {/* Renta Online */}
            <Card className="border border-[hsl(var(--survey-border))]">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-[hsl(var(--mdc-secondary))] mb-3">
                  Renta Online
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center mb-2">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                      <span className="text-sm text-[hsl(var(--survey-text-primary))]">Variedad de opciones</span>
                    </div>
                    <div className="flex items-center">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                      <span className="text-sm text-[hsl(var(--survey-text-primary))]">Comparación de precios</span>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center mb-2">
                      <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                      <span className="text-sm text-[hsl(var(--survey-text-primary))]">Sujeto a inflación y temporada</span>
                    </div>
                    <div className="flex items-center mb-2">
                      <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                      <span className="text-sm text-[hsl(var(--survey-text-primary))]">Sin garantía de calidad</span>
                    </div>
                    <div className="flex items-center">
                      <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                      <span className="text-sm text-[hsl(var(--survey-text-primary))]">Costos ocultos</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tiempo Compartido */}
            <Card className="border border-[hsl(var(--survey-border))]">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-[hsl(var(--mdc-secondary))] mb-3">
                  Tiempo Compartido
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center mb-2">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                      <span className="text-sm text-[hsl(var(--survey-text-primary))]">Propiedad garantizada</span>
                    </div>
                    <div className="flex items-center">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                      <span className="text-sm text-[hsl(var(--survey-text-primary))]">Uso familiar por años</span>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center mb-2">
                      <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                      <span className="text-sm text-[hsl(var(--survey-text-primary))]">Mismo lugar siempre</span>
                    </div>
                    <div className="flex items-center mb-2">
                      <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                      <span className="text-sm text-[hsl(var(--survey-text-primary))]">Cuotas de mantenimiento</span>
                    </div>
                    <div className="flex items-center">
                      <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                      <span className="text-sm text-[hsl(var(--survey-text-primary))]">Poca flexibilidad</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Propiedad Fraccional */}
            <Card className="border border-[hsl(var(--survey-border))]">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-[hsl(var(--mdc-secondary))] mb-3">
                  Propiedad Fraccional
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center mb-2">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                      <span className="text-sm text-[hsl(var(--survey-text-primary))]">Lujo garantizado</span>
                    </div>
                    <div className="flex items-center">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                      <span className="text-sm text-[hsl(var(--survey-text-primary))]">Apreciación del valor</span>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center mb-2">
                      <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                      <span className="text-sm text-[hsl(var(--survey-text-primary))]">Alto costo inicial</span>
                    </div>
                    <div className="flex items-center mb-2">
                      <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                      <span className="text-sm text-[hsl(var(--survey-text-primary))]">Responsabilidad financiera</span>
                    </div>
                    <div className="flex items-center">
                      <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                      <span className="text-sm text-[hsl(var(--survey-text-primary))]">Limitado a un destino</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* México Destination Club */}
        <div className="flex flex-col">
          <h2 className="text-2xl font-bold text-[hsl(var(--mdc-primary))] text-center mb-6">
            México Destination Club
          </h2>
          
          <Card className="border-2 border-[hsl(var(--mdc-primary))] bg-gradient-to-br from-white to-[hsl(var(--mdc-primary))]/5 flex-1">
            <CardContent className="p-8">
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-[hsl(var(--mdc-primary))] mb-3">
                    All-Fun Inclusive®
                  </h3>
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
                      <span className="text-[hsl(var(--survey-text-primary))]">Parques y tours ilimitados</span>
                    </div>
                    <div className="flex items-center">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
                      <span className="text-[hsl(var(--survey-text-primary))]">Valor garantizado</span>
                    </div>
                    <div className="flex items-center">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
                      <span className="text-[hsl(var(--survey-text-primary))]">Todo incluido</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-[hsl(var(--mdc-secondary))] mb-3">
                    Hoteles 5 Diamantes
                  </h3>
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
                      <span className="text-[hsl(var(--survey-text-primary))]">Lujo y servicio garantizado</span>
                    </div>
                    <div className="flex items-center">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
                      <span className="text-[hsl(var(--survey-text-primary))]">Múltiples destinos</span>
                    </div>
                    <div className="flex items-center">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
                      <span className="text-[hsl(var(--survey-text-primary))]">Experiencias únicas</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-[hsl(var(--mdc-secondary))] mb-3">
                    Flexibilidad Real
                  </h3>
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
                      <span className="text-[hsl(var(--survey-text-primary))]">+900,000 hoteles aliados</span>
                    </div>
                    <div className="flex items-center">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
                      <span className="text-[hsl(var(--survey-text-primary))]">Sin cuotas de mantenimiento</span>
                    </div>
                    <div className="flex items-center">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
                      <span className="text-[hsl(var(--survey-text-primary))]">Uso cuando quieran</span>
                    </div>
                  </div>
                </div>

                <div className="mt-8 text-center">
                  <div className="bg-green-500 text-white px-6 py-3 rounded-full inline-block">
                    <span className="font-bold text-lg">Match con sus preferencias: 85%</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="bg-gradient-to-r from-[hsl(var(--mdc-primary))]/10 to-[hsl(var(--mdc-secondary))]/10 rounded-xl p-8 border border-[hsl(var(--mdc-primary))]/20 text-center">
        <p className="text-[hsl(var(--survey-text-secondary))] text-lg">
          Esta comparación muestra por qué México Destination Club ofrece la mejor combinación de flexibilidad, valor y experiencias únicas.
        </p>
      </div>
    </div>
  );
};