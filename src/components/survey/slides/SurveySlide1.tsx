import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, X } from 'lucide-react';
import { PartyMember, CELEBRATION_OPTIONS } from '@/types/survey';

interface SurveySlide1Props {
  survey: any; // TODO: Type properly
}

export const SurveySlide1 = ({ survey }: SurveySlide1Props) => {
  const { state, updateFormData, addPartyMember, updatePartyMember, removePartyMember, updateStayDates } = survey;
  const { formData } = state;

  const handleStayDateChange = (field: 'llegada' | 'salida', value: string) => {
    const updatedStay = { ...formData.estancia, [field]: value };
    if (field === 'llegada' || field === 'salida') {
      updateStayDates(updatedStay.llegada, updatedStay.salida);
    } else {
      updateFormData({ estancia: updatedStay });
    }
  };

  const handleCelebrationSelect = (celebration: string) => {
    updateFormData({ celebracion: celebration });
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-[hsl(var(--mdc-secondary))] mb-2">
          ¡Bienvenidos a casa!
        </h1>
        <p className="text-[hsl(var(--survey-text-secondary))] text-lg">
          Comencemos conociendo a su grupo
        </p>
      </div>

      {/* Sección Integrantes */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-[hsl(var(--mdc-secondary))] border-l-4 border-[hsl(var(--mdc-primary))] pl-4">
              Integrantes
            </h3>
            <Button 
              onClick={addPartyMember}
              className="bg-[hsl(var(--mdc-primary))] hover:bg-[hsl(var(--mdc-primary))]/90 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Agregar Persona
            </Button>
          </div>

          {formData.integrantes.length === 0 ? (
            <div className="text-center py-8 text-[hsl(var(--survey-text-secondary))]">
              <p>Agregue al menos una persona para continuar</p>
            </div>
          ) : (
            <div className="space-y-4">
              {formData.integrantes.map((member, index) => (
                <div key={member.id} className="bg-[hsl(var(--survey-chip))] border border-[hsl(var(--survey-border))] rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-medium text-[hsl(var(--mdc-secondary))]">
                      Persona {index + 1}
                    </h4>
                    {formData.integrantes.length > 1 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removePartyMember(member.id)}
                        className="text-red-500 hover:bg-red-50"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <Label htmlFor={`nombre-${member.id}`} className="text-[hsl(var(--survey-text-primary))] font-medium">Nombre *</Label>
                      <Input
                        id={`nombre-${member.id}`}
                        value={member.nombre}
                        onChange={(e) => updatePartyMember(member.id, { nombre: e.target.value })}
                        className="focus:ring-[hsl(var(--mdc-primary))] focus:border-[hsl(var(--mdc-primary))]"
                      />
                    </div>
                    <div>
                      <Label htmlFor={`rol-${member.id}`} className="text-[hsl(var(--survey-text-primary))] font-medium">Rol</Label>
                      <Input
                        id={`rol-${member.id}`}
                        value={member.rol}
                        onChange={(e) => updatePartyMember(member.id, { rol: e.target.value })}
                        className="focus:ring-[hsl(var(--mdc-primary))] focus:border-[hsl(var(--mdc-primary))]"
                        placeholder="Ej: Esposo, Hijo, etc."
                      />
                    </div>
                    <div>
                      <Label htmlFor={`profesion-${member.id}`} className="text-[hsl(var(--survey-text-primary))] font-medium">Profesión</Label>
                      <Input
                        id={`profesion-${member.id}`}
                        value={member.profesion}
                        onChange={(e) => updatePartyMember(member.id, { profesion: e.target.value })}
                        className="focus:ring-[hsl(var(--mdc-primary))] focus:border-[hsl(var(--mdc-primary))]"
                      />
                    </div>
                    <div>
                      <Label htmlFor={`fecha-${member.id}`} className="text-[hsl(var(--survey-text-primary))] font-medium">Fecha de nacimiento</Label>
                      <Input
                        id={`fecha-${member.id}`}
                        type="date"
                        value={member.fechaNacimiento}
                        onChange={(e) => updatePartyMember(member.id, { fechaNacimiento: e.target.value })}
                        className="focus:ring-[hsl(var(--mdc-primary))] focus:border-[hsl(var(--mdc-primary))]"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Sección Estancia */}
      <Card>
        <CardContent className="p-6">
          <h3 className="text-xl font-semibold text-[hsl(var(--mdc-secondary))] mb-4 border-l-4 border-[hsl(var(--mdc-primary))] pl-4">
            Su Estancia
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="hotel" className="text-[hsl(var(--survey-text-primary))] font-medium">Hotel donde se hospedan *</Label>
              <Input
                id="hotel"
                value={formData.estancia.hotel}
                onChange={(e) => updateFormData({ estancia: { ...formData.estancia, hotel: e.target.value } })}
                className="focus:ring-[hsl(var(--mdc-primary))] focus:border-[hsl(var(--mdc-primary))]"
              />
            </div>
            <div>
              <Label htmlFor="llegada" className="text-[hsl(var(--survey-text-primary))] font-medium">Llegada</Label>
              <Input
                id="llegada"
                type="date"
                value={formData.estancia.llegada}
                onChange={(e) => handleStayDateChange('llegada', e.target.value)}
                className="focus:ring-[hsl(var(--mdc-primary))] focus:border-[hsl(var(--mdc-primary))]"
              />
            </div>
            <div>
              <Label htmlFor="salida" className="text-[hsl(var(--survey-text-primary))] font-medium">Salida</Label>
              <Input
                id="salida"
                type="date"
                value={formData.estancia.salida}
                onChange={(e) => handleStayDateChange('salida', e.target.value)}
                className="focus:ring-[hsl(var(--mdc-primary))] focus:border-[hsl(var(--mdc-primary))]"
              />
            </div>
            <div>
              <Label htmlFor="noches" className="text-[hsl(var(--survey-text-primary))] font-medium">Noches (calculado)</Label>
              <Input
                id="noches"
                type="number"
                value={formData.estancia.noches}
                readOnly
                className="bg-gray-50 cursor-not-allowed"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sección Celebración */}
      <Card>
        <CardContent className="p-6">
          <h3 className="text-xl font-semibold text-[hsl(var(--mdc-secondary))] mb-4 border-l-4 border-[hsl(var(--mdc-primary))] pl-4">
            ¿Celebran algo especial?
          </h3>
          
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-4">
            {CELEBRATION_OPTIONS.map((option) => (
              <button
                key={option}
                onClick={() => handleCelebrationSelect(option)}
                className={`
                  p-3 rounded-full border-2 transition-all duration-200 text-sm font-medium
                  ${formData.celebracion === option
                    ? 'bg-[hsl(var(--mdc-primary))] border-[hsl(var(--mdc-primary))] text-white'
                    : 'bg-[hsl(var(--survey-chip))] border-[hsl(var(--survey-border))] text-[hsl(var(--survey-text-primary))] hover:bg-[hsl(var(--survey-chip-hover))] hover:border-[hsl(var(--mdc-primary))]'
                  }
                `}
              >
                {option}
              </button>
            ))}
          </div>

            {formData.celebracion && formData.celebracion !== 'Ninguna' && (
            <div>
              <Label htmlFor="detalles" className="text-[hsl(var(--survey-text-primary))] font-medium">Detalles (opcional)</Label>
              <Input
                id="detalles"
                value={formData.detallesCelebracion || ''}
                onChange={(e) => updateFormData({ detallesCelebracion: e.target.value })}
                className="focus:ring-[hsl(var(--mdc-primary))] focus:border-[hsl(var(--mdc-primary))]"
                placeholder="Cuéntanos más sobre su celebración..."
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};