import { Check, Video, Wrench, FileText } from 'lucide-react';
import { AcademyResource, resourceColors } from '@/data/academyResources';
import { cn } from '@/lib/utils';

interface ResourceCardProps {
  resource: AcademyResource;
  isVisited: boolean;
  onClick: () => void;
}

const iconMap = {
  video: Video,
  tool: Wrench,
  document: FileText
};

export const ResourceCard = ({ resource, isVisited, onClick }: ResourceCardProps) => {
  const Icon = iconMap[resource.type];
  const color = resourceColors[resource.type];

  return (
    <button
      onClick={onClick}
      className={cn(
        "relative w-full p-6 rounded-xl transition-all duration-300",
        "bg-white border-2 hover:shadow-lg hover:-translate-y-1",
        "text-left group"
      )}
      style={{ borderColor: color }}
    >
      {/* Checkmark de visitado */}
      {isVisited && (
        <div 
          className="absolute -top-2 -right-2 w-8 h-8 rounded-full flex items-center justify-center shadow-lg animate-scale-in"
          style={{ backgroundColor: '#10b981' }}
        >
          <Check className="w-5 h-5 text-white" />
        </div>
      )}

      {/* Badge de NUEVO */}
      {resource.isNew && !isVisited && (
        <div className="absolute -top-2 -right-2 px-3 py-1 rounded-full bg-red-500 text-white text-xs font-bold shadow-lg animate-pulse">
          NUEVO
        </div>
      )}

      {/* Ícono del tipo de recurso */}
      <div 
        className="w-12 h-12 rounded-lg flex items-center justify-center mb-4 transition-transform group-hover:scale-110"
        style={{ backgroundColor: `${color}20` }}
      >
        <Icon className="w-6 h-6" style={{ color }} />
      </div>

      {/* Título */}
      <h3 className="font-bold text-lg mb-2 text-gray-900 line-clamp-2">
        {resource.title.includes('PURURU') ? (
          <>
            {resource.title.split('PURURU')[0]}
            <span style={{ color: '#dc2626' }}>PURURU</span>
            {resource.title.split('PURURU')[1]}
          </>
        ) : (
          resource.title
        )}
      </h3>

      {/* Descripción */}
      {resource.description && (
        <p className="text-sm text-gray-600 line-clamp-2">
          {resource.description}
        </p>
      )}

      {/* Badge de categoría */}
      {resource.category && (
        <div className="mt-3">
          <span 
            className="inline-block px-3 py-1 rounded-full text-xs font-medium"
            style={{ 
              backgroundColor: `${color}20`,
              color: color
            }}
          >
            {resource.category}
          </span>
        </div>
      )}
    </button>
  );
};
