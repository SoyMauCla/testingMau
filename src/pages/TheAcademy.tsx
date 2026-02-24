import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AcademyHeader } from '@/components/academy/AcademyHeader';
import { ResourceCard } from '@/components/academy/ResourceCard';
import { EmbeddedContent } from '@/components/academy/EmbeddedContent';
import { academyResources, AcademyResource } from '@/data/academyResources';

const VISITED_KEY = 'academy_visited_resources';

export default function TheAcademy() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isEmbedMode = searchParams.get('embed') === 'true';
  
  const [selectedResource, setSelectedResource] = useState<AcademyResource | null>(null);
  const [visitedResources, setVisitedResources] = useState<string[]>([]);

  // Cargar recursos visitados desde localStorage
  useEffect(() => {
    const stored = localStorage.getItem(VISITED_KEY);
    if (stored) {
      try {
        setVisitedResources(JSON.parse(stored));
      } catch (e) {
        console.error('Error loading visited resources:', e);
      }
    }
  }, []);

  // Marcar recurso como visitado
  const markAsVisited = (resourceId: string) => {
    if (!visitedResources.includes(resourceId)) {
      const updated = [...visitedResources, resourceId];
      setVisitedResources(updated);
      localStorage.setItem(VISITED_KEY, JSON.stringify(updated));
    }
  };

  const handleResourceClick = (resource: AcademyResource) => {
    markAsVisited(resource.id);
    
    // Internal route navigation
    if (resource.url.startsWith('/')) {
      navigate(resource.url);
      return;
    }
    
    // Si el recurso debe abrirse en nueva pestaña, abrir directamente
    if (resource.openInNewTab) {
      window.open(resource.url, '_blank');
      return;
    }
    
    // Si no, abrir en el modal embebido
    setSelectedResource(resource);
  };

  const handleCloseContent = () => {
    setSelectedResource(null);
  };

  const handleBack = () => {
    if (isEmbedMode) {
      // Cerrar el modal enviando mensaje al padre
      window.parent.postMessage('closeModal', '*');
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-7xl mx-auto">
        <AcademyHeader onBack={handleBack} isEmbedMode={isEmbedMode} />
        
        <div className="p-6">
          {/* Grid de recursos */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {academyResources.map((resource) => (
              <ResourceCard
                key={resource.id}
                resource={resource}
                isVisited={visitedResources.includes(resource.id)}
                onClick={() => handleResourceClick(resource)}
              />
            ))}
          </div>

          {/* Mensaje cuando no hay recursos */}
          {academyResources.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">
                Pronto agregaremos más recursos para tu entrenamiento.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Visor de contenido embebido */}
      <EmbeddedContent 
        resource={selectedResource} 
        onClose={handleCloseContent}
      />
    </div>
  );
}
