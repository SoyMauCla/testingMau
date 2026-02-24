import { useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';

const Signature = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const isDashboard = searchParams.get('dashboard') === 'true';

  useEffect(() => {
    // Manejar el evento de carga del iframe para hacer ajustes si es necesario
    const handleMessage = (event: MessageEvent) => {
      if (event.data === 'navigateBack') {
        if (isDashboard) {
          navigate('/dashboard');
        } else {
          navigate('/presentation');
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [isDashboard, navigate]);

  return (
    <div className="w-full h-screen">
      <iframe 
        src="/signature.html"
        className="w-full h-full border-none"
        title="Signature Selections"
      />
    </div>
  );
};

export default Signature;