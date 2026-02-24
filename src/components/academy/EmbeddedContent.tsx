import { X } from 'lucide-react';
import { AcademyResource, getEmbedUrl } from '@/data/academyResources';
import { cn } from '@/lib/utils';

interface EmbeddedContentProps {
  resource: AcademyResource | null;
  onClose: () => void;
}

export const EmbeddedContent = ({ resource, onClose }: EmbeddedContentProps) => {
  if (!resource) return null;

  const embedUrl = getEmbedUrl(resource.url, resource.type);

  return (
    <div 
      className={cn(
        "fixed inset-0 bg-black/70 backdrop-blur-sm z-[1001]",
        "flex items-center justify-center p-4 animate-fade-in"
      )}
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-2xl w-full max-w-6xl h-[85vh] flex flex-col shadow-2xl animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header del visor */}
        <div className="flex items-center justify-between p-4 border-b bg-gray-50 rounded-t-2xl">
          <h2 className="font-bold text-lg text-gray-900 flex-1 pr-4 line-clamp-1">
            {resource.title}
          </h2>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center transition-colors flex-shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Iframe del contenido */}
        <div className="flex-1 relative bg-gray-100 rounded-b-2xl overflow-hidden">
          <iframe
            src={embedUrl}
            className="w-full h-full border-none"
            title={resource.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
};
