import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RCIHeader } from '@/components/rci/RCIHeader';
import { DestinationCard } from '@/components/rci/DestinationCard';
import { DestinationViewer } from '@/components/rci/DestinationViewer';
import { rciDestinations, RCIDestination } from '@/data/rciDestinations';

const RCIDestinations = () => {
  const [searchParams] = useSearchParams();
  const isEmbedded = searchParams.get('embed') === 'true';
  
  const [selectedDestination, setSelectedDestination] = useState<RCIDestination | null>(null);
  const [visitedDestinations, setVisitedDestinations] = useState<Set<string>>(new Set());

  // Cargar destinos visitados desde localStorage
  useEffect(() => {
    const stored = localStorage.getItem('rci_visited_destinations');
    if (stored) {
      try {
        const visited = JSON.parse(stored);
        setVisitedDestinations(new Set(visited));
      } catch (e) {
        console.error('Error loading visited destinations:', e);
      }
    }
  }, []);

  // Guardar destinos visitados en localStorage
  useEffect(() => {
    localStorage.setItem(
      'rci_visited_destinations',
      JSON.stringify(Array.from(visitedDestinations))
    );
  }, [visitedDestinations]);

  const handleDestinationClick = (destination: RCIDestination) => {
    setSelectedDestination(destination);
    setVisitedDestinations(prev => new Set(prev).add(destination.id));
  };

  const handleCloseViewer = () => {
    setSelectedDestination(null);
  };

  const handleBack = () => {
    if (isEmbedded) {
      window.parent.postMessage({ type: 'closeModal' }, '*');
    } else {
      window.history.back();
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <RCIHeader onBack={handleBack} isEmbedded={isEmbedded} />
      
      <main className="container mx-auto px-4 py-8">
        {/* Grid de destinos */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
          {rciDestinations.map((destination) => (
            <DestinationCard
              key={destination.id}
              destination={destination}
              isVisited={visitedDestinations.has(destination.id)}
              onClick={() => handleDestinationClick(destination)}
            />
          ))}
        </div>

        {/* Información adicional */}
        <div className="mt-12 text-center text-muted-foreground">
          <p className="text-sm">
            💡 <strong>Tip:</strong> Haz clic en cualquier destino para copiar su ubicación y búscalo en Google Earth
          </p>
          <p className="text-xs mt-2">
            {visitedDestinations.size} de {rciDestinations.length} destinos explorados
          </p>
        </div>
      </main>

      {/* Visor de destino (modal) */}
      {selectedDestination && (
        <DestinationViewer
          destination={selectedDestination}
          onClose={handleCloseViewer}
        />
      )}
    </div>
  );
};

export default RCIDestinations;
