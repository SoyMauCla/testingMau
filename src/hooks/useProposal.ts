import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { ProposalBenefit } from '@/types/proposal';

export const useProposal = () => {
  const [benefits, setBenefits] = useState<ProposalBenefit[]>([]);
  const [visitedTools, setVisitedTools] = useState<string[]>([]);
  const [totalSavings, setTotalSavings] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  // Cargar datos del localStorage al inicializar
  useEffect(() => {
    const loadData = () => {
      try {
        const savedProposal = localStorage.getItem('proposal');
        const savedVisited = localStorage.getItem('visitedTools');
        
        if (savedProposal) {
          const proposalData = JSON.parse(savedProposal);
          setBenefits(proposalData);
          
          const total = proposalData.reduce((sum: number, item: ProposalBenefit) => {
            return sum + (item.ahorro || 0);
          }, 0);
          setTotalSavings(total);
        }
        
        if (savedVisited) {
          setVisitedTools(JSON.parse(savedVisited));
        }
      } catch (error) {
        console.error('Error loading proposal data:', error);
      }
    };

    loadData();

    // Escuchar cambios en localStorage de otras pestañas
    const handleStorageChange = () => {
      loadData();
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Agregar beneficio a la propuesta
  const addBenefit = (benefit: ProposalBenefit) => {
    const newBenefits = [...benefits, benefit];
    setBenefits(newBenefits);
    localStorage.setItem('proposal', JSON.stringify(newBenefits));
    
    const newTotal = newBenefits.reduce((sum, item) => sum + (item.ahorro || 0), 0);
    setTotalSavings(newTotal);
  };

  // Marcar herramienta como visitada
  const markToolAsVisited = (toolId: string) => {
    if (!visitedTools.includes(toolId)) {
      const newVisited = [...visitedTools, toolId];
      setVisitedTools(newVisited);
      localStorage.setItem('visitedTools', JSON.stringify(newVisited));
    }
  };

  // Limpiar todos los datos
  const clearAllData = async () => {
    setBenefits([]);
    setVisitedTools([]);
    setTotalSavings(0);
    
    // Limpiar todas las claves de localStorage relacionadas con propuesta
    localStorage.removeItem('proposal');
    localStorage.removeItem('visitedTools');
    localStorage.removeItem('mdc_survey_state');
    localStorage.removeItem('surveyFormData');
    localStorage.removeItem('mdc_summary_socio');
    localStorage.removeItem('mdc_summary_x365');
    localStorage.removeItem('mdc_summary_rci');
    localStorage.removeItem('mdc_summary_signature');
    localStorage.removeItem('mdc_vacation_projection');
    localStorage.removeItem('mdc_proposal_data');
    localStorage.removeItem('mdc_tipo_cambio');
    
    setIsVisible(false);
  };

  // Actualizar propuesta (función dummy para compatibilidad)
  const updateProposal = async (data: any) => {
    // Esta función guarda datos en localStorage para compatibilidad
    localStorage.setItem('mdc_proposal_data', JSON.stringify(data));
  };

  // Mostrar/ocultar sidebar
  const showSidebar = () => setIsVisible(true);
  const hideSidebar = () => setIsVisible(false);

  return {
    benefits,
    visitedTools,
    totalSavings,
    isVisible,
    addBenefit,
    markToolAsVisited,
    clearAllData,
    showSidebar,
    hideSidebar,
    updateProposal
  };
};