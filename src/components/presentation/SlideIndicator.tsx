interface SlideIndicatorProps {
  currentStep: number;
  totalSlides: number;
  isVisible: boolean;
}

export const SlideIndicator = ({ currentStep, totalSlides, isVisible }: SlideIndicatorProps) => {
  if (!isVisible || currentStep <= 0) return null;

  return (
    <div className="fixed top-6 left-6 bg-action-bar-bg/30 backdrop-blur-md text-white/70 py-2 px-3 rounded-full text-xs z-40 border border-white/10 transition-opacity duration-300 hover:bg-action-bar-bg/50 hover:text-white/90">
      {currentStep} / {totalSlides}
    </div>
  );
};