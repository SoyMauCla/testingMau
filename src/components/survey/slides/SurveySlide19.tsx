import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface SurveySlide19Props {
  survey: any;
}

// Función para calcular el Número de Camino de Vida
const calculateLifePathNumber = (birthDate: string): number => {
  // Remover guiones y obtener solo los dígitos
  const digits = birthDate.replace(/-/g, '').split('').map(Number);
  
  // Suma inicial
  let sum = digits.reduce((acc, digit) => acc + digit, 0);
  
  // Verificar si es número maestro (11, 22, 33)
  if (sum === 11 || sum === 22 || sum === 33) {
    return sum;
  }
  
  // Reducir a un solo dígito
  while (sum > 9) {
    sum = sum.toString().split('').map(Number).reduce((acc, digit) => acc + digit, 0);
  }
  
  return sum;
};

// Base de datos de arquetipos
const LIFE_PATH_ARCHETYPES = {
  1: {
    name: "El Líder",
    motivations: "Control total de sus vacaciones. Decisión rápida y acertada. Ahorro tangible y eficiente.",
    fears: "Perder condiciones exclusivas del día. Postergar y perder ventajas. Depender de agencias y perder control.",
    positivePhrase: "Con su membresía siempre tendrá acceso a tarifas de socio fijas, sin depender de cambios externos.",
    negativePhrase: "Si deja pasar hoy la promoción de apertura, mañana tendría que pagar como cualquier turista sin control sobre el precio."
  },
  2: {
    name: "El Diplomático", 
    motivations: "Armonía y paz en el viaje. Todos contentos sin discusiones. Trato humano y cálido.",
    fears: "Familia frustrada por la logística. Viajes sin club que no satisfacen a todos. Perder oportunidad de unión familiar.",
    positivePhrase: "All Fun Inclusive significa que todos comen y disfrutan sin discutir por la cuenta o decidir dónde ir.",
    negativePhrase: "Si siguen viajando sin el club, siempre habrá alguien inconforme y terminarán gastando más en cosas separadas."
  },
  3: {
    name: "El Creativo",
    motivations: "Diversión constante. Momentos memorables. Experiencias nuevas cada año.",
    fears: "Vacaciones aburridas. Perder la diversidad de parques. Viajes comunes y sin historias que contar.",
    positivePhrase: "Con la membresía tienen acceso ilimitado a 8 parques y más de 200 experiencias distintas, siempre algo nuevo.",
    negativePhrase: "Sin el club, repetirán los mismos viajes de siempre y no tendrán nada diferente que contar."
  },
  4: {
    name: "El Constructor",
    motivations: "Seguridad de la inversión. Certeza de precios a futuro. Orden en la planeación.",
    fears: "Costos subiendo cada año por la inflación. No tener protección de una tarifa fija. Pérdida de estabilidad financiera en sus vacaciones.",
    positivePhrase: "Con su membresía, asegura una tarifa de socio protegida contra la inflación y además recibe 500 dólares de FlyBack cada año.",
    negativePhrase: "Si esperan, sus vacaciones seguirán subiendo de precio año tras año y no tendrán un plan que les dé estabilidad."
  },
  5: {
    name: "El Explorador",
    motivations: "Libertad total de destinos. Novedad constante. Flexibilidad para usar la membresía cómo y cuándo quieran.",
    fears: "Seguir limitados a los mismos lugares de siempre. Perder la oportunidad de descubrir más por menos. Viajes monótonos y caros.",
    positivePhrase: "Además de Xcaret, tienen acceso a más de 900,000 hoteles en todo el mundo por medio de la red de intercambio.",
    negativePhrase: "Si no aprovechan hoy, seguirán pagando tarifas altas de turista y viajando a lo mismo de siempre."
  },
  6: {
    name: "El Familiar",
    motivations: "Bienestar de los hijos. Crear recuerdos en familia. La tranquilidad de que todo está resuelto.",
    fears: "Que los hijos crezcan sin tener esos recuerdos juntos. Viajes incompletos y caros. Perder la oportunidad de tener vacaciones seguras y completas.",
    positivePhrase: "Sus hijos tendrán acceso a todos los parques sin costo adicional y ustedes disfrutarán de suites familiares amplias para estar cómodos.",
    negativePhrase: "Si esperan, sus hijos crecerán y ya no tendrán la oportunidad de crear esos recuerdos de la infancia con ellos."
  },
  7: {
    name: "El Sabio",
    motivations: "Vivir la cultura auténtica. Experiencias con significado. Exclusividad sutil y conocimiento.",
    fears: "Viajes superficiales y turísticos. No vivir la cultura auténtica de un lugar. Perderse de experiencias únicas que no todos conocen.",
    positivePhrase: "Podrán vivir experiencias únicas como la Travesía Sagrada Maya y los rituales de Muluk Spa que los conectan con la cultura.",
    negativePhrase: "Si no aseguran hoy, sus vacaciones seguirán siendo superficiales, sin acceso a las experiencias culturales únicas que solo ofrece Xcaret."
  },
  8: {
    name: "El Emprendedor",
    motivations: "Una inversión inteligente. Estatus y trato VIP. Beneficios tangibles y retorno de inversión.",
    fears: "Perder una buena oportunidad de inversión. Quedarse sin el estatus de socio. Seguir gastando en vacaciones sin obtener un retorno o beneficios exclusivos.",
    positivePhrase: "Con las membresías de alto nivel tendrán mayordomo, check-in VIP y acceso a beneficios exclusivos como La Casa de la Playa.",
    negativePhrase: "Si no toman acción, seguirán gastando en vacaciones como un gasto corriente, sin retorno ni los beneficios exclusivos que merecen."
  },
  9: {
    name: "El Humanista",
    motivations: "Un propósito sostenible. Dejar un legado con valores. Viajes responsables con el planeta.",
    fears: "Que su familia crezca sin conciencia del entorno. No apoyar proyectos sostenibles. Viajes vacíos y sin trascendencia.",
    positivePhrase: "Xcaret es el primer grupo hotelero con certificación EarthCheck, su inversión apoya directamente la conservación de guacamayos y tortugas marinas.",
    negativePhrase: "Si siguen viajando sin el club, perderán la oportunidad de dejar un legado con propósito y enseñarles a sus hijos a viajar de forma responsable."
  },
  11: {
    name: "El Visionario",
    motivations: "Viajes que inspiran. Ser único y diferente. Experiencias que trascienden lo material.",
    fears: "Vacaciones comunes y corrientes. Perder su liderazgo espiritual o inspirador. No cumplir su deseo de algo más grande.",
    positivePhrase: "Tendrán acceso a suites temáticas y experiencias privadas que inspiran la creatividad y el idealismo.",
    negativePhrase: "Sin el club, sus vacaciones serán comunes, sin la trascendencia ni la inspiración que ustedes buscan."
  },
  22: {
    name: "El Maestro Constructor",
    motivations: "Planear a gran escala. Asegurar vacaciones premium por décadas. Liderar el futuro vacacional de la familia.",
    fears: "La inflación y el desorden financiero a largo plazo. Perder un plan sólido y estable. No dejar un legado organizado para su familia.",
    positivePhrase: "Su membresía puede durar hasta 30 años, garantizando vacaciones de lujo a largo plazo para ustedes y su familia.",
    negativePhrase: "Si no bloquea el precio hoy, la inflación seguirá encareciendo cada viaje futuro, haciendo su plan a largo plazo más difícil."
  },
  33: {
    name: "El Maestro Humanitario",
    motivations: "Dar amor a la familia a través de viajes. Unir a las generaciones. Contribuir a hacer más feliz al planeta.",
    fears: "No dejar una huella emocional en su familia. Perder los recuerdos compartidos entre generaciones. Viajes sin valor humano.",
    positivePhrase: "Con Xcaret podrá viajar con sus hijos y nietos, todos incluidos bajo el All Fun Inclusive, dejando recuerdos para generaciones.",
    negativePhrase: "Si dejan pasar esta oportunidad hoy, perderán la ocasión de unir a toda su familia con experiencias que trascienden y crean lazos para siempre."
  }
};

