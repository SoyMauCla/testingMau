import React from 'react';
import { useSurvey } from '@/hooks/useSurvey';
import { SurveyHeader } from '@/components/survey/SurveyHeader';
import { SurveySlide1 } from '@/components/survey/slides/SurveySlide1';
import { SurveySlide2 } from '@/components/survey/slides/SurveySlide2';
import { SurveySlide3 } from '@/components/survey/slides/SurveySlide3';
import { SurveySlide4 } from '@/components/survey/slides/SurveySlide4';
import { SurveySlide5 } from '@/components/survey/slides/SurveySlide5';
import { SurveySlide6 } from '@/components/survey/slides/SurveySlide6';
import { SurveySlide7 } from '@/components/survey/slides/SurveySlide7';
import { SurveySlide8 } from '@/components/survey/slides/SurveySlide8';
import { SurveySlide9 } from '@/components/survey/slides/SurveySlide9';
import { SurveySlide10 } from '@/components/survey/slides/SurveySlide10';
import { SurveySlide11 } from '@/components/survey/slides/SurveySlide11';
import { SurveySlide12 } from '@/components/survey/slides/SurveySlide12';
import { SurveySlide13 } from '@/components/survey/slides/SurveySlide13';
import { SurveySlide13A } from '@/components/survey/slides/SurveySlide13A';
import { SurveySlide14 } from '@/components/survey/slides/SurveySlide14';

import { SurveySlide16 } from '@/components/survey/slides/SurveySlide16';
import { SurveySlide17 } from '@/components/survey/slides/SurveySlide17';
import { SurveySlide18 } from '@/components/survey/slides/SurveySlide18';
import { SurveySlide19 } from '@/components/survey/slides/SurveySlide19';

import { SurveySlide20 } from '@/components/survey/slides/SurveySlide20';
import { SurveySlide21 } from '@/components/survey/slides/SurveySlide21';
import { SurveyNavigation } from '@/components/survey/SurveyNavigation';

const Survey = () => {
  const survey = useSurvey();

  const renderCurrentSlide = () => {
    switch (survey.state.currentSlide) {
      case 1:
        return <SurveySlide1 survey={survey} />;
      case 2:
        return <SurveySlide2 survey={survey} />;
      case 3:
        return <SurveySlide3 survey={survey} />;
      case 4:
        return <SurveySlide4 survey={survey} />;
      case 5:
        return <SurveySlide5 survey={survey} />;
      case 6:
        return <SurveySlide6 survey={survey} />;
      case 7:
        return <SurveySlide7 survey={survey} />;
      case 8:
        return <SurveySlide8 survey={survey} />;
      case 9:
        return <SurveySlide9 survey={survey} />;
      case 10:
        return <SurveySlide10 survey={survey} />;
      case 11:
        return <SurveySlide11 survey={survey} />;
      case 12:
        return <SurveySlide12 survey={survey} />;
      case 13:
        return <SurveySlide13 survey={survey} />;
      case 14: // This is slide 13A - for existing members
        return <SurveySlide13A survey={survey} />;
      case 15:
        return <SurveySlide14 survey={survey} />;
      case 16:
        return <SurveySlide16 survey={survey} />;
      case 17:
        return <SurveySlide17 survey={survey} />;
      case 18:
        return <SurveySlide18 survey={survey} />;
      case 19:
        return <SurveySlide19 survey={survey} />;
      case 20:
        return <SurveySlide20 survey={survey} />;
      case 21:
        return <SurveySlide21 survey={survey} />;
      default:
        return (
          <div className="text-center">
            <h2 className="text-2xl font-bold text-[hsl(var(--survey-text-primary))] mb-4">
              Diapositiva {survey.state.currentSlide}
            </h2>
            <p className="text-[hsl(var(--survey-text-secondary))]">
              Esta diapositiva está en construcción.
            </p>
          </div>
        );
    }
  };

  // Scroll to top whenever slide changes
  React.useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [survey.state.currentSlide]);

  return (
    <div className="min-h-screen bg-[hsl(var(--survey-bg))]">
      <SurveyHeader 
        currentSlide={survey.state.currentSlide}
        totalSlides={survey.state.totalSlides}
      />
      
      <main className="pt-20 pb-32 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-[hsl(var(--survey-card))] rounded-xl shadow-lg border border-[hsl(var(--survey-border))] p-6 md:p-8 animate-in slide-in-from-bottom-4 duration-500">
            {renderCurrentSlide()}
          </div>
        </div>
      </main>

      {/* Fixed Navigation at Bottom */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-t border-[hsl(var(--survey-border))] px-4 py-4 z-50">
        <div className="max-w-4xl mx-auto">
          <SurveyNavigation
            currentSlide={survey.state.currentSlide}
            totalSlides={survey.state.totalSlides}
            onNext={survey.nextSlide}
            onPrev={survey.prevSlide}
            canGoNext={true} // TODO: Add validation logic
          />
        </div>
      </div>
    </div>
  );
};

export default Survey;