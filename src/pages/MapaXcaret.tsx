import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

const MapaXcaret = () => {
  const [searchParams] = useSearchParams();
  const isEmbedMode = searchParams.get('embed') === 'true';

  useEffect(() => {
    // Cleanup function to remove any existing event listeners
    return () => {
      // Clean up any global event listeners if needed
    };
  }, []);

  return (
    <div className="w-full h-screen">
      <iframe 
        src="/mapa-xcaret.html"
        className="w-full h-full border-none"
        title="Mapa Interactivo Xcaret"
        style={{ width: '100vw', height: '100vh' }}
      />
    </div>
  );
};

export default MapaXcaret;