export const SurveySlide19 = ({ survey }: SurveySlide19Props) => {
  const { state } = survey;
  const { formData } = state;
  const [isLoading, setIsLoading] = useState(false);

  const generateNumerologyAnalysis = () => {
    const analysis = [];
    
    formData.integrantes.forEach((member, index) => {
      if (member.fechaNacimiento) {
        const lifePathNumber = calculateLifePathNumber(member.fechaNacimiento);
        const archetype = LIFE_PATH_ARCHETYPES[lifePathNumber as keyof typeof LIFE_PATH_ARCHETYPES];
        
        if (archetype) {
          analysis.push({
            nombre: member.nombre,
            numero: lifePathNumber,
            arquetipo: archetype.name,
            motivaciones: archetype.motivations,
            miedos: archetype.fears,
            frasePositiva: archetype.positivePhrase,
            fraseNegativa: archetype.negativePhrase
          });
        }
      }
    });
    
    return analysis;
  };

  const generateCompleteSummary = () => {
    const numerologyAnalysis = generateNumerologyAnalysis();
    
    const summary = `=== RESUMEN COMPLETO DE CLIENTE ===

🏨 SU MUNDO HOY
Hotel: ${formData.estancia.hotel}
Estancia: ${formData.estancia.llegada} a ${formData.estancia.salida} (${formData.estancia.noches} noches)
Presupuesto Anual de Vacaciones: $${formData.presupuestoAnual || 'No especificado'} USD
Celebración: ${formData.celebracion}${formData.detallesCelebracion ? ` - ${formData.detallesCelebracion}` : ''}

👨‍👩‍👧‍👦 PERFIL DEL GRUPO
${formData.integrantes.map(m => `• ${m.nombre} - ${m.rol} - ${m.profesion}`).join('\n')}

🎯 PERFIL DE VIAJERO
• Primera vez en Riviera Maya: ${formData.primeraVezRivieraMaya ? 'Sí' : 'No'}
• Experiencia Xcaret: ${formData.experienciaXcaret}
• Planificación: ${formData.planificacionVacaciones}
• Tomador de decisiones: ${formData.tomadorDecisiones}
• Frecuencia escapadas: ${formData.frecuenciaEscapadas} veces al año

💰 HISTORIA FINANCIERA
Viajes Recientes:
${formData.aventurasRecientes.map(v => `• ${v.destino} (${v.año}) - $${v.gastoEstimado}`).join('\n')}

Planes Futuros:
${formData.planesDestinos.map(p => `• ${p.destino} (${p.cuando}) - $${p.estimado} estimado`).join('\n')}

✨ MOTIVACIONES Y VALORES
Lo que les ilusiona: ${formData.ilusionesVacaciones.join(', ')}
Lo que valoran: ${formData.valoran.join(', ')}

🎯 VISIÓN DEL PROGRAMA
Cómo se ven usando: ${(formData.usoPrograma || []).join(', ')}
Compromisos: ${(formData.compromiso || []).join(', ')}

${formData.presentacionAnterior ? `
📋 EXPERIENCIA PREVIA
Presentación anterior: Sí
Resultado: ${formData.resultadoPresentacion}
${formData.infoMembresia ? `
Información de membresía previa:
• Compañía: ${formData.infoMembresia.compania}
• Funcionamiento: ${formData.infoMembresia.funcionamiento}
• Contrato: ${formData.infoMembresia.contrato}
• Cuota mantenimiento: ${formData.infoMembresia.cuotaMantenimiento ? 'Sí' : 'No'}
• Frecuencia uso: ${formData.infoMembresia.frecuenciaUso}
• Acceso: ${formData.infoMembresia.acceso}
` : ''}` : '📋 EXPERIENCIA PREVIA\nPresentación anterior: No'}

=== ANÁLISIS NUMEROLÓGICO COMPLETO ===
${numerologyAnalysis.map(analysis => `
🔮 ${analysis.nombre.toUpperCase()} - NÚMERO ${analysis.numero} (${analysis.arquetipo})

MOTIVACIONES (Botones del placer):
${analysis.motivaciones}

MIEDOS (Puntos de dolor):
${analysis.miedos}

FRASE POSITIVA PARA VENTA:
"${analysis.frasePositiva}"

FRASE NEGATIVA PARA VENTA:
"${analysis.fraseNegativa}"
`).join('\n')}

=== ESTRATEGIA DE CIERRE ===
• Enfoque principal: Basado en los arquetipos ${numerologyAnalysis.map(a => a.arquetipo).join(' y ')}
• Presupuesto objetivo: $${formData.presupuestoAnual || 'Por determinar'} anuales
• Palabras clave: ${formData.ilusionesVacaciones.slice(0, 3).join(', ')}
• Valor diferencial: ${formData.valoran.slice(0, 3).join(', ')}

Este análisis ha sido generado automáticamente basado en las respuestas del cliente y está listo para el proceso de cierre.`;

    return summary;
  };

  const copySummaryV2 = async () => {
    setIsLoading(true);
    try {
      const completeSummary = generateCompleteSummary();
      const numerologyAnalysis = generateNumerologyAnalysis();
      
      // Preparar datos estructurados para Supabase
      const structuredData = {
        personal_info: {
          party: formData.integrantes,
          stay: formData.estancia,
          celebration: formData.celebracion,
          celebration_details: formData.detallesCelebracion
        },
        travel_profile: {
          first_time: formData.primeraVezRivieraMaya,
          xcaret_experience: formData.experienciaXcaret,
          planning_method: formData.planificacionVacaciones,
          decision_maker: formData.tomadorDecisiones,
          frequency: formData.frecuenciaEscapadas
        },
        financial_data: {
          budget: formData.presupuestoAnual,
          recent_trips: formData.aventurasRecientes,
          future_plans: formData.planesDestinos
        },
        preferences: {
          motivations: formData.ilusionesVacaciones,
          valued_features: formData.valoran,
          program_usage: formData.usoPrograma,
          commitments: formData.compromiso
        },
        previous_experience: {
          had_presentation: formData.presentacionAnterior,
          presentation_result: formData.resultadoPresentacion,
          membership_info: formData.infoMembresia
        },
        numerology: {
          analysis: numerologyAnalysis,
          summary: completeSummary
        }
      };

      // Enviar a Supabase
      const { error } = await supabase.from('survey_responses').insert({
        session_id: crypto.randomUUID(),
        form_data: structuredData,
        completed_at: new Date().toISOString(),
        current_slide: 19
      });

      if (error) {
        console.error('Error saving to Supabase:', error);
      }

      // Copiar al portapapeles
      await navigator.clipboard.writeText(completeSummary);
      alert('✅ Resumen copiado al portapapeles y guardado en la base de datos');
      
    } catch (error) {
      console.error('Error:', error);
      alert('❌ Error al copiar el resumen. Por favor, inténtelo de nuevo.');
    } finally {
      setIsLoading(false);
    }
  };

  const numerologyAnalysis = generateNumerologyAnalysis();

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-[hsl(var(--mdc-secondary))] mb-4">
          Resumen de su perfil
        </h1>
        <p className="text-[hsl(var(--survey-text-secondary))] text-lg">
          Información recopilada para personalizar su experiencia
        </p>
      </div>

      {/* Resumen visible para la familia */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-6">
            <h3 className="text-xl font-semibold text-[hsl(var(--mdc-secondary))] mb-4 border-l-4 border-[hsl(var(--mdc-primary))] pl-4">
              Su Grupo
            </h3>
            <div className="space-y-3">
              {formData.integrantes.map((member, index) => (
                <div key={member.id} className="text-[hsl(var(--survey-text-primary))]">
                  <span className="font-medium">{member.nombre}</span>
                  {member.rol && <span className="text-[hsl(var(--survey-text-secondary))]"> - {member.rol}</span>}
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-[hsl(var(--survey-border))]">
              <p className="text-[hsl(var(--survey-text-primary))]">
                <span className="font-medium">Hotel:</span> {formData.estancia.hotel}
              </p>
              <p className="text-[hsl(var(--survey-text-primary))]">
                <span className="font-medium">Estancia:</span> {formData.estancia.noches} noches
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h3 className="text-xl font-semibold text-[hsl(var(--mdc-secondary))] mb-4 border-l-4 border-[hsl(var(--mdc-primary))] pl-4">
              Zona de Confort
            </h3>
            <div className="text-center">
              <div className="text-3xl font-bold text-[hsl(var(--mdc-primary))] mb-2">
                ${formData.presupuestoAnual ? formData.presupuestoAnual.toLocaleString() : 'No especificado'}
              </div>
              <p className="text-[hsl(var(--survey-text-secondary))]">Presupuesto anual para vacaciones</p>
              {formData.presupuestoAnual && (
                <div className="mt-4 space-y-1 text-sm text-[hsl(var(--survey-text-primary))]">
                  <p>Mensual: ${Math.round(formData.presupuestoAnual / 12).toLocaleString()}</p>
                  <p>Semanal: ${Math.round(formData.presupuestoAnual / 52).toLocaleString()}</p>
                  <p>Diario: ${Math.round(formData.presupuestoAnual / 365).toLocaleString()}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h3 className="text-xl font-semibold text-[hsl(var(--mdc-secondary))] mb-4 border-l-4 border-[hsl(var(--mdc-primary))] pl-4">
              Lo que más valoran
            </h3>
            <ul className="space-y-2">
              {formData.valoran.slice(0, 5).map((feature, index) => (
                <li key={index} className="flex items-start text-[hsl(var(--survey-text-primary))]">
                  <span className="w-2 h-2 bg-[hsl(var(--mdc-primary))] rounded-full mr-3 mt-2 flex-shrink-0"></span>
                  <span className="text-sm">{feature}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h3 className="text-xl font-semibold text-[hsl(var(--mdc-secondary))] mb-4 border-l-4 border-[hsl(var(--mdc-primary))] pl-4">
              Sus motivaciones
            </h3>
            <ul className="space-y-2">
              {formData.ilusionesVacaciones.slice(0, 5).map((motivation, index) => (
                <li key={index} className="flex items-start text-[hsl(var(--survey-text-primary))]">
                  <span className="w-2 h-2 bg-[hsl(var(--mdc-primary))] rounded-full mr-3 mt-2 flex-shrink-0"></span>
                  <span className="text-sm">{motivation}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Sección para el cerrador (oculta para la familia) */}
      <Card className="border-2 border-red-500 bg-red-50/50">
        <CardContent className="p-6">
          <div className="text-center mb-4">
            <h3 className="text-xl font-bold text-red-700 mb-2">
              🔒 INFORMACIÓN CONFIDENCIAL DEL CERRADOR
            </h3>
            <p className="text-red-600 text-sm">
              Esta información es solo para el equipo de ventas - NO visible para la familia
            </p>
          </div>
          
          {numerologyAnalysis.length > 0 && (
            <div className="space-y-4">
              <h4 className="font-semibold text-red-700 text-lg">Análisis Numerológico:</h4>
              {numerologyAnalysis.map((analysis, index) => (
                <div key={index} className="bg-white p-4 rounded-lg border border-red-200">
                  <h5 className="font-bold text-red-800 mb-2">
                    {analysis.nombre} - Número {analysis.numero} ({analysis.arquetipo})
                  </h5>
                  <div className="text-sm space-y-2 text-gray-700">
                    <p><strong>Motivaciones:</strong> {analysis.motivaciones}</p>
                    <p><strong>Miedos:</strong> {analysis.miedos}</p>
                    <p><strong>Frase de venta positiva:</strong> "{analysis.frasePositiva}"</p>
                    <p><strong>Frase de venta negativa:</strong> "{analysis.fraseNegativa}"</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Botón para copiar resumen completo */}
      <div className="text-center">
        <Button
          onClick={copySummaryV2}
          disabled={isLoading}
          className="bg-[hsl(var(--mdc-primary))] hover:bg-[hsl(var(--mdc-primary))]/90 text-white font-bold px-8 py-3 text-lg"
        >
          {isLoading ? 'Procesando...' : '📋 Copiar Resumen Completo'}
        </Button>
        <p className="text-[hsl(var(--survey-text-secondary))] text-sm mt-2">
          Genera y copia el resumen detallado con análisis numerológico para el equipo de ventas
        </p>
      </div>
    </div>
  );
};