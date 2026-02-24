import React, { useEffect } from 'react';

const RCIMapa = () => {
  useEffect(() => {
    // Redirigir directamente al HTML para evitar problemas de CORS
    window.location.href = '/rci-mapa.html';
  }, []);

  return (
    <div className="min-h-screen w-full flex items-center justify-center">
      <p className="text-lg">Redirigiendo al Mapa RCI...</p>
    </div>
  );
};

export default RCIMapa;
