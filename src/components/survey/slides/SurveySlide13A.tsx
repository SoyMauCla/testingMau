import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MEMBERSHIP_FUNCTIONALITY, CONTRACT_DURATION, USAGE_FREQUENCY, ACCESS_TYPE } from '@/types/survey';

interface SurveySlide13AProps {
  survey: any;
}

export const SurveySlide13A = ({ survey }: SurveySlide13AProps) => {
  const { state, updateFormData } = survey;
  const { formData } = state;

  const handleMembershipInfoChange = (field: string, value: any) => {
    updateFormData({
      infoMembresia: {
        ...formData.infoMembresia,
        [field]: value
      }
    });
  };

  const membershipInfo = formData.infoMembresia || {
    compania: '',
    funcionamiento: '',
    contrato: '',
    cuotaMantenimiento: false,
    montoCuota: '',
    frecuenciaUso: '',
    acceso: ''
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-[hsl(var(--mdc-secondary))] mb-2">
          ¡Felicidades por su membresía!
        </h1>
        <p className="text-[hsl(var(--survey-text-secondary))] text-lg">
          ¡Qué bien que ya disfrutan de los beneficios de un club! Para asegurar que nuestra conversación sea de valor, ayúdenme a entender cómo funciona su programa actual.
        </p>
      </div>

      <Card>
        <CardContent className="p-6 space-y-6">
          <h3 className="text-xl font-semibold text-[hsl(var(--mdc-secondary))] mb-6 border-l-4 border-[hsl(var(--mdc-primary))] pl-4">
            Información de su membresía actual
          </h3>

          {/* Compañía */}
          <div>
            <Label htmlFor="compania" className="text-[hsl(var(--survey-text-primary))] font-medium">
              ¿Con qué compañía tienen su membresía?
            </Label>
            <Input
              id="compania"
              value={membershipInfo.compania}
              onChange={(e) => handleMembershipInfoChange('compania', e.target.value)}
              placeholder="Nombre de la compañía"
              className="mt-2"
            />
          </div>

          {/* Funcionamiento */}
          <div>
            <Label htmlFor="funcionamiento" className="text-[hsl(var(--survey-text-primary))] font-medium">
              ¿Cómo funciona principalmente?
            </Label>
            <Select
              value={membershipInfo.funcionamiento}
              onValueChange={(value) => handleMembershipInfoChange('funcionamiento', value)}
            >
              <SelectTrigger className="mt-2">
                <SelectValue placeholder="Seleccionar tipo" />
              </SelectTrigger>
              <SelectContent>
                {MEMBERSHIP_FUNCTIONALITY.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Contrato */}
          <div>
            <Label htmlFor="contrato" className="text-[hsl(var(--survey-text-primary))] font-medium">
              ¿A cuántos años es su contrato?
            </Label>
            <Select
              value={membershipInfo.contrato}
              onValueChange={(value) => handleMembershipInfoChange('contrato', value)}
            >
              <SelectTrigger className="mt-2">
                <SelectValue placeholder="Seleccionar duración" />
              </SelectTrigger>
              <SelectContent>
                {CONTRACT_DURATION.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Cuota de mantenimiento */}
          <div>
            <Label className="text-[hsl(var(--survey-text-primary))] font-medium">
              ¿Pagan una cuota anual de mantenimiento?
            </Label>
            <div className="flex gap-4 mt-2">
              <button
                onClick={() => handleMembershipInfoChange('cuotaMantenimiento', true)}
                className={`
                  py-3 px-6 rounded-lg border-2 transition-all duration-200 text-base font-medium
                  ${membershipInfo.cuotaMantenimiento === true
                    ? 'bg-[hsl(var(--mdc-primary))] border-[hsl(var(--mdc-primary))] text-white'
                    : 'bg-[hsl(var(--survey-chip))] border-[hsl(var(--survey-border))] text-[hsl(var(--survey-text-primary))] hover:bg-[hsl(var(--survey-chip-hover))] hover:border-[hsl(var(--mdc-primary))]'
                  }
                `}
              >
                Sí
              </button>
              <button
                onClick={() => handleMembershipInfoChange('cuotaMantenimiento', false)}
                className={`
                  py-3 px-6 rounded-lg border-2 transition-all duration-200 text-base font-medium
                  ${membershipInfo.cuotaMantenimiento === false
                    ? 'bg-[hsl(var(--mdc-primary))] border-[hsl(var(--mdc-primary))] text-white'
                    : 'bg-[hsl(var(--survey-chip))] border-[hsl(var(--survey-border))] text-[hsl(var(--survey-text-primary))] hover:bg-[hsl(var(--survey-chip-hover))] hover:border-[hsl(var(--mdc-primary))]'
                  }
                `}
              >
                No
              </button>
            </div>

            {/* Monto de cuota (condicional) */}
            {membershipInfo.cuotaMantenimiento === true && (
              <div className="mt-4">
                <Label htmlFor="montoCuota" className="text-[hsl(var(--survey-text-primary))] font-medium">
                  Si se sienten cómodos compartiendo, ¿de cuánto es aproximadamente esa cuota anual?
                </Label>
                <Input
                  id="montoCuota"
                  value={membershipInfo.montoCuota || ''}
                  onChange={(e) => handleMembershipInfoChange('montoCuota', e.target.value)}
                  placeholder="Ej: $2,500 USD (opcional)"
                  className="mt-2"
                />
              </div>
            )}
          </div>

          {/* Frecuencia de uso */}
          <div>
            <Label htmlFor="frecuenciaUso" className="text-[hsl(var(--survey-text-primary))] font-medium">
              ¿Cuántas veces al año suelen utilizarlo?
            </Label>
            <Select
              value={membershipInfo.frecuenciaUso}
              onValueChange={(value) => handleMembershipInfoChange('frecuenciaUso', value)}
            >
              <SelectTrigger className="mt-2">
                <SelectValue placeholder="Seleccionar frecuencia" />
              </SelectTrigger>
              <SelectContent>
                {USAGE_FREQUENCY.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Acceso */}
          <div>
            <Label htmlFor="acceso" className="text-[hsl(var(--survey-text-primary))] font-medium">
              ¿Su membresía les da acceso a...?
            </Label>
            <Select
              value={membershipInfo.acceso}
              onValueChange={(value) => handleMembershipInfoChange('acceso', value)}
            >
              <SelectTrigger className="mt-2">
                <SelectValue placeholder="Seleccionar tipo de acceso" />
              </SelectTrigger>
              <SelectContent>
                {ACCESS_TYPE.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="bg-gradient-to-r from-[hsl(var(--mdc-primary))]/5 to-[hsl(var(--mdc-secondary))]/5 rounded-lg p-6 border border-[hsl(var(--mdc-primary))]/20">
        <p className="text-[hsl(var(--survey-text-secondary))] text-center italic">
          Esta información nos ayuda a hacer una comparación justa y mostrarle las ventajas específicas de nuestro programa.
        </p>
      </div>
    </div>
  );
};