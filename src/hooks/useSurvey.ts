import { useState, useCallback, useEffect } from 'react';
import { SurveyFormData, SurveyState, PartyMember, PreviousTrip, FuturePlan } from '@/types/survey';
import { v4 as uuidv4 } from 'uuid';
import { supabase } from '@/integrations/supabase/client';

const initialFormData: SurveyFormData = {
  integrantes: [],
  estancia: {
    hotel: '',
    llegada: '',
    salida: '',
    noches: 0
  },
  celebracion: '',
  detallesCelebracion: '',
  primeraVezRivieraMaya: null,
  experienciaXcaret: '',
  planificacionVacaciones: '',
  tomadorDecisiones: '',
  frecuenciaEscapadas: '',
  aventurasRecientes: [],
  costosActuales: {
    hotelPorNoche: 0,
    noches: 0,
    vuelosPorPersona: 0,
    personas: 0,
    parquesToursPorPersona: 0,
    comidasExtras: 0
  },
  planesDestinos: [],
  ilusionesVacaciones: [],
  valoran: [],
  presupuestoAnual: 0,
  presentacionAnterior: null,
  resultadoPresentacion: '',
  infoMembresia: undefined,
  compromiso: [],
  usoPrograma: [],
  tiempoDecision: '',
  nivelInteres: '',
  expectativas: '',
  preocupaciones: ''
};

