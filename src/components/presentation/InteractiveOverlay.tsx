import { ActionConfig } from '@/types/presentation';
import { useState } from 'react';

interface InteractiveOverlayProps {
  config: ActionConfig;
  onAnswer: (key: string, value: boolean) => void;
}

export const InteractiveOverlay = ({ config, onAnswer }: InteractiveOverlayProps) => {
  const [answered, setAnswered] = useState(false);

  if (!config.text || !config.key) return null;

  const handleAnswer = (value: boolean) => {
    if (answered) return;
    setAnswered(true);
    onAnswer(config.key!, value);
  };

  return (
    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-slide-overlay to-transparent pt-20 pb-10 px-5 text-center text-white">
      <h3 className="text-2xl font-medium mb-5">{config.text}</h3>
      <div className="flex justify-center gap-5">
        <button
          onClick={() => handleAnswer(true)}
          className={`
            bg-interactive-button-bg border border-interactive-button-border text-interactive-button-text
            py-3 px-8 rounded-[50px] text-base cursor-pointer transition-all duration-200 ease-out
            hover:bg-interactive-button-hover-bg hover:text-interactive-button-hover-text
            ${answered ? 'bg-interactive-button-answered text-black border-interactive-button-answered' : ''}
          `}
        >
          Sí
        </button>
        <button
          onClick={() => handleAnswer(false)}
          className={`
            bg-interactive-button-bg border border-interactive-button-border text-interactive-button-text
            py-3 px-8 rounded-[50px] text-base cursor-pointer transition-all duration-200 ease-out
            hover:bg-interactive-button-hover-bg hover:text-interactive-button-hover-text
            ${answered ? 'bg-interactive-button-answered text-black border-interactive-button-answered' : ''}
          `}
        >
          No
        </button>
      </div>
    </div>
  );
};