import { X, MapPin, Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { RCIDestination, regionInfo } from '@/data/rciDestinations';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';

interface DestinationViewerProps {
  destination: RCIDestination;
  onClose: () => void;
}

export const DestinationViewer = ({ destination, onClose }: DestinationViewerProps) => {
  const [copied, setCopied] = useState(false);
  const region = regionInfo[destination.region];

  // Auto-copiar al abrir
  useEffect(() => {
    copyToClipboard();
  }, [destination.id]);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(destination.fullText);
      setCopied(true);
      toast.success('¡Copiado al portapapeles! 🗺️', {
        description: 'Ahora puedes pegar esta ubicación en Google Earth para buscar el hotel.',
        duration: 4000
      });
      
      setTimeout(() => setCopied(false), 3000);
    } catch (err) {
      // Fallback para navegadores antiguos
      const textarea = document.createElement('textarea');
      textarea.value = destination.fullText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      
      try {
        document.execCommand('copy');
        setCopied(true);
        toast.success('¡Copiado al portapapeles!');
        setTimeout(() => setCopied(false), 3000);
      } catch (e) {
        toast.error('No se pudo copiar. Por favor, copia manualmente.');
      }
      
      document.body.removeChild(textarea);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="relative max-w-5xl w-full mx-4 max-h-[90vh] overflow-auto bg-background rounded-xl shadow-2xl animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Botón cerrar */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="absolute top-4 right-4 z-10 bg-black/50 hover:bg-black/70 text-white rounded-full"
        >
          <X className="h-5 w-5" />
        </Button>

        {/* Imagen grande */}
        <div className="relative aspect-video w-full overflow-hidden rounded-t-xl">
          <img
            src={destination.image}
            alt={destination.name}
            className="w-full h-full object-cover"
          />
          
          {/* Badge de región */}
          <Badge
            className="absolute top-4 left-4 font-semibold shadow-lg text-base px-4 py-2"
            style={{
              backgroundColor: `hsl(${region.color})`,
              color: 'white'
            }}
          >
            {region.label}
          </Badge>
        </div>

        {/* Información */}
        <div className="p-8 space-y-6">
          <div>
            <h2 className="text-3xl font-bold text-foreground mb-3">
              {destination.name}
            </h2>
            
            <div className="flex items-start gap-3 text-muted-foreground">
              <MapPin className="w-5 h-5 mt-1 flex-shrink-0 text-primary" />
              <p className="text-lg">{destination.location}</p>
            </div>
          </div>

          {/* Instrucciones */}
          <div className="bg-muted/50 rounded-lg p-4 border border-border">
            <h3 className="font-semibold text-foreground mb-2 flex items-center gap-2">
              <Copy className="w-4 h-4" />
              Buscar en Google Earth
            </h3>
            <p className="text-sm text-muted-foreground">
              La ubicación se copió automáticamente. Ábrela en Google Earth, pega el texto (Ctrl+V o Cmd+V) en el buscador, 
              y presiona Enter para explorar este increíble destino.
            </p>
          </div>

          {/* Botón de copiar manual */}
          <Button
            onClick={copyToClipboard}
            className="w-full text-base py-6"
            variant={copied ? "outline" : "default"}
          >
            {copied ? (
              <>
                <Check className="w-5 h-5 mr-2" />
                ¡Copiado!
              </>
            ) : (
              <>
                <Copy className="w-5 h-5 mr-2" />
                Copiar ubicación nuevamente
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};
