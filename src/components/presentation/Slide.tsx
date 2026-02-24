import { SlideData } from '@/types/presentation';
import { cn } from '@/lib/utils';

interface SlideProps {
  slide: SlideData;
  isActive: boolean;
  children?: React.ReactNode;
}

export const Slide = ({ slide, isActive, children }: SlideProps) => {
  const slideClasses = cn(
    "absolute inset-0 w-full h-full transition-opacity duration-400 ease-in-out",
    "bg-contain bg-center bg-no-repeat opacity-0 invisible",
    isActive && "opacity-100 visible"
  );

  const slideStyle = slide.backgroundImage 
    ? { backgroundImage: `url(${slide.backgroundImage})` }
    : {};

  return (
    <div 
      id={slide.id}
      className={slideClasses}
      style={slideStyle}
    >
      {children}
    </div>
  );
};