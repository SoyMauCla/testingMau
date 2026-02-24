import { useState, useEffect, useCallback } from 'react';
import { PresentationConfig, SurveyData } from '@/types/presentation';

export const usePresentation = (config: PresentationConfig) => {
  const [currentStep, setCurrentStep] = useState(-1);
  const [isActionMenuVisible, setIsActionMenuVisible] = useState(false);

  const loadStep = useCallback((stepIndex: number) => {
    setIsActionMenuVisible(false);
    const totalSteps = config.totalImageSlides + 1;
    
    if (stepIndex >= totalSteps) {
      window.location.href = config.finalWebApp;
      return;
    }
    
    setCurrentStep(stepIndex);
  }, [config.finalWebApp, config.totalImageSlides]);

  const nextStep = useCallback(() => {
    loadStep(currentStep + 1);
  }, [currentStep, loadStep]);

  const prevStep = useCallback(() => {
    if (currentStep > 0) {
      loadStep(currentStep - 1);
    }
  }, [currentStep, loadStep]);

  const showActionMenu = useCallback(() => {
    const currentConfig = config.actionsConfig[currentStep];
    if (currentConfig && currentConfig.type !== 'question') {
      setIsActionMenuVisible(true);
    }
  }, [config.actionsConfig, currentStep]);

  const hideActionMenu = useCallback(() => {
    setIsActionMenuVisible(false);
  }, []);

  const answerQuestion = useCallback((key: string, value: boolean) => {
    if (value) {
      localStorage.setItem(key, 'si');
    }
    setTimeout(() => nextStep(), 500);
  }, [nextStep]);

  const greetUser = useCallback(() => {
    try {
      // Primero intentar desde localStorage con la estructura actual
      const surveyDataLocal = localStorage.getItem('surveyFormData');
      if (surveyDataLocal) {
        const parsedData = JSON.parse(surveyDataLocal);
        if (parsedData.integrantes && parsedData.integrantes.length > 0) {
          const names = parsedData.integrantes
            .map((p: any) => p.nombre.split(' ')[0])
            .filter(Boolean);
          if (names.length > 0) {
            return `¡Bienvenidos, ${names.join(' y ')}!`;
          }
        }
      }

      // Fallback: intentar con la estructura legacy
      const surveyDataLegacy = localStorage.getItem('mdc_survey_state');
      if (surveyDataLegacy) {
        const surveyData: SurveyData = JSON.parse(surveyDataLegacy);
        if (surveyData?.party?.length > 0) {
          const names = surveyData.party
            .map(p => p.nombre.split(' ')[0])
            .filter(Boolean);
          if (names.length > 0) {
            return `¡Bienvenidos, ${names.join(' y ')}!`;
          }
        }
      }
    } catch (e) {
      console.warn("No se pudo leer la información de saludo.");
    }
    return '¡Bienvenidos!';
  }, []);

  useEffect(() => {
    loadStep(0);
  }, [loadStep]);

  return {
    currentStep,
    isActionMenuVisible,
    nextStep,
    prevStep,
    showActionMenu,
    hideActionMenu,
    answerQuestion,
    greetUser,
    loadStep
  };
};