export const useSurvey = () => {
  // Generate unique session ID for this survey session
  const [sessionId] = useState(() => uuidv4());
  
  const [state, setState] = useState<SurveyState>({
    currentSlide: 1,
    totalSlides: 20, // Slides 1-14, 16-21 (15 and 22 were removed)
    formData: initialFormData,
    isLoading: false,
    errors: {}
  });

  // Calcular noches automáticamente
  const calculateNights = useCallback((llegada: string, salida: string): number => {
    if (!llegada || !salida) return 0;
    const arrival = new Date(llegada);
    const departure = new Date(salida);
    const timeDiff = departure.getTime() - arrival.getTime();
    return Math.ceil(timeDiff / (1000 * 3600 * 24));
  }, []);

  // Actualizar datos del formulario
  const updateFormData = useCallback((updates: Partial<SurveyFormData>) => {
    setState(prev => ({
      ...prev,
      formData: { ...prev.formData, ...updates }
    }));
  }, []);

  // Agregar integrante
  const addPartyMember = useCallback(() => {
    const newMember: PartyMember = {
      id: uuidv4(),
      nombre: '',
      rol: '',
      profesion: '',
      fechaNacimiento: ''
    };
    
    setState(prev => ({
      ...prev,
      formData: {
        ...prev.formData,
        integrantes: [...prev.formData.integrantes, newMember]
      }
    }));
  }, []);

  // Actualizar integrante
  const updatePartyMember = useCallback((id: string, updates: Partial<PartyMember>) => {
    setState(prev => ({
      ...prev,
      formData: {
        ...prev.formData,
        integrantes: prev.formData.integrantes.map(member =>
          member.id === id ? { ...member, ...updates } : member
        )
      }
    }));
  }, []);

  // Remover integrante
  const removePartyMember = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      formData: {
        ...prev.formData,
        integrantes: prev.formData.integrantes.filter(member => member.id !== id)
      }
    }));
  }, []);

  // Agregar viaje anterior
  const addPreviousTrip = useCallback(() => {
    const newTrip: PreviousTrip = {
      id: uuidv4(),
      destino: '',
      año: '',
      gastoEstimado: 0
    };
    
    setState(prev => ({
      ...prev,
      formData: {
        ...prev.formData,
        aventurasRecientes: [...prev.formData.aventurasRecientes, newTrip]
      }
    }));
  }, []);

  // Actualizar viaje anterior
  const updatePreviousTrip = useCallback((id: string, updates: Partial<PreviousTrip>) => {
    setState(prev => ({
      ...prev,
      formData: {
        ...prev.formData,
        aventurasRecientes: prev.formData.aventurasRecientes.map(trip =>
          trip.id === id ? { ...trip, ...updates } : trip
        )
      }
    }));
  }, []);

  // Remover viaje anterior
  const removePreviousTrip = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      formData: {
        ...prev.formData,
        aventurasRecientes: prev.formData.aventurasRecientes.filter(trip => trip.id !== id)
      }
    }));
  }, []);

  // Agregar plan futuro
  const addFuturePlan = useCallback(() => {
    const newPlan: FuturePlan = {
      id: uuidv4(),
      destino: '',
      cuando: '',
      estimado: 0
    };
    
    setState(prev => ({
      ...prev,
      formData: {
        ...prev.formData,
        planesDestinos: [...prev.formData.planesDestinos, newPlan]
      }
    }));
  }, []);

  // Actualizar plan futuro
  const updateFuturePlan = useCallback((id: string, updates: Partial<FuturePlan>) => {
    setState(prev => ({
      ...prev,
      formData: {
        ...prev.formData,
        planesDestinos: prev.formData.planesDestinos.map(plan =>
          plan.id === id ? { ...plan, ...updates } : plan
        )
      }
    }));
  }, []);

  // Remover plan futuro
  const removeFuturePlan = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      formData: {
        ...prev.formData,
        planesDestinos: prev.formData.planesDestinos.filter(plan => plan.id !== id)
      }
    }));
  }, []);

  // Navegación
  const nextSlide = useCallback(() => {
    setState(prev => {
      const nextSlideNum = prev.currentSlide + 1;
      
      // Lógica condicional de navegación
      if (prev.currentSlide === 12) {
        // Diapositiva 12: ¿Han asistido antes a una presentación?
        if (prev.formData.presentacionAnterior === true) {
          return { ...prev, currentSlide: 13 }; // Va a la nueva Diapositiva 13
        } else {
          return { ...prev, currentSlide: 16 }; // Salta directamente a la Diapositiva 16 (slide 15 fue eliminada)
        }
      }

      if (prev.currentSlide === 13) {
        // Si responden slide 13, van a slide 13A
        return { ...prev, currentSlide: 14 }; // Slide 13A
      }

      if (prev.currentSlide === 14) {
        // Después de slide 13A, van a slide 16 (slide 15 fue eliminada)
        return { ...prev, currentSlide: 16 };
      }
      
      // Skip slide 15 (eliminated)
      if (prev.currentSlide === 15) {
        return { ...prev, currentSlide: 16 };
      }
      
      if (nextSlideNum <= prev.totalSlides) {
        return { ...prev, currentSlide: nextSlideNum };
      }
      return prev;
    });
  }, []);

  const prevSlide = useCallback(() => {
    setState(prev => ({
      ...prev,
      currentSlide: Math.max(1, prev.currentSlide - 1)
    }));
  }, []);

  const goToSlide = useCallback((slideNumber: number) => {
    setState(prev => ({
      ...prev,
      currentSlide: Math.min(Math.max(1, slideNumber), prev.totalSlides)
    }));
  }, []);

  // Actualizar fechas de estancia y calcular noches
  const updateStayDates = useCallback((llegada: string, salida: string) => {
    const noches = calculateNights(llegada, salida);
    updateFormData({
      estancia: {
        ...state.formData.estancia,
        llegada,
        salida,
        noches
      },
      costosActuales: {
        ...state.formData.costosActuales,
        noches,
        personas: state.formData.integrantes.length
      }
    });
  }, [calculateNights, updateFormData, state.formData.estancia, state.formData.costosActuales, state.formData.integrantes.length]);

  // Guardar en Supabase
  const saveToSupabase = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true }));

      // Check if record exists
      const { data: existingRecord } = await supabase
        .from('survey_responses')
        .select('id')
        .eq('session_id', sessionId)
        .maybeSingle();

      const surveyData = {
        session_id: sessionId,
        current_slide: state.currentSlide,
        form_data: state.formData as any
      };

      if (existingRecord) {
        // Update existing record
        const { error } = await supabase
          .from('survey_responses')
          .update(surveyData)
          .eq('session_id', sessionId);
        
        if (error) throw error;
      } else {
        // Insert new record
        const { error } = await supabase
          .from('survey_responses')
          .insert([surveyData]);
        
        if (error) throw error;
      }

      console.log('Datos guardados exitosamente en Supabase');
    } catch (error) {
      console.error('Error guardando en Supabase:', error);
      setState(prev => ({ ...prev, errors: { save: 'Error guardando datos' } }));
    } finally {
      setState(prev => ({ ...prev, isLoading: false }));
    }
  }, [sessionId, state.currentSlide, state.formData]);

  // Auto-save cada vez que cambian los datos
  useEffect(() => {
    const timer = setTimeout(() => {
      saveToSupabase();
    }, 1000);

    return () => clearTimeout(timer);
  }, [state.formData, saveToSupabase]);

  return {
    state,
    updateFormData,
    addPartyMember,
    updatePartyMember,
    removePartyMember,
    addPreviousTrip,
    updatePreviousTrip,
    removePreviousTrip,
    addFuturePlan,
    updateFuturePlan,
    removeFuturePlan,
    nextSlide,
    prevSlide,
    goToSlide,
    updateStayDates,
    calculateNights,
    saveToSupabase
  };
};